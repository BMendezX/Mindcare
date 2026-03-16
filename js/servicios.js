// MODO OSCURO COMPARTIDO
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

// LÓGICA DE FILTROS POR CATEGORÍA EN SERVICIOS
const filterButtons = document.querySelectorAll('.filter-chip');
const serviceItems = document.querySelectorAll('.service-item');
const servicesStatus = document.getElementById('servicesStatus');
const SERVICES_FILTER_KEY = 'mindcare_services_filter';

// MUESTRA/OCULTA TARJETAS SEGÚN EL FILTRO Y ACTUALIZA ESTADO TEXTUAL
const applyFilter = (filter) => {
    let visibleCount = 0;

    serviceItems.forEach((item) => {
        const serviceType = item.dataset.service;
        const isVisible = filter === 'all' || serviceType === filter;
        item.classList.toggle('hidden', !isVisible);
        if (isVisible) {
            visibleCount += 1;
        }
    });

    if (!servicesStatus) {
        return;
    }

    if (filter === 'all') {
        servicesStatus.textContent = 'Mostrando todos los servicios.';
        return;
    }

    servicesStatus.textContent = visibleCount
        ? `Mostrando ${visibleCount} servicio(s) en la categoría seleccionada.`
        : 'No hay servicios para esa categoría.';
};

filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
        filterButtons.forEach((item) => item.classList.remove('active'));
        button.classList.add('active');
        const selectedFilter = button.dataset.filter || 'all';
        applyFilter(selectedFilter);
        localStorage.setItem(SERVICES_FILTER_KEY, selectedFilter);
    });
});

// AL ENTRAR, RECUPERA ÚLTIMO FILTRO USADO
const savedFilter = localStorage.getItem(SERVICES_FILTER_KEY) || 'all';
const activeButton = Array.from(filterButtons).find(
    (button) => (button.dataset.filter || 'all') === savedFilter
);

filterButtons.forEach((item) => item.classList.remove('active'));
if (activeButton) {
    activeButton.classList.add('active');
    applyFilter(savedFilter);
} else {
    applyFilter('all');
}
