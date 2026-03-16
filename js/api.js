// ESTE ARCHIVO SIMULA UN BACKEND USANDO LOCALSTORAGE (TODO QUEDA GUARDADO EN EL NAVEGADOR)

const MINDCARE_DATA_KEY = 'mindcare_data';

class MindCareAPI {
    constructor() {
        // SI YA HUBO LOGIN ANTES, RECUPERAMOS EL USER ACTUAL
        this.userId = localStorage.getItem('mindcare_user_id');
    }

    getDefaultData() {
        // ESTRUCTURA BASE PARA NO ROMPER SI ALGO TODAVÍA NO EXISTE
        return {
            users: [],
            mood_entries: [],
            achievements: [],
            resources_completed: [],
            user_preferences: []
        };
    }

    readData() {
        // LEEMOS TODO EL "PSEUDO BACKEND" GUARDADO
        const raw = localStorage.getItem(MINDCARE_DATA_KEY);
        if (!raw) {
            return this.getDefaultData();
        }

        try {
            const parsed = JSON.parse(raw);
            return {
                ...this.getDefaultData(),
                ...(parsed || {})
            };
        } catch {
            return this.getDefaultData();
        }
    }

    writeData(data) {
        // GUARDAMOS CAMBIOS GENERALES
        localStorage.setItem(MINDCARE_DATA_KEY, JSON.stringify(data));
    }

    nextId(items) {
        // GENERA ID INCREMENTAL SENCILLO
        return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
    }

    requireAuth() {
        // CORTA EJECUCIÓN SI NO HAY USUARIO AUTENTICADO
        if (!this.userId) {
            throw new Error('Usuario no autenticado');
        }
    }

    // ACÁ VA TODO LO DE AUTENTICACIÓN (REGISTRO/LOGIN)

    async register(email, password, name) {
        const normalizedEmail = String(email || '').trim().toLowerCase();
        const normalizedName = String(name || '').trim();

        if (!normalizedEmail || !password || !normalizedName) {
            throw new Error('Faltan datos requeridos');
        }

        const data = this.readData();
        const exists = data.users.some((user) => String(user.email).toLowerCase() === normalizedEmail);
        if (exists) {
            throw new Error('El email ya está registrado');
        }

        const userId = this.nextId(data.users);
        const now = new Date().toISOString();

        data.users.push({
            id: userId,
            email: normalizedEmail,
            password: String(password),
            name: normalizedName,
            created_at: now,
            updated_at: now
        });

        data.user_preferences.push({
            id: this.nextId(data.user_preferences),
            user_id: userId,
            dark_mode: false,
            notifications: true,
            emails: true,
            updated_at: now
        });

        this.writeData(data);

        this.userId = String(userId);
        localStorage.setItem('mindcare_user_id', this.userId);
        localStorage.setItem('mindcare_user_email', normalizedEmail);
        localStorage.setItem('mindcare_user_name', normalizedName);

        return {
            success: true,
            message: 'Usuario registrado correctamente',
            user_id: userId
        };
    }

    async login(email, password) {
        const normalizedEmail = String(email || '').trim().toLowerCase();
        const data = this.readData();
        const user = data.users.find((candidate) => String(candidate.email).toLowerCase() === normalizedEmail);

        if (!user || String(user.password) !== String(password)) {
            throw new Error('Email o contraseña incorrectos');
        }

        this.userId = String(user.id);
        localStorage.setItem('mindcare_user_id', this.userId);
        localStorage.setItem('mindcare_user_email', user.email);
        localStorage.setItem('mindcare_user_name', user.name);

        return {
            success: true,
            message: 'Sesión iniciada',
            user: {
                id: Number(user.id),
                name: user.name,
                email: user.email
            }
        };
    }

    // ESTA PARTE MANEJA REGISTRO Y CONSULTA DE ESTADO DE ÁNIMO

    async saveMood(mood) {
        this.requireAuth();

        const normalizedMood = String(mood || '').trim();
        if (!normalizedMood) {
            throw new Error('El mood no puede estar vacío');
        }

        const data = this.readData();
        data.mood_entries.push({
            id: this.nextId(data.mood_entries),
            user_id: Number(this.userId),
            mood: normalizedMood,
            date: new Date().toISOString().slice(0, 10),
            created_at: new Date().toISOString()
        });
        this.writeData(data);

        return { success: true, message: 'Mood guardado' };
    }

    async getMoods(limit = 30) {
        this.requireAuth();

        const data = this.readData();
        const moods = data.mood_entries
            .filter((entry) => Number(entry.user_id) === Number(this.userId))
            .sort((a, b) => String(b.date).localeCompare(String(a.date)))
            .slice(0, Number(limit) || 30)
            .map((entry) => ({ mood: entry.mood, date: entry.date }));

        return { moods };
    }

    // ACÁ MANEJAMOS LOGROS/BADGES

    async unlockBadge(badgeName) {
        this.requireAuth();

        const normalizedBadge = String(badgeName || '').trim();
        if (!normalizedBadge) {
            throw new Error('badge_name no puede estar vacío');
        }

        const data = this.readData();
        const exists = data.achievements.some(
            (achievement) => Number(achievement.user_id) === Number(this.userId) && achievement.badge_name === normalizedBadge
        );
        if (exists) {
            throw new Error('El badge ya está desbloqueado');
        }

        data.achievements.push({
            id: this.nextId(data.achievements),
            user_id: Number(this.userId),
            badge_name: normalizedBadge,
            unlocked_at: new Date().toISOString()
        });
        this.writeData(data);

        return { success: true, message: 'Badge desbloqueado' };
    }

