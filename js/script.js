// ACÁ AGARRAMOS LOS ELEMENTOS PRINCIPALES DEL HOME PARA MANIPULARLOS DESDE JAVASCRIPT
const moodButtons = document.querySelectorAll('.mood');
const moodResult = document.getElementById('moodResult');
const menuLinks = document.querySelectorAll('.menu a');
const mainMenu = document.getElementById('mainMenu');
const menuToggleBtn = document.getElementById('menuToggleBtn');
const loginBtn = document.getElementById('loginBtn');
const startBtn = document.getElementById('startBtn');
const heroStartBtn = document.getElementById('heroStartBtn');
const heroExploreBtn = document.getElementById('heroExploreBtn');
const serviceCards = document.querySelectorAll('.quick-card');
const serviceTip = document.getElementById('serviceTip');
const notice = document.getElementById('notice');
const darkModeBtn = document.getElementById('darkModeBtn');
const dailyQuote = document.getElementById('dailyQuote');
const dailyQuoteAuthor = document.getElementById('dailyQuoteAuthor');
const newQuoteBtn = document.getElementById('newQuoteBtn');
const dailyTrackerForm = document.getElementById('dailyTrackerForm');
const trackerName = document.getElementById('trackerName');
const trackerEmail = document.getElementById('trackerEmail');
const trackerDate = document.getElementById('trackerDate');
const trackerMood = document.getElementById('trackerMood');
const trackerResource = document.getElementById('trackerResource');
const trackerNote = document.getElementById('trackerNote');
const trackerStatus = document.getElementById('trackerStatus');
const trackerTodayBtn = document.getElementById('trackerTodayBtn');
const weeklySummaryDays = document.getElementById('weeklySummaryDays');
const weeklySummaryMood = document.getElementById('weeklySummaryMood');
const weeklySummaryResource = document.getElementById('weeklySummaryResource');
const exportPdfBtn = document.getElementById('exportPdfBtn');
const emotionalCalendarGrid = document.getElementById('emotionalCalendarGrid');
const weekRangeLabel = document.getElementById('weekRangeLabel');
const authModal = document.getElementById('authModal');
const authCloseBtn = document.getElementById('authCloseBtn');
const authLoginTab = document.getElementById('authLoginTab');
const authRegisterTab = document.getElementById('authRegisterTab');
const authLoginForm = document.getElementById('authLoginForm');
const authRegisterForm = document.getElementById('authRegisterForm');
const authSessionPanel = document.getElementById('authSessionPanel');
const authSessionText = document.getElementById('authSessionText');
const authLogoutBtn = document.getElementById('authLogoutBtn');
const authStatus = document.getElementById('authStatus');
const authLoginEmail = document.getElementById('authLoginEmail');
const authLoginPassword = document.getElementById('authLoginPassword');
const authRegisterName = document.getElementById('authRegisterName');
const authRegisterEmail = document.getElementById('authRegisterEmail');
const authRegisterPassword = document.getElementById('authRegisterPassword');

let noticeTimer = null;

const WEEKLY_DB_KEY = 'mindcare_weekly_db';
const TRACKER_USER_KEY = 'mindcare_tracker_user';
const AUTH_SESSION_KEY = 'mindcare_auth_session';
const AUTH_LOCAL_USERS_KEY = 'mindcare_auth_users';
const QUOTE_SWAP_MS = 280;

let isQuoteAnimating = false;
let quoteDeck = [];
let trackerEntriesCache = [];
let trackerActiveEmail = '';
let currentAuthUser = null;

const shuffleQuotes = (items) => {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
};

