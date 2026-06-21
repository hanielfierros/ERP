/**
 * ANALYTICS DATA V22 — ERP Eben Ezer Aviation
 * Plataforma de Analytics & IA · IntelligenceSync · Jun 2025 – May 2026
 */
const AnalyticsData = {
  STORAGE_KEY: 'eea-analytics-v22',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-AN-001', nombre: 'Dra. Elena Castillo', rol: 'data_scientist', ip: '192.168.1.88', sesion: 'SES-AN-' + Date.now() },

  ROLES: {
    ceo: { label: 'CEO / Dirección', permisos: ['ver', 'exportar', 'aprobar', 'configurar', 'escenarios', 'modelos', 'forecast'] },
    gerente_area: { label: 'Gerente de Área', permisos: ['ver', 'exportar', 'escenarios', 'forecast', 'dashboards'] },
    analista_bi: { label: 'Analista BI', permisos: ['ver', 'exportar', 'crear_reporte', 'dashboards', 'visual'] },
    data_scientist: { label: 'Data Scientist', permisos: ['ver', 'exportar', 'modelos', 'experimentos', 'notebooks', 'mlops', 'simular', 'entrenar', 'desplegar'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar', 'auditar'] }
  },

  DOMINIOS: ['clientes', 'financiero', 'operativo', 'produccion', 'riesgos', 'marketing', 'rrhh', 'mining'],

  MENUS: [
    { id: 'dashboard', label: 'Dashboard Analytics', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'motor', label: 'Motor Analítico', icon: 'cpu', group: 'Resumen' },
    { id: 'descriptivo', label: 'Análisis Descriptivo', icon: 'bar-chart-2', group: 'Analítica' },
    { id: 'diagnostico', label: 'Análisis Diagnóstico', icon: 'search', group: 'Analítica' },
    { id: 'predictivo', label: 'Análisis Predictivo', icon: 'trending-up', group: 'Analítica' },
    { id: 'prescriptivo', label: 'Análisis Prescriptivo', icon: 'lightbulb', group: 'Analítica' },
    { id: 'ml', label: 'Machine Learning', icon: 'brain', group: 'ML & IA' },
    { id: 'deep-learning', label: 'Deep Learning', icon: 'layers', group: 'ML & IA' },
    { id: 'workbench', label: 'Workbench DS', icon: 'wrench', group: 'ML & IA' },
    { id: 'simulacion', label: 'Simulación Monte Carlo', icon: 'dice-5', group: 'Simulación' },
    { id: 'optimizacion', label: 'Optimización', icon: 'sliders-horizontal', group: 'Simulación' },
    { id: 'clientes', label: 'Analytics Clientes', icon: 'users', group: 'Dominios' },
    { id: 'financiero', label: 'Analytics Financiero', icon: 'dollar-sign', group: 'Dominios' },
    { id: 'operativo', label: 'Analytics Operativo', icon: 'cog', group: 'Dominios' },
    { id: 'produccion', label: 'Analytics Producción', icon: 'factory', group: 'Dominios' },
    { id: 'riesgos', label: 'Analytics Riesgos', icon: 'shield-alert', group: 'Dominios' },
    { id: 'marketing', label: 'Analytics Marketing', icon: 'megaphone', group: 'Dominios' },
    { id: 'rrhh', label: 'Analytics RRHH', icon: 'user-cog', group: 'Dominios' },
    { id: 'mining', label: 'Data Mining', icon: 'pickaxe', group: 'Dominios' },
    { id: 'visual', label: 'Visual Analytics', icon: 'pie-chart', group: 'Visualización' },
    { id: 'ia-aplicada', label: 'IA Aplicada', icon: 'sparkles', group: 'ML & IA' },
    { id: 'gobernanza', label: 'Gobernanza de Datos', icon: 'landmark', group: 'Plataforma' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Plataforma' },
    { id: 'integracion', label: 'Integración', icon: 'plug', group: 'Plataforma' },
    { id: 'mlops', label: 'MLOps', icon: 'git-branch', group: 'Plataforma' },
    { id: 'experimentos', label: 'Experimentos', icon: 'flask-conical', group: 'Plataforma' },
    { id: 'notebooks', label: 'Notebooks', icon: 'book-open', group: 'Visualización' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Plataforma' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.analytics || this._generateSeed();
    if (!saved) this._save();
    this._recalcAll();
  },

  _load() { try { const r = localStorage.getItem(this.STORAGE_KEY); return r ? JSON.parse(r) : null; } catch { return null; } },
  _save() { try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data)); } catch {} },
  _ts() { return new Date().toISOString(); },
  _uid(p) { return p + '-' + Date.now().toString(36).toUpperCase().slice(-5); },
  _fmt(n) { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n || 0); },
  _pct(n) { return (n || 0).toFixed(1) + '%'; },
  _num(n, d = 1) { return (n || 0).toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d }); },

  _months() {
    const m = []; for (let y = 2025, mo = 6; m.length < 12; mo++) { if (mo > 12) { mo = 1; y++; } m.push(`${y}-${String(mo).padStart(2, '0')}`); }
    return m;
  },

  _meta(extra = {}) {
    const u = this.CURRENT_USER, t = this._ts();
    return { empresa_id: this.EMPRESA_ID, sucursal_id: this.SUCURSAL_ID, created_at: t, updated_at: t, created_by: u.nombre, updated_by: u.nombre, estatus: 'activo', deleted_at: null, ...extra };
  },

  _corrClass(v) {
    const a = Math.abs(v);
    if (a >= 0.8) return 'an-corr-alto';
    if (a >= 0.5) return 'an-corr-medio';
    if (a >= 0.3) return 'an-corr-bajo';
    return 'an-corr-min';
  },

  can(a) { return (this.ROLES[this.CURRENT_USER.rol]?.permisos || []).includes(a); },

  log(entidad, regId, accion, detalle) {
    this.data.bitacora.unshift({ id: this._uid('BIT'), ...this._meta(), usuario: this.CURRENT_USER.nombre, rol: this.CURRENT_USER.rol, ip: this.CURRENT_USER.ip, entidad, registro_id: regId, accion, detalle });
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Analytics', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.dominio && f.dominio !== 'Todos' && r.dominio !== f.dominio) return false;
      if (f.periodo && f.periodo !== 'Todos' && r.periodo !== f.periodo && r.fecha?.slice(0, 7) !== f.periodo) return false;
      if (f.tipo && f.tipo !== 'Todos' && r.tipo !== f.tipo) return false;
      if (f.search) { const s = f.search.toLowerCase(); if (!JSON.stringify(r).toLowerCase().includes(s)) return false; }
      return true;
    });
  },

  paginate(rows, page, size) {
    const total = rows.length, pages = Math.max(1, Math.ceil(total / size));
    const p = Math.min(Math.max(1, page), pages);
    return { rows: rows.slice((p - 1) * size, p * size), page: p, pages, total };
  },

  reset() { this.data = this._generateSeed(); this._save(); this._recalcAll(); },

  _generateSeed() {
    const months = this._months();
    const modelos = [];
    const experimentos = [];
    const forecasts = [];
    const escenarios = [];
    const whatif = [];
    const dominio_kpis = [];
    const notebooks = [];
    const xai = [];
    const alertas = [];
    let modN = 1, expN = 1, escN = 1, wiN = 1, nbN = 1, xaiN = 1;

    const seedModels = [
      { nombre: 'Churn Clientes B2B', tipo: 'clasificacion', algoritmo: 'XGBoost', dominio: 'clientes', features: ['recencia', 'frecuencia', 'ticket_promedio', 'nps', 'quejas_90d', 'dias_sin_compra', 'segmento', 'region'] },
      { nombre: 'Forecast Ventas Mensual', tipo: 'regresion', algoritmo: 'Prophet', dominio: 'financiero', features: ['ventas_hist', 'estacionalidad', 'promociones', 'inflacion', 'tipo_cambio'] },
      { nombre: 'Demanda Producción', tipo: 'regresion', algoritmo: 'Random Forest', dominio: 'produccion', features: ['ordenes_abiertas', 'capacidad', 'mermas', 'turnos', 'inventario_seg'] },
      { nombre: 'Riesgo Operativo Score', tipo: 'clasificacion', algoritmo: 'Logistic Regression', dominio: 'riesgos', features: ['incidentes_30d', 'kri_rojo', 'auditorias', 'capa_abiertas', 'proveedores_criticos'] },
      { nombre: 'ROI Campañas MKT', tipo: 'regresion', algoritmo: 'LightGBM', dominio: 'marketing', features: ['inversion', 'impresiones', 'ctr', 'conversion', 'canal', 'audiencia'] },
      { nombre: 'Rotación Personal', tipo: 'clasificacion', algoritmo: 'Neural Net', dominio: 'rrhh', features: ['antiguedad', 'satisfaccion', 'horas_extra', 'evaluacion', 'ausentismo', 'salario_percentil'] },
      { nombre: 'Anomalías Operación', tipo: 'anomaly', algoritmo: 'Isolation Forest', dominio: 'operativo', features: ['throughput', 'downtime', 'oee', 'scrap_rate', 'energia_kwh'] },
      { nombre: 'Segmentación RFM', tipo: 'clustering', algoritmo: 'K-Means', dominio: 'mining', features: ['recency', 'frequency', 'monetary', 'margen', 'categoria'] },
      { nombre: 'Deep Forecast Multi-Horizon', tipo: 'deep_learning', algoritmo: 'LSTM', dominio: 'financiero', features: ['serie_temporal', 'covariables_macro', 'lags_12', 'ventanas_moviles'] },
      { nombre: 'NLP Tickets Soporte', tipo: 'deep_learning', algoritmo: 'Transformer', dominio: 'clientes', features: ['texto_ticket', 'sentimiento', 'categoria', 'tiempo_respuesta', 'prioridad'] }
    ];

    seedModels.forEach((sm, i) => {
      const id = `MDL-${String(modN++).padStart(4, '0')}`;
      const accuracy = +(0.78 + (i % 7) * 0.025 + Math.random() * 0.04).toFixed(4);
      const f1 = +(accuracy - 0.03 + Math.random() * 0.02).toFixed(4);
      modelos.push({
        id, codigo: id, nombre: sm.nombre, tipo: sm.tipo, algoritmo: sm.algoritmo, dominio: sm.dominio,
        accuracy, f1_score: f1, precision: +(f1 - 0.01).toFixed(4), recall: +(f1 + 0.01).toFixed(4),
        features: sm.features, feature_count: sm.features.length,
        version: `v${1 + (i % 3)}.${i % 5}`, entrenado: months[Math.min(i, 11)] + '-15',
        muestras: 1200 + i * 340, estatus: i < 7 ? 'produccion' : (i < 9 ? 'staging' : 'entrenamiento'),
        drift_score: +(Math.random() * 0.15).toFixed(3), latencia_ms: 40 + i * 12,
        ...this._meta({ estatus: i < 7 ? 'produccion' : 'staging' })
      });

      xai.push({
        id: `XAI-${String(xaiN++).padStart(4, '0')}`, modelo_id: id, modelo: sm.nombre,
        metodo: ['SHAP', 'LIME', 'Permutation', 'Integrated Gradients'][i % 4],
        features: sm.features.slice(0, 5).map((f, fi) => ({
          nombre: f, importancia: +(0.35 - fi * 0.05 + Math.random() * 0.08).toFixed(3), direccion: fi % 2 ? 'positiva' : 'negativa'
        })),
        explicacion: `El modelo ${sm.nombre} prioriza ${sm.features[0]} y ${sm.features[1]} para decisiones en dominio ${sm.dominio}.`,
        confianza: +(0.82 + Math.random() * 0.12).toFixed(2), fecha: months[i % 12] + '-20',
        estatus: 'activo', ...this._meta({ estatus: 'activo' })
      });
    });

    for (let e = 0; e < 14; e++) {
      const mdl = modelos[e % modelos.length];
      experimentos.push({
        id: `EXP-${String(expN++).padStart(4, '0')}`, nombre: `Experimento ${e + 1} — ${mdl.nombre}`,
        modelo_id: mdl.id, modelo: mdl.nombre, hipotesis: `Mejorar ${mdl.tipo} con hiperparámetros tuning`,
        metrica_objetivo: mdl.tipo === 'clasificacion' ? 'f1_score' : 'mape',
        metrica_base: +(0.72 + e * 0.01).toFixed(4), metrica_resultado: +(0.76 + e * 0.012).toFixed(4),
        iteraciones: 20 + e * 5, duracion_min: 15 + e * 8, responsable: this.CURRENT_USER.nombre,
        fecha_inicio: months[e % 12] + '-01', fecha_fin: months[Math.min(e % 12 + 1, 11)] + '-28',
        estatus: e < 4 ? 'en_curso' : (e < 11 ? 'completado' : 'archivado'),
        ...this._meta({ estatus: e < 4 ? 'en_curso' : 'completado' })
      });
    }

    months.forEach((m, mi) => {
      const base = 2800000 + mi * 85000 + Math.round(Math.random() * 120000);
      forecasts.push({
        id: `FC-${m}`, periodo: m, dominio: 'financiero',
        ventas_real: mi < 10 ? base : null, ventas_forecast: base + Math.round(Math.random() * 80000 - 20000),
        demanda_real: mi < 10 ? 4200 + mi * 80 : null, demanda_forecast: 4200 + mi * 80 + Math.round(Math.random() * 200 - 50),
        margen_pct: +(18 + mi * 0.3 + Math.random() * 2).toFixed(2),
        confianza: +(0.85 + Math.random() * 0.1).toFixed(2), modelo: 'MDL-0002',
        escenario: ['base', 'optimista', 'conservador'][mi % 3], ...this._meta()
      });
    });

    const escSeed = [
      { nombre: 'Contracción demanda -15%', variable: 'demanda', delta: -0.15, impacto_ingresos: -420000, prob: 0.22 },
      { nombre: 'Incremento costos insumos +8%', variable: 'costo_insumos', delta: 0.08, impacto_margen: -3.2, prob: 0.35 },
      { nombre: 'Nuevo cliente corporativo', variable: 'ventas', delta: 0.12, impacto_ingresos: 380000, prob: 0.18 },
      { nombre: 'Falla cadena frío 48h', variable: 'operacion', delta: -0.05, impacto_costo: 185000, prob: 0.08 },
      { nombre: 'Campaña MKT alto ROI', variable: 'conversion', delta: 0.2, impacto_ingresos: 290000, prob: 0.28 },
      { nombre: 'Tipo de cambio volátil', variable: 'tipo_cambio', delta: 0.06, impacto_margen: -1.8, prob: 0.4 }
    ];
    escSeed.forEach((es, i) => {
      const mc = this._simulateMonteCarlo(es.prob, es.delta, 1000);
      escenarios.push({
        id: `ESC-${String(escN++).padStart(4, '0')}`, nombre: es.nombre, tipo: 'monte_carlo',
        variable: es.variable, delta_pct: es.delta, probabilidad: es.prob,
        impacto_ingresos: es.impacto_ingresos || 0, impacto_margen: es.impacto_margen || 0, impacto_costo: es.impacto_costo || 0,
        p10: mc.p10, p50: mc.p50, p90: mc.p90, iteraciones: mc.iteraciones, desviacion: mc.std,
        fecha: months[i % 12] + '-10', estatus: 'activo', ...this._meta({ estatus: 'activo' })
      });
    });

    whatif.push(
      { id: `WI-${String(wiN++).padStart(4, '0')}`, nombre: 'Base operativa', demanda: 100, precio_idx: 100, costo_idx: 100, inversion_mkt: 100, resultado_mxn: 3120000, margen_pct: 19.2, estatus: 'activo', ...this._meta() },
      { id: `WI-${String(wiN++).padStart(4, '0')}`, nombre: 'Alta demanda + precio', demanda: 115, precio_idx: 105, costo_idx: 100, inversion_mkt: 110, resultado_mxn: 3680000, margen_pct: 21.4, estatus: 'simulado', ...this._meta() },
      { id: `WI-${String(wiN++).padStart(4, '0')}`, nombre: 'Presión costos', demanda: 100, precio_idx: 98, costo_idx: 112, inversion_mkt: 95, resultado_mxn: 2740000, margen_pct: 15.8, estatus: 'simulado', ...this._meta() }
    );

    this.DOMINIOS.forEach((dom, di) => {
      months.forEach((m, mi) => {
        if (mi % 2 !== 0 && di > 3) return;
        dominio_kpis.push({
          id: `DK-${dom.slice(0, 3).toUpperCase()}-${m}`, dominio: dom, periodo: m,
          metrica: ['conversion', 'ingresos', 'oee', 'nps', 'roi', 'rotacion', 'throughput', 'lift'][di],
          valor: +(50 + di * 8 + mi * 2.5 + Math.random() * 15).toFixed(2),
          meta: +(55 + di * 7 + mi * 2).toFixed(2), unidad: di % 2 ? '%' : 'índice',
          tendencia: mi > 0 ? (Math.random() > 0.4 ? 'up' : 'down') : 'flat',
          estatus: 'activo', ...this._meta()
        });
      });
    });

    ['Exploración ventas Q3', 'Feature engineering churn', 'AutoML benchmark', 'Análisis cohortes', 'Simulación escenarios'].forEach((t, i) => {
      notebooks.push({
        id: `NB-${String(nbN++).padStart(4, '0')}`, titulo: t, kernel: i % 2 ? 'python3' : 'r',
        ultima_ejecucion: months[i % 12] + '-18', celdas: 12 + i * 4, responsable: this.CURRENT_USER.nombre,
        dominio: this.DOMINIOS[i % this.DOMINIOS.length], estatus: i < 3 ? 'activo' : 'archivado',
        ...this._meta({ estatus: i < 3 ? 'activo' : 'archivado' })
      });
    });

    alertas.push(
      { id: 'ALR-001', tipo: 'Drift', severidad: 'media', mensaje: 'MDL-0001 — drift_score 0.12 supera umbral 0.10', fecha: months[11] + '-01' },
      { id: 'ALR-002', tipo: 'Forecast', severidad: 'alta', mensaje: 'Desviación forecast vs real > 8% en periodo ' + months[9], fecha: months[10] + '-05' },
      { id: 'ALR-003', tipo: 'Experimento', severidad: 'baja', mensaje: 'EXP-0003 completado — mejora +4.2% F1', fecha: months[8] + '-22' }
    );

    return {
      meta: { empresa: 'Eben Ezer Aviation', version: 'V22', months, ultima_sync: this._ts() },
      motor: {
        pipelines_activos: 6, datasets: 24, modelos_produccion: modelos.filter(m => m.estatus === 'produccion').length,
        queries_dia: 1840, latencia_prom_ms: 120, calidad_datos_pct: 94.2, cobertura_dominios: this.DOMINIOS.length
      },
      modelos, experimentos, forecasts, escenarios, whatif, dominio_kpis, notebooks, xai, alertas,
      gobernanza: {
        politicas: 12, datasets_catalogados: 48, pii_campos: 126, linaje_completo_pct: 87,
        data_owners: 8, clasificacion: { publico: 12, interno: 28, confidencial: 18, restringido: 6 }
      },
      integraciones: {
        IntelligenceSync: true, FinanzasData: true, CrmData: true, MarketingData: true,
        RiesgosData: true, ProduccionData: true, KpiData: true, IndustrialSync: false
      },
      configuracion: {
        horizonte_forecast: 6, iteraciones_monte_carlo: 10000, umbral_drift: 0.10,
        refresh_dashboard_min: 15, zona_horaria: 'America/Mazatlan', almacenamiento: 'localStorage + lakehouse sim'
      },
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'analytics', registro_id: '—', accion: 'inicializar', detalle: 'Seed V22 Analytics — 12 meses · ML · Monte Carlo · IntelligenceSync' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Analytics', accion: 'inicializar', entidad: 'sistema', detalle: 'Plataforma analytics inicializada' }]
    };
  },

  _simulateMonteCarlo(prob, delta, n = 1000) {
    const results = [];
    for (let i = 0; i < n; i++) {
      const shock = (Math.random() < prob ? 1 : 0.3) * delta * (0.5 + Math.random());
      results.push(shock * 1000000 * (0.8 + Math.random() * 0.4));
    }
    results.sort((a, b) => a - b);
    const avg = results.reduce((s, v) => s + v, 0) / n;
    const variance = results.reduce((s, v) => s + (v - avg) ** 2, 0) / n;
    return {
      iteraciones: n,
      p10: Math.round(results[Math.floor(n * 0.1)]),
      p50: Math.round(results[Math.floor(n * 0.5)]),
      p90: Math.round(results[Math.floor(n * 0.9)]),
      std: Math.round(Math.sqrt(variance))
    };
  },

  _recalcAll() {
    if (!this.data) return;
    const d = this.data;
    d.motor.modelos_produccion = d.modelos.filter(m => m.estatus === 'produccion').length;
    d.meta.ultima_sync = this._ts();
    this._save();
  },

  getKpis() {
    const d = this.data;
    const activos = d.modelos.filter(m => m.estatus === 'produccion');
    const expCurso = d.experimentos.filter(e => e.estatus === 'en_curso');
    const avgAcc = activos.length ? activos.reduce((s, m) => s + m.accuracy, 0) / activos.length : 0;
    const fc = d.forecasts.filter(f => f.ventas_real != null);
    const mape = fc.length ? fc.reduce((s, f) => s + Math.abs((f.ventas_forecast - f.ventas_real) / f.ventas_real) * 100, 0) / fc.length : 0;
    return {
      modelos_produccion: activos.length,
      accuracy_promedio: +(avgAcc * 100).toFixed(1),
      experimentos_activos: expCurso.length,
      escenarios_monte_carlo: d.escenarios.length,
      forecasts_12m: d.forecasts.length,
      mape_forecast: +mape.toFixed(2),
      pipelines: d.motor.pipelines_activos,
      calidad_datos: d.motor.calidad_datos_pct,
      alertas: d.alertas.length,
      notebooks_activos: d.notebooks.filter(n => n.estatus === 'activo').length
    };
  },

  getHeatmapData() {
    const metrics = ['Ventas', 'Demanda', 'Margen', 'Churn', 'OEE', 'NPS'];
    const cells = metrics.map((row, ri) =>
      metrics.map((col, ci) => {
        const v = ri === ci ? 1 : +(0.15 + Math.abs(Math.sin((ri + 1) * (ci + 2) * 0.7)) * 0.75).toFixed(2) * (ri < ci ? 1 : -1);
        return { row, col, value: ri === ci ? 1 : v, count: Math.round(Math.abs(v) * 20) };
      })
    );
    return { metrics, cells, total: metrics.length * metrics.length };
  },

  getForecastTrend() {
    return this.data.forecasts.map(f => ({
      periodo: f.periodo,
      real: f.ventas_real,
      forecast: f.ventas_forecast,
      confianza: f.confianza,
      margen: f.margen_pct
    }));
  },

  getModelCards() { return this.data.modelos; },

  getXaiByModel(modelId) {
    return this.data.xai.find(x => x.modelo_id === modelId) || this.data.xai[0];
  },

  getDominioKpis(dominio) {
    return this.data.dominio_kpis.filter(k => k.dominio === dominio);
  },

  runWhatIf(params) {
    if (!this.can('escenarios') && !this.can('simular')) return { error: 'Sin permiso para simulación what-if' };
    const demanda = (params.demanda || 100) / 100;
    const precio = (params.precio_idx || 100) / 100;
    const costo = (params.costo_idx || 100) / 100;
    const mkt = (params.inversion_mkt || 100) / 100;
    const base = 3120000;
    const resultado = Math.round(base * demanda * precio * (1 - (costo - 1) * 0.6) * (1 + (mkt - 1) * 0.15));
    const margen = +((resultado / (base * demanda * costo) - 1) * 100 + 18).toFixed(2);
    const row = {
      id: this._uid('WI'), nombre: params.nombre || 'What-if simulado',
      demanda: params.demanda || 100, precio_idx: params.precio_idx || 100,
      costo_idx: params.costo_idx || 100, inversion_mkt: params.inversion_mkt || 100,
      resultado_mxn: resultado, margen_pct: margen, estatus: 'simulado', ...this._meta({ estatus: 'simulado' })
    };
    this.data.whatif.unshift(row);
    this.log('whatif', row.id, 'simular', `Resultado ${this._fmt(resultado)} · margen ${margen}%`);
    if (window.IntelligenceSync) IntelligenceSync.onWhatIf(row);
    this._recalcAll();
    return { ok: true, ...row };
  },

  runMonteCarlo(obj) {
    if (!this.can('escenarios') && !this.can('simular')) return { error: 'Sin permiso para Monte Carlo' };
    const prob = Math.min(1, Math.max(0.01, obj.probabilidad || 0.25));
    const delta = obj.delta_pct || 0.1;
    const n = obj.iteraciones || this.data.configuracion.iteraciones_monte_carlo || 1000;
    const mc = this._simulateMonteCarlo(prob, delta, Math.min(n, 10000));
    const row = {
      id: this._uid('ESC'), nombre: obj.nombre || 'Escenario Monte Carlo', tipo: 'monte_carlo',
      variable: obj.variable || 'ingresos', delta_pct: delta, probabilidad: prob,
      p10: mc.p10, p50: mc.p50, p90: mc.p90, iteraciones: mc.iteraciones, desviacion: mc.std,
      impacto_ingresos: mc.p50, fecha: new Date().toISOString().slice(0, 10), estatus: 'activo',
      ...this._meta({ estatus: 'activo' })
    };
    this.data.escenarios.unshift(row);
    this.log('escenarios', row.id, 'monte_carlo', `${row.nombre} — P50 ${this._fmt(mc.p50)}`);
    if (window.IntelligenceSync) IntelligenceSync.onMonteCarlo(row);
    this._recalcAll();
    return { ok: true, ...row };
  },

  crearExperimento(obj) {
    if (!this.can('experimentos')) return { error: 'Sin permiso para crear experimentos' };
    if (!obj?.nombre) return { error: 'Nombre del experimento requerido' };
    const mdl = this.data.modelos.find(m => m.id === obj.modelo_id) || this.data.modelos[0];
    const row = {
      id: this._uid('EXP'), nombre: obj.nombre, modelo_id: mdl.id, modelo: mdl.nombre,
      hipotesis: obj.hipotesis || 'Optimización hiperparámetros', metrica_objetivo: obj.metrica || 'accuracy',
      metrica_base: mdl.accuracy, metrica_resultado: null, iteraciones: obj.iteraciones || 30,
      duracion_min: 0, responsable: this.CURRENT_USER.nombre,
      fecha_inicio: new Date().toISOString().slice(0, 10), fecha_fin: null, estatus: 'en_curso',
      ...this._meta({ estatus: 'en_curso' })
    };
    this.data.experimentos.unshift(row);
    this.log('experimentos', row.id, 'crear', row.nombre);
    if (window.IntelligenceSync) IntelligenceSync.onExperimento(row);
    this._recalcAll();
    return { ok: true, id: row.id };
  },

  desplegarModelo(id) {
    if (!this.can('desplegar') && !this.can('modelos')) return { error: 'Sin permiso para desplegar modelos' };
    const m = this.data.modelos.find(x => x.id === id);
    if (!m) return { error: 'Modelo no encontrado' };
    m.estatus = 'produccion'; m.version = m.version.replace(/\d+$/, x => +x + 1); m.updated_at = this._ts();
    this.log('modelos', id, 'desplegar', `${m.nombre} → producción`);
    if (window.IntelligenceSync) IntelligenceSync.onModelDeployed(m);
    this._recalcAll();
    return { ok: true, id, version: m.version };
  }
};

window.AnalyticsData = AnalyticsData;