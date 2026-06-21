/**
 * Asistente IA Estratégica — ERP Eben Ezer Aviation V29
 * Botón flotante global · Panel glassmorphism · Dominius API · Web Speech API
 */
const IaAsistente = (function () {
  'use strict';

  /* ── Configuración API (ajustable) ── */
  const CONFIG = {
    API_BASE: 'https://dominius-api.onrender.com',
    CHAT_ENDPOINT: '/chat',           // Confirmado: POST /chat → { message } → { botResponse }
    STORAGE_KEY: 'eea-ia-chat-v29',
    MAX_HISTORY: 50,
    REQUEST_TIMEOUT_MS: 90000,
    WELCOME_MESSAGE: 'Soy Dominius, tu Asistente IA Estratégica. Puedo ayudarte con objetivos, riesgos, avances y decisiones del ERP. ¿En qué te apoyo hoy?'
  };

  const ASTRONAUT_SVG = `<svg width="42" height="42" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="32" cy="28" r="18" fill="#0F172A" stroke="#38BDF8" stroke-width="3"/>
    <ellipse cx="32" cy="26" rx="10" ry="7" fill="#0EA5E9"/>
    <ellipse cx="28" cy="23" rx="4" ry="2.5" fill="#bae6fd" opacity="0.6"/>
    <circle cx="32" cy="28" r="8" fill="#64748B"/>
    <rect x="18" y="22" width="4" height="12" rx="2" fill="#475569"/>
    <rect x="42" y="22" width="4" height="12" rx="2" fill="#475569"/>
    <path d="M20 46 Q32 52 44 46" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
    <circle cx="32" cy="48" r="5" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/>
  </svg>`;

  const state = {
    open: false,
    loading: false,
    includeContext: true,
    messages: [],
    recognition: null,
    listening: false,
    mounted: false
  };

  /* ═══════════════════════════════════════════════════════════
     getERPContext() — Contexto del ERP para el asistente
     Extensible: lee Flight Watch, planeación, dashboard, etc.
     ═══════════════════════════════════════════════════════════ */
  function getERPContext() {
    const parts = [];
    const route = (window.location.hash || '#dashboard').slice(1) || 'dashboard';
    const perfil = window.NegocioPerfil || {};
    const sakura = window.App?.sakuraData || window.SakuraData?.data;

    parts.push('=== CONTEXTO ERP — EBEN EZER AVIATION V29 ===');
    parts.push(`Módulo activo: ${route}`);
    parts.push(`Fecha sistema: ${new Date().toLocaleString('es-MX')}`);

    const empresa = sakura?.company?.trade_name || perfil.nombre_comercial || 'Sakura Nikkei Sushi';
    const ciudad = sakura?.company?.city || perfil.ciudad || 'Culiacán';
    const estado = sakura?.company?.state || perfil.estado || 'Sinaloa';
    parts.push(`Empresa: ${empresa} · ${ciudad}, ${estado}`);
    parts.push(`Giro: ${sakura?.company?.industry || perfil.giro || 'Restaurante sushi / comida japonesa'}`);

    if (perfil.sucursal?.nombre) {
      parts.push(`Sucursal: ${perfil.sucursal.nombre} · Gerente: ${perfil.sucursal.gerente || 'N/D'}`);
    }

    /* Flight Watch — datos reales si el módulo está cargado */
    try {
      if (typeof fwCargarDatos === 'function') {
        const fw = fwCargarDatos();
        const kpis = typeof fwCalcularKPIsGlobales === 'function' ? fwCalcularKPIsGlobales(fw) : null;
        if (kpis) {
          parts.push('\n--- Flight Watch / Ejecución Estratégica ---');
          parts.push(`Cumplimiento estratégico: ${kpis.cumplimientoEstrategico}%`);
          parts.push(`Proyectos activos: ${kpis.proyectosActivos}`);
          parts.push(`KPIs en meta: ${kpis.kpisEnMeta}/${kpis.kpisTotal}`);
          parts.push(`Riesgos críticos: ${kpis.riesgosCriticos}`);
          parts.push(`Presupuesto ejecutado: ${kpis.pctPresupuesto}%`);
        }
        if (fw.objetivos?.length) {
          parts.push('Objetivos estratégicos:');
          fw.objetivos.slice(0, 6).forEach(o => {
            parts.push(`  · ${o.nombre} — ${o.progreso}% (${o.estado})`);
          });
        }
        if (fw.riesgos?.length) {
          parts.push('Riesgos principales:');
          fw.riesgos.filter(r => r.impacto >= 4).slice(0, 5).forEach(r => {
            parts.push(`  · [${r.estado}] ${r.titulo} (${r.area})`);
          });
        }
      }
    } catch (e) {
      parts.push('Flight Watch: datos no disponibles en esta sesión.');
    }

    /* Planeación estratégica */
    try {
      if (window.PlaneacionData?.state) {
        const plan = PlaneacionData.state;
        parts.push('\n--- Planeación Estratégica ---');
        parts.push(`Empresa plan: ${plan.meta?.empresa || empresa}`);
        if (plan.objetivos?.length) {
          plan.objetivos.slice(0, 5).forEach(o => {
            parts.push(`  · ${o.id} ${o.nombre} — KPI: ${o.kpi} meta ${o.meta}`);
          });
        }
      }
    } catch (_) { /* noop */ }

    /* Dashboard / mock data */
    try {
      if (window.MockData?.resumen) {
        const r = MockData.resumen;
        parts.push('\n--- Indicadores operativos (dashboard) ---');
        if (r.financiero) parts.push(`Ventas periodo: ${r.financiero.ventas ?? 'N/D'} · Utilidad: ${r.financiero.utilidad ?? 'N/D'}`);
        if (r.comercial) parts.push(`NPS: ${r.comercial.nps ?? 'N/D'} · Conversión: ${r.comercial.conversion ?? 'N/D'}%`);
        if (r.rrhh) parts.push(`Empleados: ${r.rrhh.empleados ?? 'N/D'} · Rotación: ${r.rrhh.rotacion ?? 'N/D'}%`);
      }
    } catch (_) { /* noop */ }

    /* Datos de ejemplo Eben Ezer / Sakura (fallback enriquecido) */
    parts.push('\n--- Referencia caso Sakura Nikkei Sushi ---');
    parts.push('Objetivos 2026: ingresos $26M, NPS ≥75, food cost ≤32%, Sakura Club 42% recurrencia.');
    parts.push('Áreas críticas: Cocina/KDS hora pico, NOM-251, delivery premium 4.8★, escuela interna sushi.');
    parts.push('Ubicación: Blvd. Pedro Infante 2154, Desarrollo Urbano 3 Ríos, Culiacán.');

    return parts.join('\n');
  }

  function getChatUrl() {
    return `${CONFIG.API_BASE.replace(/\/$/, '')}${CONFIG.CHAT_ENDPOINT}`;
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(CONFIG.STORAGE_KEY);
      if (raw) state.messages = JSON.parse(raw);
    } catch (_) {
      state.messages = [];
    }
    if (!state.messages.length) {
      state.messages.push({ role: 'assistant', content: CONFIG.WELCOME_MESSAGE, ts: Date.now() });
    }
  }

  function saveHistory() {
    try {
      const trimmed = state.messages.slice(-CONFIG.MAX_HISTORY);
      localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(trimmed));
    } catch (_) { /* quota */ }
  }

  function escHtml(s) {
    const d = document.createElement('div');
    d.textContent = s || '';
    return d.innerHTML;
  }

  function formatMessageHtml(text) {
    return escHtml(text).replace(/\n/g, '<br>');
  }

  /* ── UI ── */
  function shellHtml() {
    return `
    <div id="ia-asistente-root" class="ia-root" aria-live="polite">
      <button type="button" id="ia-fab" class="ia-fab" title="Asistente IA Estratégica" aria-label="Abrir Asistente IA Estratégica">
        <span class="ia-fab-glow"></span>
        <span class="ia-fab-icon">${ASTRONAUT_SVG}</span>
        <span class="ia-fab-pulse"></span>
      </button>
      <div id="ia-backdrop" class="ia-backdrop hidden" aria-hidden="true"></div>
      <aside id="ia-panel" class="ia-panel" role="dialog" aria-labelledby="ia-panel-title" aria-modal="true">
        <header class="ia-panel-header">
          <div class="ia-panel-brand">
            <span class="ia-panel-avatar">${ASTRONAUT_SVG}</span>
            <div>
              <h2 id="ia-panel-title" class="ia-panel-title">Asistente IA Estratégica</h2>
              <p class="ia-panel-sub">Dominius · Eben Ezer Aviation ERP v29</p>
            </div>
          </div>
          <button type="button" id="ia-panel-close" class="ia-panel-close" aria-label="Cerrar panel">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </header>
        <div class="ia-panel-toolbar">
          <label class="ia-context-toggle">
            <input type="checkbox" id="ia-include-context" ${state.includeContext ? 'checked' : ''} />
            <span class="ia-toggle-track"></span>
            <span class="ia-toggle-label">Incluir contexto actual del ERP</span>
          </label>
          <button type="button" id="ia-clear-chat" class="ia-btn-ghost" title="Limpiar conversación">Limpiar</button>
        </div>
        <div id="ia-messages" class="ia-messages"></div>
        <div id="ia-typing" class="ia-typing hidden">
          <span class="ia-typing-dot"></span><span class="ia-typing-dot"></span><span class="ia-typing-dot"></span>
          <span>Dominius está pensando…</span>
        </div>
        <footer class="ia-panel-footer">
          <div class="ia-input-wrap">
            <textarea id="ia-input" class="ia-input" rows="1" placeholder="Escribe tu consulta estratégica…" maxlength="4000"></textarea>
            <button type="button" id="ia-mic" class="ia-btn-icon" title="Dictar con micrófono" aria-label="Micrófono">
              <svg class="ia-mic-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
            </button>
            <button type="button" id="ia-send" class="ia-btn-send" title="Enviar" aria-label="Enviar mensaje">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
            </button>
          </div>
          <p class="ia-footer-hint">Enter para enviar · Shift+Enter nueva línea · Micrófono: Web Speech API</p>
        </footer>
      </aside>
    </div>`;
  }

  function renderMessages() {
    const box = document.getElementById('ia-messages');
    if (!box) return;
    box.innerHTML = state.messages.map(m => `
      <div class="ia-msg ia-msg-${m.role}${m.error ? ' ia-msg-error' : ''}">
        <div class="ia-msg-meta">${m.role === 'user' ? 'Tú' : 'Dominius'} · ${new Date(m.ts || Date.now()).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</div>
        <div class="ia-msg-body">${formatMessageHtml(m.content)}</div>
      </div>
    `).join('');
    box.scrollTop = box.scrollHeight;
  }

  function setOpen(open) {
    state.open = open;
    const panel = document.getElementById('ia-panel');
    const backdrop = document.getElementById('ia-backdrop');
    const fab = document.getElementById('ia-fab');
    if (!panel) return;
    panel.classList.toggle('ia-panel-open', open);
    panel.setAttribute('aria-hidden', String(!open));
    backdrop?.classList.toggle('hidden', !open);
    fab?.classList.toggle('ia-fab-active', open);
    if (open) {
      document.getElementById('ia-input')?.focus();
      renderMessages();
    }
  }

  function setLoading(on) {
    state.loading = on;
    document.getElementById('ia-typing')?.classList.toggle('hidden', !on);
    document.getElementById('ia-send')?.toggleAttribute('disabled', on);
    document.getElementById('ia-input')?.toggleAttribute('disabled', on);
  }

  /* ── API ── */
  async function sendToBackend(userText) {
    let message = userText;
    if (state.includeContext) {
      message = `${getERPContext()}\n\n--- CONSULTA DEL USUARIO ---\n${userText}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch(getChatUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ message }),
        signal: controller.signal
      });
      clearTimeout(timer);

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}${errText ? ': ' + errText.slice(0, 120) : ''}`);
      }

      const data = await res.json();
      const reply = data.botResponse || data.response || data.message || data.reply || data.content;
      if (!reply) throw new Error('Respuesta vacía del servidor');
      return String(reply);
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') throw new Error('Tiempo de espera agotado. El servidor puede estar iniciando (Render).');
      throw err;
    }
  }

  async function sendMessage(text) {
    const trimmed = (text || '').trim();
    if (!trimmed || state.loading) return;

    state.messages.push({ role: 'user', content: trimmed, ts: Date.now() });
    renderMessages();
    saveHistory();
    setLoading(true);

    const input = document.getElementById('ia-input');
    if (input) input.value = '';

    try {
      const reply = await sendToBackend(trimmed);
      state.messages.push({ role: 'assistant', content: reply, ts: Date.now() });
    } catch (err) {
      const fallback = `No pude conectar con Dominius (${err.message}). Verifica tu conexión o intenta de nuevo en unos segundos.`;
      state.messages.push({ role: 'assistant', content: fallback, error: true, ts: Date.now() });
      window.Notifications?.toast?.('Error de conexión con IA Estratégica');
    } finally {
      setLoading(false);
      renderMessages();
      saveHistory();
    }
  }

  /* ── Web Speech API ── */
  function initSpeech() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      document.getElementById('ia-mic')?.setAttribute('title', 'Micrófono no soportado en este navegador');
      return;
    }
    state.recognition = new SR();
    state.recognition.lang = 'es-MX';
    state.recognition.interimResults = true;
    state.recognition.continuous = false;

    state.recognition.onresult = (e) => {
      let transcript = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        transcript += e.results[i][0].transcript;
      }
      const input = document.getElementById('ia-input');
      if (input) {
        input.value = transcript;
        input.dispatchEvent(new Event('input'));
      }
    };

    state.recognition.onend = () => {
      state.listening = false;
      document.getElementById('ia-mic')?.classList.remove('ia-mic-active');
    };

    state.recognition.onerror = () => {
      state.listening = false;
      document.getElementById('ia-mic')?.classList.remove('ia-mic-active');
      Notifications?.toast?.('Error al usar el micrófono');
    };
  }

  function toggleMic() {
    if (!state.recognition) {
      Notifications?.toast?.('Tu navegador no soporta reconocimiento de voz');
      return;
    }
    const btn = document.getElementById('ia-mic');
    if (state.listening) {
      state.recognition.stop();
      state.listening = false;
      btn?.classList.remove('ia-mic-active');
      return;
    }
    try {
      state.recognition.start();
      state.listening = true;
      btn?.classList.add('ia-mic-active');
      if (!state.open) setOpen(true);
    } catch (_) {
      Notifications?.toast?.('No se pudo iniciar el micrófono');
    }
  }

  function clearChat() {
    state.messages = [{ role: 'assistant', content: CONFIG.WELCOME_MESSAGE, ts: Date.now() }];
    saveHistory();
    renderMessages();
  }

  function bindEvents() {
    document.getElementById('ia-fab')?.addEventListener('click', () => setOpen(!state.open));
    document.getElementById('ia-panel-close')?.addEventListener('click', () => setOpen(false));
    document.getElementById('ia-backdrop')?.addEventListener('click', () => setOpen(false));

    document.getElementById('ia-send')?.addEventListener('click', () => {
      const input = document.getElementById('ia-input');
      sendMessage(input?.value);
    });

    const input = document.getElementById('ia-input');
    input?.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage(input.value);
      }
    });
    input?.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });

    document.getElementById('ia-mic')?.addEventListener('click', toggleMic);

    document.getElementById('ia-include-context')?.addEventListener('change', e => {
      state.includeContext = e.target.checked;
      try {
        localStorage.setItem('eea-ia-include-context', String(state.includeContext));
      } catch (_) { /* noop */ }
    });

    document.getElementById('ia-clear-chat')?.addEventListener('click', () => {
      if (confirm('¿Limpiar el historial de conversación?')) clearChat();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && state.open) setOpen(false);
    });
  }

  function mount() {
    if (state.mounted) return;
    const app = document.getElementById('app-container');
    if (!app) return;

    const wrap = document.createElement('div');
    wrap.innerHTML = shellHtml();
    app.appendChild(wrap.firstElementChild);

    try {
      const saved = localStorage.getItem('eea-ia-include-context');
      if (saved !== null) state.includeContext = saved === 'true';
    } catch (_) { /* noop */ }

    loadHistory();
    initSpeech();
    bindEvents();
    renderMessages();
    state.mounted = true;
  }

  function init() {
    mount();
  }

  function destroy() {
    const root = document.getElementById('ia-asistente-root');
    if (root) root.remove();
    state.mounted = false;
    if (state.recognition && state.listening) state.recognition.stop();
  }

  return {
    CONFIG,
    getERPContext,
    init,
    mount,
    destroy,
    open: () => { mount(); setOpen(true); },
    close: () => setOpen(false),
    sendMessage
  };
})();

window.IaAsistente = IaAsistente;
window.getERPContext = IaAsistente.getERPContext;