const MOTIVATIONAL_QUOTES = [
    { text: 'No necesitas tener todo resuelto hoy, solo dar un paso pequeño.', author: 'MindCare' },
    { text: 'Respirar profundo también es avanzar.', author: 'MindCare' },
    { text: 'Está bien pausar. Tu bienestar también es una prioridad.', author: 'MindCare' },
    { text: 'Lo que sientes importa, y escucharte es una forma de cuidarte.', author: 'MindCare' },
    { text: 'Un día difícil no define tu camino completo.', author: 'MindCare' },
    { text: 'La calma se entrena con práctica, no con perfección.', author: 'MindCare' },
    { text: 'A veces descansar también es productividad emocional.', author: 'MindCare' },
    { text: 'Hoy puede ser el inicio de una versión más amable de ti.', author: 'MindCare' },
    { text: 'Cada emoción trae un mensaje; escucharla es valentía.', author: 'MindCare' },
    { text: 'No tienes que correr: avanzar a tu ritmo también cuenta.', author: 'MindCare' },
    { text: 'El progreso real suele ser silencioso, pero constante.', author: 'MindCare' },
    { text: 'Pedir ayuda es una decisión de fortaleza, no de debilidad.', author: 'MindCare' },
    { text: 'Cuida tu mente como cuidas a las personas que más quieres.', author: 'MindCare' },
    { text: 'Puedes empezar de nuevo tantas veces como lo necesites.', author: 'MindCare' },
    { text: 'La paz interior se construye con hábitos pequeños.', author: 'MindCare' },
    { text: 'Tu valor no depende de un día difícil.', author: 'MindCare' },
    { text: 'Celebra lo que sí lograste, incluso si fue poco.', author: 'MindCare' },
    { text: 'Una pausa consciente puede cambiar todo tu día.', author: 'MindCare' },
    { text: 'No estás tarde: estás en tu propio proceso.', author: 'MindCare' },
    { text: 'Tu salud mental merece el mismo cuidado que tu cuerpo.', author: 'MindCare' },
    { text: 'Respira, suelta y vuelve a empezar con calma.', author: 'MindCare' },
    { text: 'Pequeños hábitos, grandes cambios emocionales.', author: 'MindCare' },
    { text: 'La paciencia contigo también es amor propio.', author: 'MindCare' },
    { text: 'Un paso lento sigue siendo un paso.', author: 'MindCare' },
    { text: 'Tu mente también necesita descanso para florecer.', author: 'MindCare' },
    { text: 'Hoy elige hablarte con más compasión.', author: 'MindCare' },
    { text: 'Está bien no poder con todo al mismo tiempo.', author: 'MindCare' },
    { text: 'Escuchar tus emociones es una forma de cuidarte.', author: 'MindCare' },
    { text: 'No se trata de perfección, se trata de constancia.', author: 'MindCare' },
    { text: 'Tu bienestar es una decisión diaria.', author: 'MindCare' },
    { text: 'Permítete descansar sin culpa.', author: 'MindCare' },
    { text: 'Cada día trae una nueva oportunidad para empezar.', author: 'MindCare' },
    { text: 'Tu proceso importa más que la prisa.', author: 'MindCare' },
    { text: 'Hoy avanza con amabilidad hacia ti.', author: 'MindCare' },
    { text: 'Cuidarte no es egoísmo, es necesidad.', author: 'MindCare' },
    { text: 'No minimices tus avances: cuentan mucho.', author: 'MindCare' },
    { text: 'Una mente en calma toma mejores decisiones.', author: 'MindCare' },
    { text: 'Tu ritmo es válido, aunque sea distinto.', author: 'MindCare' },
    { text: 'Sentir también es parte de sanar.', author: 'MindCare' },
    { text: 'Hoy puedes elegir una pausa consciente.', author: 'MindCare' },
    { text: 'Poco a poco también se llega lejos.', author: 'MindCare' },
    { text: 'No tienes que hacerlo todo solo.', author: 'MindCare' },
    { text: 'La calma se practica, no aparece por accidente.', author: 'MindCare' },
    { text: 'Ser amable contigo transforma tus días.', author: 'MindCare' },
    { text: 'Está bien pedir tiempo para ti.', author: 'MindCare' },
    { text: 'Tu valor no cambia por un mal momento.', author: 'MindCare' },
    { text: 'Haz espacio para respirar antes de reaccionar.', author: 'MindCare' },
    { text: 'Hoy date crédito por seguir intentándolo.', author: 'MindCare' },
    { text: 'Tu paz interior merece prioridad.', author: 'MindCare' },
    { text: 'Un día a la vez también es progreso.', author: 'MindCare' },
    { text: 'Tu historia no termina en un día difícil.', author: 'MindCare' },
    { text: 'Descansar también impulsa tu crecimiento.', author: 'MindCare' },
    { text: 'La claridad llega cuando te escuchas.', author: 'MindCare' },
    { text: 'Hoy elige una acción pequeña por tu bienestar.', author: 'MindCare' },
    { text: 'Mereces hablarte con respeto y cariño.', author: 'MindCare' },
    { text: 'Tu bienestar emocional sí importa.', author: 'MindCare' },
    { text: 'No compares tu proceso: honra tu camino.', author: 'MindCare' },
    { text: 'Respirar profundo también es autocuidado.', author: 'MindCare' },
    { text: 'Sostenerte en días difíciles también es valentía.', author: 'MindCare' },
    { text: 'Aprender a pausar es una habilidad poderosa.', author: 'MindCare' },
    { text: 'Hoy puedes elegir empezar de nuevo.', author: 'MindCare' },
    { text: 'Cuida tus pensamientos, cuidas tu energía.', author: 'MindCare' },
    { text: 'No todo avance se ve, pero se siente.', author: 'MindCare' },
    { text: 'Tu calma vale más que la urgencia externa.', author: 'MindCare' },
    { text: 'Tu bienestar no se negocia.', author: 'MindCare' },
    { text: 'La mejor inversión diaria es cuidarte.', author: 'MindCare' },
    { text: 'Hoy practica gratitud por lo que sí tienes.', author: 'MindCare' },
    { text: 'Tu mente merece espacios de silencio.', author: 'MindCare' },
    { text: 'Cada respiración consciente suma.', author: 'MindCare' },
    { text: 'La autocompasión también se entrena.', author: 'MindCare' },
    { text: 'No eres tus pensamientos, eres quien los observa.', author: 'MindCare' },
    { text: 'Date permiso para ir paso a paso.', author: 'MindCare' },
    { text: 'El equilibrio se construye, no se encuentra.', author: 'MindCare' },
    { text: 'Hoy haz algo que te devuelva calma.', author: 'MindCare' },
    { text: 'Lo simple también sana: respirar, hidratarte, descansar.', author: 'MindCare' },
    { text: 'Tu esfuerzo diario sí está dando frutos.', author: 'MindCare' },
    { text: 'La paz mental comienza con límites saludables.', author: 'MindCare' },
    { text: 'No subestimes el poder de una rutina amable.', author: 'MindCare' },
    { text: 'Sigue, incluso si hoy avanzas despacio.', author: 'MindCare' },
    { text: 'Eres suficiente, incluso en tus días bajos.', author: 'MindCare' },
    { text: 'Tu bienestar merece tiempo y atención.', author: 'MindCare' }
];

