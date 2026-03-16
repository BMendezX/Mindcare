// Datos de cada recurso mostrado en el modal
const RECURSOS = {
    respiracion: {
        title: '🫁 Respiración guiada 4x4',
        color: '#2f86f6',
        type: 'breathing'
    },
    journaling: {
        title: '📝 Journaling',
        color: '#f6a02f',
        type: 'steps',
        intro: 'Reserva 5 minutos, busca un cuaderno y sigue estos pasos:',
        steps: [
            'Escribe <strong>3 emociones</strong> que sentiste hoy',
            'Identifica <strong>qué situación</strong> las activó',
            'Describe <strong>cómo reaccionaste</strong> ante ellas',
            'Anota <strong>qué harías diferente</strong> la próxima vez'
        ],
        tip: 'Hazlo a la misma hora cada día para crear hábito.'
    },
    sueno: {
        title: '🌙 Higiene del sueño',
        color: '#6a4fc8',
        type: 'steps',
        intro: 'Aplica esta rutina cada noche al menos 30 minutos antes de dormir:',
        steps: [
            'Evita pantallas <strong>30 min</strong> antes de dormir',
            'Baja la <strong>intensidad de la luz</strong> del cuarto',
            'Mantén un <strong>horario fijo</strong> para acostarte',
            'Ventila el cuarto y reduce la <strong>temperatura</strong>'
        ],
        tip: 'Un ritual nocturno consistente mejora el sueño profundo.'
    },
    pausa: {
        title: '🚶 Pausa activa',
        color: '#22c55e',
        type: 'steps',
        intro: 'Cada hora, levántate y realiza esta secuencia de 2 minutos:',
        steps: [
            'Estira <strong>cuello y hombros</strong> suavemente',
            'Rota <strong>muñecas y tobillos</strong> en ambas direcciones',
            'Camina <strong>20 pasos</strong> o haz sentadillas suaves',
            'Termina con <strong>3 respiraciones profundas</strong>'
        ],
        tip: 'Pon una alarma cada 60 minutos como recordatorio.'
    },
    diario: {
        title: '📓 Diario emocional',
        color: '#0ea5a4',
        type: 'steps',
        intro: 'Tómate 5 minutos y sigue esta secuencia para expresarte con claridad:',
        steps: [
            'Describe <strong>cómo te sientes</strong> hoy con tus propias palabras',
            'Anota el <strong>momento o detonante</strong> que más influyó en tu día',
            'Escribe qué te <strong>ayudó, calmó o sostuvo</strong>',
            'Cierra con una frase de <strong>amabilidad contigo</strong>'
        ],
        tip: 'Escribir con honestidad ayuda a reconocer patrones emocionales.'
    },
    rutina_sueno: {
        title: '🛌 Rutina de sueño',
        color: '#7c3aed',
        type: 'steps',
        intro: 'Aplica estos pasos antes de dormir para ayudar a tu mente a desacelerar:',
        steps: [
            'Apaga pantallas al menos <strong>30 minutos antes</strong>',
            'Deja lista una luz <strong>cálida o tenue</strong> en tu espacio',
            'Realiza <strong>3 ciclos de respiración lenta</strong>',
            'Acuéstate a una <strong>hora constante</strong> para entrenar tu descanso'
        ],
        tip: 'La constancia nocturna suele mejorar más el sueño que hacer cambios intensos un solo día.'
    },
    apoyo: {
        title: '🆘 Red de apoyo',
        color: '#ef4444',
        type: 'steps',
        intro: 'Si estás pasando un momento difícil, usa esta guía para acercarte a apoyo real:',
        steps: [
            'Identifica una <strong>persona de confianza</strong> a quien puedas escribir o llamar',
            'Envía un mensaje simple como: <strong>necesito hablar contigo</strong>',
            'Evita quedarte aislado y busca un <strong>espacio seguro</strong>',
            'Revisa la página de <strong>emergencias</strong> si necesitas atención inmediata'
        ],
        tip: 'Pedir ayuda temprano suele ser más efectivo que esperar a estar desbordado.'
    },
    audio: {
        title: '🎧 Audio calma',
        color: '#ef4444',
        type: 'audio',
        intro: 'Sigue estos pasos para una sesión efectiva de relajación sonora:',
        steps: [
            'Agrega un audio propio de <strong>relajación o calma</strong>',
            'Usa <strong>auriculares</strong> para mejor concentración',
            'Cierra los ojos y <strong>suelta la tensión</strong> del cuerpo',
            'Respira profundo al <strong>ritmo del audio</strong>'
        ],
        tip: 'Cuando tengan un archivo de audio, puedo dejarlo conectado aquí para reproducirlo.',
        audioSrc: '',
        audioNote: 'Todavía no hay un archivo de audio cargado en el proyecto.'
    }
};

