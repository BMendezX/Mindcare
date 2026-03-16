// MODO OSCURO PARA MANTENER LA EXPERIENCIA IGUAL EN TODO EL SITIO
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

// REFERENCIAS Y LLAVES PARA GUARDAR AVANCES DEL USUARIO
const resourceButtons = document.querySelectorAll('.resource-btn');
const resourceTitle = document.getElementById('resourceTitle');
const resourceText = document.getElementById('resourceText');
const checkItems = document.querySelectorAll('.check-item');
const guideStatus = document.getElementById('guideStatus');
const RESOURCE_SELECTED_KEY = 'mindcare_resource_selected';
const RESOURCE_GUIDES_KEY = 'mindcare_resource_guides_done';

// ACTUALIZA TEXTO DE PROGRESO (CUÁNTAS GUÍAS SE COMPLETARON)
const updateGuideStatus = () => {
    if (!guideStatus) {
        return;
    }

    const doneCount = Array.from(checkItems).filter((entry) => entry.classList.contains('done')).length;
    guideStatus.textContent = `Guías completadas: ${doneCount}/${checkItems.length}.`;
};

// ACTIVA UN RECURSO Y MUESTRA SU DETALLE EN EL PANEL
const selectResourceByIndex = (index) => {
    const button = resourceButtons[index];
    if (!button) {
        return;
    }

    resourceButtons.forEach((item) => item.classList.remove('selected'));
    button.classList.add('selected');

    if (resourceTitle) {
        resourceTitle.textContent = button.dataset.title || 'Recurso';
    }
    if (resourceText) {
        resourceText.textContent = button.dataset.detail || 'Sin detalle disponible.';
    }
};

// CUANDO SE ELIGE RECURSO, SE GUARDA PARA RECUPERAR LUEGO
resourceButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
        selectResourceByIndex(index);
        localStorage.setItem(RESOURCE_SELECTED_KEY, String(index));
    });
});

// MARCA/DESMARCA CHECKLIST Y LO PERSISTE
const toggleCheckItem = (item) => {
    item.classList.toggle('done');
    const doneIndexes = Array.from(checkItems)
        .map((entry, index) => (entry.classList.contains('done') ? index : null))
        .filter((index) => index !== null);
    localStorage.setItem(RESOURCE_GUIDES_KEY, JSON.stringify(doneIndexes));
    updateGuideStatus();
};

checkItems.forEach((item) => {
    item.addEventListener('click', () => toggleCheckItem(item));
    item.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggleCheckItem(item);
        }
    });
});

// RESTAURAMOS ÚLTIMO RECURSO ELEGIDO
const savedSelectedResource = Number(localStorage.getItem(RESOURCE_SELECTED_KEY));
if (Number.isInteger(savedSelectedResource) && savedSelectedResource >= 0 && savedSelectedResource < resourceButtons.length) {
    selectResourceByIndex(savedSelectedResource);
}

// RESTAURAMOS GUÍAS COMPLETADAS
const savedDoneGuides = JSON.parse(localStorage.getItem(RESOURCE_GUIDES_KEY) || '[]');
if (Array.isArray(savedDoneGuides)) {
    savedDoneGuides.forEach((index) => {
        if (Number.isInteger(index) && checkItems[index]) {
            checkItems[index].classList.add('done');
        }
    });
}

updateGuideStatus();
