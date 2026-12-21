/* Synapta · lógica de la web: idioma ES/EN, animaciones, demos, preguntas y formulario de consulta. */
(function () {
  "use strict";
  var C = window.SYNAPTA || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ic = function (id) { return '<svg class="ic"><use href="#i-' + id + '"/></svg>'; };

  /* ================= IDIOMA (mismo sistema que las webs de clientes) ================= */
  var lang = "es";
  try { lang = localStorage.getItem("synapta-lang") || ((navigator.language || "es").slice(0, 2) === "en" ? "en" : "es"); } catch (e) {}
  var L = function (o) { return o && typeof o === "object" ? (o[lang] || o.es) : o; };
  var renderers = [];
  function applyLang() {
    document.documentElement.lang = lang;
    $$("[data-en]").forEach(function (el) {
      if (el.dataset.es === undefined) el.dataset.es = el.innerHTML;
      el.innerHTML = lang === "en" ? el.dataset.en : el.dataset.es;
    });
    $$("[data-en-ph]").forEach(function (el) {
      if (el.dataset.esPh === undefined) el.dataset.esPh = el.placeholder;
      el.placeholder = lang === "en" ? el.dataset.enPh : el.dataset.esPh;
    });
    $$("[data-en-label]").forEach(function (el) {
      if (el.dataset.esLabel === undefined) el.dataset.esLabel = el.getAttribute("aria-label") || "";
      el.setAttribute("aria-label", lang === "en" ? el.dataset.enLabel : el.dataset.esLabel);
    });
    var t = $("meta[name=title-en]");
    if (t) { if (!t.dataset.es) t.dataset.es = document.title; document.title = lang === "en" ? t.content : t.dataset.es; }
    $$(".lang-switch button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === lang)); });
    burgerLabel();
    renderers.forEach(function (fn) { fn(); });
  }
  function setLang(l) { lang = l === "en" ? "en" : "es"; try { localStorage.setItem("synapta-lang", lang); } catch (e) {} applyLang(); }
  $$(".lang-switch button").forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.lang !== lang) setLang(b.dataset.lang); }); });

  /* ================= CABECERA, MENÚ, PROGRESO ================= */
  var hdr = $(".site-header"), bar = $("#progress");
  function onScroll() {
    var y = window.scrollY;
    hdr.classList.toggle("solid", y > 40);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var nav = $("#menuNav"), burger = $("#burger");
  function burgerLabel() {
    var open = burger.getAttribute("aria-expanded") === "true";
    burger.setAttribute("aria-label", lang === "en" ? (open ? "Close menu" : "Open menu") : (open ? "Cerrar menú" : "Abrir menú"));
  }
  function closeNav() { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); burgerLabel(); }
  burger.addEventListener("click", function () { var o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", String(o)); burgerLabel(); });
  $$("a, button", nav).forEach(function (a) { a.addEventListener("click", closeNav); });

  // Enlace activo según la sección visible
  var links = $$(".menu a[href^='#']");
  if ("IntersectionObserver" in window) {
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var s = $(a.getAttribute("href")); if (s) secObs.observe(s); });
  }

  /* ================= APARICIÓN AL HACER SCROLL ================= */
  function setupReveal() {
    var els = $$(".reveal:not(.in)");
    // retardo escalonado dentro de cada grupo
    $$(".services, .steps, .perks, .timeline, .hero-copy").forEach(function (g) {
      $$(".reveal", g).forEach(function (el, i) { el.style.setProperty("--d", (i * 0.09) + "s"); });
    });
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return; }
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { ro.observe(el); });
  }

  /* ================= FONDO «SINAPSIS» DE LA PORTADA ================= */
  (function synapse() {
    var cv = $("#synapse"); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext("2d"), pts = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), running = true, raf;
    function size() {
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(70, (W * H) / 22000));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28, g: Math.random() < .22, r: Math.random() * 1.6 + 1 });
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!reduce) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < 150) {
            ctx.strokeStyle = (p.g || q.g) ? "rgba(25,227,177," + (0.22 * (1 - d / 150)) + ")" : "rgba(170,168,200," + (0.12 * (1 - d / 150)) + ")";
            ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        ctx.fillStyle = p.g ? "rgba(25,227,177,.9)" : "rgba(255,255,255,.35)";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.g ? p.r + .6 : p.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running && !reduce) raf = requestAnimationFrame(draw);
    }
    size(); draw();
    var rs; window.addEventListener("resize", function () { clearTimeout(rs); rs = setTimeout(function () { size(); if (reduce) draw(); }, 150); });
    if ("IntersectionObserver" in window && !reduce) {
      new IntersectionObserver(function (es) {
        running = es[0].isIntersecting; cancelAnimationFrame(raf); if (running) draw();
      }).observe(cv);
    }
  })();

  /* ================= CINTA DE SECTORES ================= */
  var SECTORS = [
    { es: "Restaurantes", en: "Restaurants" }, { es: "Bares", en: "Bars" }, { es: "Peluquerías", en: "Hair salons" },
    { es: "Barberías", en: "Barbers" }, { es: "Centros de estética", en: "Beauty centres" }, { es: "Clínicas estéticas", en: "Aesthetic clinics" },
    { es: "Talleres mecánicos", en: "Car garages" }, { es: "Fisioterapia", en: "Physiotherapy" }, { es: "Uñas y pestañas", en: "Nails and lashes" },
    { es: "Negocios con cita", en: "Appointment businesses" }
  ];
  function renderMarquee() {
    var one = SECTORS.map(function (s) { return "<span>" + esc(L(s)) + "</span>"; }).join("");
    $("#marquee").innerHTML = one + one;
  }
  renderers.push(renderMarquee);

  /* ================= CONVERSACIÓN ANIMADA DE LA PORTADA ================= */
  var SCEN = {
    restaurante: {
      name: "Sal y Brasa", av: "SB", channel: "WhatsApp", time: "23:47",
      msgs: [
        ["u", { es: "¡Hola! ¿Tenéis mesa para 4 este sábado a las 21:00?", en: "Hi! Do you have a table for 4 this Saturday at 9 pm?" }],
        ["a", { es: "¡Hola! Sí 😊 Me queda mesa en terraza o en el salón. ¿Cuál preferís?", en: "Hi! Yes 😊 I have a table on the terrace or inside. Which do you prefer?" }],
        ["u", { es: "Terraza. Uno de nosotros es celíaco.", en: "Terrace. One of us is coeliac." }],
        ["a", { es: "Hecho ✅ Sábado 21:00, 4 personas, terraza. He avisado a cocina de lo del celíaco. ¿A qué nombre la pongo?", en: "Done ✅ Saturday 9 pm, 4 people, terrace. I've told the kitchen about the coeliac diet. What name shall I put it under?" }]
      ],
      notif: { t: { es: "Nueva reserva · Panel", en: "New booking · Panel" }, b: { es: "Sáb 21:00 · 4 personas", en: "Sat 9:00 pm · 4 people" }, n: { es: "Terraza · 1 celíaco", en: "Terrace · 1 coeliac" } }
    },
    peluqueria: {
      name: "Raíz Peluquería", av: "R", channel: { es: "Chat web", en: "Web chat" }, time: "22:15",
      msgs: [
        ["u", { es: "Buenas, ¿me podéis dar cita mañana para corte y color?", en: "Hi, can I book a cut and colour for tomorrow?" }],
        ["a", { es: "¡Claro! Mañana tengo hueco a las 10:30 con Laura o a las 17:00 con Marta. ¿Cuál te viene mejor?", en: "Of course! Tomorrow I have 10:30 am with Laura or 5:00 pm with Marta. Which suits you best?" }],
        ["u", { es: "A las 17:00 con Marta 👍", en: "5 pm with Marta 👍" }],
        ["a", { es: "Perfecto ✅ Cita confirmada: mañana a las 17:00, corte y color con Marta. ¡Te esperamos!", en: "Perfect ✅ Booked: tomorrow at 5:00 pm, cut and colour with Marta. See you then!" }]
      ],
      notif: { t: { es: "Nueva cita · Panel", en: "New appointment · Panel" }, b: { es: "Mañana 17:00 · Marta", en: "Tomorrow 5:00 pm · Marta" }, n: { es: "Corte y color", en: "Cut and colour" } }
    },
    clinica: {
      name: "Nácar Clínica", av: "N", channel: "WhatsApp", time: "08:05",
      msgs: [
        ["u", { es: "Hola, quería hacerme una limpieza facial. ¿Tenéis hueco esta semana?", en: "Hello, I'd like a facial cleansing. Any slots this week?" }],
        ["a", { es: "¡Hola! Te recomiendo la higiene facial profunda (60 min). Tengo el jueves a las 11:00 o el viernes a las 18:30.", en: "Hello! I'd recommend our deep facial cleansing (60 min). I have Thursday at 11:00 am or Friday at 6:30 pm." }],
        ["u", { es: "El viernes, por favor.", en: "Friday, please." }],
        ["a", { es: "Reservado ✅ Viernes 18:30, higiene facial profunda. Te enviaremos un recordatorio el día antes.", en: "Booked ✅ Friday 6:30 pm, deep facial cleansing. We'll send you a reminder the day before." }]
      ],
      notif: { t: { es: "Nueva cita · Panel", en: "New appointment · Panel" }, b: { es: "Vie 18:30 · Higiene facial", en: "Fri 6:30 pm · Facial" }, n: { es: "Recordatorio programado", en: "Reminder scheduled" } }
    },
    taller: {
      name: "Talleres Vulcano", av: "V", channel: { es: "Chat web", en: "Web chat" }, time: "21:32",
      msgs: [
        ["u", { es: "El coche hace un ruido al frenar. ¿Cuándo podéis verlo?", en: "My car makes a noise when braking. When can you look at it?" }],
        ["a", { es: "Puede ser desgaste de las pastillas. ¿Me dices la matrícula y el modelo?", en: "It could be worn brake pads. Can you tell me the plate and model?" }],
        ["u", { es: "1234 KLM, un Seat León.", en: "1234 KLM, a Seat León." }],
        ["a", { es: "Gracias ✅ Te apunto el martes a las 9:00. He anotado «ruido al frenar» para el mecánico.", en: "Thanks ✅ You're booked for Tuesday at 9:00 am. I've noted “noise when braking” for the mechanic." }]
      ],
      notif: { t: { es: "Nueva cita · Panel", en: "New appointment · Panel" }, b: { es: "Mar 9:00 · Seat León", en: "Tue 9:00 am · Seat León" }, n: { es: "Ruido al frenar", en: "Noise when braking" } }
    }
  };
  var ORDER = ["restaurante", "peluqueria", "clinica", "taller"];
  var cur = "restaurante", runId = 0, chatEl = $("#chat"), notif = $("#notif");
  var wait = function (ms, id) { return new Promise(function (res, rej) { setTimeout(function () { id === runId ? res() : rej("stop"); }, reduce ? 0 : ms); }); };
  function bubble(side, text, time) {
    var d = document.createElement("div");
    d.className = "msg " + (side === "u" ? "out" : "in");
    d.innerHTML = esc(text) + "<time>" + esc(time) + "</time>";
    chatEl.appendChild(d);
    while (chatEl.children.length > 6) chatEl.removeChild(chatEl.firstChild);
  }
  function typing(side) { var t = document.createElement("div"); t.className = "typing" + (side === "u" ? " out" : ""); t.innerHTML = "<i></i><i></i><i></i>"; chatEl.appendChild(t); return t; }
  function play(sector, auto) {
    var id = ++runId; cur = sector;
    var s = SCEN[sector];
    $$(".sector-chips button").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.sector === sector)); });
    $("#chatName").textContent = s.name; $("#chatAvatar").textContent = s.av; $("#chatChannel").textContent = L(s.channel); $("#chatTime").textContent = s.time;
    chatEl.innerHTML = ""; notif.classList.remove("show");
    var seq = Promise.resolve();
    s.msgs.forEach(function (m, i) {
      seq = seq.then(function () { return wait(i === 0 ? 500 : 650, id); })
        .then(function () { var t = typing(m[0]); return wait(m[0] === "a" ? 1300 : 850, id).then(function () { t.remove(); }, function (e) { t.remove(); throw e; }); })
        .then(function () { bubble(m[0], L(m[1]), s.time); });
    });
    seq.then(function () { return wait(500, id); })
      .then(function () {
        $("#notifTitle").textContent = L(s.notif.t); $("#notifBody").textContent = L(s.notif.b); $("#notifNote").textContent = L(s.notif.n);
        notif.classList.add("show");
        return wait(4200, id);
      })
      .then(function () { if (!reduce) play(ORDER[(ORDER.indexOf(sector) + 1) % ORDER.length], true); })
      .catch(function () {});
  }
  $$(".sector-chips button").forEach(function (b) { b.addEventListener("click", function () { play(b.dataset.sector); }); });
  // Pausa la animación cuando la portada no se ve
  var heroVisible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      var v = es[0].isIntersecting;
      if (v && !heroVisible) play(cur); else if (!v) runId++;
      heroVisible = v;
    }).observe($(".hero-visual"));
  }
  renderers.push(function () { play(cur); });

  /* ================= COMPARATIVA SIN / CON ================= */
  var TL = {
    sin: [
      { t: "09:40", i: "phone", h: { es: "Llamada perdida", en: "Missed call" }, p: { es: "Estabas con un cliente. Quien llamaba ha reservado en otro sitio.", en: "You were with a customer. The caller booked somewhere else." } },
      { t: "13:15", i: "wa", h: { es: "WhatsApp sin contestar", en: "Unanswered WhatsApp" }, p: { es: "Tres mensajes preguntando precios y huecos. Los verás por la noche.", en: "Three messages asking about prices and slots. You'll see them tonight." } },
      { t: "17:30", i: "cal", h: { es: "Citas apuntadas a mano", en: "Bookings written by hand" }, p: { es: "En una libreta o en el móvil… y aparece la misma hora dos veces.", en: "In a notebook or on your phone… and the same slot appears twice." } },
      { t: "23:10", i: "clock", h: { es: "Nadie responde de noche", en: "Nobody answers at night" }, p: { es: "Buscan cita de noche, no hay respuesta y mañana ya no se acuerdan.", en: "They look for a slot at night, get no answer and forget by morning." } }
    ],
    con: [
      { t: "09:40", i: "phone", h: { es: "Llamada atendida", en: "Call answered" }, p: { es: "El asistente coge el teléfono, busca hueco y da la cita. Tú sigues con tu cliente.", en: "The assistant picks up, finds a slot and books it. You carry on with your customer." } },
      { t: "13:15", i: "wa", h: { es: "WhatsApp respondido al momento", en: "WhatsApp answered instantly" }, p: { es: "Precios, horarios y huecos libres, contestados en segundos.", en: "Prices, opening hours and free slots, answered in seconds." } },
      { t: "17:30", i: "cal", h: { es: "Agenda en orden", en: "Schedule in order" }, p: { es: "Cada cita entra sola en el panel, con sus notas y sin duplicados.", en: "Every booking lands in the panel by itself, with notes and no duplicates." } },
      { t: "23:10", i: "clock", h: { es: "Citas mientras descansas", en: "Bookings while you rest" }, p: { es: "Quien escribe de noche se va con su cita confirmada.", en: "Whoever writes at night leaves with a confirmed booking." } }
    ]
  };
  var mode = "sin";
  function renderTimeline() {
    var good = mode === "con";
    $("#timeline").innerHTML = TL[mode].map(function (x, i) {
      return '<div class="tl ' + (good ? "good" : "bad") + '" style="animation-delay:' + (i * 0.08) + 's"><span class="tl-time">' + ic("clock") + esc(x.t) + '</span><div class="tl-ic">' + ic(good ? "check" : x.i) + '</div><h3>' + esc(L(x.h)) + '</h3><p>' + esc(L(x.p)) + '</p></div>';
    }).join("");
    $(".toggle").classList.toggle("con", good);
    $$(".toggle button").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.mode === mode)); });
  }
  $$(".toggle button").forEach(function (b) { b.addEventListener("click", function () { mode = b.dataset.mode; renderTimeline(); }); });
  renderers.push(renderTimeline);

  /* ================= DEMOS POR SECTOR ================= */
  var DEMOS = [
    { id: "restaurante", icon: "fork", tab: { es: "Restaurante", en: "Restaurant" }, url: "salybrasa.es",
      look: { bg: "#FBF6EF", ink: "#2b1a12", hero: "linear-gradient(135deg,#2b130b,#8a3b1c)", accent: "#C2491D" },
      label: { es: "Cocina a la brasa", en: "Charcoal grill" }, heroT: { es: "Sal y Brasa", en: "Sal y Brasa" }, btn: { es: "Reservar mesa", en: "Book a table" },
      items: [[{ es: "Croquetas de jamón", en: "Ham croquettes" }, "9 €"], [{ es: "Pulpo a la brasa", en: "Grilled octopus" }, "18 €"], [{ es: "Arroz del señorito", en: "Seafood rice" }, "16 €"]],
      chat: [["u", { es: "Mesa para 4, sábado 21:00", en: "Table for 4, Sat 9 pm" }], ["a", { es: "¿Terraza o salón?", en: "Terrace or inside?" }], ["u", { es: "Terraza", en: "Terrace" }], ["a", { es: "Reservado ✅", en: "Booked ✅" }]],
      panel: { t: { es: "Reservas de hoy", en: "Today's bookings" }, rows: [["13:30", "García · 2", "Web"], ["14:00", "Martín · 6", "WhatsApp"], ["21:00", "López · 4", { es: "Nueva", en: "New" }]] },
      h: { es: "Restaurantes y bares", en: "Restaurants and bars" },
      sub: { es: "Demo con «Sal y Brasa», un restaurante de ejemplo.", en: "Demo with “Sal y Brasa”, a sample restaurant." },
      ticks: [{ es: "Reservas por la web, el chat, WhatsApp y teléfono", en: "Bookings via website, chat, WhatsApp and phone" }, { es: "Mesa asignada según la zona y el tamaño del grupo", en: "Table assigned by area and party size" }, { es: "Alergias y celebraciones anotadas para cocina", en: "Allergies and celebrations noted for the kitchen" }, { es: "Los grupos grandes quedan pendientes de tu confirmación", en: "Large groups wait for your confirmation" }] },
    { id: "peluqueria", icon: "scissors", tab: { es: "Peluquería", en: "Hair salon" }, url: "raizpeluqueria.es",
      look: { bg: "#F7F3EF", ink: "#2a2420", hero: "linear-gradient(135deg,#1f1b19,#6b5a4e)", accent: "#B0765A" },
      label: { es: "Peluquería y barbería", en: "Hair & barber" }, heroT: { es: "Raíz", en: "Raíz" }, btn: { es: "Pedir cita", en: "Book now" },
      items: [[{ es: "Corte mujer", en: "Women's cut" }, "22 €"], [{ es: "Color", en: "Colour" }, "38 €"], [{ es: "Corte y barba", en: "Cut and beard" }, "18 €"]],
      chat: [["u", { es: "¿Cita mañana para corte?", en: "Haircut tomorrow?" }], ["a", { es: "10:30 con Laura o 17:00 con Marta", en: "10:30 with Laura or 5 pm with Marta" }], ["u", { es: "17:00", en: "5 pm" }], ["a", { es: "Confirmada ✅", en: "Confirmed ✅" }]],
      panel: { t: { es: "Agenda por profesional", en: "Schedule by stylist" }, rows: [["10:30", "Laura · Corte", "Web"], ["12:00", "Pablo · Barba", "WhatsApp"], ["17:00", "Marta · Color", { es: "Nueva", en: "New" }]] },
      h: { es: "Peluquerías y barberías", en: "Hair salons and barbers" },
      sub: { es: "Demo con «Raíz», una peluquería de ejemplo.", en: "Demo with “Raíz”, a sample hair salon." },
      ticks: [{ es: "Cita con el profesional que prefiera el cliente", en: "Booking with the stylist the customer prefers" }, { es: "Solo huecos libres de verdad de cada persona del equipo", en: "Only genuinely free slots for each team member" }, { es: "Cambios y cancelaciones sin llamar", en: "Changes and cancellations without calling" }, { es: "Agenda del día por profesional", en: "Daily schedule for each stylist" }] },
    { id: "clinica", icon: "leaf", tab: { es: "Clínica estética", en: "Beauty clinic" }, url: "nacarclinica.es",
      look: { bg: "#FBFAF6", ink: "#22302b", hero: "linear-gradient(135deg,#1d2a26,#5d7a6f)", accent: "#6B8F7F" },
      label: { es: "Medicina estética", en: "Aesthetic medicine" }, heroT: { es: "Nácar", en: "Nácar" }, btn: { es: "Pedir cita", en: "Book now" },
      items: [[{ es: "Higiene facial profunda", en: "Deep facial cleansing" }, "65 €"], [{ es: "Valoración inicial", en: "Initial consultation" }, "0 €"], [{ es: "Microblading", en: "Microblading" }, "190 €"]],
      chat: [["u", { es: "¿Hueco para limpieza facial?", en: "Slot for a facial?" }], ["a", { es: "Jueves 11:00 o viernes 18:30", en: "Thu 11 am or Fri 6:30 pm" }], ["u", { es: "Viernes", en: "Friday" }], ["a", { es: "Reservado ✅", en: "Booked ✅" }]],
      panel: { t: { es: "Citas y seguimientos", en: "Appointments and follow-ups" }, rows: [["11:00", "Ana · Valoración", "Web"], ["16:00", { es: "Revisión", en: "Check-up" }, { es: "Volver", en: "Recall" }], ["18:30", "Lucía · Facial", { es: "Nueva", en: "New" }]] },
      h: { es: "Centros de estética y clínicas", en: "Beauty centres and clinics" },
      sub: { es: "Demo con «Nácar», una clínica estética de ejemplo.", en: "Demo with “Nácar”, a sample aesthetic clinic." },
      ticks: [{ es: "Orienta a cada cliente hacia el tratamiento adecuado", en: "Guides each customer to the right treatment" }, { es: "Citas de valoración y de tratamiento", en: "Consultation and treatment appointments" }, { es: "En español y en inglés, para clientes internacionales", en: "In Spanish and English, for international customers" }, { es: "Seguimiento de quién tiene que volver", en: "Follow-up of who needs to come back" }] },
    { id: "taller", icon: "wrench", tab: { es: "Taller", en: "Garage" }, url: "talleresvulcano.es",
      look: { bg: "#F3F3F3", ink: "#1c1c1c", hero: "linear-gradient(135deg,#141414,#4a2a14)", accent: "#E8590C" },
      label: { es: "Mecánica y electricidad", en: "Mechanics & electrics" }, heroT: { es: "Talleres Vulcano", en: "Talleres Vulcano" }, btn: { es: "Pedir cita", en: "Book a visit" },
      items: [[{ es: "Cambio de aceite", en: "Oil change" }, { es: "desde 59 €", en: "from €59" }], [{ es: "Pastillas de freno", en: "Brake pads" }, { es: "desde 79 €", en: "from €79" }], [{ es: "Diagnosis", en: "Diagnostics" }, "35 €"]],
      chat: [["u", { es: "Ruido al frenar", en: "Noise when braking" }], ["a", { es: "¿Matrícula y modelo?", en: "Plate and model?" }], ["u", { es: "1234 KLM, León", en: "1234 KLM, León" }], ["a", { es: "Martes 9:00 ✅", en: "Tuesday 9 am ✅" }]],
      panel: { t: { es: "Agenda por mecánico", en: "Schedule by mechanic" }, rows: [["8:30", "Toyota · ITV", "Web"], ["9:00", "Seat León · Frenos", { es: "Nueva", en: "New" }], ["12:00", { es: "Coche listo", en: "Car ready" }, { es: "Avisar", en: "Notify" }]] },
      h: { es: "Talleres mecánicos", en: "Car garages" },
      sub: { es: "Demo con «Talleres Vulcano», un taller de ejemplo.", en: "Demo with “Talleres Vulcano”, a sample garage." },
      ticks: [{ es: "Recoge matrícula, modelo y qué le pasa al coche", en: "Collects plate, model and what's wrong with the car" }, { es: "Apunta los síntomas para el mecánico", en: "Notes the symptoms for the mechanic" }, { es: "Agenda de cada mecánico en el panel", en: "Each mechanic's schedule in the panel" }, { es: "Citas también de noche o en domingo", en: "Bookings at night or on Sundays too" }] }
  ];
  var demoCur = "restaurante";
  function renderDemoTabs() {
    $("#demoTabs").innerHTML = DEMOS.map(function (d) {
      return '<button type="button" role="tab" data-demo="' + d.id + '" aria-selected="' + (d.id === demoCur) + '">' + ic(d.icon) + "<span>" + esc(L(d.tab)) + "</span></button>";
    }).join("");
    $$("#demoTabs button").forEach(function (b) { b.addEventListener("click", function () { demoCur = b.dataset.demo; renderDemoTabs(); renderDemo(); }); });
  }
  function renderDemo() {
    var d = DEMOS.filter(function (x) { return x.id === demoCur; })[0];
    var lk = d.look;
    var html =
      '<div class="browser" style="--site-bg:' + lk.bg + ";--site-ink:" + lk.ink + ";--site-hero:" + lk.hero + ";--site-accent:" + lk.accent + '">' +
        '<div class="browser-bar"><i></i><i></i><i></i><span>' + esc(d.url) + "</span></div>" +
        '<div class="mock">' +
          '<div class="mock-site"><div class="mock-hero"><small>' + esc(L(d.label)) + "</small><b>" + esc(L(d.heroT)) + '</b><span class="mbtn">' + esc(L(d.btn)) + "</span></div>" +
            '<div class="mock-list">' + d.items.map(function (it) { return "<div><b>" + esc(L(it[0])) + "</b><span>" + esc(L(it[1])) + "</span></div>"; }).join("") + "</div></div>" +
          '<div class="mock-side"><div class="mock-chat">' + d.chat.map(function (m, i) { return '<span class="mc ' + m[0] + '" style="--i:' + i + '">' + esc(L(m[1])) + "</span>"; }).join("") + "</div>" +
            '<div class="mock-panel"><h4>' + esc(L(d.panel.t)) + "<span>● " + (lang === "en" ? "live" : "en directo") + "</span></h4>" +
              d.panel.rows.map(function (r) { var isNew = L(r[2]) === (lang === "en" ? "New" : "Nueva"); return '<div class="row' + (isNew ? " new" : "") + '"><b>' + esc(r[0]) + "</b><span>" + esc(L(r[1])) + "</span><em>" + esc(L(r[2])) + "</em></div>"; }).join("") +
            "</div></div>" +
        "</div>" +
      "</div>" +
      '<div class="demo-copy">' +
        "<h3>" + esc(L(d.h)) + '</h3><p class="demo-sub">' + esc(L(d.sub)) + "</p>" +
        '<ul class="ticks">' + d.ticks.map(function (t) { return "<li>" + esc(L(t)) + "</li>"; }).join("") + "</ul>" +
        '<div class="demo-ctas">' +
          '<button class="btn btn-green" type="button" data-quote="agente" data-preset-sector="' + d.id + '"><span>' + (lang === "en" ? "I want this for my business" : "Lo quiero en mi negocio") + "</span>" + ic("arrow") + "</button>" +
          (C.demos && C.demos[d.id] ? '<a class="btn btn-ghost" href="' + esc(C.demos[d.id]) + '" target="_blank" rel="noopener">' + ic("play") + "<span>" + (lang === "en" ? "Watch the video" : "Ver el vídeo") + "</span></a>" : "") +
        "</div>" +
      "</div>";
    $("#demo").innerHTML = html;
  }
  renderers.push(renderDemoTabs, renderDemo);

  /* ================= PREGUNTAS FRECUENTES ================= */
  var FAQ = [
    { q: { es: "¿Tengo que cambiar de número de teléfono?", en: "Do I need to change my phone number?" }, a: { es: "No. Tus clientes siguen llamando y escribiendo al mismo número y al mismo WhatsApp de siempre.", en: "No. Your customers keep calling and messaging the same number and WhatsApp as always." } },
    { q: { es: "¿Necesito saber de tecnología?", en: "Do I need to be good with technology?" }, a: { es: "Para nada. Nosotros lo configuramos todo, lo dejamos funcionando y te enseñamos a usar el panel en unos minutos.", en: "Not at all. We set everything up, leave it running and show you how to use the panel in a few minutes." } },
    { q: { es: "Ya tengo web. ¿Tengo que hacer una nueva?", en: "I already have a website. Do I need a new one?" }, a: { es: "No necesariamente. Podemos añadir el asistente y las reservas a tu web actual. Solo te proponemos una nueva si la tuya lo necesita.", en: "Not necessarily. We can add the assistant and bookings to your current website. We'll only suggest a new one if yours needs it." } },
    { q: { es: "¿En qué idiomas atiende el asistente?", en: "Which languages does the assistant speak?" }, a: { es: "En español y en inglés, ideal si tienes clientes internacionales o turistas.", en: "Spanish and English, ideal if you have international customers or tourists." } },
    { q: { es: "¿Puedo verlo funcionando antes de decidir?", en: "Can I see it working before deciding?" }, a: { es: "Sí. En una llamada de 15 minutos te enseñamos la demo de tu sector, sin compromiso.", en: "Yes. In a 15-minute call we show you the demo for your sector, with no commitment." } },
    { q: { es: "¿Cuánto cuesta?", en: "How much does it cost?" }, a: { es: "Depende de lo que necesites: solo la web, el asistente, el panel o todo junto. Cuéntanoslo en «Consultar precio» y te enviamos una propuesta clara, sin compromiso.", en: "It depends on what you need: just the website, the assistant, the panel or everything together. Tell us in “Get a price” and we'll send you a clear, no-commitment proposal." } }
  ];
  var openQ = 0;
  function renderFaq() {
    $("#faqList").innerHTML = FAQ.map(function (f, i) {
      var o = i === openQ;
      return '<div class="qa' + (o ? " open" : "") + '"><button type="button" aria-expanded="' + o + '" aria-controls="qa' + i + '" id="qb' + i + '"><span>' + esc(L(f.q)) + "</span>" + ic("plus") + '</button><div class="qa-body" id="qa' + i + '" role="region" aria-labelledby="qb' + i + '"><div><p>' + esc(L(f.a)) + "</p></div></div></div>";
    }).join("");
    $$("#faqList .qa button").forEach(function (b, i) {
      b.addEventListener("click", function () {
        openQ = openQ === i ? -1 : i;
        $$("#faqList .qa").forEach(function (q, k) { q.classList.toggle("open", k === openQ); q.firstChild.setAttribute("aria-expanded", String(k === openQ)); });
      });
    });
  }
  renderers.push(renderFaq);

  /* ================= LUZ QUE SIGUE AL RATÓN EN LOS SERVICIOS ================= */
  $$(".service").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ================= FORMULARIO «CONSULTAR PRECIO» ================= */
  var modal = $("#quote"), form = $("#quoteForm"), done = $("#qDone"), step = 1, lastFocus = null;
  var T = {
    e1: { es: "Elige al menos una opción.", en: "Choose at least one option." },
    e2: { es: "Dinos el nombre de tu negocio.", en: "Tell us the name of your business." },
    eName: { es: "Escribe tu nombre.", en: "Please enter your name." },
    ePhone: { es: "Escribe un teléfono válido.", en: "Please enter a valid phone number." },
    eMail: { es: "Ese email no parece correcto.", en: "That email doesn't look right." },
    ePriv: { es: "Necesitamos que aceptes la política de privacidad.", en: "Please accept the privacy policy." },
    sending: { es: "Enviando…", en: "Sending…" },
    thanks: { es: "¡Gracias, {n}!", en: "Thank you, {n}!" }
  };
  var PRESET = { web: "svc-web", agente: "svc-agente", panel: "svc-panel", pack: "svc-pack" };
  var SECTOR_PRESET = { restaurante: "Restaurante o bar", peluqueria: "Peluquería o barbería", clinica: "Centro de estética o clínica", taller: "Taller" };

  function showStep(n) {
    step = n;
    $$(".q-step", form).forEach(function (f) { f.hidden = Number(f.dataset.step) !== n; });
    $$(".q-steps span").forEach(function (s, i) { s.classList.toggle("on", i < n); });
    $("#qBack").hidden = n === 1;
    $("#qNext").hidden = n === 3;
    $("#qSend").hidden = n !== 3;
    $$(".q-error").forEach(function (e) { e.textContent = ""; });
    var first = $(".q-step:not([hidden]) input:not([type=hidden]), .q-step:not([hidden]) select", form);
    if (first && !("ontouchstart" in window)) setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
    $(".modal-box").scrollTop = 0;
  }
  function openQuote(svc, sector) {
    lastFocus = document.activeElement;
    if (!done.hidden) { form.reset(); done.hidden = true; form.hidden = false; $(".q-head").hidden = false; }
    if (svc && PRESET[svc]) $("#" + PRESET[svc]).checked = true;
    if (sector && SECTOR_PRESET[sector]) $("#q-sector").value = SECTOR_PRESET[sector];
    modal.hidden = false; document.body.classList.add("modal-open");
    showStep(1);
  }
  function closeQuote() {
    modal.hidden = true; document.body.classList.remove("modal-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-quote]");
    if (b) { e.preventDefault(); openQuote(b.getAttribute("data-quote"), b.getAttribute("data-preset-sector")); return; }
    if (e.target.closest("[data-close]") && !modal.hidden) closeQuote();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (!modal.hidden) closeQuote(); else closeNav(); }
    if (e.key === "Tab" && !modal.hidden) {
      var f = $$("button:not([hidden]), a[href], input:not(.hp input), select, textarea", $(".modal-box")).filter(function (el) { return el.offsetParent !== null && !el.closest("[hidden]"); });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  function mark(el, bad) { el.classList.toggle("invalid", bad); if (bad) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); }
  function validate(n) {
    if (n === 1) {
      var any = $$("#svcChoices input:checked").length > 0;
      $("#err1").textContent = any ? "" : L(T.e1);
      return any;
    }
    if (n === 2) {
      var neg = $("#q-negocio"), ok = neg.value.trim().length > 1;
      mark(neg, !ok); $("#err2").textContent = ok ? "" : L(T.e2);
      if (!ok) neg.focus();
      return ok;
    }
    var nom = $("#q-nombre"), tel = $("#q-telefono"), mail = $("#q-email"), priv = $("#q-privacidad"), msg = "";
    var okN = nom.value.trim().length > 1, okT = tel.value.replace(/\D/g, "").length >= 9, okM = !mail.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail.value.trim());
    mark(nom, !okN); mark(tel, !okT); mark(mail, !okM);
    if (!okN) msg = L(T.eName); else if (!okT) msg = L(T.ePhone); else if (!okM) msg = L(T.eMail); else if (!priv.checked) msg = L(T.ePriv);
    $("#err3").textContent = msg;
    var firstBad = !okN ? nom : !okT ? tel : !okM ? mail : !priv.checked ? priv : null;
    if (firstBad) firstBad.focus();
    return !msg;
  }
  $$("input", form).forEach(function (i) { i.addEventListener("input", function () { if (i.classList.contains("invalid")) mark(i, false); }); });
  $("#qNext").addEventListener("click", function () { if (validate(step)) showStep(step + 1); });
  $("#qBack").addEventListener("click", function () { showStep(step - 1); });
  form.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && step < 3) { e.preventDefault(); $("#qNext").click(); }
  });

  function collect() {
    var vals = function (name) { return $$("input[name=" + name + "]:checked", form).map(function (i) { return i.value; }); };
    var now = new Date();
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    return {
      fecha: pad(now.getDate()) + "/" + pad(now.getMonth() + 1) + "/" + now.getFullYear() + " " + pad(now.getHours()) + ":" + pad(now.getMinutes()),
      idioma: lang,
      servicios: vals("servicios").join(", "),
      sector: $("#q-sector").value,
      negocio: $("#q-negocio").value.trim(),
      ciudad: $("#q-ciudad").value.trim(),
      tieneWeb: vals("tieneWeb").join(""),
      enlace: $("#q-enlace").value.trim(),
      canalActual: vals("canalActual").join(", "),
      nombre: $("#q-nombre").value.trim(),
      telefono: $("#q-telefono").value.trim(),
      email: $("#q-email").value.trim(),
      preferencia: vals("preferencia").join(""),
      horario: vals("horario").join(""),
      mensaje: $("#q-mensaje").value.trim(),
      pagina: location.href.split("#")[0]
    };
  }
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error("timeout")); }, ms); })]); }
  // 1) Google Apps Script (u otro destino) configurado en js/config.js
  function sendEndpoint(data) {
    if (!C.formEndpoint) return Promise.reject(new Error("sin destino"));
    return withTimeout(fetch(C.formEndpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) }), 12000);
  }
  // 2) Base de datos de la página cuando se ve publicada en Claude
  function sendClaudeDb(data) {
    if (!window.claude || !window.claude.use) return Promise.reject(new Error("sin db"));
    return withTimeout(window.claude.use("db"), 6000).then(function (db) {
      if (!db) throw new Error("sin db");
      var id = Date.now() + "-" + Math.random().toString(36).slice(2, 8);
      return withTimeout(db.doc("consultas/" + id).set(data), 8000);
    });
  }
  function sendDemo(data) {
    try { var k = "synapta-consultas", arr = JSON.parse(localStorage.getItem(k) || "[]"); arr.push(data); localStorage.setItem(k, JSON.stringify(arr)); } catch (e) {}
    if (window.console) console.info("[Synapta] Consulta en modo demostración (configura formEndpoint en js/config.js):", data);
    return Promise.resolve("demo");
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate(3)) return;
    var data = collect();
    var btn = $("#qSend"), lbl = btn.querySelector("span"), old = lbl.innerHTML;
    btn.disabled = true; lbl.textContent = L(T.sending);
    var spam = $("#q-hp").value.trim() !== "";
    var p = spam ? Promise.resolve("ok") : sendEndpoint(data).then(function () { return "ok"; })
      .catch(function () { return sendClaudeDb(data).then(function () { return "ok"; }); })
      .catch(function () { return sendDemo(data); });
    p.then(function (how) {
      btn.disabled = false; lbl.innerHTML = old;
      form.hidden = true; $(".q-head").hidden = true; done.hidden = false;
      var first = data.nombre.split(" ")[0];
      $("#doneTitle").textContent = L(T.thanks).replace("{n}", first);
      $("#demoNote").hidden = how !== "demo";
      $(".modal-box").scrollTop = 0;
      setTimeout(function () { var b = $("#qDone .btn-green"); if (b) b.focus(); }, 80);
      form.reset();
    });
  });

  /* ================= DATOS DE CONTACTO DESDE config.js ================= */
  (function contact() {
    var ph = C.phones || [];
    if (ph[0]) { $("#cPhone1").href = "tel:+34" + ph[0].replace(/\s/g, ""); $("#cPhone1 strong").textContent = ph[0]; }
    if (ph[1]) { $("#cPhone2").href = "tel:+34" + ph[1].replace(/\s/g, ""); $("#cPhone2 strong").textContent = ph[1]; }
    if (C.whatsapp) $$("a[href^='https://wa.me/']").forEach(function (a) { a.href = "https://wa.me/" + C.whatsapp; });
    if (C.email) { $("#cMail").href = "mailto:" + C.email; $("#cMail strong").textContent = C.email; }
    $$(".js-year").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  })();

  /* ================= ARRANQUE ================= */
  applyLang();
  setupReveal();
})();