let breathInterval = null;
let breathPhaseTimeout = null;
let breathStartCountdownInterval = null;
let breathStartCountdownTimeout = null;
let breathPhase = 0;
const BREATH_PHASES = [
    { label: 'Inhala', desc: 'Respira por la nariz...', secs: 4, color: '#2f86f6', phaseClass: 'phase-inhale', badge: 'Expandir pecho' },
    { label: 'Sostén', desc: 'Mantén el aire...', secs: 4, color: '#6a4fc8', phaseClass: 'phase-hold', badge: 'Mantén con suavidad' },
    { label: 'Exhala', desc: 'Suelta el aire...', secs: 4, color: '#22c55e', phaseClass: 'phase-exhale', badge: 'Vacía lento' },
    { label: 'Pausa', desc: 'Espera antes de inhalar...', secs: 4, color: '#f6a02f', phaseClass: 'phase-pause', badge: 'Reposo breve' }
];

function buildBreathingHTML() {
    return `
    <div class="rm-breathing">
        <div class="rm-breath-meta">
            <span class="rm-breath-badge" id="rmBreathBadge">Expandir pecho</span>
            <span id="rmBreathCycleHint">Ciclo guiado 4 x 4</span>
        </div>
        <div class="rm-breath-circle" id="rmBreathCircle">
            <span class="rm-breath-label" id="rmBreathLabel">Inhala</span>
            <span class="rm-breath-secs" id="rmBreathSecs">4</span>
        </div>
        <p class="rm-breath-desc" id="rmBreathDesc">Respira por la nariz...</p>
        <div class="rm-breath-progress" aria-hidden="true">
            <div class="rm-breath-progress-bar" id="rmBreathProgressBar"></div>
        </div>
        <div class="rm-breath-phases">
            <span class="rm-phase-dot active" id="rmDot0"></span>
            <span class="rm-phase-dot" id="rmDot1"></span>
            <span class="rm-phase-dot" id="rmDot2"></span>
            <span class="rm-phase-dot" id="rmDot3"></span>
        </div>
        <p class="rm-tip">Repite el ciclo durante 2 minutos. Deja que el círculo marque cuándo expandir, sostener y soltar.</p>
    </div>`;
}

function buildStepsHTML(resource) {
    const items = resource.steps.map((step, index) =>
        `<li class="rm-step-item" data-si="${index}">${step}</li>`
    ).join('');
    return `
    <div class="rm-steps-body">
        <p class="rm-intro">${resource.intro}</p>
        <ol class="rm-step-list">${items}</ol>
        <p class="rm-tip">💡 ${resource.tip}</p>
    </div>`;
}

function buildAudioHTML(resource) {
    const items = resource.steps.map((step, index) =>
        `<li class="rm-step-item" data-si="${index}">${step}</li>`
    ).join('');

    const player = resource.audioSrc
        ? `<audio controls class="rm-audio-player">
                <source src="${resource.audioSrc}">
                Tu navegador no soporta audio HTML5.
           </audio>`
        : `<p class="rm-tip rm-tip-spacing">🎵 ${resource.audioNote}</p>`;

    return `
    <div class="rm-steps-body">
        <p class="rm-intro">${resource.intro}</p>
        ${player}
        <ol class="rm-step-list">${items}</ol>
        <p class="rm-tip">💡 ${resource.tip}</p>
    </div>`;
}