const setRandomQuote = () => {
    if (!dailyQuote || !dailyQuoteAuthor) {
        return;
    }

    if (isQuoteAnimating) {
        return;
    }

    isQuoteAnimating = true;

    const currentText = (dailyQuote.textContent || '').replace(/^"|"$/g, '').trim();

    if (!quoteDeck.length) {
        const pool = MOTIVATIONAL_QUOTES.filter((quote) => quote.text !== currentText);
        quoteDeck = shuffleQuotes(pool.length ? pool : MOTIVATIONAL_QUOTES);
    }

    const selectedQuote = quoteDeck.pop();

    dailyQuote.classList.remove('quote-in');
    dailyQuoteAuthor.classList.remove('quote-author-in');
    dailyQuote.classList.add('quote-out');
    dailyQuoteAuthor.classList.add('quote-author-out');

    setTimeout(() => {
        dailyQuote.textContent = `"${selectedQuote.text}"`;
        dailyQuoteAuthor.textContent = selectedQuote.author;

        dailyQuote.classList.remove('quote-out');
        dailyQuoteAuthor.classList.remove('quote-author-out');
        dailyQuote.classList.add('quote-in');
        dailyQuoteAuthor.classList.add('quote-author-in');

        setTimeout(() => {
            dailyQuote.classList.remove('quote-in');
            dailyQuoteAuthor.classList.remove('quote-author-in');
            isQuoteAnimating = false;
        }, 380);
    }, QUOTE_SWAP_MS);
};

const toISODate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const getWeekStartDate = (date = new Date()) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const weekday = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - weekday);
    return d;
};

const getCurrentWeekRange = () => {
    const start = getWeekStartDate(new Date());
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { start, end };
};

const formatRangeLabel = (start, end) => {
    const startLabel = start.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' });
    const endLabel = end.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
    return `${startLabel} - ${endLabel}`;
};

const normalizeEmail = (value) => String(value || '').trim().toLowerCase();

const normalizeEntry = (entry = {}) => ({
    date: String(entry.date || ''),
    mood: String(entry.mood || ''),
    resource: String(entry.resource || ''),
    note: String(entry.note || ''),
    updated_at: entry.updated_at || new Date().toISOString()
});

const getUserStorageKey = (email) => `${WEEKLY_DB_KEY}_${normalizeEmail(email) || 'anonimo'}`;

const saveSelectedUser = (name, email) => {
    const payload = {
        name: String(name || '').trim(),
        email: normalizeEmail(email)
    };
    localStorage.setItem(TRACKER_USER_KEY, JSON.stringify(payload));
};

const clearSelectedUser = () => {
    localStorage.removeItem(TRACKER_USER_KEY);
};

const saveAuthSession = (user) => {
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
};

const clearAuthSession = () => {
    localStorage.removeItem(AUTH_SESSION_KEY);
};

const readAuthSession = () => {
    try {
        const raw = localStorage.getItem(AUTH_SESSION_KEY);
        if (!raw) {
            return null;
        }
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.name || !parsed.email) {
            return null;
        }
        return {
            id: Number(parsed.id) || 0,
            name: String(parsed.name).trim(),
            email: normalizeEmail(parsed.email)
        };
    } catch {
        return null;
    }
};

const setAuthStatus = (message, isError = false) => {
    if (!authStatus) {
        return;
    }
    authStatus.textContent = message;
    authStatus.style.color = isError ? '#d14343' : 'var(--muted)';
};

const switchAuthMode = (mode = 'login') => {
    if (!authLoginForm || !authRegisterForm || !authLoginTab || !authRegisterTab || !authSessionPanel) {
        return;
    }

    const isLogin = mode === 'login';
    authLoginTab.classList.toggle('active', isLogin);
    authRegisterTab.classList.toggle('active', !isLogin);
    authLoginForm.classList.toggle('auth-hidden', !isLogin || Boolean(currentAuthUser));
    authRegisterForm.classList.toggle('auth-hidden', isLogin || Boolean(currentAuthUser));
    authSessionPanel.classList.toggle('auth-hidden', !currentAuthUser);
};

const updateLoginButton = () => {
    if (!loginBtn) {
        return;
    }
    loginBtn.textContent = currentAuthUser ? `Cuenta: ${currentAuthUser.name}` : 'Iniciar sesión';
};

const applyAuthUserToTracker = async (user) => {
    if (!trackerName || !trackerEmail) {
        return;
    }

    trackerName.value = user ? user.name : '';
    trackerEmail.value = user ? user.email : '';
    trackerName.readOnly = Boolean(user);
    trackerEmail.readOnly = Boolean(user);
    trackerName.title = user ? 'Campo vinculado a tu sesión' : '';
    trackerEmail.title = user ? 'Campo vinculado a tu sesión' : '';

    if (user) {
        saveSelectedUser(user.name, user.email);
        await loadEntriesForUser(user.email);
    } else {
        clearSelectedUser();
        await loadEntriesForUser('');
        if (trackerStatus) {
            trackerStatus.textContent = 'Sesión cerrada. Inicia sesión para guardar un nuevo registro.';
            trackerStatus.style.color = 'var(--muted)';
        }
    }
};

