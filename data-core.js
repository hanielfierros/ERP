/**
 * ═══════════════════════════════════════════════════════════════════════════════
 *  DATA CORE V33 — Única Fuente de Verdad del ERP
 *  ERP Eben Ezer Aviation V33
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 *  Todos los módulos leen y escriben EXCLUSIVAMENTE a través de DataCore.
 *  Un solo JSON maestro actualiza el sistema completo.
 */
const DataCore = (function () {
  'use strict';

  const STORAGE_KEY = 'eea-data-core-v33';
  const LEGACY_KEY = 'eea-erp-data-v32';

  const MODULE_KEYS = [
    'finanzas', 'contabilidad', 'tesoreria', 'presupuestos', 'compras', 'inventarios',
    'almacenes', 'logistica', 'transporte', 'ventas', 'crm', 'marketing', 'calidad',
    'iso', 'riesgos', 'compliance', 'mantenimiento', 'produccion', 'manufactura',
    'okrs', 'kpis', 'bi', 'analytics', 'configuracion', 'auditoria', 'planeacion',
    'talento', 'flightWatch', 'kpiCatalog'
  ];

  let _state = null;
  const _listeners = new Set();

  function _clone(v) {
    return v == null ? v : JSON.parse(JSON.stringify(v));
  }

  function _getByPath(obj, path) {
    if (!path) return obj;
    return String(path).split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  }

  function _setByPath(obj, path, value) {
    const keys = String(path).split('.');
    let cur = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      if (!cur[k] || typeof cur[k] !== 'object') cur[k] = {};
      cur = cur[k];
    }
    cur[keys[keys.length - 1]] = _clone(value);
  }

  function _notify(event, payload) {
    _listeners.forEach(fn => {
      try { fn(event, payload, _state); } catch (e) { console.warn('DataCore listener', e); }
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('datacore:' + event, { detail: payload }));
    }
  }

  function _defaultState() {
    return {
      meta: {
        version: '33.0.0',
        erp: 'ERP Eben Ezer Aviation V33',
        fuente: 'local',
        cargadoEn: new Date().toISOString()
      },
      empresa: {
        nombre: 'EBEN EZER AVIATION',
        razonSocial: 'Eben Ezer Aviation, S.A. de C.V.',
        sucursal: 'Culiacán HQ',
        rfc: 'EEA010101ABC',
        giro: 'Aviación · Formación · MRO · Servicios Aeronáuticos',
        periodo: 'Jun 2026',
        ejercicio: 2026,
        moneda: 'MXN',
        ciudad: 'Culiacán',
        estado: 'Sinaloa',
        pais: 'México'
      },
      responsables: [],
      dashboard: {
        kpisEjecutivos: [],
        resumenes: {},
        okrs: [],
        ticker: [],
        notificaciones: [],
        alertas: [],
        pipelineStages: []
      },
      planeacion: { vision: '', mision: '' },
      flightWatch: {},
      modulos: {},
      calculados: {},
      ia: { ultimoAnalisis: null, alertas: [], recomendaciones: [] },
      _rawSheets: {}
    };
  }

  function _mergeImport(base, externo) {
    if (!externo || typeof externo !== 'object') return base;
    const out = _clone(base);
    const replaceKeys = new Set(['empresa', 'dashboard', 'resumenes', 'modulos', 'planeacion', 'flightWatch', 'meta', 'responsables', 'calculados', '_rawSheets']);
    const merge = (t, s, parentKey) => {
      if (!s || typeof s !== 'object' || Array.isArray(s)) return;
      Object.keys(s).forEach(k => {
        const replaceWhole = replaceKeys.has(k) || (parentKey === 'dashboard' && k === 'resumenes');
        if (!replaceWhole && s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) && t[k] && typeof t[k] === 'object' && !Array.isArray(t[k])) {
          merge(t[k], s[k], k);
        } else {
          t[k] = _clone(s[k]);
        }
      });
    };
    merge(out, externo);
    return out;
  }

  function _isBusinessImport(parsed) {
    if (!parsed?.empresa?.nombre) return false;
    const fuente = String(parsed.meta?.fuente || '');
    if (/excel-maestro|erpdata|json-upload|data\.json/i.test(fuente)) return true;
    return !!(parsed.dashboard || parsed.modulos?.flightWatch);
  }

  function _normalize(state) {
    if (typeof _normalizarEstructuraImportada === 'function') {
      _normalizarEstructuraImportada(state);
    } else if (state.modulos?.flightWatch) {
      state.flightWatch = { ...state.flightWatch, ...state.modulos.flightWatch };
      state.modulos.flightWatch = state.flightWatch;
    }
    if (!state.modulos) state.modulos = {};
    if (!state.calculados) state.calculados = {};
    if (!state.ia) state.ia = { ultimoAnalisis: null, alertas: [], recomendaciones: [] };
    return state;
  }

  function _persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(_state));
      localStorage.setItem(LEGACY_KEY, JSON.stringify(_state));
      return true;
    } catch (e) {
      console.warn('DataCore: error al persistir', e);
      return false;
    }
  }

  function _loadPersisted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn('DataCore: error al leer persistencia', e);
      return null;
    }
  }

  function _hydrateLegacy() {
    window.ERPData = _state;
    if (typeof _hidratarProxies === 'function') _hidratarProxies(_state);
    if (typeof _sincronizarModulosDesdeERPData === 'function') _sincronizarModulosDesdeERPData(_state);
    if (typeof _sincronizarNegocioDesdeERPData === 'function') _sincronizarNegocioDesdeERPData(_state);
  }

  function _recalculate() {
    if (typeof CalcEngine !== 'undefined' && CalcEngine.recalculateAll) {
      _state = CalcEngine.recalculateAll(_state);
    }
    return _state;
  }

  return {
    STORAGE_KEY,
    MODULE_KEYS,

    get() {
      return _state;
    },

    getPath(path) {
      return _getByPath(_state, path);
    },

    setPath(path, value, opts = {}) {
      if (!_state) _state = _defaultState();
      _setByPath(_state, path, value);
      _state.meta = _state.meta || {};
      _state.meta.actualizadoEn = new Date().toISOString();
      if (!opts.skipCalc) _recalculate();
      if (opts.persist !== false) _persist();
      _hydrateLegacy();
      _notify('change', { path, value });
      return _state;
    },

    setModule(clave, data, opts = {}) {
      if (!_state) _state = _defaultState();
      _state.modulos = _state.modulos || {};
      _state.modulos[clave] = _clone(data);
      return this.setPath('modulos.' + clave, data, opts);
    },

    getModule(clave) {
      return _getByPath(_state, 'modulos.' + clave);
    },

    subscribe(fn) {
      _listeners.add(fn);
      return () => _listeners.delete(fn);
    },

    persist: _persist,

    async loadFromJSON(entrada) {
      const parsed = typeof entrada === 'string' ? JSON.parse(entrada) : entrada;
      let next;

      if (_isBusinessImport(parsed)) {
        if (typeof _prepararImportacionNegocio === 'function') {
          next = _prepararImportacionNegocio(parsed);
        } else {
          next = _mergeImport(_defaultState(), parsed);
          _normalize(next);
        }
      } else if (typeof _cargarDatosLocales === 'function') {
        next = _mergeImport(_cargarDatosLocales(), parsed);
        _normalize(next);
      } else {
        next = _mergeImport(_defaultState(), parsed);
        _normalize(next);
      }

      next.meta = next.meta || {};
      next.meta.fuente = parsed.meta?.fuente || 'json-upload';
      next.meta.version = '33.0.0';
      next.meta.cargadoEn = new Date().toISOString();

      _state = next;
      _state = _recalculate();
      _persist();
      _hydrateLegacy();
      _notify('import', { fuente: _state.meta.fuente });

      if (typeof AIExecutive !== 'undefined') {
        AIExecutive.scheduleAnalysis?.('post-import');
      }
      if (typeof refrescarVistasERP === 'function') refrescarVistasERP();

      return _state;
    },

    async init() {
      const saved = _loadPersisted();
      if (saved && (saved.empresa || saved.dashboard || saved.modulos)) {
        _state = _normalize(saved);
      } else if (typeof cargarDatosERP === 'function') {
        _state = await cargarDatosERP();
      } else if (typeof _cargarDatosLocales === 'function') {
        _state = _cargarDatosLocales();
        if (typeof _registrarModulosERP === 'function') _registrarModulosERP(_state);
      } else {
        _state = _defaultState();
      }

      _state.meta = _state.meta || {};
      _state.meta.version = '33.0.0';
      _state = _recalculate();
      _persist();
      _hydrateLegacy();
      window.ERPData = _state;
      _notify('init', _state);
      return _state;
    },

    /**
     * RESET total — borra TODA la información del ERP en localStorage.
     */
    resetAll() {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('eea-') || k.startsWith('ERP-') || k.startsWith('sakura-'))) {
          keys.push(k);
        }
      }
      keys.forEach(k => { try { localStorage.removeItem(k); } catch (_) {} });

      _state = _defaultState();
      if (typeof _cargarDatosLocales === 'function') {
        _state = _cargarDatosLocales();
        if (typeof _registrarModulosERP === 'function') _registrarModulosERP(_state);
      }
      _state.meta.fuente = 'reset';
      _state.meta.version = '33.0.0';
      _state = _recalculate();
      _persist();
      _hydrateLegacy();
      window.ERPData = _state;

      Object.keys(window).forEach(key => {
        if (!key.endsWith('Data') || !window[key] || typeof window[key] !== 'object') return;
        const mod = window[key];
        if (typeof mod.init === 'function') {
          try { mod.init(); } catch (_) {}
        }
      });

      _notify('reset', _state);
      return _state;
    },

    exportJSON() {
      return JSON.stringify(_state, null, 2);
    },

    syncModuleWrites() {
      if (!_state) return;
      _state.modulos = _state.modulos || {};
      const pairs = {
        finanzas: 'FinanzasData', contabilidad: 'ContabilidadData', tesoreria: 'TesoreriaData',
        presupuestos: 'PresupuestosData', compras: 'ComprasData', inventarios: 'InventariosData',
        ventas: 'VentasData', crm: 'CrmData', riesgos: 'RiesgosData', planeacion: 'PlaneacionData'
      };
      Object.entries(pairs).forEach(([clave, ref]) => {
        const mod = window[ref];
        if (mod?.data) _state.modulos[clave] = _clone(mod.data);
        else if (mod?.state) _state.modulos[clave] = _clone(mod.state);
      });
      _recalculate();
      _persist();
    }
  };
})();

window.DataCore = DataCore;