function openResourceModal(key) {
    const resource = RECURSOS[key];
    if (!resource) return;

    const modal = document.getElementById('resourceModal');
    const header = document.getElementById('resourceModalHeader');
    const title = document.getElementById('resourceModalTitle');
    const body = document.getElementById('resourceModalBody');

    title.textContent = resource.title;
    header.style.setProperty('--rc-accent', resource.color);
    header.style.borderLeft = `4px solid ${resource.color}`;

    if (resource.type === 'breathing') {
        body.innerHTML = buildBreathingHTML();
        startBreathCycle();
    } else if (resource.type === 'audio') {
        body.innerHTML = buildAudioHTML(resource);
    } else {
        body.innerHTML = buildStepsHTML(resource);
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeResourceModal(event) {
    if (event && event.target !== document.getElementById('resourceModal')) return;
    stopBreathCycle();
    document.getElementById('resourceModal').classList.remove('active');
    document.body.style.overflow = '';
}

function startBreathCycle() {
    stopBreathCycle();
    breathPhase = 0;
    let countdownLeft = 3;
    renderBreathCountdown(countdownLeft);

    breathStartCountdownInterval = setInterval(() => {
        countdownLeft -= 1;
        if (countdownLeft > 0) {
            renderBreathCountdown(countdownLeft);
        }
    }, 1000);

    breathStartCountdownTimeout = setTimeout(() => {
        if (breathStartCountdownInterval) {
            clearInterval(breathStartCountdownInterval);
            breathStartCountdownInterval = null;
        }
        breathStartCountdownTimeout = null;
        runBreathPhase();
    }, 3000);
}

function stopBreathCycle() {
    if (breathInterval) {
        clearInterval(breathInterval);
        breathInterval = null;
    }
    if (breathPhaseTimeout) {
        clearTimeout(breathPhaseTimeout);
        breathPhaseTimeout = null;
    }
    if (breathStartCountdownInterval) {
        clearInterval(breathStartCountdownInterval);
        breathStartCountdownInterval = null;
    }
    if (breathStartCountdownTimeout) {
        clearTimeout(breathStartCountdownTimeout);
        breathStartCountdownTimeout = null;
    }
}

function renderBreathCountdown(secondsLeft) {
    const lbl = document.getElementById('rmBreathLabel');
    const sec = document.getElementById('rmBreathSecs');
    const desc = document.getElementById('rmBreathDesc');
    const circle = document.getElementById('rmBreathCircle');
    const badge = document.getElementById('rmBreathBadge');
    const bar = document.getElementById('rmBreathProgressBar');
    if (!lbl || !sec || !desc || !circle) return;

    lbl.textContent = 'Prepárate';
    sec.textContent = `${secondsLeft}s`;
    desc.textContent = 'Comenzamos en breve...';

    if (badge) {
        badge.textContent = 'Inicio en 3 segundos';
        badge.style.background = '#2f86f618';
        badge.style.color = '#2f86f6';
    }

    circle.className = 'rm-breath-circle phase-hold';
    circle.style.setProperty('--breath-color', '#2f86f6');
    circle.style.setProperty('--breath-duration', '3s');
    circle.style.borderColor = '#2f86f6';
    circle.style.boxShadow = '0 0 40px #2f86f655';

    if (bar) {
        bar.style.setProperty('--breath-color', '#2f86f6');
        bar.style.transition = 'none';
        bar.style.transform = 'scaleX(0)';
        void bar.offsetWidth;
        bar.style.transition = 'transform 3s linear';
        bar.style.transform = 'scaleX(1)';
    }

    for (let i = 0; i < 4; i++) {
        const dot = document.getElementById('rmDot' + i);
        if (dot) dot.className = 'rm-phase-dot';
    }
}

function runBreathPhase() {
    const phase = BREATH_PHASES[breathPhase];
    let secondsLeft = phase.secs;

    renderBreathPhase(secondsLeft, true);

    breathInterval = setInterval(() => {
        secondsLeft -= 1;
        if (secondsLeft > 0) {
            renderBreathPhase(secondsLeft, false);
        }
    }, 1000);

    breathPhaseTimeout = setTimeout(() => {
        if (breathInterval) {
            clearInterval(breathInterval);
            breathInterval = null;
        }
        breathPhase = (breathPhase + 1) % BREATH_PHASES.length;
        runBreathPhase();
    }, phase.secs * 1000);
}

function renderBreathPhase(secondsLeft, resetProgress) {
    const phase = BREATH_PHASES[breathPhase];
    const label = document.getElementById('rmBreathLabel');
    const secs = document.getElementById('rmBreathSecs');
    const desc = document.getElementById('rmBreathDesc');
    const circle = document.getElementById('rmBreathCircle');
    const badge = document.getElementById('rmBreathBadge');
    const bar = document.getElementById('rmBreathProgressBar');
    if (!label) return;

    label.textContent = phase.label;
    secs.textContent = `${secondsLeft}s`;
    desc.textContent = phase.desc;

    if (badge) {
        badge.textContent = phase.badge;
        badge.style.background = `${phase.color}18`;
        badge.style.color = phase.color;
    }

    circle.className = `rm-breath-circle ${phase.phaseClass}`;
    circle.style.setProperty('--breath-color', phase.color);
    circle.style.setProperty('--breath-duration', `${phase.secs}s`);
    circle.style.borderColor = phase.color;
    circle.style.boxShadow = `0 0 40px ${phase.color}55`;

    if (bar && resetProgress) {
        bar.style.setProperty('--breath-color', phase.color);
        bar.style.transition = 'none';
        bar.style.transform = 'scaleX(0)';
        void bar.offsetWidth;
        bar.style.transition = `transform ${phase.secs}s linear`;
        bar.style.transform = 'scaleX(1)';
    }

    for (let i = 0; i < 4; i++) {
        const dot = document.getElementById('rmDot' + i);
        if (dot) dot.className = 'rm-phase-dot' + (i === breathPhase ? ' active' : '');
    }
}
