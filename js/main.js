(function () {
  "use strict";

  var WA_NUMBER = "5515991509050";
  var WA_BASE = "https://wa.me/" + WA_NUMBER;

  /* ------------------------------------------------------------------
     Versões do hero por serviço (?servico=...). Textos da copy, seção 3.
     ------------------------------------------------------------------ */
  var HERO_VARIANTS = {
    sacada: {
      eyebrow: "Fechamento de sacada em Sorocaba e região",
      title: "Feche sua sacada com vidro e ganhe um ambiente a mais no seu apartamento",
      sub: "Cortina de vidro sob medida que protege da chuva, do vento e da poeira e deixa a varanda pronta para usar o ano inteiro. Instalada por quem já fechou mais de 300 sacadas.",
      cta: "Quero orçamento da minha sacada",
      message: "Olá, Stiv! Vim pelo site e quero um orçamento para fechar minha sacada.",
      alt: "Sala de apartamento com sacada fechada por cortina de vidro, vista para a cidade"
    },
    janelas: {
      eyebrow: "Janelas de vidro em Sorocaba e região",
      title: "Janelas de vidro temperado sob medida, instaladas em menos de 1 hora",
      sub: "Mais luz e ventilação, com vidro temperado e ferragens que não enferrujam. Você aprova o orçamento, a gente agenda e instala no dia combinado.",
      cta: "Quero orçamento de janela",
      message: "Olá, Stiv! Vim pelo site e quero um orçamento de janela de vidro.",
      alt: "Janela de vidro com perfil preto e vista para a cidade"
    },
    espelhos: {
      eyebrow: "Espelhos sob medida em Sorocaba e região",
      title: "Espelho sob medida para deixar o ambiente maior, mais claro e mais bonito",
      sub: "Para banheiro, sala, quarto, academia ou loja. Cortado na medida exata da sua parede, com acabamento bisotado se você quiser.",
      cta: "Quero orçamento de espelho",
      message: "Olá, Stiv! Vim pelo site e quero um orçamento de espelho sob medida.",
      alt: "Espelho sob medida com iluminação em banheiro"
    },
    box: {
      eyebrow: "Box de vidro em Sorocaba e região",
      title: "Box de vidro sob medida, instalado em cerca de 1 hora e com garantia contra vazamento",
      sub: "De correr, de abrir, de canto ou até o teto. Vidro temperado como manda a norma e ferragens que não enferrujam.",
      cta: "Quero orçamento de box",
      message: "Olá, Stiv! Vim pelo site e quero um orçamento de box de vidro.",
      alt: "Box de canto com perfil preto em banheiro"
    },
    manutencao: {
      eyebrow: "Manutenção e troca de vidro em Sorocaba e região",
      title: "Box emperrado, vazando ou vidro quebrado? A gente resolve",
      sub: "Troca de roldanas, borrachas e puxadores, regulagem de portas e janelas e troca de vidro. Com material a pronta entrega, resolvemos no mesmo dia.",
      cta: "Quero resolver meu problema",
      message: "Olá, Stiv! Vim pelo site e preciso de uma manutenção/troca de vidro.",
      alt: "Box de vidro com perfil preto recém-instalado"
    }
  };

  var params = new URLSearchParams(window.location.search);
  var servico = (params.get("servico") || "").toLowerCase();
  var variant = HERO_VARIANTS[servico] || null;

  function waUrl(message) {
    return WA_BASE + "?text=" + encodeURIComponent(message);
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el && value) el.textContent = value;
  }

  function applyHeroVariant() {
    if (!variant) return;
    setText("hero-eyebrow", variant.eyebrow);
    setText("hero-title", variant.title);
    setText("hero-sub", variant.sub);
    setText("hero-cta-label", variant.cta);

    var cta = document.getElementById("hero-cta");
    if (cta) cta.setAttribute("data-wa-message", variant.message);
    // a foto (src/srcset) já é trocada pelo script inline logo depois do <img> no index.html
    var img = document.getElementById("hero-img");
    if (img) img.setAttribute("alt", variant.alt);

    // o card do serviço anunciado sobe para o primeiro lugar
    var list = document.getElementById("services-list");
    var card = list && list.querySelector('[data-servico="' + servico + '"]');
    if (card) list.insertBefore(card, list.firstElementChild);
  }

  /* ------------------------------------------------------------------
     Links do WhatsApp + evento de conversão
     ------------------------------------------------------------------ */
  function getUtms() {
    var utms = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (key) {
      var value = params.get(key);
      if (value) utms[key] = value;
    });
    return utms;
  }

  function trackClick(section) {
    var data = { event: "whatsapp_click", section: section, servico: servico || "geral" };
    var utms = getUtms();
    Object.keys(utms).forEach(function (k) { data[k] = utms[k]; });

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(data);
    if (typeof window.fbq === "function") {
      window.fbq("track", "Contact", { content_name: section, content_category: data.servico });
    }
  }

  function setupWhatsAppLinks() {
    document.querySelectorAll("[data-wa-message]").forEach(function (link) {
      link.setAttribute("href", waUrl(link.getAttribute("data-wa-message")));
      link.addEventListener("click", function () {
        // relê a mensagem: a versão do hero pode ter trocado depois do carregamento
        link.setAttribute("href", waUrl(link.getAttribute("data-wa-message")));
        trackClick(link.getAttribute("data-wa-section") || "sem-secao");
      });
    });
  }

  /* ------------------------------------------------------------------
     Header e botão fixo do WhatsApp
     ------------------------------------------------------------------ */
  function setupHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var update = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  /* ------------------------------------------------------------------
     Serviços
     - celular/tablet: cards deslizáveis com contador "01 / 10"
     - desktop: moldura fixa ao lado da lista, com a foto do serviço ativo
       (ativo = item sob o mouse, ou o item no meio da tela ao rolar)
     ------------------------------------------------------------------ */
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function setupServices() {
    var list = document.getElementById("services-list");
    if (!list) return;
    var items = Array.prototype.slice.call(list.querySelectorAll(".service"));
    if (!items.length) return;

    // numeração segue a ordem final (a versão do hero pode ter subido um card)
    items.forEach(function (item, i) {
      var n = item.querySelector(".service__n");
      if (n) n.textContent = pad(i + 1);
    });

    var progress = document.querySelector("#services-progress span");
    if (progress) {
      list.addEventListener("scroll", function () {
        var step = items[0].getBoundingClientRect().width + 12;
        var i = Math.min(items.length - 1, Math.round(list.scrollLeft / step));
        progress.textContent = pad(i + 1);
      }, { passive: true });
    }

    var preview = document.getElementById("services-preview");
    if (!preview) return;
    var photos = items.map(function (item) {
      var source = item.querySelector(".service__img");
      var img = document.createElement("img");
      img.src = source.getAttribute("src");
      img.alt = "";
      img.decoding = "async";
      img.loading = "lazy";
      img.style.objectPosition = source.style.objectPosition;
      preview.appendChild(img);
      return img;
    });

    var current = -1;
    var hovering = false;
    function activate(i) {
      if (i === current || i < 0) return;
      current = i;
      items.forEach(function (item, k) { item.classList.toggle("is-active", k === i); });
      photos.forEach(function (img, k) { img.classList.toggle("is-active", k === i); });
      preview.classList.remove("is-shine");
      void preview.offsetWidth; // reinicia a animação do reflexo
      preview.classList.add("is-shine");
    }
    activate(0);

    items.forEach(function (item, i) {
      item.addEventListener("mouseenter", function () { activate(i); });
      var link = item.querySelector("a");
      if (link) link.addEventListener("focus", function () { activate(i); });
    });
    list.addEventListener("mouseenter", function () { hovering = true; });
    list.addEventListener("mouseleave", function () { hovering = false; });

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (hovering) return;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) activate(items.indexOf(entry.target));
        });
      }, { rootMargin: "-45% 0px -45% 0px" });
      items.forEach(function (item) { io.observe(item); });
    }
  }

  /* ------------------------------------------------------------------
     Animação de entrada ao rolar
     ------------------------------------------------------------------ */
  function setupReveal() {
    var items = document.querySelectorAll(".reveal");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var fired = false;
    var observer = new IntersectionObserver(function (entries) {
      fired = true;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) { observer.observe(el); });

    // rede de segurança: se o observer não responder (navegador embutido estranho),
    // mostra tudo em vez de deixar conteúdo invisível
    setTimeout(function () {
      if (!fired) items.forEach(function (el) { el.classList.add("is-visible"); });
    }, 2500);
  }

  /* ------------------------------------------------------------------
     Trabalhos entregues: barra de progresso (rolagem lateral no celular)
     e janela para ampliar a foto
     ------------------------------------------------------------------ */
  function setupWorks() {
    var viewport = document.getElementById("works-viewport");
    var bar = document.getElementById("works-progress");
    if (viewport && bar) {
      var update = function () {
        var max = viewport.scrollWidth - viewport.clientWidth;
        bar.style.transform = "scaleX(" + (max > 0 ? viewport.scrollLeft / max : 0) + ")";
      };
      viewport.addEventListener("scroll", update, { passive: true });
      update();
    }

    var dialog = document.getElementById("lightbox");
    var buttons = Array.prototype.slice.call(document.querySelectorAll(".work__open"));
    if (!dialog || !buttons.length || typeof dialog.showModal !== "function") return;

    var img = document.getElementById("lightbox-img");
    var title = document.getElementById("lightbox-title");
    var count = document.getElementById("lightbox-count");
    var current = 0;
    var opener = null;

    function show(i) {
      current = (i + buttons.length) % buttons.length;
      var b = buttons[current];
      var thumb = b.querySelector("img");
      img.src = b.getAttribute("data-full");
      img.alt = thumb ? thumb.alt : "";
      title.textContent = b.getAttribute("data-title") || "";
      count.textContent = pad(current + 1) + " / " + pad(buttons.length);
      // reinicia a animação de entrada da foto
      img.style.animation = "none";
      void img.offsetWidth;
      img.style.animation = "";
    }
    function close() { dialog.close(); }

    buttons.forEach(function (b, i) {
      b.addEventListener("click", function () {
        opener = b;
        show(i);
        dialog.showModal();
        if (window.__lenis) window.__lenis.stop();
      });
    });
    dialog.addEventListener("close", function () {
      if (window.__lenis) window.__lenis.start();
      if (opener) opener.focus();
    });
    dialog.addEventListener("click", function (e) {
      var action = e.target.closest("[data-lightbox]");
      if (action) {
        var a = action.getAttribute("data-lightbox");
        if (a === "close") close();
        else show(current + (a === "next" ? 1 : -1));
        return;
      }
      if (e.target === dialog) close(); // clique fora da foto
    });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") show(current + 1);
      else if (e.key === "ArrowLeft") show(current - 1);
    });

    // deslizar o dedo para trocar de foto
    var startX = null;
    dialog.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    dialog.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      startX = null;
    }, { passive: true });
  }

  function setupYear() {
    var el = document.getElementById("year");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  applyHeroVariant();
  setupWhatsAppLinks();
  setupHeader();
  setupServices();
  setupWorks();
  setupReveal();
  setupYear();
})();
