// MODO OSCURO PARA LA PÁGINA DE PREGUNTAS FRECUENTES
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

// ACORDEÓN DE PREGUNTAS FRECUENTES: ABRE UNA RESPUESTA Y CIERRA LAS DEMÁS
const faqHeaders = document.querySelectorAll('.faq-header');
const faqItems = document.querySelectorAll('.faq-item');

const closeAllFaqItems = () => {
    faqItems.forEach((item) => {
        item.classList.remove('open');
    });

    faqHeaders.forEach((header) => {
        header.classList.remove('open');
        header.setAttribute('aria-expanded', 'false');
    });

    document.querySelectorAll('.faq-content').forEach((content) => {
        content.classList.remove('open');
    });
};

const openFaqItem = (faqItem, header) => {
    faqItem.classList.add('open');
    header.classList.add('open');
    header.setAttribute('aria-expanded', 'true');
    if (header.nextElementSibling) {
        header.nextElementSibling.classList.add('open');
    }
};

faqHeaders.forEach((header) => {
    header.addEventListener('click', () => {
        const faqItem = header.parentElement;
        const isOpen = faqItem.classList.contains('open');

        // PRIMERO CERRAMOS TODO PARA QUE SOLO QUEDE UNA ABIERTA
        closeAllFaqItems();

        // SI LA ACTUAL ESTABA CERRADA, LA ABRIMOS
        if (!isOpen) {
            openFaqItem(faqItem, header);
        }
    });

    // ACCESIBILIDAD: ENTER Y ESPACIO TAMBIÉN DISPARAN APERTURA
    header.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            header.click();
        }
    });
});
