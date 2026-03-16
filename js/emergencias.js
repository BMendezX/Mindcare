// MODO OSCURO GUARDADO EN LOCALSTORAGE
const DARK_MODE_KEY = 'mindcare_dark_mode';

const initDarkMode = () => {
    const isDarkMode = localStorage.getItem(DARK_MODE_KEY) === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        const darkModeBtn = document.getElementById('darkModeBtn');
        if (darkModeBtn) {
            darkModeBtn.textContent = '☀️';
        }
    }
};

const darkModeBtn = document.getElementById('darkModeBtn');
if (darkModeBtn) {
    darkModeBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDarkMode = document.body.classList.contains('dark-mode');
        localStorage.setItem(DARK_MODE_KEY, isDarkMode);
        darkModeBtn.textContent = isDarkMode ? '☀️' : '🌙';
    });
}

initDarkMode();

// SISTEMA DE AVISOS CORTOS (TOAST)
const notice = document.getElementById('notice');
let noticeTimer = null;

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

// LO DEJAMOS GLOBAL PORQUE SE LLAMA DESDE BOTONES CON ONCLICK EN LA PÁGINA
window.showNotice = showNotice;
