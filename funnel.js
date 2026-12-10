/* =====================================================
   LINKS DE CHECKOUT — TROQUE SÓ AQUI (vale para toda a página)
   Cada botão tem data-checkout="NOME" e recebe o link abaixo.
   Enquanto os links da Mivvo não chegam, os botões vão para
   as âncoras das ofertas.
   ===================================================== */
var CHECKOUT = {
  SIMPLES: "#oferta-simples",    // Pacote Simples R$ 10,00
  COMPLETO: "#oferta-completo"   // Pacote Completo R$ 27,90
};

/* E-mail de suporte do rodapé — troque só esta constante. */
var SUPORTE_EMAIL = "SUPORTE_EMAIL";

(function () {
  var UTM_KEYS = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "src",
    "sck"
  ];
  var CHECKOUT_EVENTS = {
    SIMPLES: { value: 10.00, content_name: "Pacote Simples" },
    COMPLETO: { value: 27.90, content_name: "Pacote Completo" }
  };

  function isHttpUrl(url) {
    return /^https?:\/\//i.test(url);
  }

  function withUtm(url) {
    if (!isHttpUrl(url)) return url;
    var incoming = new URLSearchParams(location.search);
    var extra = [];
    for (var i = 0; i < UTM_KEYS.length; i++) {
      var key = UTM_KEYS[i];
      var val = incoming.get(key);
      if (val) extra.push(encodeURIComponent(key) + "=" + encodeURIComponent(val));
    }
    if (!extra.length) return url;
    return url + (url.indexOf("?") > -1 ? "&" : "?") + extra.join("&");
  }

  document.querySelectorAll("[data-checkout]").forEach(function (a) {
    var key = a.getAttribute("data-checkout");
    var url = withUtm(CHECKOUT[key] || "#oferta");
    a.setAttribute("href", url);
    a.addEventListener("click", function (e) {
      if (isHttpUrl(url)) {
        if (typeof fbq === "function") {
          var ev = CHECKOUT_EVENTS[key];
          if (ev) {
            fbq("track", "InitiateCheckout", {
              value: ev.value,
              currency: "BRL",
              content_name: ev.content_name
            });
          }
        }
        return;
      }
      if (url.charAt(0) === "#") {
        var target = document.getElementById(url.slice(1));
        if (!target) return;
        e.preventDefault();
        var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        if (history.replaceState) history.replaceState(null, "", url);
      }
    });
  });

  document.querySelectorAll("[data-suporte-email]").forEach(function (el) {
    el.textContent = SUPORTE_EMAIL;
    if (el.tagName === "A" && SUPORTE_EMAIL.indexOf("@") > -1) {
      el.setAttribute("href", "mailto:" + SUPORTE_EMAIL);
    }
  });

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
