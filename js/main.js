// ============================================================
// main.js - вся интерактивность сайта «АвтоПрайд».
// Функции: мобильное меню, карточки авто, фильтры каталога,
// страница карточки авто, проверка форм и сохранение заявок,
// личный кабинет: регистрация, вход, избранное, мои записи.
// Новогодний баннер: таймер до Нового года (День 9).
// ============================================================

// ---------- Мобильное меню (бургер) ----------
// Панель выпадает под шапкой; закрывается по ссылке, Escape и щелчку мимо меню
function initMenu() {
    const burger = document.getElementById("burger");
    const nav = document.querySelector("header nav");
    const menu = document.getElementById("menu");
    if (!burger || !nav || !menu) return;

    function setMenu(open) {
        nav.classList.toggle("open", open);
        burger.setAttribute("aria-expanded", String(open));
        burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
        burger.innerHTML = open ? "&#10005;" : "&#9776;"; // крестик вместо трёх полосок
    }

    burger.addEventListener("click", function () {
        setMenu(!nav.classList.contains("open"));
    });
    // После перехода по ссылке меню закрывается, чтобы не закрывать контент на телефоне
    menu.addEventListener("click", function (e) {
        if (e.target.tagName === "A") setMenu(false);
    });
    document.addEventListener("click", function (e) {
        if (nav.classList.contains("open") && !nav.contains(e.target) && !burger.contains(e.target)) {
            setMenu(false);
        }
    });
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") setMenu(false);
    });
}

// ---------- Переключение тёмной/светлой темы ----------
function initThemeToggle() {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    function updateLabel() {
        const dark = document.documentElement.getAttribute("data-theme") === "dark";
        btn.setAttribute("aria-label", dark ? "Включить светлую тему" : "Включить тёмную тему");
    }
    updateLabel();
    btn.addEventListener("click", function () {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try { localStorage.setItem("av-theme", next); } catch (e) {}
        updateLabel();
    });
}

// ---------- Формат цены: 689900 -> «689 900 ₽» ----------
function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽";
}

// ---------- Шаблон одной карточки авто ----------
// Сердечко справа на фото: добавляет автомобиль в избранное (для авторизованных)
function buildCarCard(car) {
    const div = document.createElement("div");
    div.className = "car-card";
    div.innerHTML =
        '<img src="' + car.img + '" alt="' + car.brand + " " + car.model + '">' +
        '<button type="button" class="fav-btn" data-fav-id="' + car.id + '"' +
        ' aria-label="Добавить в избранное" title="В избранное">&#9825;</button>' +
        '<div class="info">' +
        "<h3>" + car.brand + " " + car.model + ", " + car.year + "</h3>" +
        '<div class="specs">' + car.body + " · " + car.gearbox + " · " + car.engine + "</div>" +
        '<div class="price">' + formatPrice(car.price) + "</div>" +
        '<a class="btn" href="car.html?id=' + car.id + '">Подробнее</a>' +
        "</div>";
    return div;
}

// ---------- Подборка авто на главной странице ----------
function initHomeCars() {
    const wrap = document.getElementById("home-cars");
    if (!wrap) return;
    // Показываем диапазон каталога: самый доступный, популярный седан и кроссовер
    const wanted = [1, 4, 6]; // Lada Granta, Kia Rio, Toyota Camry
    const list = CARS.filter(function (car) { return wanted.indexOf(car.id) !== -1; });
    for (const car of list) {
        wrap.appendChild(buildCarCard(car));
    }
}

// ---------- Каталог: заполнение фильтров и показ ----------
function initCatalog() {
    const grid = document.getElementById("catalog-grid");
    if (!grid) return;

    // 1. Заполняем выпадающие списки из массива CARS
    const brandSelect = document.getElementById("f-brand");
    for (const b of getBrands()) {
        const opt = document.createElement("option");
        opt.value = b;
        opt.textContent = b;
        brandSelect.appendChild(opt);
    }
    const bodySelect = document.getElementById("f-body");
    for (const b of getBodies()) {
        const opt = document.createElement("option");
        opt.value = b;
        opt.textContent = b;
        bodySelect.appendChild(opt);
    }

    // 2. Кнопка «Показать» применяет фильтры
    document.getElementById("f-apply").addEventListener("click", applyFilters);
    document.getElementById("f-reset").addEventListener("click", resetFilters);

    // 3. Сортировка
    document.getElementById("f-sort").addEventListener("change", applyFilters);

    // 4. Первый показ - все автомобили
    applyFilters();
}

// Применяем выбранные фильтры к массиву CARS
function applyFilters() {
    const brand = document.getElementById("f-brand").value;
    const body = document.getElementById("f-body").value;
    const gearbox = document.getElementById("f-gearbox").value;
    const priceFrom = parseInt(document.getElementById("f-from").value) || 0;
    const priceTo = parseInt(document.getElementById("f-to").value) || Infinity;
    const sort = document.getElementById("f-sort").value;

    // Фильтрация: возвращаем только подходящие автомобили
    const result = CARS.filter(function (car) {
        return (brand === "" || car.brand === brand) &&
               (body === "" || car.body === body) &&
               (gearbox === "" || car.gearbox === gearbox) &&
               car.price >= priceFrom &&
               car.price <= priceTo;
    });

    // Сортировка
    if (sort === "price-asc") result.sort(function (a, b) { return a.price - b.price; });
    if (sort === "price-desc") result.sort(function (a, b) { return b.price - a.price; });
    if (sort === "year") result.sort(function (a, b) { return b.year - a.year; });

    // Счётчик найденных автомобилей (catalog.html)
    const count = document.getElementById("catalog-count");
    if (count) count.textContent = "Найдено автомобилей: " + result.length + " из " + CARS.length + ".";

    // Вывод результата
    const grid = document.getElementById("catalog-grid");
    grid.innerHTML = "";
    if (result.length === 0) {
        grid.innerHTML = "<p>По заданным условиям автомобилей не найдено. Попробуйте ослабить фильтры.</p>";
        return;
    }
    for (const car of result) {
        grid.appendChild(buildCarCard(car));
    }
    updateFavButtons();
}