const setCurrentAuthUser = async (user) => {
    currentAuthUser = user
        ? {
            id: Number(user.id) || 0,
            name: String(user.name || '').trim(),
            email: normalizeEmail(user.email)
        }
        : null;

    if (currentAuthUser) {
        saveAuthSession(currentAuthUser);
        if (authSessionText) {
            authSessionText.textContent = `Sesión activa: ${currentAuthUser.name} (${currentAuthUser.email})`;
        }
    } else {
        clearAuthSession();
        if (authSessionText) {
            authSessionText.textContent = 'Sesión no iniciada';
        }
    }

    updateLoginButton();
    switchAuthMode('login');
    await applyAuthUserToTracker(currentAuthUser);
};

const openAuthModal = (mode = 'login') => {
    if (!authModal) {
        return;
    }
    authModal.classList.add('active');
    authModal.setAttribute('aria-hidden', 'false');
    switchAuthMode(mode);
    setAuthStatus(currentAuthUser ? 'Tu sesión está activa.' : 'Inicia sesión o crea tu cuenta para guardar datos en este navegador.');
};

const closeAuthModal = () => {
    if (!authModal) {
        return;
    }
    authModal.classList.remove('active');
    authModal.setAttribute('aria-hidden', 'true');
};

const readLocalAuthUsers = () => {
    try {
        const raw = localStorage.getItem(AUTH_LOCAL_USERS_KEY);
        if (!raw) {
            return [];
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

const writeLocalAuthUsers = (users) => {
    localStorage.setItem(AUTH_LOCAL_USERS_KEY, JSON.stringify(users));
};

const getNextLocalAuthId = (users) => users.reduce((max, user) => Math.max(max, Number(user.id) || 0), 0) + 1;

const localAuthRegister = (payload = {}) => {
    const name = String(payload.name || '').trim();
    const email = normalizeEmail(payload.email);
    const password = String(payload.password || '');

    if (!name || !email || password.length < 6) {
        throw new Error('Nombre, correo y contraseña mínima de 6 caracteres.');
    }

    const users = readLocalAuthUsers();
    const alreadyExists = users.some((user) => normalizeEmail(user.email) === email);
    if (alreadyExists) {
        throw new Error('Este correo ya está registrado.');
    }

    const createdUser = {
        id: getNextLocalAuthId(users),
        name,
        email,
        password,
        created_at: new Date().toISOString()
    };

    users.push(createdUser);
    writeLocalAuthUsers(users);

    return {
        success: true,
        source: 'local',
        user: {
            id: createdUser.id,
            name: createdUser.name,
            email: createdUser.email
        }
    };
};

const localAuthLogin = (payload = {}) => {
    const email = normalizeEmail(payload.email);
    const password = String(payload.password || '');

    if (!email || !password) {
        throw new Error('Completa correo y contraseña.');
    }

    const users = readLocalAuthUsers();
    const user = users.find((candidate) => normalizeEmail(candidate.email) === email);
    if (!user || String(user.password) !== password) {
        throw new Error('Email o contraseña incorrectos.');
    }

    return {
        success: true,
        source: 'local',
        user: {
            id: Number(user.id) || 0,
            name: String(user.name || '').trim(),
            email: normalizeEmail(user.email)
        }
    };
};

const authApiRequest = async (path, payload) => {
    if (path === '/auth/register') {
        return localAuthRegister(payload);
    }
    if (path === '/auth/login') {
        return localAuthLogin(payload);
    }
    throw new Error('Ruta de autenticación no soportada.');
};

const initAuth = () => {
    if (!authModal || !authLoginForm || !authRegisterForm || !authLoginTab || !authRegisterTab) {
        return;
    }

    const savedSession = readAuthSession();
    if (savedSession) {
        setCurrentAuthUser(savedSession);
    } else {
        updateLoginButton();
    }

    if (authCloseBtn) {
        authCloseBtn.addEventListener('click', closeAuthModal);
    }

    authModal.addEventListener('click', (event) => {
        if (event.target === authModal) {
            closeAuthModal();
        }
    });

    authLoginTab.addEventListener('click', () => switchAuthMode('login'));
    authRegisterTab.addEventListener('click', () => switchAuthMode('register'));

    authLoginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const email = normalizeEmail(authLoginEmail ? authLoginEmail.value : '');
        const password = String(authLoginPassword ? authLoginPassword.value : '');

        if (!email || !password) {
            setAuthStatus('Completa correo y contraseña.', true);
            return;
        }

        try {
            const payload = await authApiRequest('/auth/login', { email, password });
            await setCurrentAuthUser(payload.user);
            setAuthStatus('Inicio de sesión exitoso.');
            showNotice('Sesión iniciada');
            closeAuthModal();
        } catch (error) {
            setAuthStatus(error.message || 'No se pudo iniciar sesión.', true);
        }
    });

    authRegisterForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const name = String(authRegisterName ? authRegisterName.value : '').trim();
        const email = normalizeEmail(authRegisterEmail ? authRegisterEmail.value : '');
        const password = String(authRegisterPassword ? authRegisterPassword.value : '');

        if (!name || !email || password.length < 6) {
            setAuthStatus('Nombre, correo y contraseña mínima de 6 caracteres.', true);
            return;
        }

        try {
            const payload = await authApiRequest('/auth/register', { name, email, password });
            await setCurrentAuthUser(payload.user);
            setAuthStatus('Cuenta creada correctamente.');
            showNotice('Cuenta creada e iniciada');
            closeAuthModal();
        } catch (error) {
            setAuthStatus(error.message || 'No se pudo crear la cuenta.', true);
        }
    });

    if (authLogoutBtn) {
        authLogoutBtn.addEventListener('click', async () => {
            await setCurrentAuthUser(null);
            setAuthStatus('Sesión cerrada.');
            showNotice('Sesión cerrada');
        });
    }
};

