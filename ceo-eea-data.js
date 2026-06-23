/**
 * CEO EEA V35 — Persistencia independiente (no modifica Data Core ni Excel)
 */
const CeoEeaData = (function () {
  'use strict';

  const STORAGE_KEY = 'eea-ceo-eea-v35';
  const DEFAULT = {
    meta: { version: '35.0', modulo: 'CEO EEA' },
    simulacion: {
      ventas: 100, precios: 100, inflacion: 4.5, tipoCambio: 100,
      costos: 100, nomina: 100, inversiones: 100, tasas: 100
    },
    alertasDescartadas: [],
    alertasRevisadas: [],
    auditoria: [],
    preferencias: { tab: 'dashboard', alertFilter: 'todas' }
  };

  let _data = null;

  function init() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      _data = raw ? { ...DEFAULT, ...JSON.parse(raw), simulacion: { ...DEFAULT.simulacion, ...(JSON.parse(raw).simulacion || {}) } } : { ...DEFAULT };
    } catch (_) {
      _data = { ...DEFAULT };
    }
    return _data;
  }

  function get() {
    if (!_data) init();
    return _data;
  }

  function _save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(_data)); } catch (_) {}
  }

  function setSimulacion(key, value) {
    get().simulacion[key] = value;
    _save();
  }

  function getSimulacion() {
    return { ...get().simulacion };
  }

  function addAuditoria(entry) {
    const row = {
      id: 'AUD-CEO-' + Date.now(),
      ts: new Date().toISOString(),
      usuario: window.DataCore?.get?.()?.empresa?.ceo || 'Usuario ERP',
      ...entry
    };
    get().auditoria.unshift(row);
    get().auditoria = get().auditoria.slice(0, 300);
    _save();
    return row;
  }

  function descartarAlerta(id) {
    const d = get();
    if (!d.alertasDescartadas.includes(id)) d.alertasDescartadas.push(id);
    _save();
  }

  function revisarAlerta(id) {
    const d = get();
    if (!d.alertasRevisadas.includes(id)) d.alertasRevisadas.push(id);
    addAuditoria({ accion: 'alerta_revisada', alertaId: id });
    _save();
  }

  function setPreferencia(key, val) {
    get().preferencias[key] = val;
    _save();
  }

  return {
    STORAGE_KEY,
    init,
    get,
    setSimulacion,
    getSimulacion,
    addAuditoria,
    descartarAlerta,
    revisarAlerta,
    setPreferencia
  };
})();

window.CeoEeaData = CeoEeaData;