// Сброс фильтров
function resetFilters() {
    document.getElementById("f-brand").value = "";
    document.getElementById("f-body").value = "";
    document.getElementById("f-gearbox").value = "";
    document.getElementById("f-from").value = "";
    document.getElementById("f-to").value = "";
    document.getElementById("f-sort").value = "";
    applyFilters();
}

// ---------- Карточка автомобиля (car.html?id=1) ----------
function initCarPage() {
    const box = document.getElementById("car-detail");
    if (!box) return;

    // Извлекаем id из адресной строки: car.html?id=3
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get("id"));

    // Ищем автомобиль в массиве по id
    const car = CARS.find(function (c) { return c.id === id; });

    if (!car) {
        box.innerHTML = "<p>Автомобиль не найден. <a href='catalog.html'>Вернуться в каталог</a>.</p>";
        document.title = "Автомобиль не найден - АвтоПрайд";
        // Форма заявки без выбранного автомобиля не показывается
        const formBox = document.querySelector(".form-box");
        if (formBox) formBox.style.display = "none";
        return;
    }

    // Заполняем заголовок страницы (вкладку браузера)
    document.title = car.brand + " " + car.model + " " + car.year + " - АвтоПрайд";

    // Рисуем карточку: фото + характеристики + форма заявки
    box.innerHTML =
        '<div class="photo">' +
        '<img src="' + car.img + '" alt="' + car.brand + " " + car.model + '">' +
        "<p>" + car.desc + "</p>" +
        '<button type="button" class="btn-outline" data-fav-id="' + car.id + '">&#9825; В избранное</button>' +
        "</div>" +
        '<div class="specs-box">' +
        "<h1>" + car.brand + " " + car.model + ", " + car.year + "</h1>" +
        '<p class="price-big">' + formatPrice(car.price) + "</p>" +
        '<table class="spec-table">' +
        "<tr><th>Год выпуска</th><td>" + car.year + "</td></tr>" +
        "<tr><th>Тип кузова</th><td>" + car.body + "</td></tr>" +
        "<tr><th>Двигатель</th><td>" + car.engine + "</td></tr>" +
        "<tr><th>Топливо</th><td>" + car.fuel + "</td></tr>" +
        "<tr><th>Коробка передач</th><td>" + car.gearbox + "</td></tr>" +
        "<tr><th>Привод</th><td>" + car.drive + "</td></tr>" +
        "<tr><th>Расход топлива</th><td>" + car.consumption + "</td></tr>" +
        "<tr><th>Цвет</th><td>" + car.color + "</td></tr>" +
        "</table>" +
        "<h3 style='margin-top:20px'>Комплектация</h3>" +
        '<ul class="features-list">' + car.features.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul>" +
        "</div>";

    // В выпадающий список формы добавляем название этого авто
    const select = document.getElementById("req-car");
    if (select) {
        const opt = document.createElement("option");
        opt.value = car.brand + " " + car.model;
        opt.textContent = car.brand + " " + car.model;
        select.appendChild(opt);
        select.value = opt.value;
    }
    updateFavButtons();
}

// ---------- Проверка форм ----------
// Возвращает текст ошибки или пустую строку, если всё в порядке
function validateForm(data) {
    if (data.name !== undefined && data.name.length < 2) return "Введите имя (минимум 2 символа).";
    // Простой шаблон телефона: цифры, скобки, пробелы, плюс, дефис
    const phoneRe = /^[\d\s()+\-]{10,18}$/;
    if (!phoneRe.test(data.phone)) return "Введите телефон в формате +7 (900) 123-45-67.";
    // Дата визита - обязательное поле (ТЗ, функция 4: имя, телефон, дата)
    if (!data.date) return "Выберите желаемую дату визита.";
    const today = new Date().toISOString().slice(0, 10);
    if (data.date < today) return "Дата визита не может быть в прошлом.";
    // E-mail проверяем, только если поле есть в форме
    if (data.email && data.email.indexOf("@") === -1) return "В адресе e-mail должен быть знак @.";
    return "";
}

// ---------- Личный кабинет: хранение пользователей ----------
// Сайт статический (GitHub Pages), сервера нет, поэтому аккаунты и записи
// хранятся в localStorage браузера. Пароль сохраняется только в виде хеша.
const AUTH_USERS_KEY = "av-users";      // список аккаунтов
const AUTH_SESSION_KEY = "av-session";  // e-mail текущего пользователя

function getUsers() {
    try { return JSON.parse(localStorage.getItem(AUTH_USERS_KEY) || "[]"); }
    catch (e) { return []; }
}