    async getAchievements() {
        this.requireAuth();

        const data = this.readData();
        const badges = data.achievements
            .filter((entry) => Number(entry.user_id) === Number(this.userId))
            .sort((a, b) => String(b.unlocked_at).localeCompare(String(a.unlocked_at)))
            .map((entry) => ({ badge_name: entry.badge_name, unlocked_at: entry.unlocked_at }));

        return { badges, total: badges.length };
    }

    // ACÁ GUARDAMOS AVANCES DE RECURSOS/GUÍAS

    async completeGuide(resourceId, guideIndex) {
        this.requireAuth();

        const data = this.readData();
        const entry = {
            user_id: Number(this.userId),
            resource_id: Number(resourceId),
            guide_index: Number(guideIndex)
        };

        const exists = data.resources_completed.some(
            (item) =>
                Number(item.user_id) === entry.user_id &&
                Number(item.resource_id) === entry.resource_id &&
                Number(item.guide_index) === entry.guide_index
        );
        if (exists) {
            throw new Error('Ya estaba completado');
        }

        data.resources_completed.push({
            id: this.nextId(data.resources_completed),
            ...entry,
            completed_at: new Date().toISOString()
        });
        this.writeData(data);

        return { success: true, message: 'Guía marcada como completada' };
    }

    async uncompleteGuide(resourceId, guideIndex) {
        this.requireAuth();

        const data = this.readData();
        const before = data.resources_completed.length;
        data.resources_completed = data.resources_completed.filter(
            (item) =>
                !(
                    Number(item.user_id) === Number(this.userId) &&
                    Number(item.resource_id) === Number(resourceId) &&
                    Number(item.guide_index) === Number(guideIndex)
                )
        );

        if (before === data.resources_completed.length) {
            throw new Error('Guía no encontrada');
        }

        this.writeData(data);
        return { success: true, message: 'Guía desmarcada' };
    }

    async getCompletedResources() {
        this.requireAuth();

        const data = this.readData();
        const grouped = {};
        data.resources_completed
            .filter((item) => Number(item.user_id) === Number(this.userId))
            .forEach((item) => {
                const key = Number(item.resource_id);
                grouped[key] = (grouped[key] || 0) + 1;
            });

        const resources = Object.keys(grouped).map((resourceId) => ({
            resource_id: Number(resourceId),
            guides_completed: grouped[resourceId]
        }));

        return { resources };
    }

    // PREFERENCIAS DE USUARIO (MODO OSCURO, NOTIFICACIONES, ETC.)

    async updatePreferences(prefs) {
        this.requireAuth();

        const hasAtLeastOneField =
            Object.prototype.hasOwnProperty.call(prefs || {}, 'dark_mode') ||
            Object.prototype.hasOwnProperty.call(prefs || {}, 'notifications') ||
            Object.prototype.hasOwnProperty.call(prefs || {}, 'emails');

        if (!hasAtLeastOneField) {
            throw new Error('No hay datos para actualizar');
        }

        const data = this.readData();
        let pref = data.user_preferences.find((item) => Number(item.user_id) === Number(this.userId));

        if (!pref) {
            pref = {
                id: this.nextId(data.user_preferences),
                user_id: Number(this.userId),
                dark_mode: false,
                notifications: true,
                emails: true,
                updated_at: new Date().toISOString()
            };
            data.user_preferences.push(pref);
        }

        if (Object.prototype.hasOwnProperty.call(prefs, 'dark_mode')) {
            pref.dark_mode = Boolean(prefs.dark_mode);
        }
        if (Object.prototype.hasOwnProperty.call(prefs, 'notifications')) {
            pref.notifications = Boolean(prefs.notifications);
        }
        if (Object.prototype.hasOwnProperty.call(prefs, 'emails')) {
            pref.emails = Boolean(prefs.emails);
        }
        pref.updated_at = new Date().toISOString();

        this.writeData(data);
        return { success: true, message: 'Preferencias actualizadas' };
    }

    async getPreferences() {
        this.requireAuth();

        const data = this.readData();
        const pref = data.user_preferences.find((item) => Number(item.user_id) === Number(this.userId));
        if (!pref) {
            throw new Error('Preferencias no encontradas');
        }

        return {
            preferences: {
                dark_mode: Boolean(pref.dark_mode),
                notifications: Boolean(pref.notifications),
                emails: Boolean(pref.emails)
            }
        };
    }

    // UTILIDADES GENERALES DE SESIÓN

    isAuthenticated() {
        return !!this.userId;
    }

    logout() {
        this.userId = null;
        localStorage.removeItem('mindcare_user_id');
        localStorage.removeItem('mindcare_user_email');
        localStorage.removeItem('mindcare_user_name');
    }

    getCurrentUser() {
        return {
            id: this.userId,
            email: localStorage.getItem('mindcare_user_email'),
            name: localStorage.getItem('mindcare_user_name')
        };
    }
}

// INSTANCIA GLOBAL PARA USARLA EN CUALQUIER PÁGINA
const mindcareAPI = new MindCareAPI();

// EJEMPLOS RÁPIDOS DE USO (SOLO REFERENCIA)

/*
// REGISTRO
await mindcareAPI.register('usuario@example.com', 'password123', 'Nombre');

// LOGIN
await mindcareAPI.login('usuario@example.com', 'password123');

// GUARDAR MOOD
await mindcareAPI.saveMood('Feliz');

// OBTENER MOODS
const moods = await mindcareAPI.getMoods();

// DESBLOQUEAR BADGE
await mindcareAPI.unlockBadge('Meditador');

// COMPLETAR GUÍA
await mindcareAPI.completeGuide(1, 0);

// ACTUALIZAR PREFERENCIAS
await mindcareAPI.updatePreferences({
    dark_mode: true,
    notifications: false
});

// LOGOUT
mindcareAPI.logout();
*/
