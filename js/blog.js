// MODO OSCURO COMPARTIDO ENTRE PÁGINAS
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

// INTERACCIÓN SIMPLE: CLIC EN TARJETA PARA MOSTRAR DEMO DEL ARTÍCULO
const blogCards = document.querySelectorAll('.blog-card');

blogCards.forEach((card) => {
    card.addEventListener('click', () => {
        const title = card.querySelector('.blog-title').textContent;
        alert(`Artículo: ${title}\n\n(Esta es una versión demo. En la versión completa, se abrirá el artículo completo)`);
    });
    
    card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            card.click();
        }
    });
});
