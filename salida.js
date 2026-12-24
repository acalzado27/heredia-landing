/* Ventana de salida (H&C Flip Academy)
   Sale una sola vez cada 3 días, nunca antes de 2 minutos y medio en la página, cuando la persona se va sin registrarse:
   - PC: el ratón sale por arriba de la ventana (hacia las pestañas o la X).
   - Celular: sube rápido después de haber bajado, o lleva 3 minutos en la página sin llenar nada.
   Nunca sale si ya se registró, si está llenando el formulario o si el formulario está en pantalla.
   Uso: <script src="salida.js" data-modo="curso|clase" data-form="URL de dariboo" data-wa="14847940719" defer></script> */
/* 15-dic (pedido de Andrea): al registrarse, la persona pasa sola al WhatsApp de la administración.
   window.hcIrWhatsApp(url, caja): pone en «caja» una cuenta atrás de 5 s con «Quedarme aquí» y luego abre el chat
   en la misma pestaña (abrirlo en otra la bloquea el navegador porque ya no viene de un clic).
   Se cancela si la persona toca algo con data-quedarse (descargar la calculadora, ver la grabación…). */
(function () {
  "use strict";
  if (!document.getElementById("hc-redir-css")) {
    var st = document.createElement("style"); st.id = "hc-redir-css";
    st.textContent = ".hc-redir{margin:14px auto 0;font-size:14px;line-height:1.45;opacity:.85;max-width:420px}" +
      ".hc-redir b{font-variant-numeric:tabular-nums}" +
      ".hc-redir button{background:none;border:0;padding:4px 2px;margin-left:6px;color:inherit;font:inherit;font-weight:600;text-decoration:underline;cursor:pointer}";
    document.head.appendChild(st);
  }
  window.hcIrWhatsApp = function (url, caja, seg) {
    seg = seg || 5;
    var p = document.createElement("p"); p.className = "hc-redir"; p.setAttribute("aria-live", "polite");
    p.innerHTML = 'Te llevamos al WhatsApp de la administración en <b></b> s… <button type="button">Quedarme aquí</button>';
    var ref = caja && caja.querySelector("[data-redir-antes]");
    if (ref) caja.insertBefore(p, ref); else (caja || document.body).appendChild(p);
    var b = p.querySelector("b"), t = null, n = seg;
    var parar = function (msg) { clearInterval(t); t = null; p.textContent = msg || "Cuando quieras, toca el botón de WhatsApp para escribirnos."; };
    b.textContent = n;
    p.querySelector("button").addEventListener("click", function () { parar(); });
    if (caja) caja.querySelectorAll("[data-quedarse]").forEach(function (el) { el.addEventListener("click", function () { if (t) parar(); }); });
    t = setInterval(function () {
      n -= 1; b.textContent = Math.max(n, 0);
      if (n <= 0) { clearInterval(t); t = null; p.textContent = "Abriendo WhatsApp…"; location.href = url; }
    }, 1000);
    return parar;
  };
})();

/* 24-dic: copia de cada registro en la hoja de Google «Registros web – H&C Flip Academy».
   Va después de que dariboo lo guarda y nunca frena a la persona: si la hoja falla, el registro sigue en dariboo. */
window.hcHoja = function (d) {
  try {
    fetch("https://script.google.com/macros/s/AKfycbw1ijuIfKVc-JqA5wB5U-07j9XfRg5OGhkx3vZ3aBzaB13jvR8-Wc_Qhmzzc53KzeVm/exec", { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) }).catch(function () {});
  } catch (e) {}
};