const readSelectedUser = () => {
    try {
        const raw = localStorage.getItem(TRACKER_USER_KEY);
        if (!raw) {
            return { name: '', email: '' };
        }
        const parsed = JSON.parse(raw) || {};
        return {
            name: String(parsed.name || '').trim(),
            email: normalizeEmail(parsed.email)
        };
    } catch {
        return { name: '', email: '' };
    }
};

const parseStoredEntries = () => {
    return [...trackerEntriesCache];
};

const parseLocalEntriesByEmail = (email) => {
    try {
        const raw = localStorage.getItem(getUserStorageKey(email));
        if (!raw) {
            return [];
        }
        const parsed = JSON.parse(raw) || {};
        const currentWeekKey = toISODate(getWeekStartDate(new Date()));
        const weekEntries = parsed[currentWeekKey];
        return Array.isArray(weekEntries) ? weekEntries.map(normalizeEntry) : [];
    } catch {
        return [];
    }
};

const saveStoredEntries = (entries, email = trackerActiveEmail) => {
    trackerEntriesCache = [...entries].map(normalizeEntry);
    const currentWeekKey = toISODate(getWeekStartDate(new Date()));
    const payload = {
        [currentWeekKey]: trackerEntriesCache
    };
    localStorage.setItem(getUserStorageKey(email), JSON.stringify(payload));
};

const loadEntriesForUser = async (email) => {
    const normalizedEmail = normalizeEmail(email);
    trackerActiveEmail = normalizedEmail;

    if (!normalizedEmail) {
        trackerEntriesCache = [];
        renderWeeklySummary();
        renderCalendar();
        return;
    }

    trackerEntriesCache = parseLocalEntriesByEmail(normalizedEmail);
    renderWeeklySummary();
    renderCalendar();
};

const saveEntryWithFallback = async (payload) => {
    const entries = parseStoredEntries();
    const existingIndex = entries.findIndex(entry => entry.date === payload.date);
    const newEntry = {
        date: payload.date,
        mood: payload.mood,
        resource: payload.resource,
        note: payload.note,
        updated_at: new Date().toISOString()
    };

    if (existingIndex >= 0) {
        entries[existingIndex] = newEntry;
    } else {
        entries.push(newEntry);
    }

    entries.sort((a, b) => String(a.date).localeCompare(String(b.date)));
    saveStoredEntries(entries, payload.email);
    return { source: 'local' };
};

const getLast7DaysEntries = (entries) => {
    const { start, end } = getCurrentWeekRange();
    end.setHours(23, 59, 59, 999);

    return entries.filter((entry) => {
        const d = new Date(`${entry.date}T00:00:00`);
        return d >= start && d <= end;
    });
};

const getTopLabel = (items, fallback = 'Sin datos') => {
    if (!items.length) {
        return fallback;
    }

    const counter = {};
    items.forEach((item) => {
        counter[item] = (counter[item] || 0) + 1;
    });

    return Object.keys(counter).sort((a, b) => counter[b] - counter[a])[0] || fallback;
};

const escapeText = (value) => String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

