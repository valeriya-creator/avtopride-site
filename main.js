// ============================================================
// main.js - вся интерактивность сайта «АвтоПрайд».
// Функции: мобильное меню, карточки авто, фильтры каталога,
// страница карточки авто, проверка форм и сохранение заявок.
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
function buildCarCard(car) {
    const div = document.createElement("div");
    div.className = "car-card";
    div.innerHTML =
        '<img src="' + car.img + '" alt="' + car.brand + " " + car.model + '">' +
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

    // 1. Заполняем выпадающие списки из массива getBrands()
    const brandSelect = document.getElementById("f-brand");
    for (const b of getBrands()) {
        const opt = document.createElement("option");
        opt.value = b;
        opt.textContent = b;
        brandSelect.appendChild(opt);
    }
    const bodySelect = document.getElementById("f-body");
    for (const b of ["Седан", "Кроссовер"]) {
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
}

// ---------- Проверка форм ----------
// Возвращает текст ошибки или пустую строку, если всё в порядке
function validateForm(data) {
    if (data.name.length < 2) return "Введите имя (минимум 2 символа).";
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

// Сохранение заявки в localStorage браузера
function saveRequest(data) {
    // Заявки - это массив объектов в памяти браузера
    const key = "avtopride_requests";
    data.sent = new Date().toLocaleString(); // когда отправлена заявка
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    list.push(data);
    localStorage.setItem(key, JSON.stringify(list));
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
        msg.textContent = "Заявка отправлена! Менеджер позвонит вам в течение 30 минут.";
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
        msg.textContent = "Запись оформлена! Мы позвоним вам для подтверждения времени.";
        msg.className = "success-msg";
        form.reset();
    });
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
});