function saveUsers(list) {
    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(list));
}

// Хеш пароля: SHA-256 через crypto.subtle, при недоступности - простой хеш
async function hashPassword(pass) {
    try {
        if (window.crypto && crypto.subtle) {
            const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("avtopride:" + pass));
            return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
        }
    } catch (e) { /* ниже простой запасной вариант */ }
    let h = 5381;
    for (let i = 0; i < pass.length; i++) { h = ((h << 5) + h + pass.charCodeAt(i)) | 0; }
    return "weak$" + (h >>> 0).toString(16);
}

function currentUser() {
    try {
        const email = localStorage.getItem(AUTH_SESSION_KEY);
        if (!email) return null;
        return getUsers().find(function (u) { return u.email === email; }) || null;
    } catch (e) { return null; }
}

function checkEmail(email) {
    return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email);
}

// Регистрация нового аккаунта
async function registerUser(name, email, pass) {
    if (name.length < 2) return { error: "Введите имя (минимум 2 символа)." };
    if (!checkEmail(email)) return { error: "Введите корректный e-mail, например ivan@mail.ru." };
    if (pass.length < 6) return { error: "Пароль должен быть не короче 6 символов." };
    const users = getUsers();
    if (users.some(function (u) { return u.email === email; })) {
        return { error: "Аккаунт с таким e-mail уже зарегистрирован. Попробуйте войти." };
    }
    const hash = await hashPassword(pass);
    users.push({ name: name, email: email, hash: hash, since: new Date().toLocaleDateString("ru-RU") });
    saveUsers(users);
    localStorage.setItem(AUTH_SESSION_KEY, email);
    return { ok: true };
}

// Вход в существующий аккаунт
async function loginUser(email, pass) {
    const user = getUsers().find(function (u) { return u.email === email; });
    if (!user) return { error: "Аккаунт с таким e-mail не найден. Сначала зарегистрируйтесь." };
    const hash = await hashPassword(pass);
    if (user.hash !== hash) return { error: "Неверный пароль. Попробуйте ещё раз." };
    localStorage.setItem(AUTH_SESSION_KEY, email);
    return { ok: true };
}

function logoutUser() {
    try { localStorage.removeItem(AUTH_SESSION_KEY); } catch (e) {}
}

// ---------- Всплывающее уведомление (тост) ----------
function showToast(text) {
    let t = document.getElementById("av-toast");
    if (!t) {
        t = document.createElement("div");
        t.id = "av-toast";
        document.body.appendChild(t);
    }
    t.textContent = text;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove("show"); }, 2600);
}

// ---------- Избранное ----------
function getFavs(email) {
    try { return JSON.parse(localStorage.getItem("av-fav-" + email) || "[]"); }
    catch (e) { return []; }
}

function setFavs(email, list) {
    localStorage.setItem("av-fav-" + email, JSON.stringify(list));
}

function toggleFav(id) {
    const user = currentUser();
    if (!user) {
        showToast("Войдите в аккаунт, чтобы сохранять автомобили в избранное");
        return;
    }
    const favs = getFavs(user.email);
    const i = favs.indexOf(id);
    let added;
    if (i === -1) { favs.push(id); added = true; }
    else { favs.splice(i, 1); added = false; }
    setFavs(user.email, favs);
    updateFavButtons();
    const car = CARS.find(function (c) { return c.id === id; });
    showToast(added
        ? "Добавлено в избранное: " + car.brand + " " + car.model
        : "Убрано из избранного: " + car.brand + " " + car.model);
    // Если мы в кабинете - перерисовываем избранное
    if (document.getElementById("cab-favs")) renderCabinet();
}

// Обновляет все сердечки и кнопки избранного на странице
function updateFavButtons() {
    const user = currentUser();
    const favs = user ? getFavs(user.email) : [];
    document.querySelectorAll("[data-fav-id]").forEach(function (btn) {
        const id = parseInt(btn.getAttribute("data-fav-id"));
        const active = favs.indexOf(id) !== -1;
        if (btn.classList.contains("fav-btn")) {
            btn.innerHTML = active ? "&#9829;" : "&#9825;";
            btn.classList.toggle("active", active);
            btn.setAttribute("aria-pressed", String(active));
        } else {
            btn.innerHTML = active ? "&#9829; В избранном" : "&#9825; В избранное";
            btn.classList.toggle("active", active);
        }
    });
}

// Один обработчик на все кнопки избранного (страницы каталога, карточки, главной)
function initFavDelegation() {
    document.addEventListener("click", function (e) {
        const btn = e.target.closest("[data-fav-id]");
        if (btn) toggleFav(parseInt(btn.getAttribute("data-fav-id")));
    });
}