const buildPrintableSummaryHTML = (weeklyEntries, topMood, topResource, generatedAt) => {
    const rows = weeklyEntries.length
        ? weeklyEntries.map((entry) => `
            <tr>
                <td>${escapeText(entry.date)}</td>
                <td>${escapeText(entry.mood)}</td>
                <td>${escapeText(entry.resource)}</td>
                <td>${escapeText(entry.note || '-')}</td>
            </tr>
        `).join('')
        : '<tr><td colspan="4">Sin registros en los ultimos 7 dias.</td></tr>';

    return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Resumen MindCare</title>
<style>
    body { font-family: Arial, sans-serif; margin: 24px; color: #223; }
    h1 { margin: 0 0 6px; }
    .meta { margin: 4px 0 14px; color: #566; }
    .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 16px; }
    .card { border: 1px solid #ccd7ea; border-radius: 8px; padding: 10px; }
    .label { font-size: 12px; color: #667; margin-bottom: 4px; }
    .value { font-size: 18px; font-weight: 700; color: #2f86f6; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #d9e1ee; padding: 8px; text-align: left; font-size: 13px; }
    th { background: #eef5ff; }
</style>
</head>
<body>
    <h1>Resumen semanal MindCare</h1>
    <p class="meta">Generado: ${escapeText(generatedAt)}</p>
    <div class="cards">
        <div class="card"><div class="label">Dias registrados</div><div class="value">${weeklyEntries.length}</div></div>
        <div class="card"><div class="label">Emocion mas frecuente</div><div class="value">${escapeText(topMood)}</div></div>
        <div class="card"><div class="label">Recurso mas usado</div><div class="value">${escapeText(topResource)}</div></div>
    </div>
    <h2>Detalle de registros (ultimos 7 dias)</h2>
    <table>
        <thead>
            <tr>
                <th>Fecha</th>
                <th>Estado de animo</th>
                <th>Recurso</th>
                <th>Nota</th>
            </tr>
        </thead>
        <tbody>${rows}</tbody>
    </table>
    <p style="margin-top:12px;font-size:12px;color:#667">Si tu navegador no descarga automaticamente, usa Compartir o Imprimir y luego Guardar como PDF.</p>
</body>
</html>`;
};

const triggerBlobDownload = (blob, fileName) => {
    try {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1800);
        return true;
    } catch {
        return false;
    }
};

const openPrintFallback = (html) => {
    try {
        const printFrame = document.createElement('iframe');
        printFrame.style.position = 'fixed';
        printFrame.style.right = '-9999px';
        printFrame.style.bottom = '0';
        printFrame.style.width = '1px';
        printFrame.style.height = '1px';
        printFrame.setAttribute('aria-hidden', 'true');
        document.body.appendChild(printFrame);
        const frameDoc = printFrame.contentWindow && printFrame.contentWindow.document;
        if (!frameDoc) {
            return false;
        }
        frameDoc.open();
        frameDoc.write(html);
        frameDoc.close();
        setTimeout(() => {
            if (printFrame.contentWindow) {
                printFrame.contentWindow.focus();
                printFrame.contentWindow.print();
            }
            setTimeout(() => printFrame.remove(), 1800);
        }, 260);
        return true;
    } catch {
        return false;
    }
};

const trySharePdfFile = async (blob, fileName) => {
    if (typeof navigator === 'undefined' || typeof File === 'undefined') {
        return false;
    }

    if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
        return false;
    }

    try {
        const pdfFile = new File([blob], fileName, { type: 'application/pdf' });
        if (!navigator.canShare({ files: [pdfFile] })) {
            return false;
        }

        await navigator.share({
            title: 'Resumen semanal MindCare',
            text: 'Resumen generado desde MindCare',
            files: [pdfFile]
        });
        return true;
    } catch {
        return false;
    }
};

const exportWeeklySummaryToPDF = async () => {
    const jsPDFConstructor = window.jspdf && window.jspdf.jsPDF;
    const entries = parseStoredEntries();
    const weeklyEntries = getLast7DaysEntries(entries).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const topMood = getTopLabel(weeklyEntries.map(e => e.mood));
    const topResource = getTopLabel(weeklyEntries.map(e => e.resource));
    const now = new Date().toLocaleString('es-CO');
    const fileDate = toISODate(new Date());
    const fileName = `mindcare-resumen-${fileDate}.pdf`;
    const reportHTML = buildPrintableSummaryHTML(weeklyEntries, topMood, topResource, now);

    if (!jsPDFConstructor) {
        const printed = openPrintFallback(reportHTML);
        if (printed) {
            showNotice('Abriendo opcion de impresion para guardar PDF.');
        } else {
            showNotice('Tu navegador bloqueo la exportacion. Prueba desde Chrome.');
        }
        return;
    }

    try {
        const doc = new jsPDFConstructor({ unit: 'pt', format: 'a4' });
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const marginX = 40;
        const lineHeight = 16;
        const maxTextWidth = pageWidth - marginX * 2;
        let y = 56;

        const writeLines = (text, options = {}) => {
            const { size = 11, bold = false, gap = lineHeight } = options;
            doc.setFont('helvetica', bold ? 'bold' : 'normal');
            doc.setFontSize(size);

            const lines = Array.isArray(text) ? text : doc.splitTextToSize(String(text), maxTextWidth);
            lines.forEach((line) => {
                if (y > pageHeight - 52) {
                    doc.addPage();
                    y = 56;
                }
                doc.text(String(line), marginX, y);
                y += gap;
            });
        };

        writeLines('Resumen semanal MindCare', { size: 18, bold: true, gap: 22 });
        writeLines(`Generado: ${now}`, { size: 10, gap: 18 });
        writeLines(`Dias registrados: ${weeklyEntries.length}`, { bold: true });
        writeLines(`Emocion mas frecuente: ${topMood}`);
        writeLines(`Recurso mas usado: ${topResource}`, { gap: 22 });
        writeLines('Detalle de registros (ultimos 7 dias)', { size: 13, bold: true, gap: 18 });

        if (!weeklyEntries.length) {
            writeLines('Sin registros en los ultimos 7 dias.');
        } else {
            weeklyEntries.forEach((entry, index) => {
                const block = [
                    `${index + 1}. Fecha: ${entry.date}`,
                    `   Estado de animo: ${entry.mood}`,
                    `   Recurso: ${entry.resource}`,
                    `   Nota: ${entry.note ? entry.note : '-'}`
                ];
                writeLines(block, { gap: 15 });
                y += 4;
            });
        }

        const pdfBlob = doc.output('blob');
        const wasShared = await trySharePdfFile(pdfBlob, fileName);

        if (!wasShared) {
            const wasDownloaded = triggerBlobDownload(pdfBlob, fileName);
            if (!wasDownloaded) {
                const printed = openPrintFallback(reportHTML);
                if (printed) {
                    showNotice('No se pudo descargar directo. Usa Guardar como PDF en impresion.');
                    return;
                }
            }
        }

        showNotice('Resumen PDF generado correctamente.');
    } catch {
        const printed = openPrintFallback(reportHTML);
        if (printed) {
            showNotice('Error al generar archivo. Se abrio impresion para guardar PDF.');
            return;
        }
        showNotice('No se pudo exportar el PDF en este dispositivo.');
    }
};

const getMoodClass = (mood) => {
    const value = String(mood || '').toLowerCase();
    if (value === 'feliz' || value === 'calma') {
        return 'mood-calm';
    }
    if (value === 'estresado') {
        return 'mood-alert';
    }
    if (value === 'triste' || value === 'ansioso') {
        return 'mood-low';
    }
    return '';
};

const renderWeeklySummary = () => {
    if (!weeklySummaryDays || !weeklySummaryMood || !weeklySummaryResource) {
        return;
    }

    const entries = parseStoredEntries();
    const weeklyEntries = getLast7DaysEntries(entries);

    weeklySummaryDays.textContent = String(weeklyEntries.length);
    weeklySummaryMood.textContent = getTopLabel(weeklyEntries.map(e => e.mood));
    weeklySummaryResource.textContent = getTopLabel(weeklyEntries.map(e => e.resource));
};

const renderCalendar = () => {
    if (!emotionalCalendarGrid || !weekRangeLabel) {
        return;
    }

    const entries = parseStoredEntries();
    const byDate = {};
    entries.forEach((entry) => {
        byDate[entry.date] = entry;
    });

    const { start, end } = getCurrentWeekRange();
    weekRangeLabel.textContent = formatRangeLabel(start, end);

    emotionalCalendarGrid.innerHTML = '';

    for (let i = 0; i < 7; i += 1) {
        const cellDate = new Date(start);
        cellDate.setDate(start.getDate() + i);
        const isoDate = toISODate(cellDate);
        const entry = byDate[isoDate];
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = `calendar-cell ${entry ? getMoodClass(entry.mood) : ''}`.trim();
        cell.textContent = String(cellDate.getDate());

        if (entry) {
            cell.title = `${entry.mood} · ${entry.resource}${entry.note ? ` · ${entry.note}` : ''}`;
        } else {
            cell.title = 'Sin registro';
        }

        emotionalCalendarGrid.appendChild(cell);
    }
};

const setTrackerTodayDate = () => {
    if (!trackerDate) {
        return;
    }
    trackerDate.value = toISODate(new Date());
};

const initDailyTracker = () => {
    if (!dailyTrackerForm || !trackerDate || !trackerMood || !trackerResource || !trackerStatus || !trackerName || !trackerEmail) {
        return;
    }

    const savedUser = readSelectedUser();
    trackerName.value = savedUser.name;
    trackerEmail.value = savedUser.email;

    setTrackerTodayDate();
    const { start, end } = getCurrentWeekRange();
    trackerDate.min = toISODate(start);
    trackerDate.max = toISODate(end);
    loadEntriesForUser(savedUser.email);

    trackerEmail.addEventListener('blur', async () => {
        const email = normalizeEmail(trackerEmail.value);
        await loadEntriesForUser(email);
    });

    if (trackerTodayBtn) {
        trackerTodayBtn.addEventListener('click', setTrackerTodayDate);
    }

    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', exportWeeklySummaryToPDF);
    }

    dailyTrackerForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (!currentAuthUser) {
            trackerStatus.textContent = 'Debes iniciar sesión para guardar registros en tu cuenta.';
            trackerStatus.style.color = '#d14343';
            openAuthModal('login');
            return;
        }

        const name = String(trackerName.value || '').trim();
        const email = normalizeEmail(trackerEmail.value);
        const date = trackerDate.value;
        const mood = trackerMood.value;
        const resource = trackerResource.value;
        const note = trackerNote ? trackerNote.value.trim() : '';

        if (!name || !email || !date || !mood || !resource) {
            trackerStatus.textContent = 'Completa nombre, correo, fecha, estado de ánimo y recurso antes de guardar.';
            trackerStatus.style.color = '#d14343';
            return;
        }

        const { start: weekStart, end: weekEnd } = getCurrentWeekRange();
        const selectedDate = new Date(`${date}T00:00:00`);
        if (selectedDate < weekStart || selectedDate > weekEnd) {
            trackerStatus.textContent = 'Solo puedes registrar datos dentro de la semana actual.';
            trackerStatus.style.color = '#d14343';
            return;
        }

        if (email !== normalizeEmail(currentAuthUser.email)) {
            trackerStatus.textContent = 'El correo del registro debe coincidir con tu sesión iniciada.';
            trackerStatus.style.color = '#d14343';
            return;
        }

        saveSelectedUser(name, email);
        trackerActiveEmail = email;

        await saveEntryWithFallback({
            name,
            email,
            date,
            mood,
            resource,
            note
        });

        renderWeeklySummary();
        renderCalendar();

        trackerStatus.textContent = `Registro guardado para ${date} en localStorage.`;
        trackerStatus.style.color = '#1d7f4f';
        showNotice('Registro guardado.');
    });
};

// ESTA PARTE PRENDE/APAGA MODO OSCURO Y LO DEJA GUARDADO
const DARK_MODE_KEY = 'mindcare_dark_mode';

const initDarkMode = () => {
    const isDarkMode = localStorage.getItem(DARK_MODE_KEY) === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        if (darkModeBtn) {
            darkModeBtn.textContent = '☀️';
        }
    }
};

if (darkModeBtn) {
    darkModeBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDarkMode = document.body.classList.contains('dark-mode');
        localStorage.setItem(DARK_MODE_KEY, isDarkMode);
        darkModeBtn.textContent = isDarkMode ? '☀️' : '🌙';
    });
}

initDarkMode();
setRandomQuote();
initDailyTracker();
initAuth();

if (newQuoteBtn) {
    newQuoteBtn.addEventListener('click', setRandomQuote);
}

// LE METE UN RESALTADO RÁPIDO VISUAL A UNA SECCIÓN
const focusSection = (selector) => {
    const section = document.querySelector(selector);
    if (!section) {
        return;
    }

    section.classList.add('section-focus');
    setTimeout(() => section.classList.remove('section-focus'), 850);
};

// MARCA EN EL MENÚ DÓNDE ESTÁ PARADO EL USUARIO
const updateActiveMenu = (id) => {
    menuLinks.forEach((link) => {
        const isActive = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('active', isActive);
    });
};

// MENSAJE FLOTANTE CORTO PARA FEEDBACK RÁPIDO
const showNotice = (message) => {
    if (!notice) {
        return;
    }

    notice.textContent = message;
    notice.classList.add('show');
    if (noticeTimer) {
        clearTimeout(noticeTimer);
    }
    noticeTimer = setTimeout(() => {
        notice.classList.remove('show');
    }, 2300);
};

const closeMobileMenu = () => {
    if (!mainMenu || !menuToggleBtn) {
        return;
    }

    mainMenu.classList.remove('open');
    menuToggleBtn.setAttribute('aria-expanded', 'false');
    menuToggleBtn.textContent = '☰';
};

const initMobileMenu = () => {
    if (!mainMenu || !menuToggleBtn) {
        return;
    }

    menuToggleBtn.addEventListener('click', () => {
        const isOpen = mainMenu.classList.toggle('open');
        menuToggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        menuToggleBtn.textContent = isOpen ? '✕' : '☰';
    });

    menuLinks.forEach((link) => {
        link.addEventListener('click', closeMobileMenu);
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 920) {
            closeMobileMenu();
        }
    });
};

initMobileMenu();

// SI EL ENLACE ES INTERNO (#), ACTUALIZA ESTADO DEL MENÚ
menuLinks.forEach((link) => {
    link.addEventListener('click', () => {
        const href = link.getAttribute('href') || '';
        if (!href.startsWith('#')) {
            return;
        }

        const targetId = href.replace('#', '');
        if (targetId) {
            updateActiveMenu(targetId);
            focusSection(href);
        }
    });
});

// DETECTA SCROLL PARA DEJAR ACTIVO EL LINK CORRECTO DEL MENÚ
const sections = ['inicio', 'acerca', 'servicios', 'recursos'];
window.addEventListener('scroll', () => {
    const scrollPosition = window.scrollY + 170;
    sections.forEach((id) => {
        const section = document.getElementById(id);
        if (!section) {
            return;
        }

        const top = section.offsetTop;
        const bottom = top + section.offsetHeight;
        if (scrollPosition >= top && scrollPosition < bottom) {
            updateActiveMenu(id);
        }
    });
});

// BOTONES DE LA PORTADA
const startMindCareJourney = () => {
    if (currentAuthUser) {
        const trackerSection = document.getElementById('seguimiento');
        if (trackerSection) {
            trackerSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            focusSection('#seguimiento');
            return;
        }
    }

    openAuthModal('register');
    showNotice('Crea tu cuenta para comenzar.');
};

if (heroStartBtn) {
    heroStartBtn.addEventListener('click', () => {
        startMindCareJourney();
    });
}

if (heroExploreBtn) {
    heroExploreBtn.addEventListener('click', () => {
        window.location.href = 'servicios.html';
    });
}

// BOTONES DE ACCIONES GENERALES
if (loginBtn) {
    loginBtn.addEventListener('click', () => {
        openAuthModal('login');
    });
}

if (startBtn) {
    startBtn.addEventListener('click', () => {
        startMindCareJourney();
    });
}

// TARJETAS DE SERVICIO: AL TOCAR/CLICK, MUESTRAN UN TIP
serviceCards.forEach((card) => {
    const showTip = () => {
        const tip = card.dataset.tip;
        if (tip && serviceTip) {
            serviceTip.textContent = `Tip: ${tip}`;
        }
    };

    card.addEventListener('click', () => {
        showTip();
    });
    
    card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            showTip();
            // Simula click para ejecutar onclick
            const clickEvent = new MouseEvent('click', {
                view: window,
                bubbles: true,
                cancelable: true
            });
            card.dispatchEvent(clickEvent);
        }
    });
});

// ESTADO DE ÁNIMO: SELECCIONA UNO Y ACTUALIZA TEXTO
moodButtons.forEach((button) => {
    button.addEventListener('click', () => {
        moodButtons.forEach((item) => item.classList.remove('selected'));
        button.classList.add('selected');
        const selectedMood = button.dataset.mood;
        moodResult.innerHTML = `Estado seleccionado: <strong>${selectedMood}</strong>`;
    });
});

