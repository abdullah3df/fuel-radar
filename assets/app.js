/* FuelRadar — free-check / free-scan form handling.
   Requests are delivered to the service inbox (accessmonitoreu@gmail.com) via FormSubmit.
   PUBLISH NOTE (2027-01-19): after ImprovMX forwarding for fuel-radar.de is active and verified,
   switch ENDPOINT to https://formsubmit.co/ajax/hello@fuel-radar.de and re-test. */
(function () {
  "use strict";
  var ENDPOINT = "https://formsubmit.co/ajax/accessmonitoreu@gmail.com";
  var CONTACT = "hello@fuel-radar.de";
  var T = {
    en: {
      missing: "Please enter both your shop address and your email address.",
      sending: "Sending your request…",
      ok: function (e) { return "Thank you — your request is with us. We will email your free results to " + e + ". That email also tells you how to claim 3 days of full monitoring, free."; },
      fail: "The direct send did not go through, so we will open your email program instead — just press send there.",
      subject: "Free accessibility check request — "
    },
    de: {
      missing: "Bitte geben Sie sowohl die Adresse Ihres Shops als auch Ihre E-Mail-Adresse ein.",
      sending: "Ihre Anfrage wird gesendet…",
      ok: function (e) { return "Vielen Dank — Ihre Anfrage ist bei uns eingegangen. Wir senden Ihre kostenlosen Ergebnisse an " + e + ". In dieser E-Mail erfahren Sie auch, wie Sie 3 Tage volles Monitoring kostenlos erhalten."; },
      fail: "Der direkte Versand hat nicht funktioniert. Wir öffnen stattdessen Ihr E-Mail-Programm — dort einfach auf Senden tippen.",
      subject: "Kostenlose Barrierefreiheits-Prüfung — "
    }
  };
  var lang = (document.documentElement.lang || "en").slice(0, 2);
  var t = T[lang] || T.en;
  /* Decorative pointer glow for the dark bands (.hero / .ctaband): the CSS reads
     --mx/--my to position a soft gold radial glow. Fine pointers only, rAF-throttled,
     and fully disabled when the user prefers reduced motion. */
  try {
    var finePointer = window.matchMedia("(pointer: fine)").matches;
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (finePointer && !reducedMotion) {
      document.querySelectorAll(".hero, .ctaband").forEach(function (zone) {
        var raf = null;
        zone.addEventListener("pointermove", function (e) {
          if (raf) return;
          raf = requestAnimationFrame(function () {
            var r = zone.getBoundingClientRect();
            if (r.width && r.height) {
              zone.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
              zone.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
            }
            raf = null;
          });
        });
      });
    }
  } catch (err) { /* decorative only — never block the page */ }
  /* Mobile header menu: the hamburger button toggles the section-links panel.
     Closes on link tap, on any tap outside the panel/button, and on Escape
     (focus returns to the button). Reset when leaving the mobile breakpoint. */
  var navToggle = document.querySelector(".nav-toggle");
  var navPanel = document.getElementById("navLinks");
  if (navToggle && navPanel) {
    var setNav = function (open) {
      navPanel.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    };
    navToggle.addEventListener("click", function () {
      setNav(!navPanel.classList.contains("open"));
    });
    navPanel.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
    document.addEventListener("click", function (e) {
      if (navPanel.classList.contains("open") &&
          !e.target.closest(".navlinks") && !e.target.closest(".nav-toggle")) {
        setNav(false);
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navPanel.classList.contains("open")) {
        setNav(false);
        navToggle.focus();
      }
    });
    try {
      window.matchMedia("(max-width: 900px)").addEventListener("change", function (e) {
        if (!e.matches) setNav(false);
      });
    } catch (err) { /* older browser — panel state is cosmetic there */ }
  }
  var form = document.getElementById("scanForm");
  if (!form) return;
  var status = document.getElementById("formStatus");
  function mailtoFallback(shop, email) {
    var subject = encodeURIComponent(t.subject + shop);
    var body = encodeURIComponent("Shop: " + shop + "\nEmail: " + email);
    window.location.href = "mailto:" + CONTACT + "?subject=" + subject + "&body=" + body;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var shop = document.getElementById("shopUrl").value.trim();
    var email = document.getElementById("ownerEmail").value.trim();
    if (!shop || !email) { status.textContent = t.missing; return; }
    status.textContent = t.sending;
    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        "Shop": shop, "Email": email,
        "_subject": t.subject + shop,
        "_template": "table", "_captcha": "false", "_honey": ""
      })
    }).then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (data) {
        if (data && (data.success === "true" || data.success === true)) {
          status.textContent = t.ok(email); form.reset();
        } else { status.textContent = t.fail; mailtoFallback(shop, email); }
      })
      .catch(function () { status.textContent = t.fail; mailtoFallback(shop, email); });
  });
})();