// ---------- Пункты меню «Отзывы» и «Войти / Кабинет» на всех страницах ----------
function initAuthNav() {
    const menu = document.getElementById("menu");
    if (!menu) return;
    // Кнопка «Тест-драйв» остаётся крайней справа, новые пункты ставим перед ней
    const ctaEl = menu.querySelector(".menu-cta");
    const insertBefore = ctaEl ? ctaEl.closest("li") : null;

    // 1. Ссылка на страницу отзывов
    if (!document.getElementById("reviews-menu-link")) {
        const liR = document.createElement("li");
        const aR = document.createElement("a");
        aR.id = "reviews-menu-link";
        aR.href = "reviews.html";
        aR.textContent = "Отзывы";
        if (window.location.pathname.indexOf("reviews") !== -1) aR.classList.add("active");
        liR.appendChild(aR);
        menu.insertBefore(liR, insertBefore);
    }

    // 2. Пункт «Войти» для гостя и «Кабинет» для вошедшего пользователя
    if (!document.getElementById("auth-menu-link")) {
        const user = currentUser();
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.id = "auth-menu-link";
        if (user) {
            a.href = "cabinet.html";
            a.textContent = "Кабинет";
            if (window.location.pathname.indexOf("cabinet") !== -1) a.classList.add("active");
        } else {
            a.href = "register.html";
            a.textContent = "Войти";
            if (window.location.pathname.indexOf("register") !== -1) a.classList.add("active");
        }
        li.appendChild(a);
        menu.insertBefore(li, insertBefore);
    }
}

// ---------- Страница «Регистрация и вход» (register.html) ----------
function initAuthForms() {
    const regForm = document.getElementById("reg-form");
    const loginForm = document.getElementById("login-form");
    if (!regForm && !loginForm) return;

    // Уже вошедшего пользователя отправляем в кабинет
    if (currentUser()) { window.location.replace("cabinet.html"); return; }

    // Переключение вкладок
    document.querySelectorAll(".auth-tab").forEach(function (tab) {
        tab.addEventListener("click", function () {
            document.querySelectorAll(".auth-tab").forEach(function (t) { t.classList.remove("active"); });
            tab.classList.add("active");
            const isReg = tab.getAttribute("data-tab") === "reg";
            document.getElementById("tab-reg").style.display = isReg ? "" : "none";
            document.getElementById("tab-login").style.display = isReg ? "none" : "";
        });
    });

    if (regForm) {
        regForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const msg = document.getElementById("reg-msg");
            const pass = document.getElementById("reg-pass").value;
            const pass2 = document.getElementById("reg-pass2").value;
            if (pass !== pass2) {
                msg.textContent = "Пароли не совпадают. Проверьте оба поля.";
                msg.className = "error";
                return;
            }
            registerUser(
                document.getElementById("reg-name").value.trim(),
                document.getElementById("reg-email").value.trim().toLowerCase(),
                pass
            ).then(function (res) {
                if (res.error) {
                    msg.textContent = res.error;
                    msg.className = "error";
                    return;
                }
                window.location.href = "cabinet.html";
            });
        });
    }

    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();
            loginUser(
                document.getElementById("login-email").value.trim().toLowerCase(),
                document.getElementById("login-pass").value
            ).then(function (res) {
                const msg = document.getElementById("login-msg");
                if (res.error) {
                    msg.textContent = res.error;
                    msg.className = "error";
                    return;
                }
                window.location.href = "cabinet.html";
            });
        });
    }
}

// ---------- Личный кабинет (cabinet.html) ----------
// Записи пользователя хранятся по ключу «av-book-<email>»
function getBookings(email) {
    try { return JSON.parse(localStorage.getItem("av-book-" + email) || "[]"); }
    catch (e) { return []; }
}

function setBookings(email, list) {
    localStorage.setItem("av-book-" + email, JSON.stringify(list));
}

function renderCabinet() {
    const root = document.getElementById("cabinet-root");
    if (!root) return;
    const user = currentUser();

    // Не вошли: предлагаем войти или зарегистрироваться
    if (!user) {
        root.innerHTML =
            '<div class="form-box" style="max-width:640px">' +
            "<h2 style=\"margin-top:0\">Сначала войдите в аккаунт</h2>" +
            "<p>Личный кабинет доступен зарегистрированным пользователям. Войдите или создайте аккаунт - это займёт меньше минуты.</p>" +
            '<p><a class="btn" href="register.html">Войти или зарегистрироваться</a></p>' +
            "</div>";
        return;
    }

    root.innerHTML =
        '<div class="cab-head">' +
        "<h1>Личный кабинет</h1>" +
        '<div class="cab-card cab-profile">' +
        '<div class="cab-avatar">' + user.name.charAt(0).toUpperCase() + "</div>" +
        '<div><div class="cab-name">' + user.name + "</div>" +
        '<div class="cab-email">' + user.email + "</div>" +
        '<div class="cab-since">С нами с ' + user.since + "</div></div>" +
        '<button type="button" class="btn-muted btn" id="cab-logout" style="margin-left:auto">Выйти</button>' +
        "</div></div>" +
        '<div class="cab-grid">' +
        '<div class="form-box">' +
        "<h2>Записаться</h2>" +
        '<label for="cab-type">Что нужно</label>' +
        '<select id="cab-type"><option>Тест-драйв</option><option>Сервисное обслуживание</option><option>Консультация</option></select>' +
        '<label for="cab-car">Автомобиль</label>' +
        '<select id="cab-car"><option value="">Без конкретного автомобиля</option></select>' +
        '<label for="cab-date">Желаемая дата</label>' +
        '<input type="date" id="cab-date">' +
        '<label for="cab-phone">Телефон</label>' +
        '<input type="tel" id="cab-phone" placeholder="+7 (900) 123-45-67">' +
        '<div id="cab-msg" class="error"></div>' +
        '<button type="button" class="btn" id="cab-book" style="margin-top:14px">Отправить запись</button>' +
        '<p class="req-note">Запись сохранится в вашем кабинете, и менеджер перезвонит для подтверждения.</p>' +
        "</div>" +
        '<div class="cab-card">' +
        "<h2 style=\"margin-top:0\">Мои записи</h2>" +
        '<div id="cab-bookings"></div>' +
        "</div></div>" +
        '<h2 class="cab-fav-title">Избранное</h2>' +
        '<div class="cars-grid" id="cab-favs"></div>';

    // Список автомобилей в форме записи
    const carSelect = document.getElementById("cab-car");
    for (const car of CARS) {
        const opt = document.createElement("option");
        opt.value = car.brand + " " + car.model;
        opt.textContent = car.brand + " " + car.model + ", от " + formatPrice(car.price);
        carSelect.appendChild(opt);
    }

    // Список записей
    renderBookings();

    // Кнопка выхода
    document.getElementById("cab-logout").addEventListener("click", function () {
        logoutUser();
        window.location.href = "index.html";
    });

    // Отправка формы записи
    document.getElementById("cab-book").addEventListener("click", function () {
        const data = {
            type: document.getElementById("cab-type").value,
            car: document.getElementById("cab-car").value || "Не выбран",
            date: document.getElementById("cab-date").value,
            phone: document.getElementById("cab-phone").value.trim()
        };
        const error = validateForm(data);
        const msg = document.getElementById("cab-msg");
        if (error !== "") {
            msg.textContent = error;
            msg.className = "error";
            return;
        }
        data.created = new Date().toLocaleString("ru-RU");
        const list = getBookings(user.email);
        list.push(data);
        setBookings(user.email, list);
        msg.textContent = "";
        renderBookings();
        showToast("Запись отправлена! Менеджер перезвонит для подтверждения.");
        document.getElementById("cab-date").value = "";
        document.getElementById("cab-phone").value = "";
    });
}