(function () {
  "use strict";
  var me = document.currentScript;
  var modo = (me && me.dataset.modo) || "clase";
  var FORM = (me && me.dataset.form) || "https://dariboo.app/api/public/form/Y9U71_Jh-ybw";
  var WA = (me && me.dataset.wa) || "14847940719";
  var CLASE = (me && me.dataset.clase) || "clase-gratis/";
  var DESCARGA = (me && me.dataset.descarga) || "";
  var DIAS = 3, ARMAR_MS = 150000, CEL_MS = 180000;  /* 14-dic: antes 10 s y 50 s; molestaba al entrar */
  var KEY = "hff_salida", OK = "hff_ok";

  var T = modo === "curso" ? {
    kick: "Antes de irte",
    title: "¿Te quedan dudas del taller?",
    text: "Déjanos tu WhatsApp y nuestro equipo te escribe para resolverlas. Sin compromiso.",
    btn: "Que me escriban",
    alt: '<a class="hs-alt" href="' + CLASE + '">Prefiero empezar por la clase gratis →</a>',
    msg: "TALLER – pidió que le escriban (ventana de salida)",
    ev: "Contact",
    wa: "Hola, quiero información del taller de Fix and Flip de H&C Flip Academy."
  } : {
    kick: "Antes de irte",
    title: "Tu cupo en la clase gratis está a un paso",
    text: "Déjanos tu nombre y tu WhatsApp. Te mandamos la fecha y el enlace de Zoom, y te llevas al instante tu regalo: la calculadora de Fix & Flip en Excel.",
    btn: "Reservar mi cupo gratis",
    alt: "",
    msg: "Clase gratis Fix & Flip – registro rápido (ventana de salida: solo nombre y WhatsApp)",
    ev: "Lead",
    wa: "Hola, me registré en la clase gratis de Fix and Flip."
  };

  function guardado(k) { try { return Number(localStorage.getItem(k) || 0); } catch (e) { return 0; } }
  function guardar(k) { try { localStorage.setItem(k, String(Date.now())); } catch (e) {} }
  var PRUEBA = /[?&]ventana=1/.test(location.search);
  if (!PRUEBA && (guardado(OK) || Date.now() - guardado(KEY) < DIAS * 864e5)) return;

  var css = ".hs-fondo{position:fixed;inset:0;z-index:60;background:rgba(3,3,3,.8);display:grid;place-items:center;padding:18px;opacity:0;transition:opacity .2s}" +
    ".hs-fondo.on{opacity:1}" +
    ".hs-caja{position:relative;width:min(100%,460px);background:#111111;color:#f2efe8;border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:30px 26px 24px;box-shadow:0 30px 80px rgba(0,0,0,.55);font:16px/1.55 Inter,system-ui,sans-serif;transform:translateY(12px);transition:transform .25s}" +
    ".hs-fondo.on .hs-caja{transform:none}" +
    ".hs-caja::before{content:'';position:absolute;left:22px;right:22px;top:0;height:4px;background:#d4a548;border-radius:0 0 4px 4px}" +
    ".hs-x{position:absolute;right:10px;top:10px;width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:#b0aa9e;font-size:26px;line-height:1;cursor:pointer}" +
    ".hs-x:hover{background:rgba(255,255,255,.08);color:#fff}" +
    ".hs-kick{display:flex;align-items:center;gap:10px;font:600 12px Poppins,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#e8c06a}" +
    ".hs-kick::before{content:'';width:20px;height:2px;background:#d4a548}" +
    ".hs-caja h2{text-transform:none;font:700 24px/1.15 Poppins,Inter,sans-serif;margin:10px 0 8px;letter-spacing:-.01em;color:#fff}" +
    ".hs-caja p{margin:0;color:#ccc6ba;font-size:15px}" +
    ".hs-caja label{display:block;font-weight:600;font-size:13.5px;margin:14px 0 6px;color:#e5e1d8}" +
    ".hs-caja input,.hs-caja select{width:100%;min-height:48px;padding:10px 12px;border:1.5px solid rgba(255,255,255,.18);border-radius:10px;background:#080808;color:#fff;font:16px Inter,sans-serif}" +
    ".hs-caja input:focus,.hs-caja select:focus{outline:3px solid #f0d08a;outline-offset:1px;border-color:#d4a548}" +
    ".hs-tel{display:grid;grid-template-columns:104px minmax(0,1fr);gap:8px}" +
    ".hs-btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;margin-top:18px;border:0;border-radius:10px;background:#d4a548;color:#111;font:600 16px Poppins,sans-serif;cursor:pointer;text-decoration:none}" +
    ".hs-btn:hover{background:#e8c06a}.hs-btn[disabled]{opacity:.7;cursor:wait}" +
    ".hs-btn.wa{background:#1f9d55;color:#fff}.hs-btn.wa:hover{background:#178246}.hs-dl+.hs-btn.wa{margin-top:10px;background:transparent;border:1.5px solid rgba(255,255,255,.3)}.hs-dl+.hs-btn.wa:hover{border-color:#1f9d55;background:rgba(31,157,85,.12)}" +
    ".hs-err{color:#ff9a8a;font-size:13.5px;min-height:0;margin-top:8px}" +
    ".hs-fine{font-size:12px!important;color:#9a9488!important;margin-top:12px!important;line-height:1.45}" +
    ".hs-pie{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px}" +
    ".hs-alt{color:#f0d08a;font-weight:600;font-size:14px;text-decoration:none}.hs-alt:hover{text-decoration:underline}" +
    ".hs-no{border:0;background:none;color:#9a9488;font-size:14px;cursor:pointer;padding:8px 0;text-decoration:underline}" +
    ".hs-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}" +
    "@media(max-width:600px){.hs-fondo{place-items:end center;padding:0}.hs-caja{width:100%;border-radius:20px 20px 0 0;padding:28px 20px calc(20px + env(safe-area-inset-bottom));transform:translateY(40px)}.hs-caja h2{font-size:22px}}" +
    "@media (prefers-reduced-motion:reduce){.hs-fondo,.hs-caja{transition:none}}";

  var abierta = false, armada = false, ultimoFoco = null, raiz = null;

  function enFormulario() {
    var a = document.activeElement;
    if (a && a.closest && a.closest("form") && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) return true;
    var f = document.getElementById("f");
    if (!f) return false;
    var r = f.getBoundingClientRect();
    return r.top < innerHeight * 0.8 && r.bottom > innerHeight * 0.2;
  }
  function yaRegistrado() {
    if (guardado(OK) && !PRUEBA) return true;
    var s = document.getElementById("registro") || document.getElementById("hoja");
    return !!(s && /\bok\b/.test(s.className));
  }

  function abrir() {
    if (abierta || !armada || yaRegistrado() || enFormulario()) return;
    abierta = true; guardar(KEY);
    ultimoFoco = document.activeElement;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    raiz = document.createElement("div");
    raiz.className = "hs-fondo";
    raiz.innerHTML =
      '<div class="hs-caja" role="dialog" aria-modal="true" aria-labelledby="hs-t" aria-describedby="hs-d">' +
        '<button class="hs-x" type="button" aria-label="Cerrar">×</button>' +
        '<div class="hs-paso1">' +
          '<span class="hs-kick">' + T.kick + '</span>' +
          '<h2 id="hs-t">' + T.title + '</h2>' +
          '<p id="hs-d">' + T.text + '</p>' +
          '<form novalidate>' +
            '<label for="hs-n">Nombre</label><input id="hs-n" autocomplete="name" required>' +
            '<label for="hs-w">WhatsApp</label>' +
            '<div class="hs-tel"><select id="hs-p" aria-label="Código de país"><option value="+1">🇺🇸 +1</option><option value="+1">🇵🇷 +1</option><option value="+1">🇩🇴 +1</option><option value="+52">🇲🇽 +52</option><option value="+57">🇨🇴 +57</option><option value="+503">🇸🇻 +503</option><option value="+502">🇬🇹 +502</option><option value="+504">🇭🇳 +504</option></select>' +
            '<input id="hs-w" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="(484) 000-0000" required></div>' +
            '<div class="hs-hp" aria-hidden="true"><input id="hs-hp" tabindex="-1" autocomplete="off"></div>' +
            '<p class="hs-err" id="hs-e" role="alert"></p>' +
            '<button class="hs-btn" type="submit">' + T.btn + '</button>' +
            '<p class="hs-fine">Al enviar aceptas que te escribamos por WhatsApp, texto y correo sobre la clase y el taller. Te das de baja cuando quieras respondiendo BAJA.</p>' +
          '</form>' +
          '<div class="hs-pie">' + T.alt + '<button class="hs-no" type="button">No, gracias</button></div>' +
        '</div>' +
        '<div class="hs-paso2" hidden role="status" aria-live="polite">' +
          '<span class="hs-kick">Listo</span>' +
          '<h2 class="hs-gracias"></h2>' +
          (DESCARGA ? '<p>Tu cupo quedó registrado. Aquí tienes tu regalo; la fecha y el enlace de Zoom te llegan por WhatsApp.</p>' +
            '<a class="hs-btn hs-dl" href="' + DESCARGA + '" download>Descargar la calculadora (Excel)</a>'
          : '<p>Te escribimos por WhatsApp muy pronto. Si quieres adelantarte, escríbenos tú.</p>') +
          '<a class="hs-btn wa hs-wa" target="_blank" rel="noopener">Escribir por WhatsApp</a>' +
          '<div class="hs-pie" data-redir-antes><span></span><button class="hs-no" type="button" data-quedarse>Cerrar</button></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(raiz);
    requestAnimationFrame(function () { raiz.classList.add("on"); });
    var q = function (s) { return raiz.querySelector(s); };
    if (matchMedia("(pointer: fine)").matches) q("#hs-n").focus({ preventScroll: true });  /* en celular no abre el teclado solo */
    raiz.addEventListener("click", function (e) { if (e.target === raiz || e.target.closest(".hs-x") || e.target.closest(".hs-no")) cerrar(); });
    document.addEventListener("keydown", teclas);
    q("form").addEventListener("submit", enviar);
    track("VentanaSalida", true);
  }

  function teclas(e) {
    if (!abierta) return;
    if (e.key === "Escape") { cerrar(); return; }
    if (e.key !== "Tab") return;
    var f = [].filter.call(raiz.querySelectorAll("button,a[href],input,select"), function (el) { return el.offsetParent !== null && el.tabIndex !== -1; });
    if (!f.length) return;
    var i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }

  function cerrar() {
    if (!raiz) return;
    raiz.classList.remove("on");
    document.removeEventListener("keydown", teclas);
    var r = raiz; setTimeout(function () { r.remove(); }, 220);
    abierta = false;
    if (ultimoFoco && ultimoFoco.focus) try { ultimoFoco.focus({ preventScroll: true }); } catch (e) {}
  }

  function track(ev, custom) { try { if (window.fbq) window.fbq(custom ? "trackCustom" : "track", ev); } catch (e) {} }

  function enviar(e) {
    e.preventDefault();
    var q = function (s) { return raiz.querySelector(s); };
    var nombre = q("#hs-n").value.trim(), pais = q("#hs-p").value, num = q("#hs-w").value.replace(/[^\d]/g, ""), err = q("#hs-e");
    err.textContent = "";
    if (nombre.length < 2) { err.textContent = "Escribe tu nombre."; q("#hs-n").focus(); return; }
    if (num.length < (pais === "+1" ? 10 : 8)) { err.textContent = "Revisa tu número de WhatsApp."; q("#hs-w").focus(); return; }
    var btn = q(".hs-btn"); btn.disabled = true; btn.textContent = "Enviando…";
    var qs = new URLSearchParams(location.search);
    var origen = [qs.get("utm_source") || "directo", qs.get("utm_campaign") && "campaña " + qs.get("utm_campaign"), qs.get("utm_content") && "anuncio " + qs.get("utm_content")].filter(Boolean).join(" · ");
    var message = [T.msg, "Acepta mensajes por WhatsApp, texto y correo: sí", "Origen: " + origen, "Página: " + location.origin + location.pathname].join("\n");
    fetch(FORM, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers: { name: nombre, phone: pais + " " + num, email: "", message: message }, website: q("#hs-hp").value }) })
      .then(function (r) { if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw new Error(j.error || "No pudimos enviar tus datos."); }); })
      .then(function () {
        guardar(OK); track(T.ev);
        window.hcHoja({ nombre: nombre, whatsapp: pais + " " + num, interes: modo === "curso" ? "Taller (registro rápido)" : "Clase gratis (registro rápido)", detalle: "Ventana de salida", origen: origen, website: q("#hs-hp").value });
        q(".hs-paso1").hidden = true; q(".hs-paso2").hidden = false;
        q(".hs-gracias").textContent = "¡Gracias, " + nombre.split(" ")[0] + "!";
        var waUrl = "https://wa.me/" + WA + "?text=" + encodeURIComponent(T.wa + " Soy " + nombre + ".");
        q(".hs-wa").href = waUrl;
        var dl = q(".hs-dl");
        if (dl) { dl.setAttribute("data-quedarse", ""); dl.addEventListener("click", function () { track("DescargaCalculadora", true); }); }
        (dl || q(".hs-wa")).focus({ preventScroll: true });
        window.hcIrWhatsApp(waUrl, q(".hs-paso2"));
      })
      .catch(function (x) {
        btn.disabled = false; btn.textContent = T.btn;
        err.textContent = x && x.message && !/fetch|network/i.test(x.message) ? x.message : "No pudimos enviar tus datos. Revisa tu conexión e inténtalo otra vez.";
      });
  }

  /* disparadores */
  setTimeout(function () { armada = true; }, ARMAR_MS);
  var fino = matchMedia("(pointer: fine)").matches;
  if (fino) {
    document.addEventListener("mouseout", function (e) { if (!e.relatedTarget && e.clientY <= 4) abrir(); });
  } else {
    var maxY = 0, lastY = scrollY, lastT = Date.now();
    addEventListener("scroll", function () {
      var y = scrollY, t = Date.now();
      maxY = Math.max(maxY, y);
      var bajo = maxY > Math.min(innerHeight * 1.5, document.documentElement.scrollHeight * 0.3);
      if (bajo && lastY - y > innerHeight * 0.35 && t - lastT < 450) abrir();
      if (t - lastT > 120) { lastY = y; lastT = t; }
    }, { passive: true });
    setTimeout(abrir, CEL_MS);
  }
  /* si se registra por el formulario principal, no vuelve a salir */
  document.addEventListener("submit", function () { setTimeout(function () { if (yaRegistrado()) guardar(OK); }, 4000); }, true);
  /* prueba manual: ?ventana=1 la abre a los 2 s */
  if (PRUEBA) setTimeout(function () { armada = true; abrir(); }, 2000);
})();
