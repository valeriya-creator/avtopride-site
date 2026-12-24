// ============================================================
// snow.js - новогодний режим сайта «АвтоПрайд».
// Кнопка-снежинка (правый нижний угол) включает и выключает сразу
// всё праздничное: падающий снег, красно-золотую палитру, узор
// из снежинок на фоне и украшения. Вид оформления описан в
// css/style.css (блок «НОВОГОДНИЙ РЕЖИМ», класс «ny» на <html>).
// Состояние хранится в localStorage («av-snow»).
// При prefers-reduced-motion режим по умолчанию выключен.
// ------------------------------------------------------------
// Замена фирменных знаков: в новогоднем режиме эмблема в шапке
// и значок во вкладке браузера меняются на файлы
// emblem-new-year.svg, а в подвале появляется широкий логотип
// logo-new-year.svg. Обычные знаки возвращаются при выключении.
// ============================================================
(function () {
    var KEY = "av-snow";
    var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    // По умолчанию режим включён (декабрь). Если нужно, чтобы сайт всегда
    // открывался в обычном виде, замените строку ниже на:
    // var enabled = saved !== null ? saved === "on" : false;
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
    document.body.appendChild(btn);

    // Включение и выключение праздничного оформления (класс на <html>)
    function applyMode(on) {
        document.documentElement.classList.toggle("ny", on);
    }

    // ---------- Замена логотипа, эмблемы и значка вкладки ----------
    var origLogoSvg = null;   // исходная эмблема в шапке (inline SVG)
    var origFavicon = null;   // исходный значок вкладки

    function applyBrand(on) {
        // 1. Эмблема в шапке: inline SVG меняется на новогоднюю эмблему
        var logo = document.querySelector("a.logo");
        if (logo) {
            var svg = logo.querySelector("svg");
            var img = logo.querySelector("img.logo-ny-img");
            if (on) {
                if (svg) {
                    origLogoSvg = svg;
                    var nyImg = document.createElement("img");
                    nyImg.className = "logo-ny-img";
                    nyImg.src = "emblem-new-year.svg";
                    nyImg.alt = "";
                    nyImg.width = 36;
                    nyImg.height = 36;
                    // Если файла нет (не загружен на GitHub) - вернём обычную эмблему
                    nyImg.addEventListener("error", function () { applyBrand(false); });
                    svg.replaceWith(nyImg);
                }
            } else if (!svg && origLogoSvg && img) {
                img.replaceWith(origLogoSvg);
            }
        }

        // 2. Значок во вкладке браузера (favicon)
        var icon = document.querySelector('link[rel="icon"]');
        if (icon) {
            if (!origFavicon) origFavicon = icon.getAttribute("href");
            icon.setAttribute("href", on ? "emblem-new-year.svg" : origFavicon);
        }

        // 3. Широкий новогодний логотип в подвале
        var footer = document.querySelector("footer");
        if (footer) {
            var footLogo = footer.querySelector(".ny-footer-logo");
            if (on && !footLogo) {
                var fImg = document.createElement("img");
                fImg.className = "ny-footer-logo";
                fImg.src = "logo-new-year.svg";
                fImg.alt = "Новогодний логотип АвтоПрайд";
                fImg.addEventListener("error", function () { fImg.remove(); });
                footer.insertBefore(fImg, footer.firstChild);
            } else if (!on && footLogo) {
                footLogo.remove();
            }
        }
    }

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
        // Белый снег на тёмной теме, золотый - в светлой новогодней,
        // сине-серый - в обычной светлой (иначе не виден на белом фоне)
        var root = document.documentElement;
        var dark = root.getAttribute("data-theme") === "dark";
        var ny = root.classList.contains("ny");
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = dark ? "rgba(255,255,255,.9)" : (ny ? "rgba(197,150,60,.6)" : "rgba(90,130,180,.45)");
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

    function label(on) {
        return on ? "Выключить новогодний режим" : "Включить новогодний режим";
    }

    function apply(on) {
        applyMode(on);
        applyBrand(on);
        btn.setAttribute("aria-pressed", String(on));
        btn.title = label(on);
        btn.setAttribute("aria-label", label(on));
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