function renderBookings() {
    const box = document.getElementById("cab-bookings");
    if (!box) return;
    const user = currentUser();
    if (!user) return;
    const list = getBookings(user.email);
    if (list.length === 0) {
        box.innerHTML = '<p class="cab-empty">Записей пока нет. Оформите первую через форму слева - она появится здесь.</p>';
        return;
    }
    box.innerHTML = "";
    // Показываем свежие записи сверху
    for (let i = list.length - 1; i >= 0; i--) {
        const b = list[i];
        const item = document.createElement("div");
        item.className = "booking-item";
        item.innerHTML =
            '<div class="booking-info"><strong>' + b.type + "</strong>" +
            "<div>" + (b.car && b.car !== "Не выбран" ? b.car + " · " : "") + b.date + "</div>" +
            '<div class="booking-meta">Оформлена: ' + b.created + " · тел. " + b.phone + "</div></div>" +
            '<button type="button" class="booking-cancel" data-book-index="' + i + '" aria-label="Отменить запись">Отменить</button>';
        box.appendChild(item);
    }
    box.querySelectorAll("[data-book-index]").forEach(function (btn) {
        btn.addEventListener("click", function () {
            const i = parseInt(btn.getAttribute("data-book-index"));
            const list2 = getBookings(user.email);
            list2.splice(i, 1);
            setBookings(user.email, list2);
            renderBookings();
            showToast("Запись отменена");
        });
    });
}

// Избранное в кабинете: мини-каталог из сохранённых автомобилей
function renderCabinetFavs() {
    const wrap = document.getElementById("cab-favs");
    if (!wrap) return;
    const user = currentUser();
    if (!user) return;
    const favs = getFavs(user.email);
    wrap.innerHTML = "";
    if (favs.length === 0) {
        wrap.innerHTML = '<p class="cab-empty">В избранном пока ничего нет. Нажмите сердечко на фото автомобиля в каталоге - он появится здесь.</p>';
        return;
    }
    const list = CARS.filter(function (car) { return favs.indexOf(car.id) !== -1; });
    for (const car of list) {
        wrap.appendChild(buildCarCard(car));
    }
    updateFavButtons();
}

// ---------- Заявки с обычных форм тоже попадают в кабинет ----------
function saveRequest(data) {
    // Общий список заявок (как раньше)
    const key = "avtopride_requests";
    data.sent = new Date().toLocaleString(); // когда отправлена заявка
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    list.push(data);
    localStorage.setItem(key, JSON.stringify(list));
    // Для авторизованного пользователя дублируем запись в личный кабинет
    const user = currentUser();
    if (user) {
        const mine = getBookings(user.email);
        mine.push({
            type: data.type,
            car: data.car || "Не выбран",
            date: data.date,
            phone: data.phone,
            created: new Date().toLocaleString("ru-RU")
        });
        setBookings(user.email, mine);
    }
}

// ---------- Новогодний баннер: таймер до Нового года (День 9) ----------
function initCountdown() {
    const box = document.getElementById("ny-countdown");
    if (!box) return;
    function tick() {
        const now = new Date();
        const y = now.getFullYear();
        // Первую неделю января показываем поздравление вместо обратного отсчёта
        if (now.getMonth() === 0 && now.getDate() <= 7) {
            box.textContent = "С Новым годом! Предложение действует весь январь";
            return;
        }
        const target = new Date(y + 1, 0, 1, 0, 0, 0);
        let diff = Math.max(0, target - now);
        const days = Math.floor(diff / 86400000);
        const hours = Math.floor(diff % 86400000 / 3600000);
        const mins = Math.floor(diff % 3600000 / 60000);
        const secs = Math.floor(diff % 60000 / 1000);
        const hh = String(hours).padStart(2, "0");
        const mm = String(mins).padStart(2, "0");
        const ss = String(secs).padStart(2, "0");
        box.textContent = "До Нового года: " + days + " дн. " + hh + ":" + mm + ":" + ss;
    }
    tick();
    setInterval(tick, 1000);
}

