/**
 * KPIS DATA V22 — ERP Eben Ezer Aviation
 * Centro de Inteligencia · 12 menús · IntelligenceSync · Jun 2025 – May 2026
 */
const KpisData = {
  STORAGE_KEY: 'eea-kpis-v22',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-KPI-001', nombre: 'Lic. Valeria Ortega', rol: 'analista_bi', ip: '192.168.1.55', sesion: 'SES-KPI-' + Date.now() },

  ROLES: {
    ceo: { label: 'CEO / Dirección', permisos: ['ver', 'exportar', 'aprobar', 'configurar', 'sincronizar', 'alertas'] },
    gerente_area: { label: 'Gerente de Área', permisos: ['ver', 'exportar', 'editar', 'definir', 'monitorear', 'alertas'] },
    analista_bi: { label: 'Analista BI', permisos: ['ver', 'exportar', 'crear', 'editar', 'definir', 'analizar', 'sincronizar', 'correlacionar'] },
    data_scientist: { label: 'Data Scientist', permisos: ['ver', 'exportar', 'crear', 'editar', 'analizar', 'modelar', 'correlacionar', 'sincronizar'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar', 'auditar'] }
  },

  CATEGORIAS: ['financieros', 'comerciales', 'operativos', 'calidad', 'rrhh', 'riesgos', 'estrategicos'],

  MENUS: [
    { id: 'dashboard', label: 'Dashboard KPIs', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'definicion', label: 'Definición KPIs', icon: 'book-open', group: 'Gestión' },
    { id: 'financieros', label: 'Financieros', icon: 'dollar-sign', group: 'Por Área' },
    { id: 'comerciales', label: 'Comerciales', icon: 'shopping-cart', group: 'Por Área' },
    { id: 'operativos', label: 'Operativos', icon: 'factory', group: 'Por Área' },
    { id: 'calidad', label: 'Calidad', icon: 'shield-check', group: 'Por Área' },
    { id: 'rrhh', label: 'RRHH', icon: 'users', group: 'Por Área' },
    { id: 'riesgos', label: 'Riesgos', icon: 'alert-triangle', group: 'Por Área' },
    { id: 'estrategicos', label: 'Estratégicos', icon: 'target', group: 'Por Área' },
    { id: 'monitoreo', label: 'Monitoreo', icon: 'activity', group: 'Control' },
    { id: 'analisis', label: 'Análisis', icon: 'git-branch', group: 'Control' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.kpis || this._generateSeed();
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

  can(a) { return (this.ROLES[this.CURRENT_USER.rol]?.permisos || []).includes(a); },

  log(entidad, regId, accion, detalle) {
    this.data.bitacora.unshift({ id: this._uid('BIT'), ...this._meta(), usuario: this.CURRENT_USER.nombre, rol: this.CURRENT_USER.rol, ip: this.CURRENT_USER.ip, entidad, registro_id: regId, accion, detalle });
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'KPIs', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.categoria && f.categoria !== 'Todos' && r.categoria !== f.categoria) return false;
      if (f.semaforo && f.semaforo !== 'Todos' && r.semaforo !== f.semaforo) return false;
      if (f.periodo && f.periodo !== 'Todos' && r.periodo !== f.periodo && r.fecha?.slice(0, 7) !== f.periodo) return false;
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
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

  _semaforo(valor, meta, umbral, invertido = false) {
    const u = umbral || { verde: 0.95, amarillo: 0.85 };
    const ratio = meta ? valor / meta : valor / 100;
    const r = invertido ? (2 - ratio) : ratio;
    if (r >= u.verde) return 'verde';
    if (r >= u.amarillo) return 'amarillo';
    return 'rojo';
  },

  _generateSeed() {
    const months = this._months();
    const responsables = ['Lic. Valeria Ortega', 'C.P. Jorge Sánchez', 'Ing. Carlos Mendoza', 'Lic. Ana Ruiz', 'Dr. Patricia Vega'];

    const catalogSeed = [
      { codigo: 'FIN-001', nombre: 'EBITDA', categoria: 'financieros', unidad: 'MXN', meta: 1850000, modulo: 'Finanzas', fuente: 'ebitda', periodicidad: 'mensual' },
      { codigo: 'FIN-002', nombre: 'Margen Neto', categoria: 'financieros', unidad: '%', meta: 12, modulo: 'Finanzas', fuente: 'margenNeto', periodicidad: 'mensual' },
      { codigo: 'FIN-003', nombre: 'ROI', categoria: 'financieros', unidad: '%', meta: 18, modulo: 'Finanzas', fuente: 'roi', periodicidad: 'trimestral' },
      { codigo: 'FIN-004', nombre: 'ROE', categoria: 'financieros', unidad: '%', meta: 22, modulo: 'Finanzas', fuente: 'roe', periodicidad: 'trimestral' },
      { codigo: 'FIN-005', nombre: 'Liquidez Corriente', categoria: 'financieros', unidad: 'ratio', meta: 1.8, modulo: 'Finanzas', fuente: 'liquidez', periodicidad: 'mensual' },
      { codigo: 'FIN-006', nombre: 'Endeudamiento', categoria: 'financieros', unidad: '%', meta: 45, modulo: 'Finanzas', fuente: 'endeudamiento', periodicidad: 'mensual', invertido: true },
      { codigo: 'FIN-007', nombre: 'CxC Total', categoria: 'financieros', unidad: 'MXN', meta: 420000, modulo: 'Finanzas', fuente: 'cxcTotal', periodicidad: 'mensual', invertido: true },
      { codigo: 'FIN-008', nombre: 'CxP Total', categoria: 'financieros', unidad: 'MXN', meta: 380000, modulo: 'Finanzas', fuente: 'cxpTotal', periodicidad: 'mensual' },
      { codigo: 'COM-001', nombre: 'Ventas del Mes', categoria: 'comerciales', unidad: 'MXN', meta: 2100000, modulo: 'Ventas', fuente: 'ventas_mes', periodicidad: 'mensual' },
      { codigo: 'COM-002', nombre: 'Cumplimiento Meta Ventas', categoria: 'comerciales', unidad: '%', meta: 100, modulo: 'Ventas', fuente: 'cumplimiento_meta', periodicidad: 'mensual' },
      { codigo: 'COM-003', nombre: 'Ticket Promedio', categoria: 'comerciales', unidad: 'MXN', meta: 18500, modulo: 'Ventas', fuente: 'ticket_promedio', periodicidad: 'mensual' },
      { codigo: 'COM-004', nombre: 'Conversión Cotizaciones', categoria: 'comerciales', unidad: '%', meta: 35, modulo: 'Ventas', fuente: 'conversion_cotizaciones', periodicidad: 'mensual' },
      { codigo: 'COM-005', nombre: 'OTIF Entregas', categoria: 'comerciales', unidad: '%', meta: 95, modulo: 'Ventas', fuente: 'otif_entregas', periodicidad: 'mensual' },
      { codigo: 'COM-006', nombre: 'NPS Promedio', categoria: 'comerciales', unidad: 'pts', meta: 72, modulo: 'Ventas', fuente: 'nps_promedio', periodicidad: 'mensual' },
      { codigo: 'COM-007', nombre: 'Pipeline Comercial', categoria: 'comerciales', unidad: 'MXN', meta: 4800000, modulo: 'Ventas', fuente: 'pipeline_valor', periodicidad: 'mensual' },
      { codigo: 'COM-008', nombre: 'Clientes Activos', categoria: 'comerciales', unidad: 'uds', meta: 120, modulo: 'Ventas', fuente: 'clientes_activos', periodicidad: 'mensual' },
      { codigo: 'OPE-001', nombre: 'OEE Planta', categoria: 'operativos', unidad: '%', meta: 82, modulo: 'Produccion', fuente: 'oee', periodicidad: 'mensual' },
      { codigo: 'OPE-002', nombre: 'Cumplimiento Plan Producción', categoria: 'operativos', unidad: '%', meta: 95, modulo: 'Produccion', fuente: 'cumplimiento_plan', periodicidad: 'mensual' },
      { codigo: 'OPE-003', nombre: 'Scrap Rate', categoria: 'operativos', unidad: '%', meta: 2.5, modulo: 'Produccion', fuente: 'scrap_rate', periodicidad: 'mensual', invertido: true },
      { codigo: 'OPE-004', nombre: 'Productividad Operadores', categoria: 'operativos', unidad: '%', meta: 92, modulo: 'Produccion', fuente: 'productividad', periodicidad: 'mensual' },
      { codigo: 'OPE-005', nombre: 'Órdenes Activas', categoria: 'operativos', unidad: 'uds', meta: 18, modulo: 'Produccion', fuente: 'ordenes_activas', periodicidad: 'diario' },
      { codigo: 'OPE-006', nombre: 'Paros Abiertos', categoria: 'operativos', unidad: 'uds', meta: 2, modulo: 'Produccion', fuente: 'paros_abiertos', periodicidad: 'diario', invertido: true },
      { codigo: 'OPE-007', nombre: 'Producción Mes (kg)', categoria: 'operativos', unidad: 'kg', meta: 85000, modulo: 'Produccion', fuente: 'produccion_mes_kg', periodicidad: 'mensual' },
      { codigo: 'OPE-008', nombre: 'Cuellos de Botella', categoria: 'operativos', unidad: 'uds', meta: 1, modulo: 'Produccion', fuente: 'cuellos_botella', periodicidad: 'semanal', invertido: true },
      { codigo: 'CAL-001', nombre: 'FPY — First Pass Yield', categoria: 'calidad', unidad: '%', meta: 97, modulo: 'Calidad', fuente: 'fpy', periodicidad: 'mensual' },
      { codigo: 'CAL-002', nombre: 'NC Abiertas', categoria: 'calidad', unidad: 'uds', meta: 5, modulo: 'Calidad', fuente: 'nc_abiertas', periodicidad: 'mensual', invertido: true },
      { codigo: 'CAL-003', nombre: 'CAPA a Tiempo', categoria: 'calidad', unidad: '%', meta: 90, modulo: 'Calidad', fuente: 'capa_a_tiempo', periodicidad: 'mensual' },
      { codigo: 'CAL-004', nombre: 'Cumplimiento Auditorías', categoria: 'calidad', unidad: '%', meta: 95, modulo: 'Calidad', fuente: 'cumplimiento_auditorias', periodicidad: 'trimestral' },
      { codigo: 'CAL-005', nombre: 'Satisfacción Cliente Calidad', categoria: 'calidad', unidad: 'pts', meta: 4.5, modulo: 'Calidad', fuente: 'satisfaccion_promedio', periodicidad: 'mensual' },
      { codigo: 'CAL-006', nombre: 'Calificación Proveedores', categoria: 'calidad', unidad: 'pts', meta: 4.2, modulo: 'Calidad', fuente: 'calificacion_proveedores', periodicidad: 'trimestral' },
      { codigo: 'CAL-007', nombre: 'Riesgos Calidad Altos', categoria: 'calidad', unidad: 'uds', meta: 2, modulo: 'Calidad', fuente: 'riesgos_altos', periodicidad: 'mensual', invertido: true },
      { codigo: 'RRH-001', nombre: 'Rotación Personal', categoria: 'rrhh', unidad: '%', meta: 8, modulo: 'Talento', fuente: 'rotacion', periodicidad: 'mensual', invertido: true },
      { codigo: 'RRH-002', nombre: 'Ausentismo', categoria: 'rrhh', unidad: '%', meta: 3, modulo: 'Talento', fuente: 'ausentismo', periodicidad: 'mensual', invertido: true },
      { codigo: 'RRH-003', nombre: 'Horas Capacitación', categoria: 'rrhh', unidad: 'hrs', meta: 2400, modulo: 'Talento', fuente: 'horas_capacitacion', periodicidad: 'anual' },
      { codigo: 'RRH-004', nombre: 'Clima Laboral', categoria: 'rrhh', unidad: 'pts', meta: 4.2, modulo: 'Talento', fuente: 'clima_laboral', periodicidad: 'semestral' },
      { codigo: 'RRH-005', nombre: 'Cobertura Puestos Críticos', categoria: 'rrhh', unidad: '%', meta: 95, modulo: 'Talento', fuente: 'cobertura_criticos', periodicidad: 'mensual' },
      { codigo: 'RRH-006', nombre: 'Costo Nómina / Ventas', categoria: 'rrhh', unidad: '%', meta: 28, modulo: 'Talento', fuente: 'costo_nomina_pct', periodicidad: 'mensual', invertido: true },
      { codigo: 'RSK-001', nombre: 'Riesgos Activos', categoria: 'riesgos', unidad: 'uds', meta: 25, modulo: 'Riesgos', fuente: 'riesgos_activos', periodicidad: 'mensual', invertido: true },
      { codigo: 'RSK-002', nombre: 'Riesgos Críticos', categoria: 'riesgos', unidad: 'uds', meta: 3, modulo: 'Riesgos', fuente: 'riesgos_criticos', periodicidad: 'mensual', invertido: true },
      { codigo: 'RSK-003', nombre: 'Score ERM', categoria: 'riesgos', unidad: 'pts', meta: 75, modulo: 'Riesgos', fuente: 'score_erm', periodicidad: 'mensual' },
      { codigo: 'RSK-004', nombre: 'KRI en Rojo', categoria: 'riesgos', unidad: 'uds', meta: 2, modulo: 'Riesgos', fuente: 'kri_en_rojo', periodicidad: 'mensual', invertido: true },
      { codigo: 'RSK-005', nombre: 'Incidentes Abiertos', categoria: 'riesgos', unidad: 'uds', meta: 4, modulo: 'Riesgos', fuente: 'incidentes_abiertos', periodicidad: 'mensual', invertido: true },
      { codigo: 'RSK-006', nombre: 'Sobre Tolerancia', categoria: 'riesgos', unidad: 'uds', meta: 2, modulo: 'Riesgos', fuente: 'sobre_tolerancia', periodicidad: 'mensual', invertido: true },
      { codigo: 'EST-001', nombre: 'Market Share Regional', categoria: 'estrategicos', unidad: '%', meta: 18, modulo: 'Planeacion', fuente: 'market_share', periodicidad: 'trimestral' },
      { codigo: 'EST-002', nombre: 'Innovación — Nuevos Productos', categoria: 'estrategicos', unidad: 'uds', meta: 6, modulo: 'Planeacion', fuente: 'nuevos_productos', periodicidad: 'anual' },
      { codigo: 'EST-003', nombre: 'Sostenibilidad — Huella CO₂', categoria: 'estrategicos', unidad: 'tCO₂', meta: 420, modulo: 'Planeacion', fuente: 'huella_co2', periodicidad: 'anual', invertido: true },
      { codigo: 'EST-004', nombre: 'Digitalización Procesos', categoria: 'estrategicos', unidad: '%', meta: 78, modulo: 'Planeacion', fuente: 'digitalizacion', periodicidad: 'trimestral' },
      { codigo: 'EST-005', nombre: 'OKR Cumplimiento', categoria: 'estrategicos', unidad: '%', meta: 85, modulo: 'Planeacion', fuente: 'okr_cumplimiento', periodicidad: 'trimestral' },
      { codigo: 'EST-006', nombre: 'Satisfacción Stakeholders', categoria: 'estrategicos', unidad: 'pts', meta: 4.3, modulo: 'Planeacion', fuente: 'satisfaccion_stakeholders', periodicidad: 'semestral' },
      { codigo: 'EST-007', nombre: 'Tiempo Time-to-Market', categoria: 'estrategicos', unidad: 'días', meta: 45, modulo: 'Planeacion', fuente: 'time_to_market', periodicidad: 'trimestral', invertido: true },
      { codigo: 'EST-008', nombre: 'Inversión I+D / Ventas', categoria: 'estrategicos', unidad: '%', meta: 4, modulo: 'Planeacion', fuente: 'inversion_id', periodicidad: 'anual' }
    ];

    const kpis_catalog = catalogSeed.map((k, i) => {
      const base = 0.82 + Math.random() * 0.22;
      const valor = k.unidad === 'MXN' ? Math.round(k.meta * base) : Math.round(k.meta * base * 100) / 100;
      return {
        id: `KPI-${String(i + 1).padStart(3, '0')}`, ...k,
        valor_actual: valor, valor_anterior: Math.round(valor * (0.94 + Math.random() * 0.08) * 100) / 100,
        tendencia_pct: Math.round((Math.random() * 12 - 4) * 10) / 10,
        semaforo: 'amarillo', responsable: responsables[i % responsables.length],
        descripcion: `Indicador ${k.nombre} sincronizado desde módulo ${k.modulo}`,
        estatus: 'activo', ...this._meta({ estatus: 'activo' })
      };
    });

    const umbrales = kpis_catalog.map(k => ({
      id: `UMB-${k.id}`, kpi_id: k.id, kpi_codigo: k.codigo,
      verde_min: k.invertido ? null : k.meta * 0.95,
      verde_max: k.invertido ? k.meta * 0.95 : null,
      amarillo_min: k.invertido ? k.meta * 0.95 : k.meta * 0.85,
      amarillo_max: k.invertido ? k.meta * 1.1 : k.meta * 0.95,
      rojo_min: k.invertido ? k.meta * 1.1 : null,
      rojo_max: k.invertido ? null : k.meta * 0.85,
      unidad: k.unidad, estatus: 'activo', ...this._meta()
    }));

    const tendencias = [];
    kpis_catalog.slice(0, 30).forEach(kpi => {
      months.forEach((m, mi) => {
        const drift = 0.88 + (mi / months.length) * 0.18 + Math.random() * 0.08;
        tendencias.push({
          id: `TND-${kpi.id}-${m.replace('-', '')}`, kpi_id: kpi.id, kpi_codigo: kpi.codigo,
          periodo: m, valor: Math.round(kpi.meta * drift * 100) / 100,
          meta: kpi.meta, semaforo: 'amarillo', estatus: 'calculado', ...this._meta()
        });
      });
    });

    const correlaciones = [
      { id: 'COR-001', kpi_a: 'OPE-001', kpi_b: 'CAL-001', coeficiente: 0.78, tipo: 'positiva', significancia: 0.95, interpretacion: 'OEE y FPY se mueven juntos', estatus: 'validada', ...this._meta() },
      { id: 'COR-002', kpi_a: 'COM-001', kpi_b: 'FIN-001', coeficiente: 0.72, tipo: 'positiva', significancia: 0.91, interpretacion: 'Ventas impulsan EBITDA', estatus: 'validada', ...this._meta() },
      { id: 'COR-003', kpi_a: 'OPE-003', kpi_b: 'CAL-002', coeficiente: 0.65, tipo: 'positiva', significancia: 0.88, interpretacion: 'Scrap correlaciona con NC', estatus: 'validada', ...this._meta() },
      { id: 'COR-004', kpi_a: 'RSK-003', kpi_b: 'EST-005', coeficiente: -0.58, tipo: 'negativa', significancia: 0.82, interpretacion: 'Score ERM bajo afecta OKRs', estatus: 'validada', ...this._meta() },
      { id: 'COR-005', kpi_a: 'RRH-001', kpi_b: 'OPE-004', coeficiente: -0.54, tipo: 'negativa', significancia: 0.79, interpretacion: 'Rotación reduce productividad', estatus: 'revision', ...this._meta() },
      { id: 'COR-006', kpi_a: 'COM-005', kpi_b: 'COM-006', coeficiente: 0.61, tipo: 'positiva', significancia: 0.85, interpretacion: 'OTIF mejora NPS', estatus: 'validada', ...this._meta() },
      { id: 'COR-007', kpi_a: 'FIN-005', kpi_b: 'RSK-002', coeficiente: -0.47, tipo: 'negativa', significancia: 0.74, interpretacion: 'Liquidez baja eleva riesgos críticos', estatus: 'revision', ...this._meta() },
      { id: 'COR-008', kpi_a: 'OPE-006', kpi_b: 'OPE-001', coeficiente: -0.71, tipo: 'negativa', significancia: 0.93, interpretacion: 'Paros reducen OEE', estatus: 'validada', ...this._meta() }
    ];

    const monitoreo = kpis_catalog.filter(k => ['rojo', 'amarillo'].includes(k.semaforo) || Math.random() < 0.35).slice(0, 24).map((k, i) => ({
      id: `MON-${String(i + 1).padStart(3, '0')}`, kpi_id: k.id, kpi_codigo: k.codigo, kpi_nombre: k.nombre,
      frecuencia: ['diario', 'semanal', 'mensual'][i % 3], ultima_revision: months[months.length - 2] + '-28',
      proxima_revision: months[months.length - 1] + '-15', responsable: k.responsable,
      valor_actual: k.valor_actual, semaforo: k.semaforo, estatus: k.semaforo === 'rojo' ? 'alerta' : 'monitoreo',
      ...this._meta({ estatus: k.semaforo === 'rojo' ? 'alerta' : 'monitoreo' })
    }));

    const analisis = [
      { id: 'ANL-001', titulo: 'Drivers de EBITDA Q1', tipo: 'regresion', kpis_involucrados: ['FIN-001', 'COM-001', 'OPE-007'], hallazgo: 'Ventas y producción explican 78% de variación EBITDA', analista: 'Lic. Valeria Ortega', fecha: months[8] + '-20', estatus: 'completado', ...this._meta() },
      { id: 'ANL-002', titulo: 'Correlación OEE-FPY', tipo: 'correlacion', kpis_involucrados: ['OPE-001', 'CAL-001'], hallazgo: 'Correlación fuerte 0.78 — acción conjunta recomendada', analista: 'Data Team', fecha: months[9] + '-05', estatus: 'completado', ...this._meta() },
      { id: 'ANL-003', titulo: 'Forecast Ventas 90d', tipo: 'prediccion', kpis_involucrados: ['COM-001', 'COM-007'], hallazgo: 'Proyección +6.2% con intervalo 82% confianza', analista: 'Data Scientist', fecha: months[10] + '-12', estatus: 'en_proceso', ...this._meta() },
      { id: 'ANL-004', titulo: 'Anomalía Scrap Rate', tipo: 'anomalia', kpis_involucrados: ['OPE-003'], hallazgo: 'Pico atípico en Línea Empanizado — investigar setup', analista: 'Ing. Carlos Mendoza', fecha: months[11] + '-02', estatus: 'abierto', ...this._meta() }
    ];

    const configuracion = {
      id: 'CFG-KPI-V22', version: 'V22', empresa: 'Eben Ezer Aviation',
      frecuencia_sync_min: 5, umbral_alerta_global: 0.85, retencion_meses: 24,
      modulos_erp: ['Finanzas', 'Ventas', 'Produccion', 'Calidad', 'Riesgos', 'Talento', 'Planeacion'],
      integraciones: { intelligence_sync: true, finanzas: true, ventas: true, produccion: true, calidad: true, riesgos: true, bi: true, alertas_tiempo_real: true },
      ...this._meta()
    };

    return {
      kpis_catalog, umbrales, tendencias, correlaciones, monitoreo, analisis,
      alertas: [], kpis: {},
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'kpis', registro_id: '—', accion: 'inicializar', detalle: 'Seed V22 KPIs — 52 indicadores · IntelligenceSync activo' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'KPIs', accion: 'inicializar', entidad: 'sistema', detalle: 'Centro de Inteligencia · 12 menús · sync ERP' }],
      configuracion,
      meta: { months, empresa: 'Eben Ezer Aviation', sucursal: 'Culiacán', version: 'V22', total_kpis: kpis_catalog.length }
    };
  },

  _pullErpMetrics() {
    const m = {};
    try {
      if (window.FinanzasData?.getKpis) Object.assign(m, FinanzasData.getKpis());
      if (window.VentasData?.getKpis) Object.assign(m, VentasData.getKpis());
      if (window.ProduccionData?.getKpis) Object.assign(m, ProduccionData.getKpis());
      if (window.CalidadData?.getKpis) Object.assign(m, CalidadData.getKpis());
      if (window.RiesgosData?.getKpis) Object.assign(m, RiesgosData.getKpis());
    } catch {}
    m.rotacion = m.rotacion ?? 6.8 + Math.random() * 2;
    m.ausentismo = m.ausentismo ?? 2.4 + Math.random() * 1.2;
    m.horas_capacitacion = m.horas_capacitacion ?? 1850 + Math.round(Math.random() * 400);
    m.clima_laboral = m.clima_laboral ?? 4.1 + Math.random() * 0.3;
    m.cobertura_criticos = m.cobertura_criticos ?? 92 + Math.random() * 6;
    m.costo_nomina_pct = m.costo_nomina_pct ?? 26 + Math.random() * 3;
    m.market_share = m.market_share ?? 15 + Math.random() * 4;
    m.nuevos_productos = m.nuevos_productos ?? 4 + Math.round(Math.random() * 3);
    m.huella_co2 = m.huella_co2 ?? 380 + Math.round(Math.random() * 80);
    m.digitalizacion = m.digitalizacion ?? 72 + Math.random() * 10;
    m.okr_cumplimiento = m.okr_cumplimiento ?? 80 + Math.random() * 12;
    m.satisfaccion_stakeholders = m.satisfaccion_stakeholders ?? 4.0 + Math.random() * 0.4;
    m.time_to_market = m.time_to_market ?? 42 + Math.round(Math.random() * 12);
    m.inversion_id = m.inversion_id ?? 3.2 + Math.random() * 1.5;
    return m;
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    const erp = this._pullErpMetrics();
    const ultimoMes = d.meta.months[d.meta.months.length - 1];

    d.kpis_catalog.forEach(k => {
      const prev = k.valor_actual;
      if (k.fuente && erp[k.fuente] != null) k.valor_actual = erp[k.fuente];
      else k.valor_actual = Math.round(k.meta * (0.85 + Math.random() * 0.2) * 100) / 100;
      k.valor_anterior = prev;
      k.tendencia_pct = prev ? Math.round(((k.valor_actual - prev) / Math.abs(prev || 1)) * 1000) / 10 : 0;
      const umb = d.umbrales.find(u => u.kpi_id === k.id);
      k.semaforo = this._semaforo(k.valor_actual, k.meta, umb ? { verde: 0.95, amarillo: 0.85 } : null, k.invertido);
      k.updated_at = this._ts();
    });

    d.tendencias.forEach(t => {
      const kpi = d.kpis_catalog.find(k => k.id === t.kpi_id);
      if (kpi && t.periodo === ultimoMes) { t.valor = kpi.valor_actual; t.semaforo = kpi.semaforo; }
    });

    const verdes = d.kpis_catalog.filter(k => k.semaforo === 'verde').length;
    const amarillos = d.kpis_catalog.filter(k => k.semaforo === 'amarillo').length;
    const rojos = d.kpis_catalog.filter(k => k.semaforo === 'rojo').length;
    const total = d.kpis_catalog.length || 1;
    const scoreGlobal = Math.round((verdes * 100 + amarillos * 55 + rojos * 15) / total);

    d.kpis = {
      total_kpis: total, en_verde: verdes, en_amarillo: amarillos, en_rojo: rojos,
      score_global: scoreGlobal, cumplimiento_meta_pct: Math.round(verdes / total * 1000) / 10,
      alertas_activas: 0, sync_erp: Object.keys(erp).length,
      modulos_sincronizados: ['Finanzas', 'Ventas', 'Produccion', 'Calidad', 'Riesgos'].filter(mod => {
        const map = { Finanzas: 'FinanzasData', Ventas: 'VentasData', Produccion: 'ProduccionData', Calidad: 'CalidadData', Riesgos: 'RiesgosData' };
        return window[map[mod]]?.data;
      }).length,
      ultima_sync: this._ts(), periodo_actual: ultimoMes
    };

    d.alertas = [];
    d.kpis_catalog.filter(k => k.semaforo === 'rojo').forEach(k => {
      d.alertas.push({
        id: this._uid('ALR'), tipo: 'KPI Crítico', referencia: k.id, kpi_codigo: k.codigo,
        mensaje: `${k.nombre} en rojo — valor ${k.valor_actual} vs meta ${k.meta} ${k.unidad}`,
        severidad: 'alta', semaforo: 'rojo', modulo: k.modulo, ...this._meta()
      });
    });
    d.kpis_catalog.filter(k => k.semaforo === 'amarillo').slice(0, 6).forEach(k => {
      d.alertas.push({
        id: this._uid('ALR'), tipo: 'KPI Atención', referencia: k.id, kpi_codigo: k.codigo,
        mensaje: `${k.nombre} requiere seguimiento — ${k.tendencia_pct >= 0 ? '↑' : '↓'}${Math.abs(k.tendencia_pct)}%`,
        severidad: 'media', semaforo: 'amarillo', modulo: k.modulo, ...this._meta()
      });
    });
    if (d.kpis.modulos_sincronizados < 3) {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Sync ERP', referencia: 'SYNC', mensaje: 'Módulos ERP parcialmente disponibles — métricas estimadas', severidad: 'media', ...this._meta() });
    }
    d.kpis.alertas_activas = d.alertas.length;

    d.monitoreo.forEach(m => {
      const k = d.kpis_catalog.find(x => x.id === m.kpi_id);
      if (k) { m.valor_actual = k.valor_actual; m.semaforo = k.semaforo; m.estatus = k.semaforo === 'rojo' ? 'alerta' : k.semaforo === 'amarillo' ? 'monitoreo' : 'normal'; }
    });

    this._save();
  },

  getKpis() { return this.data?.kpis || {}; },

  getKpisByCategoria(cat) { return this.data.kpis_catalog.filter(k => k.categoria === cat); },

  getSemaforoResumen() {
    const d = this.data;
    return [
      { estado: 'verde', cantidad: d.kpis_catalog.filter(k => k.semaforo === 'verde').length, label: 'Óptimo' },
      { estado: 'amarillo', cantidad: d.kpis_catalog.filter(k => k.semaforo === 'amarillo').length, label: 'Atención' },
      { estado: 'rojo', cantidad: d.kpis_catalog.filter(k => k.semaforo === 'rojo').length, label: 'Crítico' }
    ];
  },

  getTendenciaGlobal() {
    const months = this.data.meta.months;
    return months.map(m => {
      const rows = this.data.tendencias.filter(t => t.periodo === m);
      const verdes = rows.filter(t => t.semaforo === 'verde').length;
      const total = rows.length || 1;
      const prom = rows.reduce((s, t) => s + (t.valor / (t.meta || 1)), 0) / total * 100;
      return { periodo: m, score: Math.round(prom * 10) / 10, verdes, total: rows.length, rojos: rows.filter(t => t.semaforo === 'rojo').length };
    });
  },

  getTendenciaKpi(codigo) {
    return this.data.tendencias.filter(t => t.kpi_codigo === codigo).sort((a, b) => a.periodo.localeCompare(b.periodo));
  },

  getTendenciaPorCategoria() {
    return this.CATEGORIAS.map(cat => {
      const kpis = this.getKpisByCategoria(cat);
      const prom = kpis.length ? kpis.reduce((s, k) => s + (k.valor_actual / (k.meta || 1)), 0) / kpis.length * 100 : 0;
      return { categoria: cat, promedio: Math.round(prom * 10) / 10, total: kpis.length, rojos: kpis.filter(k => k.semaforo === 'rojo').length };
    });
  },

  getCorrelaciones() { return this.data.correlaciones || []; },

  getAlertasLive() { return (this.data.alertas || []).slice(0, 12); },

  formatValor(kpi) {
    if (!kpi) return '—';
    if (kpi.unidad === 'MXN') return this._fmt(kpi.valor_actual);
    if (kpi.unidad === '%') return this._pct(kpi.valor_actual);
    if (kpi.unidad === 'uds' || kpi.unidad === 'kg' || kpi.unidad === 'hrs' || kpi.unidad === 'días' || kpi.unidad === 'tCO₂') return this._num(kpi.valor_actual, kpi.unidad === 'uds' ? 0 : 1) + ' ' + kpi.unidad;
    return this._num(kpi.valor_actual) + (kpi.unidad !== 'pts' && kpi.unidad !== 'ratio' ? ' ' + kpi.unidad : '');
  },

  actualizarKpi(id, cambios) {
    if (!this.can('editar') && !this.can('definir')) return { error: 'Sin permiso' };
    const k = this.data.kpis_catalog.find(x => x.id === id);
    if (!k) return { error: 'KPI no encontrado' };
    Object.assign(k, cambios, { updated_at: this._ts(), updated_by: this.CURRENT_USER.nombre });
    this.log('kpis_catalog', id, 'actualizar', k.nombre);
    if (window.IntelligenceSync) IntelligenceSync.onKpiUpdate(k);
    else this._recalcAll();
    return { ok: true, id, semaforo: k.semaforo };
  },

  sincronizarErp() {
    if (!this.can('sincronizar')) return { error: 'Sin permiso para sincronizar' };
    this._recalcAll();
    this.log('sync', 'ERP', 'sincronizar', `${this.data.kpis.modulos_sincronizados} módulos · score ${this.data.kpis.score_global}`);
    return { ok: true, kpis: this.data.kpis };
  }
};

window.KpisData = KpisData;