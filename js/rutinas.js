// MODO OSCURO PARA ESTA VISTA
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

// ACÁ GUARDAMOS QUÉ RUTINAS YA MARCÓ EL USUARIO
const ROUTINE_KEY = 'mindcare_routines_done';

const routineItems = document.querySelectorAll('.routine-item');

// GUARDA ÍNDICES DE LAS TAREAS MARCADAS COMO DONE
const saveRoutines = () => {
    const doneIndexes = Array.from(routineItems)
        .map((_, index) => routineItems[index].classList.contains('done') ? index : null)
        .filter((index) => index !== null);
    localStorage.setItem(ROUTINE_KEY, JSON.stringify(doneIndexes));
};

// RECUPERA LO GUARDADO Y LO PINTA AL ABRIR LA PÁGINA
const loadRoutines = () => {
    const saved = localStorage.getItem(ROUTINE_KEY);
    if (saved) {
        const doneIndexes = JSON.parse(saved);
        doneIndexes.forEach((index) => {
            if (routineItems[index]) {
                routineItems[index].classList.add('done');
            }
        });
    }
};

routineItems.forEach((item) => {
    item.addEventListener('click', () => {
        item.classList.toggle('done');
        saveRoutines();
    });
    
    item.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            item.click();
        }
    });
});

// CARGA INICIAL DEL ESTADO
loadRoutines();
