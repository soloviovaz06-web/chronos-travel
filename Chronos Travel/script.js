document.addEventListener('DOMContentLoaded', () => {

    // =========================================================
    // 0. БАЗА ДАННЫХ ЭПОХ (КОНФИГУРАЦИЯ)
    // =========================================================
    const ERAS = [
        {
            name: "Далёкое будущее",
            min: 2100, max: 3000,
            multiplier: 0.8,
            locations: [
                { name: "Марс-Сити One", priceMod: 1.5 },
                { name: "Орбитальная станция 'Гелиос'", priceMod: 2.0 },
                { name: "Нео-Токио 2300", priceMod: 1.2 },
                { name: "Атлантида 2600", priceMod: 1.8 }
            ]
        },
        {
            name: "Наше время",
            min: 2000, max: 2099,
            multiplier: 1.0,
            locations: [
                { name: "Москва XXI века", priceMod: 1.0 },
                { name: "Нью-Йорк", priceMod: 1.2 },
                { name: "Токио", priceMod: 1.3 },
                { name: "Дубай", priceMod: 1.5 }
            ]
        },
        {
            name: "Цифровой рассвет",
            min: 1980, max: 1999,
            multiplier: 1.2,
            locations: [
                { name: "Кремниевая долина 1985", priceMod: 1.5 },
                { name: "Берлин (Падение стены)", priceMod: 1.3 },
                { name: "Москва 1991", priceMod: 1.1 },
                { name: "Нью-Йорк 1999", priceMod: 1.2 }
            ]
        },
        {
            name: "Индустриальная эпоха",
            min: 1700, max: 1899,
            multiplier: 1.5,
            locations: [
                { name: "Лондон (Пар и Уголь)", priceMod: 1.2 },
                { name: "Париж XIX века", priceMod: 1.3 },
                { name: "Дикий Запад", priceMod: 1.4 },
                { name: "Санкт-Петербург Имперский", priceMod: 1.3 }
            ]
        },
        {
            name: "Эпоха пиратов",
            min: 1500, max: 1699,
            multiplier: 1.7,
            locations: [
                { name: "Карибское море (Тортуга)", priceMod: 1.4 },
                { name: "Порт-Ройял", priceMod: 1.5 },
                { name: "Лондон Шекспира", priceMod: 1.2 }
            ]
        },
        {
            name: "Средневековье",
            min: 500, max: 1499,
            multiplier: 2.2,
            locations: [
                { name: "Рыцарский турнир (Франция)", priceMod: 1.5 },
                { name: "Скандинавия Викингов", priceMod: 1.6 },
                { name: "Древняя Русь", priceMod: 1.3 },
                { name: "Константинополь", priceMod: 1.4 }
            ]
        },
        {
            name: "Античность",
            min: -500, max: 499,
            multiplier: 2.5,
            locations: [
                { name: "Древний Рим (Колизей)", priceMod: 1.5 },
                { name: "Египет (Строительство пирамид)", priceMod: 1.6 },
                { name: "Спарта", priceMod: 1.7 },
                { name: "Афины", priceMod: 1.3 }
            ]
        },
        {
            name: "Юрский период",
            min: -100000000, max: -65000000,
            multiplier: 5.0,
            locations: [
                { name: "Долина Ти-Рекса", priceMod: 2.0 },
                { name: "Гнездо Птеродактилей", priceMod: 1.8 },
                { name: "Безопасная зона 'Хронос-1'", priceMod: 1.0 }
            ]
        }
    ];

    const BASE_PRICE = 1000;

    // =========================================================
    // 1. ИНЪЕКЦИЯ CSS ДЛЯ ДИНАМИКИ
    // =========================================================
    const dynamicStyles = `
        .modal {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex; justify-content: center; align-items: center;
            opacity: 0; pointer-events: none; transition: opacity 0.3s ease;
            z-index: 2000; backdrop-filter: blur(5px);
        }
        .modal.is-open { opacity: 1; pointer-events: auto; }
        .modal__content {
            background: #0e0e12; border: 1px solid #00f3ff;
            padding: 40px; border-radius: 4px; max-width: 500px; width: 90%;
            transform: scale(0.8); transition: transform 0.3s ease;
            box-shadow: 0 0 30px rgba(0, 243, 255, 0.2);
            text-align: center;
            position: relative;
        }
        .modal.is-open .modal__content { transform: scale(1); }
        .modal__close {
            position: absolute; top: 15px; right: 20px;
            color: #fff; font-size: 24px; cursor: pointer;
        }
        .anim-hidden { opacity: 0; transform: translateY(30px); transition: all 0.8s ease; }
        .anim-visible { opacity: 1; transform: translateY(0); }
        .glitch-effect { position: relative; display: inline-block; }
    `;
    const styleSheet = document.createElement("style");
    styleSheet.innerText = dynamicStyles;
    document.head.appendChild(styleSheet);

    // =========================================================
    // 2. ЛОГИКА КАЛЬКУЛЯТОРА
    // =========================================================
    const yearInput = document.getElementById('yearInput');
    const locationSelect = document.getElementById('locationSelect');
    const eraDisplay = document.getElementById('eraDisplay');
    const priceDisplay = document.getElementById('priceValue');
    const calcBtn = document.getElementById('calcBtn');
    
    let currentEra = null;

    if(yearInput) {
        yearInput.addEventListener('input', (e) => {
            const year = parseInt(e.target.value);
            detectEra(year);
        });
    }

    function detectEra(year) {
        if (isNaN(year)) {
            eraDisplay.textContent = "Эпоха не определена";
            eraDisplay.style.color = "#666";
            locationSelect.innerHTML = '<option value="">Сначала введите год</option>';
            locationSelect.disabled = true;
            currentEra = null;
            return;
        }

        let foundEra = ERAS.find(e => year >= e.min && year <= e.max);
        if (!foundEra && year < -10000) foundEra = ERAS[ERAS.length - 1]; // Юрский

        if (foundEra) {
            currentEra = foundEra;
            eraDisplay.textContent = `Обнаружена эпоха: ${foundEra.name}`;
            eraDisplay.style.color = "#00f3ff";
            updateLocations(foundEra.locations);
        } else {
            eraDisplay.textContent = "Внимание: Временной период нестабилен (нет туров)";
            eraDisplay.style.color = "red";
            locationSelect.innerHTML = '<option value="">Локации недоступны</option>';
            locationSelect.disabled = true;
            currentEra = null;
        }
    }

    function updateLocations(locations) {
        locationSelect.innerHTML = '<option value="">-- Выберите локацию --</option>';
        locations.forEach(loc => {
            const option = document.createElement('option');
            option.value = loc.priceMod;
            option.textContent = loc.name;
            locationSelect.appendChild(option);
        });
        locationSelect.disabled = false;
    }

    if(calcBtn) {
        calcBtn.addEventListener('click', () => {
            if (!currentEra || !locationSelect.value) {
                alert("Пожалуйста, выберите корректный год и локацию!");
                return;
            }
            const locMultiplier = parseFloat(locationSelect.value);
            const eraMultiplier = currentEra.multiplier;
            let finalPrice = Math.round(BASE_PRICE * eraMultiplier * locMultiplier);
            animateValue(priceDisplay, 0, finalPrice, 1000);
        });
    }

    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            obj.innerHTML = Math.floor(progress * (end - start) + start);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    // =========================================================
    // 3. ОБЩИЙ UI
    // =========================================================
    
    // Глобальная функция закрытия модалок
    window.closeModal = (id) => {
        const modal = document.getElementById(id);
        if(modal) {
            modal.classList.remove('is-open');
            document.body.style.overflow = '';
        }
    };

    // Закрытие по клику вне окна
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('is-open');
            document.body.style.overflow = '';
        }
    });

    // Глитч эффект заголовка
    const heroTitle = document.querySelector('.hero__title');
    if (heroTitle) {
        heroTitle.classList.add('glitch-effect');
        setInterval(() => {
            if (Math.random() > 0.95) {
                const skewX = Math.random() * 10 - 5;
                heroTitle.style.textShadow = `${Math.random()*4-2}px ${Math.random()*4-2}px 0px #00f3ff`;
                heroTitle.style.transform = `skewX(${skewX}deg)`;
                setTimeout(() => {
                    heroTitle.style.textShadow = 'none';
                    heroTitle.style.transform = 'none';
                }, 100);
            }
        }, 100);
    }

    // =========================================================
    // 4. ГЕНЕРАТОР КАТАЛОГА ТУРОВ
    // =========================================================
    
    // Расширяем базу для каталога
    const CATALOG_DATA = ERAS.map(era => {
        let extendedLocations = [...era.locations];
        const extraNames = ["Тайный бункер", "Центральная площадь", "Забытые руины", "Императорский дворец", "Зона высадки №5"];
        while(extendedLocations.length < 5) {
            extendedLocations.push({
                name: extraNames[extendedLocations.length],
                priceMod: 1.2 + (Math.random() * 0.5)
            });
        }
        return { ...era, locations: extendedLocations.slice(0, 5) };
    });

    const gridContainer = document.getElementById('toursGrid');
    const searchInput = document.getElementById('searchTours');
    const filterEraSelect = document.getElementById('filterEra');
    const filterPriceInput = document.getElementById('filterPrice');
    const priceRangeValue = document.getElementById('priceRangeValue');

    let allTours = []; 

    function generateAllTours() {
        allTours = [];
        if(filterEraSelect) filterEraSelect.innerHTML = '<option value="all">Все эпохи</option>';

        CATALOG_DATA.forEach((era, eraIndex) => {
            const option = document.createElement('option');
            option.value = era.name;
            option.textContent = era.name;
            if(filterEraSelect) filterEraSelect.appendChild(option);

            era.locations.forEach((loc, locIndex) => {
                const price = Math.round(1000 * era.multiplier * loc.priceMod);
                const localImageName = `img/${eraIndex}_${locIndex}.jpg`;
                const fallbackImage = `https://placehold.co/600x400/0e0e12/00f3ff?text=${encodeURIComponent(loc.name)}`;

                allTours.push({
                    id: Math.random().toString(36).substr(2, 9),
                    era: era.name,
                    title: `${era.name}: ${loc.name}`,
                    locationName: loc.name,
                    img: localImageName, 
                    fallback: fallbackImage,
                    desc: `Посетите ${loc.name} в эпоху "${era.name}". Насладитесь атмосферой с комфортом.`,
                    price: price
                });
            });
        });
        
        renderTours(allTours);
    }

    function renderTours(toursToRender) {
        if(!gridContainer) return;
        gridContainer.innerHTML = '';

        if (toursToRender.length === 0) {
            gridContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #888;">Туры не найдены.</p>';
            return;
        }

        toursToRender.forEach(tour => {
            const card = document.createElement('div');
            card.className = 'tour-card';
            
            // 1. Создаем HTML карточки (КРОМЕ КНОПКИ)
            // Мы временно убрали onclick из HTML, чтобы избежать ошибок с кавычками
            card.innerHTML = `
                <div class="tour-card__image-box">
                    <img src="${tour.img}" onerror="this.onerror=null; this.src='${tour.fallback}';" alt="${tour.title}" class="tour-card__img" loading="lazy">
                    <span class="tour-card__badge">${tour.era}</span>
                </div>
                <div class="tour-card__content">
                    <h3 class="tour-card__title">${tour.locationName}</h3>
                    <p class="tour-card__desc">${tour.desc}</p>
                    <div class="tour-card__footer">
                        <span class="tour-card__price">${tour.price} cr.</span>
                        <button class="tour-btn">Забронировать</button>
                    </div>
                </div>
            `;
            
            // 2. "Вешаем" действие на кнопку вручную (это самый надежный способ)
            const btn = card.querySelector('.tour-btn');
            btn.addEventListener('click', () => {
                // Вызываем функцию бронирования
                if (typeof window.openBooking === 'function') {
                    window.openBooking(tour.title, tour.price);
                } else {
                    console.error("Функция openBooking не найдена!");
                }
            });

            gridContainer.appendChild(card);
        });
        
        // Перезапускаем наблюдатель и 3D-эффект для новых элементов
        if (typeof observeNewElements === 'function') observeNewElements();
        if (typeof initTiltEffect === 'function') initTiltEffect();
    }

    function filterTours() {
        if(!searchInput) return;
        const searchText = searchInput.value.toLowerCase();
        const selectedEra = filterEraSelect.value;
        const maxPrice = parseInt(filterPriceInput.value);

        if(priceRangeValue) priceRangeValue.textContent = maxPrice;

        const filtered = allTours.filter(tour => {
            const matchesSearch = tour.title.toLowerCase().includes(searchText) || tour.era.toLowerCase().includes(searchText);
            const matchesEra = selectedEra === 'all' || tour.era === selectedEra;
            const matchesPrice = tour.price <= maxPrice;
            return matchesSearch && matchesEra && matchesPrice;
        });

        renderTours(filtered);
    }

    if (gridContainer) {
        generateAllTours();
        if(searchInput) searchInput.addEventListener('input', filterTours);
        if(filterEraSelect) filterEraSelect.addEventListener('change', filterTours);
        if(filterPriceInput) filterPriceInput.addEventListener('input', filterTours);
    }

    // =========================================================
    // 5. АНИМАЦИИ И НАБЛЮДАТЕЛИ
    // =========================================================
    function observeNewElements() {
        const animatedElements = document.querySelectorAll('.service-card, .review-card, .services__title, .calculator__panel, .tour-card');
        const scrollObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('anim-visible');
                    if (!entry.target.classList.contains('anim-hidden')) {
                         entry.target.classList.add('anim-hidden'); 
                         setTimeout(() => entry.target.classList.remove('anim-hidden'), 50);
                    }
                }
            });
        }, { threshold: 0.1 });

        animatedElements.forEach(el => {
             el.classList.add('anim-hidden');
             scrollObserver.observe(el);
        });
    }
    observeNewElements();

    // 3D TILT EFFECT
    function initTiltEffect() {
        document.querySelectorAll('.tour-card').forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = (centerY - y) / 10; 
                const rotateY = (x - centerX) / 10;
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale(1)`;
            });
        });
    }

    // =========================================================
    // 6. ПРЕЛОАДЕР И КУРСОР
    // =========================================================
    const preloader = document.getElementById('preloader');
    window.addEventListener('load', () => {
        setTimeout(() => {
            if(preloader) preloader.classList.add('is-loaded');
            document.body.style.overflow = '';
        }, 1500);
    });
    
    // Курсор
    const cursor = document.getElementById('customCursor');
    const follower = document.getElementById('cursorFollower');
    if (cursor && follower && window.innerWidth > 768) {
        let posX = 0, posY = 0, mouseX = 0, mouseY = 0;
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            cursor.style.left = mouseX + 'px';
            cursor.style.top = mouseY + 'px';
        });
        setInterval(() => {
            posX += (mouseX - posX) / 9;
            posY += (mouseY - posY) / 9;
            follower.style.left = posX + 'px';
            follower.style.top = posY + 'px';
        }, 10);
        const interactables = document.querySelectorAll('a, button, input, select, .tour-card');
        interactables.forEach(el => {
            el.addEventListener('mouseenter', () => { cursor.classList.add('is-active'); follower.classList.add('is-active'); });
            el.addEventListener('mouseleave', () => { cursor.classList.remove('is-active'); follower.classList.remove('is-active'); });
        });
    }

    // =========================================================
    // 7. ЗВЕЗДНЫЙ ФОН
    // =========================================================
    const canvas = document.getElementById('starfield');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width, height, stars = [];
        function resize() {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        }
        class Star {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 2;
                this.speed = Math.random() * 0.5 + 0.1;
                this.opacity = Math.random();
            }
            update() {
                this.y += this.speed;
                if (this.y > height) { this.y = 0; this.x = Math.random() * width; }
            }
            draw() {
                ctx.fillStyle = `rgba(0, 243, 255, ${this.opacity})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        function initStars() {
            stars = [];
            const starCount = Math.floor(width / 10); 
            for (let i = 0; i < starCount; i++) stars.push(new Star());
        }
        function animateStars() {
            ctx.clearRect(0, 0, width, height);
            stars.forEach(star => { star.update(); star.draw(); });
            requestAnimationFrame(animateStars);
        }
        window.addEventListener('resize', () => { resize(); initStars(); });
        resize(); initStars(); animateStars();
    }

    // =========================================================
    // 8. СИСТЕМА АККАУНТОВ И ОПЛАТЫ
    // =========================================================
    const UserManager = {
        getKey: () => 'chronos_user_v1',
        getUser: () => {
            const data = localStorage.getItem(UserManager.getKey());
            return data ? JSON.parse(data) : null;
        },
        saveUser: (user) => {
            localStorage.setItem(UserManager.getKey(), JSON.stringify(user));
            UI.updateHeader();
        },
        register: (data) => {
            const newUser = {
                id: Date.now(),
                ...data,
                nickname: `${data.name} ${data.surname}`,
                avatar: 'https://i.pravatar.cc/150?img=' + Math.floor(Math.random() * 70),
                balance: 0,
                history: []
            };
            UserManager.saveUser(newUser);
            return newUser;
        },
        logout: () => {
            localStorage.removeItem(UserManager.getKey());
            location.reload();
        }
    };

    const UI = {
        updateHeader: () => {
            const user = UserManager.getUser();
            const loginBtn = document.getElementById('loginBtn');
            const profileIcon = document.getElementById('userProfileIcon');
            const creditsLink = document.getElementById('creditsLink');
            const avatarImg = document.getElementById('avatarImg');
            const balanceSpan = document.getElementById('userBalance');

            if (user) {
                if(loginBtn) loginBtn.style.display = 'none';
                if(profileIcon) profileIcon.style.display = 'block';
                if(creditsLink) creditsLink.style.display = 'block';
                if(avatarImg) avatarImg.src = user.avatar;
                if(balanceSpan) balanceSpan.innerText = user.balance;
            } else {
                if(loginBtn) loginBtn.style.display = 'block';
                if(profileIcon) profileIcon.style.display = 'none';
                if(creditsLink) creditsLink.style.display = 'none';
            }
        },
        openModal: (id) => {
            const modal = document.getElementById(id);
            if(modal) {
                modal.classList.add('is-open');
                document.body.style.overflow = 'hidden';
                if(id === 'profileModal') loadProfileData();
            }
        },
        closeModal: (id) => {
            const modal = document.getElementById(id);
            if(modal) {
                modal.classList.remove('is-open');
                document.body.style.overflow = '';
            }
        }
    };

    window.switchAuth = (type) => {
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        if(type === 'login') {
            document.getElementById('loginForm').classList.add('active');
            document.querySelectorAll('.auth-tab')[0].classList.add('active');
        } else {
            document.getElementById('registerForm').classList.add('active');
            document.querySelectorAll('.auth-tab')[1].classList.add('active');
        }
    };

    function loadProfileData() {
        const user = UserManager.getUser();
        if(!user) return;
        document.getElementById('profileNickname').value = user.nickname;
        document.getElementById('profileFullName').innerText = `${user.surname} ${user.name} ${user.patronymic || ''}`;
        document.getElementById('profileBalance').innerText = user.balance + ' CR';
        document.getElementById('profileAvatarBig').src = user.avatar;
    }

    UI.updateHeader();

    // Кнопки и формы авторизации
    const loginBtn = document.getElementById('loginBtn');
    if(loginBtn) loginBtn.addEventListener('click', () => UI.openModal('authModal'));

    const profileIcon = document.getElementById('userProfileIcon');
    if(profileIcon) profileIcon.addEventListener('click', () => UI.openModal('profileModal'));

    const creditsLink = document.querySelector('.credits-display');
    if(creditsLink) creditsLink.addEventListener('click', (e) => {
        e.preventDefault();
        UI.openModal('paymentModal');
    });

    const regForm = document.getElementById('registerForm');
    if(regForm) {
        regForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const data = {
                name: document.getElementById('regName').value,
                surname: document.getElementById('regSurname').value,
                patronymic: document.getElementById('regPatronymic').value,
                contact: document.getElementById('regContact').value
            };
            const btn = regForm.querySelector('button');
            btn.innerText = "Создание нейро-профиля...";
            setTimeout(() => {
                UserManager.register(data);
                UI.closeModal('authModal');
                alert(`Добро пожаловать, ${data.name}! Аккаунт создан.`);
                btn.innerText = "Создать аккаунт";
            }, 1000);
        });
    }

    const loginForm = document.getElementById('loginForm');
    if(loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const storedUser = UserManager.getUser();
            if(storedUser) {
                 UI.closeModal('authModal');
                 alert("Вход выполнен успешно!");
            } else {
                 alert("Пользователь не найден. Зарегистрируйтесь.");
                 switchAuth('register');
            }
        });
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if(logoutBtn) logoutBtn.addEventListener('click', UserManager.logout);

    // --- ОПЛАТА (Исправлено обновление баланса) ---
    const paymentForm = document.getElementById('paymentForm');
    if(paymentForm) {
        const cardInput = document.getElementById('cardNumber');
        if(cardInput) {
            cardInput.addEventListener('input', (e) => {
                let val = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
                let formatted = "";
                for(let i=0; i<val.length; i++) {
                    if(i > 0 && i % 4 === 0) formatted += " ";
                    formatted += val[i];
                }
                e.target.value = formatted;
            });
        }
        paymentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const inputAmount = document.getElementById('creditAmount');
            const amount = parseInt(inputAmount.value);
            
            if(amount < 1000) { alert("Минимальная сумма: 1000"); return; }

            const btn = paymentForm.querySelector('button');
            const originalText = btn.innerText;
            btn.innerText = "ОБРАБОТКА...";
            btn.disabled = true;

            setTimeout(() => {
                const user = UserManager.getUser();
                if(user) {
                    user.balance = parseInt(user.balance) + amount;
                    UserManager.saveUser(user);
                    
                    const balanceSpan = document.getElementById('userBalance');
                    const profileBalance = document.getElementById('profileBalance');
                    if(balanceSpan) balanceSpan.innerText = user.balance;
                    if(profileBalance) profileBalance.innerText = user.balance + ' CR';

                    alert(`Успешно! Баланс пополнен на ${amount} CR.`);
                    UI.closeModal('paymentModal');
                    paymentForm.reset();
                    if(inputAmount) inputAmount.value = 1000; 
                } else {
                    alert("Ошибка: Вы не вошли в систему.");
                    UI.closeModal('paymentModal');
                    UI.openModal('authModal');
                }
                btn.innerText = originalText;
                btn.disabled = false;
            }, 1500);
        });
    }

  // =========================================================
    // 9. БРОНИРОВАНИЕ (ЛОГИКА С КАЛЬКУЛЯТОРОМ)
    // =========================================================
    
    let baseTourPrice = 0; // Базовая цена (за 1 человека на 1 день)

    // Функция пересчета итоговой цены (вызывается при изменении селектов)
    window.recalcTotal = () => {
        const travelers = parseInt(document.getElementById('bookTravelers').value) || 1;
        const duration = parseInt(document.getElementById('bookDuration').value) || 1;
        
        // Формула: База * Люди * Дни
        const total = baseTourPrice * travelers * duration;
        
        // Обновляем текст в модалке
        document.getElementById('bookingPriceDisplay').innerText = `${total} CR`;
        return total;
    };

    window.openBooking = (title, price) => {
        const user = UserManager.getUser();
        if (!user) {
            alert("Для бронирования нужно войти в аккаунт!");
            UI.openModal('authModal');
            return;
        }

        // 1. Запоминаем базовую цену
        baseTourPrice = parseInt(price);
        
        // 2. Сбрасываем селекты на значения по умолчанию
        document.getElementById('bookTravelers').value = "1";
        document.getElementById('bookDuration').value = "1";
        
        // 3. Заполняем интерфейс
        document.getElementById('bookingTitle').innerText = `Тур: ${title}`;
        document.getElementById('bookName').value = user.name || '';
        document.getElementById('bookSurname').value = user.surname || '';
        
        // 4. Первичный расчет цены
        recalcTotal();

        document.getElementById('tourBookingForm').style.display = 'block';
        document.getElementById('bookingSuccess').style.display = 'none';

        UI.openModal('bookingModal');
    };

    const bookingFormFinal = document.getElementById('tourBookingForm');
    if (bookingFormFinal) {
        bookingFormFinal.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = UserManager.getUser();
            if (!user) return;

            // Считаем финальную сумму прямо перед оплатой
            const finalPrice = recalcTotal();

            if (user.balance < finalPrice) {
                alert(`Недостаточно средств! К оплате: ${finalPrice} CR. Ваш баланс: ${user.balance} CR.`);
                if(confirm("Пополнить баланс?")) {
                    UI.closeModal('bookingModal');
                    UI.openModal('paymentModal');
                }
                return;
            }

            // Списываем деньги
            user.balance -= finalPrice;
            UserManager.saveUser(user);
            
            // Моментальное обновление баланса в шапке
            const balanceSpan = document.getElementById('userBalance');
            if(balanceSpan) balanceSpan.innerText = user.balance;

            const btn = bookingFormFinal.querySelector('button');
            const originalText = btn.innerText;
            btn.innerText = "ТЕЛЕПОРТАЦИЯ...";
            btn.disabled = true;

            setTimeout(() => {
                bookingFormFinal.style.display = 'none';
                document.getElementById('bookingSuccess').style.display = 'block';
                btn.innerText = originalText;
                btn.disabled = false;
                bookingFormFinal.reset();
            }, 2000);
        });
    }

    // =========================================================
    // 10. АНИМАЦИИ: ПРОГРЕСС БАР И ТЕКСТ (ИСПРАВЛЕНО)
    // =========================================================
    
    // Прогресс бар
    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        const bar = document.getElementById('progressBar');
        if(bar) bar.style.width = scrolled + "%";
    });

    // Эффект печатной машинки (ТЕПЕРЬ С ПРОБЕЛАМИ!)
    const subtitle = document.querySelector('.hero__subtitle');
    if (subtitle) {
        // Мы жестко задаем текст с пробелами, чтобы исключить ошибки HTML
        const textToType = "Проведите выходные в Юрском периоде или выпейте чая с Наполеоном.";
        subtitle.innerText = ''; 
        subtitle.classList.add('typing-effect');
        
        let charIndex = 0;
        function typeWriter() {
            if (charIndex < textToType.length) {
                let char = textToType.charAt(charIndex);
                if (char === ' ') char = '\u00A0'; // Неразрывный пробел
                subtitle.innerText += char;
                charIndex++;
                setTimeout(typeWriter, 35); 
            } else {
                subtitle.style.borderRight = 'none';
                subtitle.classList.remove('typing-effect');
            }
        }
        setTimeout(typeWriter, 1000);
    }

    // Матрица-эффект для ссылок
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*";
    document.querySelectorAll('.nav__link, .section-title').forEach(element => {
        element.addEventListener('mouseover', event => {
            let iterations = 0;
            if(!event.target.dataset.value) event.target.dataset.value = event.target.innerText;
            const interval = setInterval(() => {
                event.target.innerText = event.target.innerText
                    .split("")
                    .map((letter, index) => {
                        if(index < iterations) return event.target.dataset.value[index];
                        return letters[Math.floor(Math.random() * 26)];
                    })
                    .join("");
                if(iterations >= event.target.dataset.value.length) clearInterval(interval);
                iterations += 1 / 3;
            }, 30);
        });
    });

});