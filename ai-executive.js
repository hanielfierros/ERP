/**
 * ═══════════════════════════════════════════════════════════════════════════════
 *  AI EXECUTIVE V35 — Comité Ejecutivo Virtual (Grok vía Dominius API)
 *  Complementado por módulo UI CEO EEA (ceo-eea-module.js) — solo lectura en Data Core
 *  CEO · CFO · COO · CHRO · CMO · Director de Planeación
 *
 *  NOTA: El chat flotante (ia-asistente.js) permanece intacto e independiente.
 *  Este módulo opera en segundo plano: análisis, alertas, recomendaciones, semáforos IA.
 * ═══════════════════════════════════════════════════════════════════════════════
 */
const AIExecutive = (function () {
  'use strict';

  const CONFIG = {
    API_BASE: 'https://dominius-api.onrender.com',
    CHAT_ENDPOINT: '/chat',
    STORAGE_KEY: 'eea-ai-executive-v35',
    ANALYSIS_INTERVAL_MS: 300000,
    REQUEST_TIMEOUT_MS: 120000
  };

  const ROLES = [
    { id: 'ceo', titulo: 'CEO', foco: 'visión estratégica, OKRs, alineación organizacional' },
    { id: 'cfo', titulo: 'CFO', foco: 'liquidez, márgenes, flujo de caja, riesgos financieros' },
    { id: 'coo', titulo: 'COO', foco: 'operaciones, eficiencia, cumplimiento de proyectos' },
    { id: 'chro', titulo: 'CHRO', foco: 'talento, rotación, productividad humana' },
    { id: 'cmo', titulo: 'CMO', foco: 'pipeline comercial, conversión, mercado' },
    { id: 'planeacion', titulo: 'Director de Planeación', foco: 'BSC, FODA, riesgos estratégicos' }
  ];

  let _state = {
    ultimoAnalisis: null,
    enProceso: false,
    alertas: [],
    recomendaciones: [],
    anomalias: [],
    proyecciones: [],
    semaforosIA: {},
    historial: []
  };

  let _timer = null;

  function _loadState() {
    try {
      const raw = localStorage.getItem(CONFIG.STORAGE_KEY);
      if (raw) _state = { ..._state, ...JSON.parse(raw) };
    } catch (_) {}
  }

  function _saveState() {
    try { localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(_state)); } catch (_) {}
    const core = window.DataCore?.get?.() || window.ERPData;
    if (core) {
      core.ia = {
        ultimoAnalisis: _state.ultimoAnalisis,
        alertas: _state.alertas,
        recomendaciones: _state.recomendaciones,
        anomalias: _state.anomalias,
        semaforosIA: _state.semaforosIA
      };
      DataCore?.persist?.();
    }
  }

  function buildExecutiveContext() {
    const core = window.DataCore?.get?.() || window.ERPData || {};
    const calc = core.calculados || {};
    const emp = core.empresa || {};
    const parts = [];

    parts.push('=== COMITÉ EJECUTIVO VIRTUAL — ERP V35 / CEO EEA ===');
    parts.push(`Empresa: ${emp.nombre || 'N/D'} | ${emp.giro || ''}`);
    parts.push(`Periodo: ${emp.periodo || ''} | Moneda: ${emp.moneda || 'MXN'}`);
    parts.push(`Fecha análisis: ${new Date().toLocaleString('es-MX')}`);

    if (calc.kpis?.resumen) {
      const k = calc.kpis.resumen;
      parts.push('\n--- FINANZAS (CFO) ---');
      parts.push(`Ingresos: ${k.ingresos} | Utilidad: ${k.utilidad} | Margen: ${k.margen}% [${k.margenSemaforo}]`);
      parts.push(`KPIs en meta: ${calc.kpis.enMeta}/${calc.kpis.total}`);
    }

    if (calc.flightWatch) {
      const fw = calc.flightWatch;
      parts.push('\n--- OPERACIONES (COO) ---');
      parts.push(`Cumplimiento estratégico: ${fw.cumplimientoEstrategico}% [${fw.semaforoCumplimiento}]`);
      parts.push(`Presupuesto ejecutado: ${fw.presupuesto?.pct}% [${fw.presupuesto?.semaforo}]`);
    }

    if (calc.riesgos) {
      parts.push('\n--- RIESGOS ---');
      parts.push(`Críticos: ${calc.riesgos.criticos} | Altos: ${calc.riesgos.altos} | Score: ${calc.riesgos.scoreGlobal}`);
    }

    (calc.okrs || []).slice(0, 5).forEach(o => {
      parts.push(`OKR [${o.semaforo}]: ${o.objetivo} — ${o.progreso}%`);
    });

    (core.dashboard?.alertas || []).slice(0, 8).forEach(a => {
      parts.push(`ALERTA [${a.level || a.nivel}]: ${a.title || a.titulo}`);
    });

    return parts.join('\n');
  }

  function buildCommitteePrompt() {
    return `Eres el Comité Ejecutivo Virtual de un ERP empresarial. Analiza el contexto y responde SOLO en JSON válido con esta estructura:
{
  "semaforos": { "financiero": "verde|amarillo|rojo", "operativo": "...", "estrategico": "...", "riesgos": "...", "global": "..." },
  "alertas": [{ "nivel": "rojo|naranja|amarillo", "titulo": "...", "modulo": "...", "accion": "..." }],
  "recomendaciones": [{ "rol": "CEO|CFO|COO|CHRO|CMO", "prioridad": "alta|media|baja", "texto": "..." }],
  "anomalias": [{ "area": "...", "descripcion": "...", "impacto": "..." }],
  "proyecciones": [{ "metrica": "...", "escenario": "optimista|base|pesimista", "valor": "...", "horizonte": "30d|90d|12m" }],
  "resumen_ejecutivo": "párrafo breve para el CEO"
}

Sé conciso, accionable y basado en datos. Clasifica riesgos y asigna semáforos automáticamente.

CONTEXTO:
${buildExecutiveContext()}`;
  }

  async function _callGrok(message) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(CONFIG.API_BASE + CONFIG.CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
        signal: controller.signal
      });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`API ${res.status}`);
      const data = await res.json();
      return data.botResponse || data.response || data.message || '';
    } catch (e) {
      clearTimeout(timeout);
      throw e;
    }
  }

  function _parseAIResponse(text) {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try { return JSON.parse(match[0]); } catch (_) { return null; }
  }

  function _applyLocalFallback() {
    const calc = window.DataCore?.get?.()?.calculados || window.ERPData?.calculados || {};
    return {
      semaforos: calc.semaforos || { financiero: 'verde', operativo: 'verde', estrategico: 'verde', riesgos: 'verde', global: 'verde' },
      alertas: [],
      recomendaciones: [{
        rol: 'CEO',
        prioridad: 'media',
        texto: 'Motor de cálculos activo. Conecte la API Grok para análisis ejecutivo profundo.'
      }],
      anomalias: [],
      proyecciones: [],
      resumen_ejecutivo: 'Análisis local basado en CalcEngine. API Grok no disponible en este momento.'
    };
  }

  async function runExecutiveAnalysis(opts = {}) {
    if (_state.enProceso && !opts.force) return _state;
    _state.enProceso = true;
    _notify('start');

    let parsed;
    try {
      const raw = await _callGrok(buildCommitteePrompt());
      parsed = _parseAIResponse(raw);
      if (!parsed) throw new Error('Respuesta IA no parseable');
    } catch (e) {
      console.warn('AIExecutive: fallback local', e.message);
      parsed = _applyLocalFallback();
    }

    _state.ultimoAnalisis = new Date().toISOString();
    _state.semaforosIA = parsed.semaforos || {};
    _state.alertas = (parsed.alertas || []).map((a, i) => ({ id: 'ia-' + i, ...a, origen: 'ai-executive' }));
    _state.recomendaciones = parsed.recomendaciones || [];
    _state.anomalias = parsed.anomalias || [];
    _state.proyecciones = parsed.proyecciones || [];
    _state.resumenEjecutivo = parsed.resumen_ejecutivo || '';
    _state.historial = [{ ts: _state.ultimoAnalisis, resumen: _state.resumenEjecutivo }, ...(_state.historial || [])].slice(0, 20);
    _state.enProceso = false;

    _mergeAlertsToDashboard();
    _saveState();
    _notify('complete', parsed);

    if (typeof Notifications !== 'undefined') {
      Notifications.toast?.('Comité Ejecutivo Virtual — análisis actualizado');
    }
    return _state;
  }

  function _mergeAlertsToDashboard() {
    const core = window.DataCore?.get?.() || window.ERPData;
    if (!core?.dashboard) return;
    const existentes = (core.dashboard.alertas || []).filter(a => a.origen !== 'ai-executive');
    core.dashboard.alertas = [
      ..._state.alertas.map(a => ({
        id: a.id,
        level: a.nivel === 'rojo' ? 'red' : a.nivel === 'naranja' ? 'orange' : 'yellow',
        title: a.titulo,
        module: a.modulo || 'IA Ejecutiva',
        origen: 'ai-executive'
      })),
      ...existentes
    ];
    DataCore?.persist?.();
  }

  function _notify(event, data) {
    window.dispatchEvent(new CustomEvent('ai-executive:' + event, { detail: data }));
  }

  function scheduleAnalysis(reason) {
    clearTimeout(_timer);
    _timer = setTimeout(() => runExecutiveAnalysis({ reason }), 2000);
  }

  function startMonitoring() {
    stopMonitoring();
    _timer = setInterval(() => runExecutiveAnalysis({ background: true }), CONFIG.ANALYSIS_INTERVAL_MS);
  }

  function stopMonitoring() {
    if (_timer) { clearInterval(_timer); _timer = null; }
  }

  function getState() {
    return { ..._state, roles: ROLES };
  }

  function getSemaforoGlobal() {
    return _state.semaforosIA?.global || window.ERPData?.calculados?.semaforos?.estrategico || 'verde';
  }

  function renderPanelHTML() {
    const s = _state;
    const sem = s.semaforosIA || {};
    const semHtml = Object.entries(sem).map(([k, v]) =>
      `<span class="ai-exec-sem ai-exec-sem-${v}">${k}: ${v}</span>`
    ).join('');

    return `<div class="ai-exec-panel">
      <div class="ai-exec-header">
        <h3>🧠 Comité Ejecutivo Virtual</h3>
        <span class="ai-exec-badge">Grok · Dominius API</span>
      </div>
      <p class="ai-exec-resumen">${s.resumenEjecutivo || 'Sin análisis reciente. Presione "Ejecutar análisis".'}</p>
      <div class="ai-exec-semaforos">${semHtml || '<span class="text-gray-400">Semáforos pendientes</span>'}</div>
      <div class="ai-exec-actions">
        <button type="button" class="cfg-btn cfg-btn-primary" id="ai-exec-run">▶ Ejecutar Análisis</button>
        <button type="button" class="cfg-btn" id="ai-exec-monitor">${_timer ? '⏸ Pausar' : '⏱ Monitoreo Auto'}</button>
      </div>
      ${(s.recomendaciones || []).length ? `<div class="ai-exec-recs"><h4>Recomendaciones</h4>
        ${s.recomendaciones.slice(0, 5).map(r => `<div class="ai-exec-rec"><strong>${r.rol}</strong> [${r.prioridad}] ${r.texto}</div>`).join('')}
      </div>` : ''}
      <p class="ai-exec-meta">Último análisis: ${s.ultimoAnalisis ? new Date(s.ultimoAnalisis).toLocaleString('es-MX') : '—'}</p>
    </div>`;
  }

  function bindPanel(root) {
    root.querySelector('#ai-exec-run')?.addEventListener('click', () => runExecutiveAnalysis({ force: true }));
    root.querySelector('#ai-exec-monitor')?.addEventListener('click', () => {
      if (_timer) stopMonitoring();
      else startMonitoring();
      const main = document.getElementById('cfg-main');
      if (main) {
        const panel = main.querySelector('.ai-exec-panel')?.parentElement;
        if (panel) panel.innerHTML = renderPanelHTML(), bindPanel(panel);
      }
    });
  }

  function init() {
    _loadState();
    window.addEventListener('datacore:import', () => scheduleAnalysis('import'));
    window.addEventListener('datacore:change', () => scheduleAnalysis('change'));
    scheduleAnalysis('init');
    return _state;
  }

  return {
    CONFIG,
    ROLES,
    init,
    runExecutiveAnalysis,
    scheduleAnalysis,
    startMonitoring,
    stopMonitoring,
    getState,
    getSemaforoGlobal,
    buildExecutiveContext,
    renderPanelHTML,
    bindPanel
  };
})();

window.AIExecutive = AIExecutive;