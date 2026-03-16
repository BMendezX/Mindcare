// Chat con Groq API para salud mental
const GROQ_API_BASE = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_API_KEY = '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';
const MODEL_CANDIDATES = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];
const GROQ_STORAGE_KEY = 'groqApiKey';
const LEGACY_GEMINI_STORAGE_KEY = 'geminiApiKey';
const THINKING_MESSAGE_ID = 'aiThinkingIndicator';
const MIN_THINKING_MS = 700;
let apiKey = normalizeApiKey(localStorage.getItem(GROQ_STORAGE_KEY)) || normalizeApiKey(localStorage.getItem(LEGACY_GEMINI_STORAGE_KEY)) || DEFAULT_API_KEY;
let chatHistory = [];
let thinkingIntervalId = null;

function normalizeApiKey(rawKey) {
    return String(rawKey || '').trim().replace(/^['\"]|['\"]$/g, '');
}

function clearStoredApiKey() {
    localStorage.removeItem(GROQ_STORAGE_KEY);
    localStorage.removeItem(LEGACY_GEMINI_STORAGE_KEY);
    apiKey = '';
}

const RESOURCE_SUGGESTIONS = [
    {
        pattern: /ansiedad|ansioso|ansiosa|estr[eé]s|estresado|estresada|p[aá]nico|nervios/i,
        title: 'Recursos recomendados para este momento',
        text: 'Puedes empezar con respiración guiada y luego registrar cómo te sentiste para ver mejora.',
        links: [
            { label: 'Ir a Recursos', href: '#recursos' },
            { label: 'Ir a Seguimiento', href: '#seguimiento' },
            { label: 'Ver Servicios', href: 'servicios.html' }
        ]
    },
    {
        pattern: /triste|tristeza|des[aá]nimo|desmotivad|solo|sola|vac[ií]o/i,
        title: 'Apoyo recomendado dentro de MindCare',
        text: 'Te puede ayudar combinar una rutina breve con journaling para procesar emociones.',
        links: [
            { label: 'Ir a Rutinas', href: 'rutinas.html' },
            { label: 'Ir a Recursos', href: '#recursos' },
            { label: 'Ver Blog', href: 'blog.html' }
        ]
    },
    {
        pattern: /insomnio|no\s+duermo|dormir|sue[ñn]o|cansado|agotado/i,
        title: 'Te puede servir ahora',
        text: 'Revisa higiene del sueño y registra cómo duermes durante la semana para detectar patrones.',
        links: [
            { label: 'Ver Servicios', href: 'servicios.html' },
            { label: 'Ir a Seguimiento', href: '#seguimiento' }
        ]
    },
    {
        pattern: /organiz|h[aá]bitos|constancia|productividad|sobrecarg/i,
        title: 'Ruta recomendada en la página',
        text: 'Haz una pausa activa y apóyate en el seguimiento semanal para ordenar tu progreso.',
        links: [
            { label: 'Ir a Seguimiento', href: '#seguimiento' },
            { label: 'Ir a Rutinas', href: 'rutinas.html' }
        ]
    }
];

// Abre el modal de chat
function openAIChat() {
    const modal = document.getElementById('aiChatModal');
    if (!modal) {
        console.error('Modal no encontrado');
        return;
    }
    modal.classList.add('active');

    const userInput = document.getElementById('userInput');
    if (userInput) {
        userInput.value = '';
        setTimeout(() => userInput.focus(), 100);
    }
}

// Cierra el modal de chat
function closeAIChat() {
    const modal = document.getElementById('aiChatModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Muestra input para API Key
function showApiKeyInput() {
    closeAIChat();
    const modal = document.getElementById('apiKeyModal');
    if (modal) {
        modal.classList.add('active');
    }
}

// Cierra modal de API Key
function closeApiKeyModal() {
    const modal = document.getElementById('apiKeyModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Guarda la API Key
function saveApiKey() {
    const inputKey = normalizeApiKey(document.getElementById('apiKeyInput').value);
    
    if (!inputKey) {
        alert('Por favor ingresa tu API Key');
        return;
    }
    
    localStorage.setItem(GROQ_STORAGE_KEY, inputKey);
    apiKey = inputKey;
    document.getElementById('apiKeyInput').value = '';
    closeApiKeyModal();
    openAIChat();
}

// Patrones de crisis — fragmentos cortos para capturar variantes y errores tipográficos
const CRISIS_PATTERNS = [
    /quiero\s+mor/i,
    /quisiera\s+mor/i,
    /me\s+quiero\s+mor/i,
    /no\s+quiero\s+viv/i,
    /no\s+quiero\s+seguir/i,
    /quitarme\s+la\s+vida/i,
    /quitarme\s+la\s+existencia/i,
    /acabar\s+con\s+mi\s+vida/i,
    /terminar\s+con\s+mi\s+vida/i,
    /hacerme\s+da[ñn]o/i,
    /suicid/i,
    /mejor\s+muert/i,
    /me\s+voy\s+a\s+matar/i,
    /voy\s+a\s+matar/i,
    /matarme/i,
    /\bmatar\b/i,
    /\bmata\b/i,
    /cortarme\s+las\s+venas/i,
    /pensamientos\s+de\s+muerte/i,
    /pastillas\s+para\s+mor/i,
    /ya\s+no\s+quiero\s+estar/i,
    /desaparecer\s+para\s+siempre/i
];

// Patrones de temas claramente fuera del enfoque de salud mental
const OFF_TOPIC_PATTERNS = [
    /programa(r|ci[oó]n)?|c[oó]digo|html|css|javascript|java|python|sql|base\s+de\s+datos/i,
    /matem[aá]tica|ecuaci[oó]n|fracci[oó]n|derivada|integral|geometr[ií]a/i,
    /f[uú]tbol|partido|champions|mundial|nba|deporte/i,
    /receta|cocina|comida|postre|almuerzo|cena/i,
    /clima|tiempo\s+de\s+hoy|temperatura/i,
    /pol[ií]tica|presidente|elecciones|senado|gobierno/i,
    /bitcoin|criptomoneda|acciones|bolsa|finanzas|inversi[oó]n/i,
    /pel[ií]cula|serie|anime|videojuego|juego|netflix/i
];

const MENTAL_HEALTH_PATTERNS = [
    /me\s+siento|me\s+he\s+sentido|siento\s+que/i,
    /estr[eé]s|estresado|ansiedad|ansioso|triste|depresi[oó]n|solo|sola/i,
    /bienestar|salud\s+mental|emocional|emoci[oó]n|estado\s+de\s+[aá]nimo/i,
    /respiraci[oó]n|meditaci[oó]n|mindfulness|calma|relajarme|relajar/i,
    /no\s+duermo|insomnio|agotado|agotada|cansado|cansada/i,
    /motivaci[oó]n|bloqueado|bloqueada|sobrecargado|sobrecargada/i
];

// Verifica si el mensaje contiene patrones de crisis
function detectCrisis(text) {
    return CRISIS_PATTERNS.some(pattern => pattern.test(text));
}

function detectOffTopic(text) {
    const normalizedText = String(text || '').trim();
    if (!normalizedText) {
        return false;
    }

    const looksMentalHealthRelated = MENTAL_HEALTH_PATTERNS.some(pattern => pattern.test(normalizedText));
    if (looksMentalHealthRelated) {
        return false;
    }

    return OFF_TOPIC_PATTERNS.some(pattern => pattern.test(normalizedText));
}

function buildOffTopicResponse() {
    return 'Primero hablemos de cómo te sientes. Estoy enfocado en bienestar emocional y salud mental, así que puedo ayudarte mejor si me cuentas cómo te ha afectado eso a ti o qué emoción estás sintiendo ahora mismo.';
}

function getResourceSuggestion(text) {
    const normalizedText = String(text || '').trim();
    return RESOURCE_SUGGESTIONS.find(item => item.pattern.test(normalizedText)) || null;
}

function showResourceSuggestionCard(suggestion) {
    if (!suggestion) {
        return;
    }

    const messagesContainer = document.getElementById('chatMessages');
    if (!messagesContainer) {
        return;
    }

    const actionsHTML = suggestion.links
        .map((link) => `<a href="${escapeHtml(link.href)}" onclick="closeAIChat()" style="padding:6px 10px; border-radius:999px; background:#2f86f6; color:#fff; text-decoration:none; font-size:0.78rem; font-weight:600;">${escapeHtml(link.label)}</a>`)
        .join(' ');

    const suggestionDiv = document.createElement('div');
    suggestionDiv.className = 'message message-ai';
    suggestionDiv.innerHTML = `
        <div class="message-header">📌 Recomendación MindCare</div>
        <div class="message-text">
            <strong>${escapeHtml(suggestion.title)}</strong><br>
            ${escapeHtml(suggestion.text)}
            <div style="margin-top:10px; display:flex; flex-wrap:wrap; gap:8px;">
                ${actionsHTML}
            </div>
        </div>
    `;

    messagesContainer.appendChild(suggestionDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Muestra alerta de emergencia en el chat con animación de carga
function showEmergencyAlert() {
    const messagesContainer = document.getElementById('chatMessages');

    // Indicador de "escribiendo..." temporal
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message message-emergency';
    typingDiv.id = 'emergencyTyping';
    typingDiv.innerHTML = `
        <div class="message-header">🚨 Recursos de Emergencia</div>
        <div class="message-text" style="letter-spacing:0.1em; color:#d9534f;">● ● ●</div>
    `;
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Después de 1.2s reemplaza con el mensaje real
    setTimeout(() => {
        const existing = document.getElementById('emergencyTyping');
        if (existing) existing.remove();

        const alertDiv = document.createElement('div');
        alertDiv.className = 'message message-emergency';
        alertDiv.innerHTML = `
            <div class="message-header">🚨 Recursos de Emergencia</div>
            <div class="message-text">
                Hemos detectado que puedes estar pasando por un momento muy difícil.
                Por favor, recuerda que <strong>no estás solo/a</strong> y hay personas que quieren ayudarte.
                <br><br>
                <strong>Si estás en peligro, llama al 123 o al 106 ahora.</strong>
                <br><br>
                <a href="emergencias.html" class="emergency-chat-link" target="_blank">
                    🆘 Ver recursos de emergencia
                </a>
            </div>
        `;
        messagesContainer.appendChild(alertDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 1200);
}

function startThinkingIndicator() {
    const messagesContainer = document.getElementById('chatMessages');
    if (!messagesContainer) {
        return;
    }

    stopThinkingIndicator();

    const thinkingDiv = document.createElement('div');
    thinkingDiv.className = 'message message-ai';
    thinkingDiv.id = THINKING_MESSAGE_ID;
    thinkingDiv.innerHTML = `
        <div class="message-header">🤖 Asistente MindCare</div>
        <div class="message-text">Pensando<span class="thinking-dots" style="display:inline-block; min-width:14px; margin-left:2px;">...</span></div>
    `;

    messagesContainer.appendChild(thinkingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    const dotsEl = thinkingDiv.querySelector('.thinking-dots');
    let dots = 0;
    thinkingIntervalId = setInterval(() => {
        dots = (dots + 1) % 4;
        if (dotsEl) {
            dotsEl.textContent = '.'.repeat(dots) || ' ';
        }
    }, 260);
}

function stopThinkingIndicator() {
    if (thinkingIntervalId) {
        clearInterval(thinkingIntervalId);
        thinkingIntervalId = null;
    }

    const existing = document.getElementById(THINKING_MESSAGE_ID);
    if (existing) {
        existing.remove();
    }
}

async function ensureMinimumThinkingTime(startTimestamp) {
    const elapsed = Date.now() - startTimestamp;
    const remaining = MIN_THINKING_MS - elapsed;
    if (remaining > 0) {
        await new Promise(resolve => setTimeout(resolve, remaining));
    }
}

// Envía mensaje a Groq
async function sendMessage() {
    const userInput = document.getElementById('userInput').value.trim();
    
    if (!userInput) return;
    
    if (!apiKey) {
        alert('Por favor configura tu API Key primero');
        showApiKeyInput();
        return;
    }

    // Detección de crisis antes de enviar a la API
    if (detectCrisis(userInput)) {
        addMessageToChat('user', userInput);
        document.getElementById('userInput').value = '';
        showEmergencyAlert();
        return;
    }

    if (detectOffTopic(userInput)) {
        addMessageToChat('user', userInput);
        document.getElementById('userInput').value = '';
        addMessageToChat('ai', buildOffTopicResponse());
        showResourceSuggestionCard(getResourceSuggestion('sobrecarga hábitos'));
        return;
    }
    
    const sendBtn = document.getElementById('sendBtn');
    sendBtn.disabled = true;
    sendBtn.textContent = 'Enviando...';
    
    // Añade mensaje del usuario al chat
    addMessageToChat('user', userInput);
    document.getElementById('userInput').value = '';

    const thinkingStartedAt = Date.now();
    startThinkingIndicator();
    
    try {
        const systemPrompt = `Eres el asistente de apoyo emocional de la página MindCare.

Contexto del sitio:
- Secciones disponibles: Recursos, Rutinas, Servicios, Blog, Seguimiento y Emergencias.
- Objetivo: bienestar emocional, manejo de estrés/ansiedad, hábitos saludables y autocuidado.

Reglas de respuesta:
1. Responde SIEMPRE en español claro y cercano.
2. Valida primero la emoción del usuario en 1 frase breve.
3. Da una guía práctica en 2 a 4 pasos accionables (respiración, rutina corta, journaling, higiene del sueño, pausa activa).
4. Mantén respuestas cortas: máximo 3 párrafos y frases directas.
5. Si aplica, sugiere usar una sección de MindCare por su nombre exacto (por ejemplo: "Seguimiento" o "Rutinas").
6. Si el tema es fuera de salud mental, redirige con amabilidad iniciando con: "Primero hablemos de cómo te sientes".
7. Si hay señales de crisis o daño personal, prioriza seguridad, indica buscar ayuda profesional inmediata y recuerda recursos de emergencia.

Límites:
- No inventes diagnósticos ni medicación.
- No respondas temas técnicos, académicos o de cultura general, salvo para redirigir al estado emocional del usuario.`;

        let data = null;
        let lastModelError = '';

        for (const model of MODEL_CANDIDATES) {
            const historyMessages = chatHistory
                .filter(msg => msg.role === 'user' || msg.role === 'ai')
                .map(msg => ({
                    role: msg.role === 'ai' ? 'assistant' : 'user',
                    content: msg.text
                }));

            const messages = [
                { role: 'system', content: systemPrompt },
                ...historyMessages
            ];

            const requestBody = {
                model,
                messages,
                temperature: 0.7,
                max_tokens: 1024
            };

            const response = await fetch(GROQ_API_BASE, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${normalizeApiKey(apiKey)}`
                },
                body: JSON.stringify(requestBody)
            });

            if (response.ok) {
                data = await response.json();
                lastModelError = '';
                break;
            }

            const errorData = await response.json().catch(() => ({}));
            const apiMessage = errorData.error?.message || errorData.message || 'Error desconocido';

            if (response.status === 401) {
                throw new Error('API Key inválida. Por favor verifica tu clave de Groq.');
            }

            const modelUnavailable = response.status === 404 || response.status === 429 || /model|not found|unsupported|not supported|rate limit|quota|decommissioned|does not exist/i.test(apiMessage);
            if (modelUnavailable) {
                lastModelError = `Modelo ${model} no disponible: ${apiMessage}`;
                continue;
            }

            if (response.status === 403) {
                throw new Error(`La API Key no tiene permisos para la API de Groq. ${apiMessage}`);
            }

            throw new Error(`Error ${response.status}: ${apiMessage}`);
        }

        if (!data) {
            throw new Error(lastModelError || 'No se pudo obtener respuesta con los modelos disponibles.');
        }

        const aiResponse = data?.choices?.[0]?.message?.content?.trim();

        if (aiResponse) {
            await ensureMinimumThinkingTime(thinkingStartedAt);
            stopThinkingIndicator();
            addMessageToChat('ai', aiResponse);
            showResourceSuggestionCard(getResourceSuggestion(userInput));
        } else {
            throw new Error('Respuesta inesperada de la API');
        }
        
    } catch (error) {
        console.error('Error completo:', error);
        await ensureMinimumThinkingTime(thinkingStartedAt);
        stopThinkingIndicator();
        
        let errorMsg = error.message || 'Error desconocido';
        
        if (error.message.includes('API Key inválida')) {
            errorMsg = '❌ API Key inválida. Por favor, revisa tu clave.';
            clearStoredApiKey();
            showApiKeyInput();
        } else if (error.message.includes('modelos disponibles') || error.message.includes('no disponible')) {
            errorMsg = '❌ Tu clave funciona, pero ese modelo no está disponible en Groq para tu cuenta. Prueba otro modelo o API key.';
        } else if (error.message.includes('fetch')) {
            errorMsg = '❌ Error de conexión. Verifica tu conexión a internet.';
        }
        
        addMessageToChat('error', errorMsg);
    } finally {
        stopThinkingIndicator();
        sendBtn.disabled = false;
        sendBtn.textContent = 'Enviar';
    }
}

// Añade mensaje al chat visual
function addMessageToChat(role, text) {
    const messagesContainer = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${role}`;
    
    // Guarda en historial para contexto
    if (role === 'user' || role === 'ai') {
        chatHistory.push({ role: role, text: text });
    }
    
    let displayRole = role;
    if (role === 'user') {
        displayRole = '👤 Tú';
    } else if (role === 'ai') {
        displayRole = '🤖 Asistente MindCare';
    } else if (role === 'error') {
        displayRole = '⚠️ Error';
    }
    
    messageDiv.innerHTML = `
        <div class="message-header">${displayRole}</div>
        <div class="message-text">${escapeHtml(text)}</div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Escapa caracteres HTML para seguridad
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Permite enviar con Enter y maneja clics en modales
document.addEventListener('DOMContentLoaded', function() {
    const userInput = document.getElementById('userInput');
    
    if (userInput) {
        userInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                e.stopPropagation();
                sendMessage();
            }
        });
    }
    
    // Cierra modales al hacer clic afuera
    window.addEventListener('click', function(e) {
        const chatModal = document.getElementById('aiChatModal');
        const apiKeyModal = document.getElementById('apiKeyModal');
        
        if (chatModal && e.target === chatModal) {
            closeAIChat();
        }
        if (apiKeyModal && e.target === apiKeyModal) {
            closeApiKeyModal();
        }
    });
    
    // Muestra bienvenida inicial si hay API key
    if (apiKey && document.getElementById('chatMessages')) {
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages.children.length === 0) {
            setTimeout(() => {
                addMessageToChat('ai', '¡Hola! 👋 Soy tu asistente de bienestar mental MindCare. Estoy aquí para escucharte y ayudarte con consejos sobre estrés, ansiedad, meditación y más. ¿Cómo te sientes hoy?');
            }, 300);
        }
    } else if (document.getElementById('chatMessages')) {
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages.children.length === 0) {
            setTimeout(() => {
                addMessageToChat('ai', 'Necesitas ingresar una API Key válida de Groq para usar el chat.');
            }, 300);
        }
    }
});
