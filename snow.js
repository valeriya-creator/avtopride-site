// ============================================================
// snow.js - падающий снег в честь Нового года.
// Холст поверх страницы (pointer-events: none), кнопка вкл/выкл,
// состояние хранится в localStorage («av-snow»).
// При prefers-reduced-motion снег по умолчанию выключен.
// ============================================================
(function () {
    var KEY = "av-snow";
    var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    // По умолчанию снег включён (декабрь), но не для тех, кто просил меньше анимаций
    var enabled = saved !== null ? saved === "on" : !reduced;

    var canvas = document.createElement("canvas");
    canvas.id = "snow-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var flakes = [], raf = null, W = 0, H = 0;

    var btn = document.createElement("button");
    btn.id = "snow-toggle";
    btn.type = "button";
    btn.innerHTML = "&#10052;"; // снежинка
    btn.setAttribute("aria-pressed", String(enabled));
    btn.title = enabled ? "Выключить снег" : "Включить снег";
    document.body.appendChild(btn);

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    // Количество хлопьев зависит от площади экрана: телефон - меньше, монитор - больше
    function makeFlakes() {
        flakes = [];
        var n = Math.max(20, Math.min(150, Math.round(W * H / 14000)));
        for (var i = 0; i < n; i++) {
            flakes.push({
                x: Math.random() * W,
                y: Math.random() * H,
                r: 1 + Math.random() * 2.4,
                v: 0.5 + Math.random() * 1.5,
                sway: Math.random() * 2 - 1,
                ph: Math.random() * 6.28
            });
        }
    }

    function tick() {
        // Белый снег на тёмной теме, сине-серый - на светлой (иначе не виден на белом фоне)
        var dark = document.documentElement.getAttribute("data-theme") === "dark";
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = dark ? "rgba(255,255,255,.9)" : "rgba(90,130,180,.45)";
        for (var i = 0; i < flakes.length; i++) {
            var f = flakes[i];
            f.ph += 0.008 + f.r * 0.002;
            f.y += f.v;
            f.x += Math.sin(f.ph) * 0.5 + f.sway * 0.2;
            if (f.y > H + 4) { f.y = -6; f.x = Math.random() * W; }
            if (f.x > W + 4) f.x = -4; else if (f.x < -4) f.x = W + 4;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, 6.28);
            ctx.fill();
        }
        raf = requestAnimationFrame(tick);
    }

    function stop() {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        ctx.clearRect(0, 0, W, H);
    }

    function apply(on) {
        btn.setAttribute("aria-pressed", String(on));
        btn.title = on ? "Выключить снег" : "Включить снег";
        btn.classList.toggle("off", !on);
        if (on) {
            resize();
            makeFlakes();
            if (!raf) tick();
        } else {
            stop();
        }
    }

    btn.addEventListener("click", function () {
        enabled = !enabled;
        try { localStorage.setItem(KEY, enabled ? "on" : "off"); } catch (e) {}
        apply(enabled);
    });

    window.addEventListener("resize", function () {
        if (enabled) { resize(); makeFlakes(); }
    });

    // Не тратим батарею, когда вкладка не видна
    document.addEventListener("visibilitychange", function () {
        if (!enabled) return;
        if (document.hidden) stop(); else if (!raf) tick();
    });

    apply(enabled);
})();