// ---------- Форма на странице карточки авто ----------
function initRequestForm() {
    const form = document.getElementById("request-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
        e.preventDefault(); // отменяем обычную отправку, чтобы не перезагрузить страницу
        const data = {
            type: "Тест-драйв",
            name: document.getElementById("req-name").value.trim(),
            phone: document.getElementById("req-phone").value.trim(),
            date: document.getElementById("req-date").value,
            car: document.getElementById("req-car").value
        };
        const error = validateForm(data);
        const msg = document.getElementById("request-msg");
        if (error !== "") {
            msg.textContent = error;
            msg.className = "error";
            return;
        }
        saveRequest(data);
        msg.textContent = "Заявка отправлена! Менеджер позвонит вам в течение 30 минут." +
            (currentUser() ? " Запись добавлена в личный кабинет." : "");
        msg.className = "success-msg";
        form.reset();
    });
}

// ---------- Форма на странице контактов ----------
function initContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    // Заполняем список автомобилей в форме
    const select = document.getElementById("contact-car");
    for (const car of CARS) {
        const opt = document.createElement("option");
        opt.value = car.brand + " " + car.model;
        opt.textContent = car.brand + " " + car.model;
        select.appendChild(opt);
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        const data = {
            type: "Запись на консультацию",
            name: document.getElementById("contact-name").value.trim(),
            phone: document.getElementById("contact-phone").value.trim(),
            email: document.getElementById("contact-email").value.trim(),
            car: document.getElementById("contact-car").value,
            date: document.getElementById("contact-date").value
        };
        const error = validateForm(data);
        const msg = document.getElementById("contact-msg");
        if (error !== "") {
            msg.textContent = error;
            msg.className = "error";
            return;
        }
        saveRequest(data);
        msg.textContent = "Запись оформлена! Мы позвоним вам для подтверждения времени." +
            (currentUser() ? " Запись добавлена в личный кабинет." : "");
        msg.className = "success-msg";
        form.reset();
    });
}

// ============================================================
// ОТЗЫВЫ КЛИЕНТОВ (reviews.html)
// Три стартовых отзыва заданы в коде ниже, отзывы посетителей
// и оценки полезности хранятся в localStorage браузера.
// ============================================================
const REVIEWS_KEY = "av-reviews";        // отзывы посетителей
const REV_VOTES_KEY = "av-rev-votes";    // мои отметки «полезно / не полезно»
const REV_REPORTS_KEY = "av-rev-reports"; // отправленные жалобы

const REVIEWS_SEED = [
    {
        id: "seed-1",
        name: "Дмитрий",
        rating: 5,
        date: "14.12.2026",
        votes: [3, 0],
        text: "Брал Гранту с кондиционером перед Новым годом. Оформили за час, менеджер Артём показал обе машины, которые были в наличии, никуда не торопил. Единственное - одобрение по кредиту шло на день дольше, чем обещали по телефону. Но цена в договоре совпала с сайтом, за это уважение."
    },
    {
        id: "seed-2",
        name: "Ольга",
        rating: 4,
        date: "02.12.2026",
        votes: [5, 1],
        text: "Меняла по трейд-ину свой Solaris на Creta. Свою машину оценили выше, чем в двух салонах до этого, доплату посчитали сразу. Придраться есть к чему: в договоре оказалась прописана карта помощи на дорогах, которую я не заказывала, заметила перед подписью - убрали без споров. Машина новая, ездить приятно, а за договор минус звезда."
    },
    {
        id: "seed-3",
        name: "Сергей",
        rating: 5,
        date: "21.11.2026",
        votes: [2, 0],
        text: "Обслуживаюсь тут второй раз, до этого делали плановое ТО на Camry. Сейчас приезжал на диагностику перед морозами: посмотрели тормоза и аккумулятор, поменяли щётки, отдали в тот же день. Через неделю сами позвонили и спросили, как машина. Мелочь, а приятно. Совет - записывайтесь заранее, к обеду очередь."
    }
];

function getSavedReviews() {
    try { return JSON.parse(localStorage.getItem(REVIEWS_KEY) || "[]"); }
    catch (e) { return []; }
}

function getVoteMap() {
    try { return JSON.parse(localStorage.getItem(REV_VOTES_KEY) || "{}"); }
    catch (e) { return {}; }
}

function getReportMap() {
    try { return JSON.parse(localStorage.getItem(REV_REPORTS_KEY) || "{}"); }
    catch (e) { return {}; }
}

// Строка звёзд: 4 -> «★★★★☆»
function starsLine(rating) {
    return "★".repeat(rating) + "☆".repeat(5 - rating);
}

// Слово «отзыв» в нужной форме: 1 отзыв, 3 отзыва, 5 отзывов
function reviewWord(n) {
    const t = n % 10, h = n % 100;
    if (t === 1 && h !== 11) return "отзыв";
    if (t >= 2 && t <= 4 && (h < 12 || h > 14)) return "отзыва";
    return "отзывов";
}

