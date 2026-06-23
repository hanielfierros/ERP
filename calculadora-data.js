/**
 * Calculadora Financiera Inteligente V34 — Persistencia, historial, favoritos, FX cache
 */
const CalculadoraData = (function () {
  'use strict';

  const STORAGE_KEY = 'eea-calc-fi-v35';
  const FX_CACHE_KEY = 'eea-calc-fx-cache';
  const FX_TTL_MS = 3600000;

  const DEFAULT = {
    meta: { version: '34.0', empresa: '', moneda: 'MXN', idioma: 'es' },
    favoritos: [],
    historial: [],
    cache: {},
    auditoria: []
  };

  let _data = null;

  function _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      _data = raw ? { ...DEFAULT, ...JSON.parse(raw) } : { ...DEFAULT };
    } catch (_) {
      _data = { ...DEFAULT };
    }
    const emp = window.DataCore?.get?.()?.empresa || window.ERPData?.empresa;
    if (emp) {
      _data.meta.empresa = emp.nombre || _data.meta.empresa;
      _data.meta.moneda = emp.moneda || _data.meta.moneda;
    }
    return _data;
  }

  function _save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(_data)); } catch (_) {}
  }

  function init() {
    return _load();
  }

  function get() {
    if (!_data) init();
    return _data;
  }

  function toggleFavorito(calcId) {
    const d = get();
    const i = d.favoritos.indexOf(calcId);
    if (i >= 0) d.favoritos.splice(i, 1);
    else d.favoritos.push(calcId);
    _save();
    return d.favoritos.includes(calcId);
  }

  function isFavorito(calcId) {
    return get().favoritos.includes(calcId);
  }

  function addHistorial(entry) {
    const d = get();
    const row = {
      id: 'HIS-' + Date.now(),
      ts: new Date().toISOString(),
      usuario: window.DataCore?.get?.()?.empresa?.ceo || 'Usuario ERP',
      ...entry
    };
    d.historial.unshift(row);
    d.historial = d.historial.slice(0, 200);
    d.auditoria.unshift({
      id: 'AUD-' + Date.now(),
      ts: row.ts,
      accion: 'calculo',
      calcId: entry.calcId,
      titulo: entry.titulo
    });
    d.auditoria = d.auditoria.slice(0, 500);
    _save();
    return row;
  }

  function getHistorial(calcId) {
    const h = get().historial;
    return calcId ? h.filter(x => x.calcId === calcId) : h;
  }

  function getHistorialById(id) {
    return get().historial.find(x => x.id === id) || null;
  }

  function getRecientes(n = 8) {
    const seen = new Set();
    const out = [];
    for (const h of get().historial) {
      if (seen.has(h.calcId)) continue;
      seen.add(h.calcId);
      out.push(h);
      if (out.length >= n) break;
    }
    return out;
  }

  function cacheGet(key) {
    const c = get().cache[key];
    if (!c) return null;
    if (Date.now() - c.ts > (c.ttl || 300000)) return null;
    return c.value;
  }

  function cacheSet(key, value, ttl = 300000) {
    get().cache[key] = { value, ts: Date.now(), ttl };
    _save();
  }

  async function fetchFxRate(from, to) {
    const key = `fx-${from}-${to}`;
    const cached = cacheGet(key);
    if (cached) return cached;
    try {
      const res = await fetch(`https://api.frankfurter.app/latest?from=${from}&to=${to}`);
      if (!res.ok) throw new Error('FX API');
      const data = await res.json();
      const rate = data.rates?.[to];
      if (!rate) throw new Error('Par no disponible');
      const out = { rate, date: data.date, from, to };
      cacheSet(key, out, FX_TTL_MS);
      try {
        localStorage.setItem(FX_CACHE_KEY, JSON.stringify({ ...out, ts: Date.now() }));
      } catch (_) {}
      return out;
    } catch (e) {
      try {
        const leg = JSON.parse(localStorage.getItem(FX_CACHE_KEY) || 'null');
        if (leg && leg.from === from && leg.to === to) return leg;
      } catch (_) {}
      throw e;
    }
  }

  function exportHistorialCSV() {
    const rows = get().historial;
    const hdr = ['Fecha', 'Operación', 'Resultado', 'Usuario'];
    const lines = [hdr.join(',')].concat(rows.map(r =>
      [r.ts, `"${(r.titulo || '').replace(/"/g, '""')}"`, `"${(r.resultadoResumen || '').replace(/"/g, '""')}"`, r.usuario].join(',')
    ));
    return lines.join('\n');
  }

  return {
    STORAGE_KEY,
    init,
    get,
    toggleFavorito,
    isFavorito,
    addHistorial,
    getHistorial,
    getHistorialById,
    getRecientes,
    cacheGet,
    cacheSet,
    fetchFxRate,
    exportHistorialCSV
  };
})();

window.CalculadoraData = CalculadoraData;