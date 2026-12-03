/* ==========================================================================
   Animações (GSAP + ScrollTrigger + SplitText) e rolagem suave (Lenis).
   Tudo aqui é "camada extra": se as bibliotecas não carregarem ou a pessoa
   pedir movimento reduzido, o site funciona igual, só sem animação.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce || !window.gsap || !window.ScrollTrigger) {
    root.classList.remove("anim"); // mostra tudo na hora
    return;
  }
  window.__animReady = true; // avisa a trava do <head> que as animações assumiram

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);
  var hasSplit = !!window.SplitText;
  if (hasSplit) gsap.registerPlugin(window.SplitText);

  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ------------------------------------------------------------------
     Rolagem suave (só roda de mouse/trackpad; no toque fica a nativa)
     ------------------------------------------------------------------ */
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({
      lerp: 0.1,
      anchors: { offset: -80 },
      // deixa o carrossel de serviços rolar de lado no trackpad (tablet)
      prevent: function (node) {
        return node.id === "services-list" && node.scrollWidth > node.clientWidth + 2;
      }
    });
    window.__lenis = lenis; // a janela de ampliar foto (main.js) pausa a rolagem
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ------------------------------------------------------------------
     Header: some ao rolar para baixo e volta ao rolar para cima
     ------------------------------------------------------------------ */
  var header = document.querySelector(".site-header");
  if (header) {
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: function (self) {
        var y = self.scroll();
        if (y < 160 || self.direction === -1) header.classList.remove("is-hidden");
        else header.classList.add("is-hidden");
      }
    });
  }

  /* ------------------------------------------------------------------
     Hero: entrada (depois das fontes, para a quebra das linhas ficar certa)
     ------------------------------------------------------------------ */
  function whenFontsReady(cb) {
    var done = false;
    function go() { if (!done) { done = true; cb(); } }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    setTimeout(go, 1200); // não espera fonte lenta para sempre
  }

  function heroIntro() {
    var title = document.querySelector(".hero__title");
    var tl = gsap.timeline({ defaults: { ease: "expo.out" } });

    tl.fromTo(".hero__frame", { scale: 1.16 }, { scale: 1, duration: 2.4, ease: "power3.out" }, 0)
      .fromTo(".hero__label", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .8 }, .15);

    if (title) {
      if (hasSplit) {
        gsap.set(title, { autoAlpha: 1 });
        window.SplitText.create(title, {
          type: "lines",
          mask: "lines",
          linesClass: "line",
          autoSplit: true,
          onSplit: function (self) {
            return gsap.from(self.lines, { yPercent: 110, duration: 1.15, stagger: .09, ease: "expo.out", delay: .25 });
          }
        });
      } else {
        tl.fromTo(title, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1 }, .25);
      }
    }

    tl.fromTo(".hero__sub", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1 }, .65)
      .fromTo(".hero__cta", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1 }, .8)
      .fromTo(".hero__facts", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1 }, .95)
      .fromTo(".founder", { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 1.2 }, 1)
      .fromTo(".hero__scroll", { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1.3);
  }
  whenFontsReady(heroIntro);

  // parallax: a foto desce mais devagar que a página e o texto se afasta ao sair
  gsap.to("#hero-img", {
    yPercent: 9,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });
  gsap.to(".hero__inner", {
    y: -50,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });

  /* ------------------------------------------------------------------
     Números: sobem e contam do zero
     ------------------------------------------------------------------ */
  gsap.from(".stat", {
    y: 30,
    autoAlpha: 0,
    duration: 1,
    stagger: .1,
    ease: "expo.out",
    scrollTrigger: { trigger: ".stats", start: "top 85%", once: true }
  });

  document.querySelectorAll(".count").forEach(function (el) {
    var to = parseInt(el.getAttribute("data-to"), 10);
    if (!to) return;
    var counter = { v: 0 };
    var format = function (v) { return Math.round(v).toLocaleString("pt-BR"); };
    el.textContent = format(0);
    gsap.to(counter, {
      v: to,
      duration: to > 100 ? 2.2 : 1.4,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: function () { el.textContent = format(counter.v); }
    });
  });

  /* ------------------------------------------------------------------
     Cabeçalhos de seção redesenhados: título entra linha por linha
     ------------------------------------------------------------------ */
  document.querySelectorAll(".section__head--split").forEach(function (head) {
    var h2 = head.querySelector("h2");
    var others = head.querySelectorAll(".label, p:not(.label)");
    var st = { trigger: head, start: "top 82%", once: true };
    gsap.from(others, { autoAlpha: 0, y: 16, duration: 1, stagger: .12, ease: "expo.out", scrollTrigger: st });
    if (h2 && hasSplit) {
      window.SplitText.create(h2, {
        type: "lines",
        mask: "lines",
        linesClass: "line",
        autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self.lines, { yPercent: 110, duration: 1.1, stagger: .08, ease: "expo.out", scrollTrigger: st });
        }
      });
    }
  });

  /* ------------------------------------------------------------------
     Serviços
     ------------------------------------------------------------------ */
  var mm = gsap.matchMedia();

  mm.add("(min-width: 960px)", function () {
    gsap.from(".service", {
      y: 34,
      autoAlpha: 0,
      duration: 1,
      stagger: .06,
      ease: "expo.out",
      scrollTrigger: { trigger: ".services__list", start: "top 80%", once: true }
    });
    gsap.fromTo(".services__preview",
      { clipPath: "inset(100% 0% 0% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.4,
        ease: "expo.inOut",
        scrollTrigger: { trigger: ".services", start: "top 78%", once: true }
      });
  });

  mm.add("(max-width: 959px)", function () {
    gsap.from(".service", {
      x: 60,
      autoAlpha: 0,
      duration: 1.1,
      stagger: .08,
      ease: "expo.out",
      scrollTrigger: { trigger: ".services__list", start: "top 85%", once: true }
    });
  });

  /* ------------------------------------------------------------------
     Trabalhos entregues
     - desktop: seção presa, faixa de fotos anda para o lado com a rolagem
     - celular: faixa deslizável com o dedo; só animação de entrada
     ------------------------------------------------------------------ */
  var works = document.querySelector(".works");
  var worksPin = document.querySelector(".works__pin");
  var worksTrack = document.getElementById("works-track");
  var worksViewport = document.getElementById("works-viewport");
  var worksBar = document.getElementById("works-progress");

  if (works && worksPin && worksTrack && worksViewport) {
    mm.add("(min-width: 960px)", function () {
      works.classList.add("is-pinned");
      worksViewport.scrollLeft = 0;

      var distance = function () { return Math.max(0, worksTrack.scrollWidth - worksViewport.clientWidth); };

      var slide = gsap.to(worksTrack, {
        x: function () { return -distance(); },
        ease: "none",
        scrollTrigger: {
          trigger: worksPin,
          start: "top top",
          end: function () { return "+=" + distance(); },
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            if (worksBar) worksBar.style.transform = "scaleX(" + self.progress + ")";
          }
        }
      });

      // cada foto entra recortada e "desliza" dentro da moldura (parallax)
      worksTrack.querySelectorAll(".work").forEach(function (work) {
        var frame = work.querySelector(".work__frame");
        var img = work.querySelector(".work__img");
        if (frame) {
          gsap.fromTo(frame,
            { clipPath: "inset(0% 0% 0% 100%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "power2.out",
              scrollTrigger: { trigger: work, containerAnimation: slide, start: "left 98%", end: "left 62%", scrub: true }
            });
        }
        if (img) {
          gsap.fromTo(img, { xPercent: 7 }, {
            xPercent: -7,
            ease: "none",
            scrollTrigger: { trigger: work, containerAnimation: slide, start: "left right", end: "right left", scrub: true }
          });
        }
      });

      // (o cabeçalho usa a animação padrão de .section__head--split)
      return function () { works.classList.remove("is-pinned"); };
    });

    mm.add("(max-width: 959px)", function () {
      gsap.from(".work", {
        x: 60, autoAlpha: 0, duration: 1.1, stagger: .08, ease: "expo.out",
        scrollTrigger: { trigger: worksViewport, start: "top 85%", once: true }
      });
    });
  }

  /* ------------------------------------------------------------------
     Seções com vidro: cartões entram em sequência
     ------------------------------------------------------------------ */
  document.querySelectorAll(".glass-sec").forEach(function (sec) {
    var cards = sec.querySelectorAll(".glass-card");
    if (cards.length) {
      gsap.from(cards, {
        y: 40,
        autoAlpha: 0,
        duration: 1.1,
        stagger: .08,
        ease: "expo.out",
        scrollTrigger: { trigger: cards[0], start: "top 85%", once: true }
      });
    }
  });
  // no desktop, as faixas de luz andam devagar com a rolagem (o brilho atrás do vidro muda)
  mm.add("(min-width: 960px)", function () {
    document.querySelectorAll(".glass-sec").forEach(function (sec) {
      var beams = sec.querySelectorAll(".glass-bg__beam");
      if (!beams.length) return;
      gsap.fromTo(beams, { y: 60 }, {
        y: -60,
        ease: "none",
        scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
  });

  /* ------------------------------------------------------------------
     Como funciona: pilha de painéis de vidro em 3D
     Cada passo gruda no alto (CSS sticky). Aqui, a partir da posição de cada
     passo na tela, calculamos:
       - chegada: o painel vem inclinado e assenta ao grudar;
       - profundidade: cada painel que cobre o de trás faz ele inclinar para trás,
         diminuir e escurecer um pouco mais.
     ------------------------------------------------------------------ */
  var stepItems = gsap.utils.toArray(".steps .step");
  if (stepItems.length > 1) {
    mm.add({ desktop: "(min-width: 960px)", mobile: "(max-width: 959px)" }, function (ctx) {
      var desk = ctx.conditions.desktop;
      var cfg = {
        tiltIn: desk ? 16 : 10,    // inclinação de chegada (graus)
        tiltBack: desk ? 9 : 6,    // inclinação de quem foi coberto
        shrink: desk ? .05 : .04,  // quanto diminui a cada painel por cima
        rise: desk ? 70 : 40,      // quanto sobe ao chegar (px)
        shade: .28                 // quanto escurece a cada painel por cima
      };
      var panels = stepItems.map(function (li) { return li.querySelector(".step__panel"); });
      var stickTop = [];
      gsap.set(panels, { transformPerspective: desk ? 1400 : 1000, transformOrigin: "50% 0%" });

      function measure() {
        stickTop = stepItems.map(function (li) { return parseFloat(getComputedStyle(li).top) || 0; });
      }
      function update() {
        var vh = window.innerHeight;
        var prog = stepItems.map(function (li, i) {
          var top = li.getBoundingClientRect().top;
          return gsap.utils.clamp(0, 1, (vh - top) / Math.max(1, vh - stickTop[i]));
        });
        panels.forEach(function (panel, i) {
          var depth = 0;
          for (var k = i + 1; k < prog.length; k++) depth += prog[k];
          var arriving = i === 0 ? 0 : 1 - prog[i];
          gsap.set(panel, {
            rotateX: cfg.tiltIn * arriving - cfg.tiltBack * Math.min(depth, 1),
            y: cfg.rise * arriving,
            scale: 1 - cfg.shrink * depth,
            "--shade": Math.min(.75, cfg.shade * depth)
          });
        });
      }

      measure();
      ScrollTrigger.create({
        trigger: ".steps",
        start: "top bottom",
        end: "bottom top",
        onUpdate: update,
        onRefresh: function () { measure(); update(); }
      });
      update();

      return function () { gsap.set(panels, { clearProps: "transform,--shade" }); };
    });
  }

  /* ------------------------------------------------------------------
     Botões com "ímã" (só mouse)
     ------------------------------------------------------------------ */
  if (finePointer) {
    document.querySelectorAll(".btn--gold").forEach(function (btn) {
      var xTo = gsap.quickTo(btn, "x", { duration: .6, ease: "power3.out" });
      var yTo = gsap.quickTo(btn, "y", { duration: .6, ease: "power3.out" });
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .22);
        yTo((e.clientY - r.top - r.height / 2) * .32);
      });
      btn.addEventListener("mouseleave", function () { xTo(0); yTo(0); });
    });
  }

  // recalcula as posições quando as imagens terminam de carregar
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