// Форма родительного падежа для фразы «на основе …»: 1 отзыва, 3 отзывов
function reviewWordGen(n) {
    const t = n % 10, h = n % 100;
    if (t === 1 && h !== 11) return "отзыва";
    return "отзывов";
}

// «14.12.2026» -> Date
function parseRevDate(d) {
    const p = d.split(".");
    return new Date(p[2] + "-" + p[1] + "-" + p[0]);
}

// Счётчики полезности: стартовые плюс мой голос
function revCounts(id, votes) {
    const seed = REVIEWS_SEED.find(function (r) { return r.id === id; });
    const base = seed ? seed.votes : [0, 0];
    return [base[0] + (votes[id] === 1 ? 1 : 0), base[1] + (votes[id] === -1 ? 1 : 0)];
}

let revRating = 0; // выбранная оценка в форме
let revEditId = null; // id отзыва, который сейчас редактируется (только свои отзывы)

function renderStarsPicker() {
    const box = document.getElementById("star-picker");
    if (!box) return;
    box.innerHTML = "";
    for (let i = 1; i <= 5; i++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "star-btn" + (i <= revRating ? " on" : "");
        b.textContent = "★";
        b.setAttribute("aria-label", i + " " + (i === 1 ? "звезда" : (i < 5 ? "звезды" : "звёзд")));
        b.addEventListener("click", function () {
            revRating = i;
            renderStarsPicker();
        });
        box.appendChild(b);
    }
}

function renderReviews() {
    const list = document.getElementById("rev-list");
    if (!list) return;
    const saved = getSavedReviews();
    const votes = getVoteMap();
    const reports = getReportMap();
    const all = REVIEWS_SEED.concat(saved);

    // Сводка сверху: средняя оценка и количество
    const avg = all.reduce(function (s, r) { return s + r.rating; }, 0) / all.length;
    document.getElementById("rev-summary").innerHTML =
        '<div class="rev-avg">' + avg.toFixed(1).replace(".", ",") + "</div>" +
        "<div><div class=\"rev-summary-stars\">" + starsLine(Math.round(avg)) + "</div>" +
        '<div class="rev-count">На основе ' + all.length + " " + reviewWordGen(all.length) +
        ' · средняя оценка салона</div></div>';

    // Сортировка
    const mode = document.getElementById("rev-sort").value || "new";
    const items = all.slice();
    if (mode === "new") {
        items.sort(function (a, b) {
            return parseRevDate(b.date) - parseRevDate(a.date) || (b.ts || 0) - (a.ts || 0);
        });
    } else if (mode === "old") {
        items.sort(function (a, b) {
            return parseRevDate(a.date) - parseRevDate(b.date) || (a.ts || 0) - (b.ts || 0);
        });
    } else {
        items.sort(function (a, b) {
            const ca = revCounts(a.id, votes), cb = revCounts(b.id, votes);
            return (cb[0] - cb[1]) - (ca[0] - ca[1]);
        });
    }

    // Карточки отзывов
    list.innerHTML = "";
    for (const r of items) {
        const c = revCounts(r.id, votes);
        const card = document.createElement("div");
        card.className = "rev-card";
        card.innerHTML =
            '<div class="rev-head">' +
            '<div class="rev-avatar">' + r.name.charAt(0).toUpperCase() + "</div>" +
            '<div><div class="rev-name">' + r.name + "</div>" +
            '<div class="rev-date">' + r.date + "</div></div>" +
            '<div class="rev-stars" aria-label="Оценка ' + r.rating + ' из 5">' + starsLine(r.rating) + "</div>" +
            "</div>" +
            '<p class="rev-text">' + r.text + "</p>" +
            '<div class="rev-actions">' +
            '<button type="button" class="rev-btn vote-up' + (votes[r.id] === 1 ? " active" : "") +
            '" aria-label="Отметить отзыв полезным">👍 Полезно · ' + c[0] + "</button>" +
            '<button type="button" class="rev-btn vote-down' + (votes[r.id] === -1 ? " active" : "") +
            '" aria-label="Отметить отзыв бесполезным">👎 · ' + c[1] + "</button>" +
            '<button type="button" class="rev-btn report' + (reports[r.id] ? " done" : "") + '">' +
            (reports[r.id] ? "Жалоба отправлена" : "Пожаловаться") + "</button>" +
            // Свои отзывы можно отредактировать и удалить
            (r.id.slice(0, 2) === "u-" ?
            '<button type="button" class="rev-btn rev-edit">Редактировать</button>' +
            '<button type="button" class="rev-btn rev-del">Удалить</button>' : "") +
            "</div>";

        // Лайки: повторный клик снимает отметку, можно переключиться на дизлайк
        card.querySelector(".vote-up").addEventListener("click", function () {
            const v = getVoteMap();
            if (v[r.id] === 1) { delete v[r.id]; showToast("Отметка снята"); }
            else { v[r.id] = 1; showToast("Спасибо за оценку!"); }
            localStorage.setItem(REV_VOTES_KEY, JSON.stringify(v));
            renderReviews();
        });
        card.querySelector(".vote-down").addEventListener("click", function () {
            const v = getVoteMap();
            if (v[r.id] === -1) { delete v[r.id]; showToast("Отметка снята"); }
            else { v[r.id] = -1; }
            localStorage.setItem(REV_VOTES_KEY, JSON.stringify(v));
            renderReviews();
        });
        // Жалоба: отправляется один раз, кнопка перестаёт быть активной
        card.querySelector(".report").addEventListener("click", function () {
            const rep = getReportMap();
            if (rep[r.id]) return;
            rep[r.id] = true;
            localStorage.setItem(REV_REPORTS_KEY, JSON.stringify(rep));
            showToast("Жалоба отправлена на модерацию");
            renderReviews();
        });

        // Редактирование своего отзыва: форма заполняется его данными
        const editBtn = card.querySelector(".rev-edit");
        if (editBtn) editBtn.addEventListener("click", function () { startRevEdit(r); });

        // Удаление своего отзыва: с подтверждением, вместе с отметками и жалобой
        const delBtn = card.querySelector(".rev-del");
        if (delBtn) delBtn.addEventListener("click", function () {
            if (!window.confirm("Удалить ваш отзыв безвозвратно?")) return;
            const rest = getSavedReviews().filter(function (x) { return x.id !== r.id; });
            localStorage.setItem(REVIEWS_KEY, JSON.stringify(rest));
            const v = getVoteMap();
            if (v[r.id]) { delete v[r.id]; localStorage.setItem(REV_VOTES_KEY, JSON.stringify(v)); }
            const rep = getReportMap();
            if (rep[r.id]) { delete rep[r.id]; localStorage.setItem(REV_REPORTS_KEY, JSON.stringify(rep)); }
            if (revEditId === r.id) resetRevForm();
            showToast("Отзыв удалён");
            renderReviews();
        });

        list.appendChild(card);
    }
}

