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
      ok: function (e) { return "Thank you — your request is with us. We will email your free results to " + e + "."; },
      fail: "The direct send did not go through, so we will open your email program instead — just press send there.",
      subject: "Free accessibility check request — "
    },
    de: {
      missing: "Bitte geben Sie sowohl die Adresse Ihres Shops als auch Ihre E-Mail-Adresse ein.",
      sending: "Ihre Anfrage wird gesendet…",
      ok: function (e) { return "Vielen Dank — Ihre Anfrage ist bei uns eingegangen. Wir senden Ihre kostenlosen Ergebnisse an " + e + "."; },
      fail: "Der direkte Versand hat nicht funktioniert. Wir öffnen stattdessen Ihr E-Mail-Programm — dort einfach auf Senden tippen.",
      subject: "Kostenlose Barrierefreiheits-Prüfung — "
    }
  };
  var lang = (document.documentElement.lang || "en").slice(0, 2);
  var t = T[lang] || T.en;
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