// Включить режим правки своего отзыва: подставить данные в форму
function startRevEdit(r) {
    revEditId = r.id;
    document.getElementById("rev-name").value = r.name;
    document.getElementById("rev-text").value = r.text;
    revRating = r.rating;
    renderStarsPicker();
    document.getElementById("rev-msg").textContent = "";
    document.getElementById("rev-send").textContent = "Сохранить изменения";
    document.getElementById("rev-cancel").style.display = "inline-block";
    document.getElementById("rev-form-box").scrollIntoView({ behavior: "smooth", block: "center" });
}

// Вернуть форму в режим «новый отзыв»
function resetRevForm() {
    revEditId = null;
    revRating = 0;
    renderStarsPicker();
    const user = currentUser();
    document.getElementById("rev-name").value = user ? user.name : "";
    document.getElementById("rev-text").value = "";
    document.getElementById("rev-msg").textContent = "";
    document.getElementById("rev-send").textContent = "Отправить отзыв";
    document.getElementById("rev-cancel").style.display = "none";
}

function initReviewsPage() {
    const send = document.getElementById("rev-send");
    if (!send) return; // блок есть только на reviews.html

    // Вошедшему подставляем имя из профиля
    const user = currentUser();
    if (user) {
        document.getElementById("rev-name").value = user.name;
    }

    renderStarsPicker();

    document.getElementById("rev-sort").addEventListener("change", renderReviews);

    // Отмена редактирования
    document.getElementById("rev-cancel").addEventListener("click", function () {
        resetRevForm();
        renderReviews();
    });

    send.addEventListener("click", function () {
        const name = document.getElementById("rev-name").value.trim();
        const text = document.getElementById("rev-text").value.trim();
        const msg = document.getElementById("rev-msg");
        if (name.length < 2) {
            msg.textContent = "Представьтесь, пожалуйста - имя должно быть не короче 2 символов.";
            return;
        }
        if (!revRating) {
            msg.textContent = "Поставьте оценку салону - от 1 до 5 звёзд.";
            return;
        }
        if (text.length < 10) {
            msg.textContent = "Расскажите подробнее - отзыв должен быть не короче 10 символов.";
            return;
        }
        // Режим правки: обновляем существующий отзыв, дата сохраняется прежняя
        if (revEditId) {
            const list = getSavedReviews();
            const idx = list.findIndex(function (x) { return x.id === revEditId; });
            if (idx !== -1) {
                list[idx].name = name;
                list[idx].rating = revRating;
                list[idx].text = text;
                localStorage.setItem(REVIEWS_KEY, JSON.stringify(list));
            }
            resetRevForm();
            showToast("Отзыв обновлён");
            renderReviews();
            return;
        }
        const list = getSavedReviews();
        list.push({
            id: "u-" + Date.now(),
            name: name,
            rating: revRating,
            date: new Date().toLocaleDateString("ru-RU"),
            ts: Date.now(),
            text: text
        });
        localStorage.setItem(REVIEWS_KEY, JSON.stringify(list));
        msg.textContent = "";
        revRating = 0;
        renderStarsPicker();
        document.getElementById("rev-text").value = "";
        document.getElementById("rev-sort").value = "new";
        showToast("Спасибо! Отзыв опубликован");
        renderReviews();
        // Показываем свежий отзыв вверху списка
        document.getElementById("rev-list").scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    renderReviews();
}

// ---------- Запуск всего при загрузке страницы ----------
document.addEventListener("DOMContentLoaded", function () {
    initMenu();
    initThemeToggle();
    initHomeCars();
    initCatalog();
    initCarPage();
    initRequestForm();
    initContactForm();
    initAuthNav();
    initFavDelegation();
    updateFavButtons();
    initAuthForms();
    renderCabinet();
    renderCabinetFavs();
    initCountdown();
    initReviewsPage();
});
