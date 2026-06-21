/**
 * BI DATA V22 — ERP Eben Ezer Aviation
 * Business Intelligence · Data Warehouse · ETL · Star Schema · IntelligenceSync
 */
const BiData = {
  STORAGE_KEY: 'eea-bi-v22',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-BI-001', nombre: 'Lic. Diana Morales', rol: 'analista_bi', ip: '192.168.1.42', sesion: 'SES-BI-' + Date.now() },

  ROLES: {
    ceo: { label: 'CEO / Dirección General', permisos: ['ver', 'exportar', 'ejecutivo', 'kpis', 'dashboards', 'auditar'] },
    gerente_area: { label: 'Gerente de Área', permisos: ['ver', 'exportar', 'dashboards', 'reportes', 'self_service', 'kpis'] },
    analista_bi: { label: 'Analista BI', permisos: ['ver', 'exportar', 'modelar', 'etl', 'reportes', 'self_service', 'mining', 'visualizar', 'configurar'] },
    data_scientist: { label: 'Data Scientist', permisos: ['ver', 'exportar', 'modelar', 'mining', 'ia', 'predictivo', 'prescriptivo', 'etl'] },
    auditor: { label: 'Auditor BI', permisos: ['ver', 'exportar', 'auditar', 'gobierno', 'catalogo'] }
  },

  MODULOS_ERP: ['Finanzas', 'Ventas', 'Compras', 'Inventarios', 'Almacenes', 'Logística', 'Transporte', 'CRM', 'Marketing', 'Producción', 'Manufactura', 'Mantenimiento', 'Calidad', 'Talento', 'Presupuestos'],
  AREAS_NEGOCIO: ['Operaciones', 'Comercial', 'Finanzas', 'Cadena Suministro', 'Industrial', 'GRC', 'Dirección'],
  ETL_ESTADOS: ['pendiente', 'en_ejecucion', 'completado', 'error', 'pausado'],

  MENUS: [
    { id: 'dashboard', label: 'Dashboard BI', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'warehouse', label: 'Data Warehouse', icon: 'database', group: 'Datos' },
    { id: 'modelado', label: 'Modelado Dimensional', icon: 'layers', group: 'Datos' },
    { id: 'catalogo', label: 'Catálogo de Datos', icon: 'book-open', group: 'Datos' },
    { id: 'reporteria', label: 'Reportería', icon: 'file-bar-chart', group: 'Análisis' },
    { id: 'dashboards', label: 'Dashboards por Módulo', icon: 'layout-grid', group: 'Análisis' },
    { id: 'kpis-corp', label: 'KPIs Corporativos', icon: 'target', group: 'Análisis' },
    { id: 'descriptivo', label: 'Análisis Descriptivo', icon: 'pie-chart', group: 'Inteligencia' },
    { id: 'diagnostico', label: 'Análisis Diagnóstico', icon: 'search', group: 'Inteligencia' },
    { id: 'predictivo', label: 'Análisis Predictivo', icon: 'trending-up', group: 'Inteligencia' },
    { id: 'prescriptivo', label: 'Análisis Prescriptivo', icon: 'lightbulb', group: 'Inteligencia' },
    { id: 'tiempo-real', label: 'Tiempo Real', icon: 'activity', group: 'Operación' },
    { id: 'mining', label: 'Data Mining', icon: 'gem', group: 'Avanzado' },
    { id: 'visualizacion', label: 'Visualización', icon: 'bar-chart-3', group: 'Avanzado' },
    { id: 'indicadores', label: 'Indicadores', icon: 'gauge', group: 'Gobierno' },
    { id: 'gobierno', label: 'Gobierno de Datos', icon: 'shield', group: 'Gobierno' },
    { id: 'integracion', label: 'Integración IntelligenceSync', icon: 'plug', group: 'Sistema' },
    { id: 'ia', label: 'IA / ML Models', icon: 'sparkles', group: 'Avanzado' },
    { id: 'self-service', label: 'Self-Service BI', icon: 'mouse-pointer-click', group: 'Usuarios' },
    { id: 'ejecutivos', label: 'Dashboard Ejecutivo 360', icon: 'crown', group: 'Usuarios' },
    { id: 'auditoria', label: 'Auditoría BI', icon: 'scroll-text', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.bi || this._generateSeed();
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'BI', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.modulo && f.modulo !== 'Todos' && r.modulo !== f.modulo && r.fuente_modulo !== f.modulo) return false;
      if (f.area && f.area !== 'Todos' && r.area !== f.area) return false;
      if (f.periodo && f.periodo !== 'Todos' && r.periodo !== f.periodo && r.fecha?.slice(0, 7) !== f.periodo) return false;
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
    const responsables = ['Lic. Diana Morales', 'Ing. Carlos Fuentes', 'Ana Ruiz DS', 'Dir. Roberto Sánchez', 'Aud. Elena Paz'];

    const dim_tiempo = months.map((m, i) => ({
      id: `DT-${m}`, periodo: m, anio: +m.slice(0, 4), mes: +m.slice(5),
      trimestre: 'Q' + Math.ceil((+m.slice(5)) / 3), mes_nombre: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'][+m.slice(5) - 1],
      dias_habiles: 22 + (i % 3), estatus: 'activo', ...this._meta()
    }));

    const dim_area = this.AREAS_NEGOCIO.map((a, i) => ({
      id: `DA-${String(i + 1).padStart(2, '0')}`, area: a, responsable: responsables[i % responsables.length],
      centro_costo: 'CC-' + String(100 + i), estatus: 'activo', ...this._meta()
    }));

    const dim_modulo = this.MODULOS_ERP.map((m, i) => ({
      id: `DM-${String(i + 1).padStart(2, '0')}`, modulo: m, area: this.AREAS_NEGOCIO[i % this.AREAS_NEGOCIO.length],
      tablas_origen: 3 + (i % 5), registros_aprox: Math.round(1200 + i * 850), estatus: 'activo', ...this._meta()
    }));

    const dim_producto = [
      { id: 'DP-001', sku: 'SN-SASH-001', producto: 'Sashimi Mix Premium IQF', categoria: 'Mariscos', familia: 'Premium', estatus: 'activo', ...this._meta() },
      { id: 'DP-002', sku: 'SN-SALSA-010', producto: 'Salsa Norteña Especial', categoria: 'Salsas', familia: 'Core', estatus: 'activo', ...this._meta() },
      { id: 'DP-003', sku: 'SN-EMP-020', producto: 'Empanizado Panko Crispy', categoria: 'Proteínas', familia: 'Core', estatus: 'activo', ...this._meta() },
      { id: 'DP-004', sku: 'SN-CAT-150', producto: 'Kit Banquete 150 pax', categoria: 'Catering', familia: 'Eventos', estatus: 'activo', ...this._meta() },
      { id: 'DP-005', sku: 'SN-BEB-030', producto: 'Bebida Artesanal Norteña', categoria: 'Bebidas', familia: 'Core', estatus: 'activo', ...this._meta() }
    ];

    const dim_cliente = [
      { id: 'DC-001', cliente: 'Hotel Marina Pacífico', segmento: 'HORECA', region: 'Noroeste', estatus: 'activo', ...this._meta() },
      { id: 'DC-002', cliente: 'Cadena Restaurantes del Valle', segmento: 'Retail', region: 'Centro', estatus: 'activo', ...this._meta() },
      { id: 'DC-003', cliente: 'Eventos Corporativos SN', segmento: 'Catering', region: 'Local', estatus: 'activo', ...this._meta() },
      { id: 'DC-004', cliente: 'Distribuidora Pacífico Foods', segmento: 'Mayoreo', region: 'Noroeste', estatus: 'activo', ...this._meta() }
    ];

    const fact_ventas = [];
    let fvN = 1;
    months.forEach((m, mi) => {
      dim_producto.forEach((p, pi) => {
        dim_cliente.forEach((c, ci) => {
          if ((pi + ci + mi) % 3 !== 0) return;
          const unidades = Math.round(40 + Math.random() * 320);
          const ingreso = Math.round(unidades * (85 + pi * 35 + Math.random() * 120));
          fact_ventas.push({
            id: `FV-${String(fvN++).padStart(5, '0')}`, periodo: m, dim_tiempo_id: `DT-${m}`,
            dim_producto_id: p.id, dim_cliente_id: c.id, dim_area_id: dim_area[1].id,
            unidades, ingreso, costo: Math.round(ingreso * (0.58 + Math.random() * 0.12)),
            margen_pct: 0, modulo: 'Ventas', estatus: 'consolidado', ...this._meta()
          });
        });
      });
    });

    const fact_produccion = months.map((m, mi) => ({
      id: `FP-${m}`, periodo: m, dim_tiempo_id: `DT-${m}`, dim_area_id: dim_area[4].id,
      oee_pct: 76 + Math.round(Math.random() * 14), scrap_pct: 1.5 + Math.random() * 2.2,
      unidades: Math.round(8200 + mi * 180 + Math.random() * 600), modulo: 'Producción', estatus: 'consolidado', ...this._meta()
    }));

    const fact_finanzas = months.map((m, mi) => ({
      id: `FF-${m}`, periodo: m, dim_tiempo_id: `DT-${m}`, dim_area_id: dim_area[2].id,
      ingresos: Math.round(1850000 + mi * 95000 + Math.random() * 180000),
      ebitda: 0, utilidad_neta: 0, flujo_caja: Math.round(120000 + mi * 15000 + Math.random() * 80000),
      modulo: 'Finanzas', estatus: 'consolidado', ...this._meta()
    }));

    const fact_inventario = months.map((m, mi) => ({
      id: `FI-${m}`, periodo: m, dim_tiempo_id: `DT-${m}`, dim_area_id: dim_area[3].id,
      valor_inventario: Math.round(420000 + mi * 12000 + Math.random() * 45000),
      rotacion: 4.2 + Math.random() * 2.5, dias_inventario: 0, modulo: 'Inventarios', estatus: 'consolidado', ...this._meta()
    }));

    const etl_jobs = [
      { id: 'ETL-001', nombre: 'Carga Ventas → DWH', fuente: 'Ventas ERP', destino: 'fact_ventas', frecuencia: 'Diaria', ultima_ejecucion: '2026-06-19T02:00:00', duracion_seg: 142, registros: fact_ventas.length, estatus: 'completado', ...this._meta({ estatus: 'completado' }) },
      { id: 'ETL-002', nombre: 'Carga Producción OEE', fuente: 'Producción/Manufactura', destino: 'fact_produccion', frecuencia: 'Cada 4h', ultima_ejecucion: '2026-06-19T06:15:00', duracion_seg: 89, registros: fact_produccion.length, estatus: 'completado', ...this._meta({ estatus: 'completado' }) },
      { id: 'ETL-003', nombre: 'Consolidación Finanzas', fuente: 'Finanzas/Contabilidad', destino: 'fact_finanzas', frecuencia: 'Diaria', ultima_ejecucion: '2026-06-19T01:30:00', duracion_seg: 210, registros: fact_finanzas.length, estatus: 'completado', ...this._meta({ estatus: 'completado' }) },
      { id: 'ETL-004', nombre: 'Inventarios WMS', fuente: 'Almacenes/Inventarios', destino: 'fact_inventario', frecuencia: 'Cada 6h', ultima_ejecucion: '2026-06-19T00:45:00', duracion_seg: 67, registros: fact_inventario.length, estatus: 'completado', ...this._meta({ estatus: 'completado' }) },
      { id: 'ETL-005', nombre: 'Sync IntelligenceSync Full', fuente: 'Todos los módulos ERP', destino: 'DWH Staging', frecuencia: 'Cada 2h', ultima_ejecucion: '2026-06-19T08:00:00', duracion_seg: 0, registros: 0, estatus: 'en_ejecucion', ...this._meta({ estatus: 'en_ejecucion' }) },
      { id: 'ETL-006', nombre: 'Catálogo Metadatos', fuente: 'Gobierno de Datos', destino: 'catalogo_datos', frecuencia: 'Semanal', ultima_ejecucion: '2026-06-16T03:00:00', duracion_seg: 45, registros: 48, estatus: 'completado', ...this._meta({ estatus: 'completado' }) },
      { id: 'ETL-007', nombre: 'CRM Pipeline', fuente: 'CRM/Marketing', destino: 'fact_crm', frecuencia: 'Diaria', ultima_ejecucion: '2026-06-18T23:00:00', duracion_seg: 0, registros: 0, estatus: 'error', error_msg: 'Timeout conexión API CRM', ...this._meta({ estatus: 'error' }) }
    ];

    const catalogo_datos = [
      { id: 'CAT-001', dataset: 'fact_ventas', tipo: 'Hecho', dominio: 'Comercial', propietario: 'Lic. Diana Morales', sensibilidad: 'interno', registros: fact_ventas.length, calidad_pct: 96, estatus: 'certificado', ...this._meta() },
      { id: 'CAT-002', dataset: 'fact_produccion', tipo: 'Hecho', dominio: 'Industrial', propietario: 'Ing. Carlos Fuentes', sensibilidad: 'interno', registros: fact_produccion.length, calidad_pct: 94, estatus: 'certificado', ...this._meta() },
      { id: 'CAT-003', dataset: 'dim_tiempo', tipo: 'Dimensión', dominio: 'Corporativo', propietario: 'Lic. Diana Morales', sensibilidad: 'publico', registros: dim_tiempo.length, calidad_pct: 100, estatus: 'certificado', ...this._meta() },
      { id: 'CAT-004', dataset: 'dim_producto', tipo: 'Dimensión', dominio: 'Comercial', propietario: 'Lic. Diana Morales', sensibilidad: 'interno', registros: dim_producto.length, calidad_pct: 98, estatus: 'certificado', ...this._meta() },
      { id: 'CAT-005', dataset: 'fact_finanzas', tipo: 'Hecho', dominio: 'Finanzas', propietario: 'Dir. Roberto Sánchez', sensibilidad: 'confidencial', registros: fact_finanzas.length, calidad_pct: 99, estatus: 'certificado', ...this._meta() },
      { id: 'CAT-006', dataset: 'predicciones_ia', tipo: 'ML Output', dominio: 'Analytics', propietario: 'Ana Ruiz DS', sensibilidad: 'interno', registros: 0, calidad_pct: 91, estatus: 'revision', ...this._meta({ estatus: 'revision' }) }
    ];

    const reportes = [
      { id: 'RPT-001', nombre: 'Ventas Mensual por Producto', tipo: 'Operativo', modulo: 'Ventas', formato: 'PDF/Excel', frecuencia: 'Mensual', ultima_gen: '2026-05-31', suscriptores: 8, estatus: 'activo', ...this._meta() },
      { id: 'RPT-002', nombre: 'OEE Planta Consolidado', tipo: 'Industrial', modulo: 'Producción', formato: 'PDF', frecuencia: 'Semanal', ultima_gen: '2026-06-16', suscriptores: 5, estatus: 'activo', ...this._meta() },
      { id: 'RPT-003', nombre: 'Estado de Resultados BI', tipo: 'Financiero', modulo: 'Finanzas', formato: 'PDF/Excel', frecuencia: 'Mensual', ultima_gen: '2026-05-31', suscriptores: 4, estatus: 'activo', ...this._meta() },
      { id: 'RPT-004', nombre: 'Inventario ABC Rotación', tipo: 'Logístico', modulo: 'Inventarios', formato: 'Excel', frecuencia: 'Quincenal', ultima_gen: '2026-06-15', suscriptores: 6, estatus: 'activo', ...this._meta() },
      { id: 'RPT-005', nombre: 'Pipeline CRM Forecast', tipo: 'Comercial', modulo: 'CRM', formato: 'PDF', frecuencia: 'Semanal', ultima_gen: '2026-06-14', suscriptores: 7, estatus: 'activo', ...this._meta() },
      { id: 'RPT-006', nombre: 'Ejecutivo 360 Consolidado', tipo: 'Ejecutivo', modulo: 'BI', formato: 'PDF/Dashboard', frecuencia: 'Diaria', ultima_gen: '2026-06-19', suscriptores: 3, estatus: 'activo', ...this._meta() },
      { id: 'RPT-007', nombre: 'Cumplimiento GRC Scorecard', tipo: 'GRC', modulo: 'Calidad', formato: 'PDF', frecuencia: 'Mensual', ultima_gen: '2026-05-30', suscriptores: 4, estatus: 'activo', ...this._meta() }
    ];

    const dashboards_modulo = this.MODULOS_ERP.map((m, i) => ({
      id: `DSH-${String(i + 1).padStart(2, '0')}`, modulo: m, nombre: `Dashboard ${m}`,
      widgets: 4 + (i % 5), vistas: 1 + (i % 3), usuarios_activos: 3 + (i % 8),
      ultima_actualizacion: months[11] + '-18', fuente: 'IntelligenceSync',
      estatus: i === 6 ? 'actualizando' : 'activo', ...this._meta({ estatus: i === 6 ? 'actualizando' : 'activo' })
    }));

    const kpis_corporativos = [
      { id: 'KPI-001', indicador: 'Revenue Growth', area: 'Finanzas', meta: 12, actual: 0, unidad: '%', tendencia: 'up', periodo: '2026-05', estatus: 'activo', ...this._meta() },
      { id: 'KPI-002', indicador: 'EBITDA Margin', area: 'Finanzas', meta: 18, actual: 0, unidad: '%', tendencia: 'up', periodo: '2026-05', estatus: 'activo', ...this._meta() },
      { id: 'KPI-003', indicador: 'OEE Planta', area: 'Industrial', meta: 82, actual: 0, unidad: '%', tendencia: 'stable', periodo: '2026-05', estatus: 'activo', ...this._meta() },
      { id: 'KPI-004', indicador: 'OTIF Entregas', area: 'Cadena Suministro', meta: 95, actual: 0, unidad: '%', tendencia: 'up', periodo: '2026-05', estatus: 'activo', ...this._meta() },
      { id: 'KPI-005', indicador: 'NPS Cliente', area: 'Comercial', meta: 72, actual: 0, unidad: 'pts', tendencia: 'up', periodo: '2026-05', estatus: 'activo', ...this._meta() },
      { id: 'KPI-006', indicador: 'Rotación Inventario', area: 'Cadena Suministro', meta: 6, actual: 0, unidad: 'x', tendencia: 'down', periodo: '2026-05', estatus: 'activo', ...this._meta() },
      { id: 'KPI-007', indicador: 'First Pass Yield', area: 'GRC', meta: 97, actual: 0, unidad: '%', tendencia: 'stable', periodo: '2026-05', estatus: 'activo', ...this._meta() },
      { id: 'KPI-008', indicador: 'Employee Satisfaction', area: 'Dirección', meta: 80, actual: 0, unidad: '%', tendencia: 'up', periodo: '2026-05', estatus: 'activo', ...this._meta() }
    ];

    const analisis_descriptivo = months.map((m, mi) => ({
      id: `DES-${m}`, periodo: m, ventas_total: 0, ticket_promedio: Math.round(850 + Math.random() * 420),
      mix_alimentos_pct: 58 + Math.round(Math.random() * 8), mix_bebidas_pct: 0,
      clientes_activos: 120 + mi * 4, estatus: 'calculado', ...this._meta()
    }));

    const analisis_diagnostico = [
      { id: 'DIA-001', hallazgo: 'Caída margen Sashimi Q1', causa: 'Costo MP atún +14%', impacto: 'alto', area: 'Comercial', modulo: 'Ventas', accion: 'Renegociar proveedor', estatus: 'abierto', ...this._meta({ estatus: 'abierto' }) },
      { id: 'DIA-002', hallazgo: 'Scrap elevado Línea Empanizado', causa: 'Desgaste banda transportadora', impacto: 'medio', area: 'Industrial', modulo: 'Manufactura', accion: 'OT preventiva programada', estatus: 'en_analisis', ...this._meta({ estatus: 'en_analisis' }) },
      { id: 'DIA-003', hallazgo: 'Rotación lenta categoría Catering', causa: 'Estacionalidad eventos', impacto: 'medio', area: 'Comercial', modulo: 'Inventarios', accion: 'Promoción Q2', estatus: 'cerrado', ...this._meta({ estatus: 'cerrado' }) }
    ];

    const analisis_predictivo = months.slice(-6).map((m, i) => ({
      id: `PRE-${i + 1}`, periodo: m, modelo: ['ARIMA Ventas', 'LSTM OEE', 'Prophet Demanda', 'XGB Margen', 'RF Churn', 'Ensemble Revenue'][i],
      prediccion: Math.round(1900000 + i * 80000 + Math.random() * 120000),
      intervalo_confianza: 85 + Math.round(Math.random() * 10), desviacion_pct: 2 + Math.random() * 3,
      estatus: 'activo', ...this._meta()
    }));

    const analisis_prescriptivo = [
      { id: 'PRS-001', escenario: 'Optimizar turno IQF', recomendacion: 'Agregar turno parcial viernes', beneficio_estimado: 185000, confianza_pct: 87, prioridad: 'alta', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'PRS-002', escenario: 'Reducir stock obsoleto', recomendacion: 'Promoción 15% kit catering', beneficio_estimado: 92000, confianza_pct: 79, prioridad: 'media', estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'PRS-003', escenario: 'Ruta transporte Culiacán-Mazatlán', recomendacion: 'Consolidar 3 rutas → 2', beneficio_estimado: 48000, confianza_pct: 91, prioridad: 'media', estatus: 'implementado', ...this._meta({ estatus: 'implementado' }) }
    ];

    const streams_tiempo_real = [
      { id: 'RT-001', fuente: 'Ventas POS', metrica: 'Transacciones/min', valor: 12.4, umbral: 20, latencia_ms: 340, estatus: 'normal', ...this._meta() },
      { id: 'RT-002', fuente: 'OEE Línea IQF', metrica: 'OEE %', valor: 84.2, umbral: 80, latencia_ms: 1200, estatus: 'normal', ...this._meta() },
      { id: 'RT-003', fuente: 'WMS Almacén', metrica: 'Movimientos/hr', valor: 156, umbral: 200, latencia_ms: 890, estatus: 'normal', ...this._meta() },
      { id: 'RT-004', fuente: 'CRM Leads', metrica: 'Leads nuevos/hr', valor: 3.2, umbral: 5, latencia_ms: 2100, estatus: 'normal', ...this._meta() },
      { id: 'RT-005', fuente: 'SCADA Temperatura', metrica: 'TEMP °C', valor: -16.8, umbral: -18, latencia_ms: 450, estatus: 'alerta', ...this._meta({ estatus: 'alerta' }) }
    ];

    const data_mining = [
      { id: 'MIN-001', algoritmo: 'K-Means', objetivo: 'Segmentación clientes HORECA', registros: 1240, clusters: 4, silhouette: 0.72, estatus: 'completado', ...this._meta({ estatus: 'completado' }) },
      { id: 'MIN-002', algoritmo: 'Apriori', objetivo: 'Basket analysis productos', registros: 8650, clusters: 0, silhouette: 0, estatus: 'completado', ...this._meta({ estatus: 'completado' }) },
      { id: 'MIN-003', algoritmo: 'Random Forest', objetivo: 'Predicción churn clientes', registros: 2100, clusters: 0, silhouette: 0.81, estatus: 'en_proceso', ...this._meta({ estatus: 'en_proceso' }) }
    ];

    const visualizaciones = [
      { id: 'VIS-001', nombre: 'Mapa Calor Ventas Regional', tipo: 'heatmap', libreria: 'ECharts', modulo: 'Ventas', vistas: 342, estatus: 'publicado', ...this._meta() },
      { id: 'VIS-002', nombre: 'Sankey Flujo Cadena Valor', tipo: 'sankey', libreria: 'D3', modulo: 'Finanzas', vistas: 128, estatus: 'publicado', ...this._meta() },
      { id: 'VIS-003', nombre: 'Treemap Mix Productos', tipo: 'treemap', libreria: 'Chart.js', modulo: 'Ventas', vistas: 256, estatus: 'publicado', ...this._meta() },
      { id: 'VIS-004', nombre: 'Gauge OEE Tiempo Real', tipo: 'gauge', libreria: 'ApexCharts', modulo: 'Producción', vistas: 89, estatus: 'borrador', ...this._meta({ estatus: 'borrador' }) }
    ];

    const indicadores = kpis_corporativos.map((k, i) => ({
      id: `IND-${String(i + 1).padStart(3, '0')}`, codigo: k.id, nombre: k.indicador, formula: 'DWH aggregate',
      frecuencia: 'Mensual', fuente: 'fact_' + ['ventas', 'finanzas', 'produccion', 'inventario', 'ventas', 'inventario', 'produccion', 'talento'][i],
      responsable: responsables[i % responsables.length], estatus: 'vigente', ...this._meta()
    }));

    const gobierno_datos = [
      { id: 'GOB-001', politica: 'Clasificación de Datos', version: '2.1', cumplimiento_pct: 94, ultima_revision: '2026-03-15', estatus: 'vigente', ...this._meta() },
      { id: 'GOB-002', politica: 'Retención y Archivo DWH', version: '1.4', cumplimiento_pct: 88, ultima_revision: '2026-01-20', estatus: 'vigente', ...this._meta() },
      { id: 'GOB-003', politica: 'Acceso Self-Service BI', version: '1.0', cumplimiento_pct: 76, ultima_revision: '2026-05-10', estatus: 'revision', ...this._meta({ estatus: 'revision' }) },
      { id: 'GOB-004', politica: 'Calidad de Datos (DQ)', version: '3.0', cumplimiento_pct: 91, ultima_revision: '2026-04-08', estatus: 'vigente', ...this._meta() }
    ];

    const modelos_ia = [
      { id: 'ML-001', nombre: 'Forecast Ventas 90d', tipo: 'regresion', algoritmo: 'Prophet', precision_pct: 89, ultimo_train: '2026-06-10', estatus: 'produccion', ...this._meta({ estatus: 'produccion' }) },
      { id: 'ML-002', nombre: 'Detección Anomalías OEE', tipo: 'anomalia', algoritmo: 'Isolation Forest', precision_pct: 92, ultimo_train: '2026-06-05', estatus: 'produccion', ...this._meta({ estatus: 'produccion' }) },
      { id: 'ML-003', nombre: 'Clasificador Riesgo Cliente', tipo: 'clasificacion', algoritmo: 'XGBoost', precision_pct: 86, ultimo_train: '2026-05-28', estatus: 'staging', ...this._meta({ estatus: 'staging' }) },
      { id: 'ML-004', nombre: 'NLP Sentimiento CRM', tipo: 'nlp', algoritmo: 'BERT fine-tuned', precision_pct: 84, ultimo_train: '2026-06-01', estatus: 'entrenamiento', ...this._meta({ estatus: 'entrenamiento' }) }
    ];

    const self_service = [
      { id: 'SS-001', nombre: 'Mi Reporte Ventas Sucursal', creador: 'Gerente Comercial', campos: ['periodo', 'producto', 'ingreso', 'margen'], visualizacion: 'bar', compartido: true, estatus: 'activo', ...this._meta() },
      { id: 'SS-002', nombre: 'OEE por Línea Semanal', creador: 'Sup. Producción', campos: ['linea', 'oee', 'scrap'], visualizacion: 'line', compartido: true, estatus: 'activo', ...this._meta() },
      { id: 'SS-003', nombre: 'Análisis Inventario ABC', creador: 'Lic. Diana Morales', campos: ['sku', 'rotacion', 'valor'], visualizacion: 'treemap', compartido: false, estatus: 'borrador', ...this._meta({ estatus: 'borrador' }) }
    ];

    const self_service_canvas = {
      dimensiones: ['periodo', 'area', 'producto', 'cliente', 'modulo'],
      metricas: ['ingreso', 'unidades', 'margen_pct', 'oee_pct', 'rotacion'],
      filtros: ['periodo', 'area'],
      layout: []
    };

    const configuracion = {
      id: 'CFG-BI-001', empresa: 'El Sabor Norteño — BI Corporativo', sucursal: 'Culiacán, Sinaloa',
      dwh_nombre: 'eea_dwh_v22', schema: 'star_eea', retencion_anios: 5,
      refresh_etl_horas: 2, timezone: 'America/Mazatlan',
      integraciones: { intelligence_sync: true, finanzas: true, ventas: true, produccion: true, manufactura: true, inventarios: true, crm: true, marketing: true, calidad: true, talento: true },
      modulos_dashboard: this.MODULOS_ERP,
      ...this._meta()
    };

    return {
      dim_tiempo, dim_area, dim_modulo, dim_producto, dim_cliente,
      fact_ventas, fact_produccion, fact_finanzas, fact_inventario,
      etl_jobs, catalogo_datos, reportes, dashboards_modulo, kpis_corporativos,
      analisis_descriptivo, analisis_diagnostico, analisis_predictivo, analisis_prescriptivo,
      streams_tiempo_real, data_mining, visualizaciones, indicadores, gobierno_datos,
      modelos_ia, self_service, self_service_canvas,
      alertas: [],
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'bi', registro_id: '—', accion: 'inicializar', detalle: 'Seed V22 BI — 12 meses · DWH · ETL · IntelligenceSync' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'BI', accion: 'inicializar', entidad: 'sistema', detalle: 'Data Warehouse simulado · Star Schema · 22 menús BI' }],
      configuracion,
      meta: { months, empresa: 'El Sabor Norteño — BI Corporativo', sucursal: 'Culiacán', version: 'V22', modulos: this.MODULOS_ERP }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    d.fact_ventas.forEach(f => {
      f.margen_pct = f.ingreso ? Math.round((1 - f.costo / f.ingreso) * 1000) / 10 : 0;
    });

    d.fact_finanzas.forEach(f => {
      f.ebitda = Math.round(f.ingresos * (0.16 + Math.random() * 0.04));
      f.utilidad_neta = Math.round(f.ebitda * 0.62);
    });

    d.fact_inventario.forEach(f => {
      f.dias_inventario = f.rotacion ? Math.round(365 / f.rotacion) : 0;
    });

    d.analisis_descriptivo.forEach((a, i) => {
      const ventas = d.fact_ventas.filter(v => v.periodo === a.periodo);
      a.ventas_total = ventas.reduce((s, v) => s + v.ingreso, 0);
      a.mix_bebidas_pct = 100 - a.mix_alimentos_pct;
    });

    const lastMonth = d.meta.months[11];
    const lastVentas = d.fact_ventas.filter(v => v.periodo === lastMonth);
    const lastProd = d.fact_produccion.find(p => p.periodo === lastMonth);
    const lastFin = d.fact_finanzas.find(f => f.periodo === lastMonth);
    const lastInv = d.fact_inventario.find(f => f.periodo === lastMonth);
    const prevFin = d.fact_finanzas.find(f => f.periodo === d.meta.months[10]);

    d.kpis_corporativos.forEach(k => {
      if (k.indicador === 'Revenue Growth') k.actual = prevFin ? Math.round((lastFin.ingresos - prevFin.ingresos) / prevFin.ingresos * 1000) / 10 : 0;
      if (k.indicador === 'EBITDA Margin') k.actual = lastFin ? Math.round(lastFin.ebitda / lastFin.ingresos * 1000) / 10 : 0;
      if (k.indicador === 'OEE Planta') k.actual = lastProd?.oee_pct || 0;
      if (k.indicador === 'OTIF Entregas') k.actual = 93.5 + Math.random() * 3;
      if (k.indicador === 'NPS Cliente') k.actual = 68 + Math.round(Math.random() * 8);
      if (k.indicador === 'Rotación Inventario') k.actual = lastInv?.rotacion || 0;
      if (k.indicador === 'First Pass Yield') k.actual = 96.2 + Math.random() * 2;
      if (k.indicador === 'Employee Satisfaction') k.actual = 78 + Math.round(Math.random() * 6);
      k.cumplimiento_pct = k.unidad === '%' || k.unidad === 'pts' ? Math.min(100, (k.actual / k.meta) * 100) : Math.min(100, (k.actual / k.meta) * 100);
    });

    d.catalogo_datos.forEach(c => {
      if (c.dataset === 'fact_ventas') c.registros = d.fact_ventas.length;
      if (c.dataset === 'fact_produccion') c.registros = d.fact_produccion.length;
      if (c.dataset === 'predicciones_ia') c.registros = d.analisis_predictivo.length;
    });

    d.etl_jobs.forEach(e => {
      if (e.estatus === 'en_ejecucion') e.duracion_seg = Math.round((Date.now() % 120000) / 1000);
    });

    d.alertas = [];
    d.etl_jobs.filter(e => e.estatus === 'error').forEach(e => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'ETL', referencia: e.id, mensaje: `${e.nombre}: ${e.error_msg || 'Error'}`, severidad: 'alta', ...this._meta() });
    });
    d.streams_tiempo_real.filter(s => s.estatus === 'alerta').forEach(s => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Tiempo Real', referencia: s.id, mensaje: `${s.fuente} — ${s.metrica} = ${s.valor}`, severidad: 'media', ...this._meta() });
    });
    d.kpis_corporativos.filter(k => k.cumplimiento_pct < 85).forEach(k => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'KPI', referencia: k.id, mensaje: `${k.indicador} bajo meta (${k.actual} vs ${k.meta})`, severidad: 'media', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data, k = d.kpis_corporativos;
    const etlOk = d.etl_jobs.filter(e => e.estatus === 'completado').length;
    const etlTotal = d.etl_jobs.length;
    const ventasMes = d.fact_ventas.filter(v => v.periodo === d.meta.months[11]).reduce((s, v) => s + v.ingreso, 0);
    return {
      revenue_growth: k.find(x => x.indicador === 'Revenue Growth')?.actual || 0,
      ebitda_margin: k.find(x => x.indicador === 'EBITDA Margin')?.actual || 0,
      oee_planta: k.find(x => x.indicador === 'OEE Planta')?.actual || 0,
      otif: k.find(x => x.indicador === 'OTIF Entregas')?.actual || 0,
      nps: k.find(x => x.indicador === 'NPS Cliente')?.actual || 0,
      ventas_mes: ventasMes,
      etl_ok_pct: etlTotal ? Math.round(etlOk / etlTotal * 1000) / 10 : 0,
      datasets_certificados: d.catalogo_datos.filter(c => c.estatus === 'certificado').length,
      dashboards_activos: d.dashboards_modulo.filter(x => x.estatus === 'activo').length,
      alertas_activas: d.alertas.length,
      registros_dwh: d.fact_ventas.length + d.fact_produccion.length + d.fact_finanzas.length + d.fact_inventario.length
    };
  },

  getTendenciaVentas() {
    return this.data.meta.months.map(m => {
      const rows = this.data.fact_ventas.filter(v => v.periodo === m);
      return { periodo: m, ingreso: rows.reduce((s, v) => s + v.ingreso, 0), unidades: rows.reduce((s, v) => s + v.unidades, 0), margen: rows.length ? rows.reduce((s, v) => s + v.margen_pct, 0) / rows.length : 0 };
    });
  },

  getTendenciaFinanzas() {
    return this.data.fact_finanzas.map(f => ({ periodo: f.periodo, ingresos: f.ingresos, ebitda: f.ebitda, utilidad: f.utilidad_neta }));
  },

  getEtlStatus() {
    return this.data.etl_jobs.map(e => ({
      id: e.id, nombre: e.nombre, estatus: e.estatus, progreso_pct: e.estatus === 'completado' ? 100 : e.estatus === 'en_ejecucion' ? Math.min(95, 20 + Math.round(e.duracion_seg / 3)) : e.estatus === 'error' ? 0 : 0,
      ultima_ejecucion: e.ultima_ejecucion, registros: e.registros
    }));
  },

  getExecutive360() {
    const k = this.getKpis();
    const tend = this.getTendenciaVentas();
    const mod = this.data.dashboards_modulo.filter(d => d.estatus === 'activo');
    return { kpis: k, tendencia: tend, modulos: mod, areas: this.data.dim_area, alertas: this.data.alertas.slice(0, 5) };
  },

  ejecutarEtl(id) {
    if (!this.can('etl') && !this.can('modelar')) return { error: 'Sin permiso ETL' };
    const job = this.data.etl_jobs.find(e => e.id === id);
    if (!job) return { error: 'ETL no encontrado' };
    job.estatus = 'en_ejecucion';
    job.ultima_ejecucion = this._ts();
    job.duracion_seg = 0;
    this.log('etl_jobs', id, 'ejecutar', job.nombre);
    if (window.IntelligenceSync) IntelligenceSync.onEtlJob(job);
    setTimeout(() => {
      job.estatus = 'completado';
      job.duracion_seg = 45 + Math.round(Math.random() * 120);
      job.registros = job.registros || Math.round(100 + Math.random() * 500);
      job.error_msg = null;
      this._recalcAll();
    }, 800);
    return { ok: true, id };
  },

  crearReporteSelfService(obj) {
    if (!this.can('self_service') && !this.can('reportes')) return { error: 'Sin permiso self-service' };
    const id = this._uid('SS');
    const row = { id, nombre: obj.nombre || 'Nuevo Reporte', creador: this.CURRENT_USER.nombre, campos: obj.campos || [], visualizacion: obj.visualizacion || 'bar', compartido: false, estatus: 'borrador', ...this._meta({ estatus: 'borrador' }) };
    this.data.self_service.unshift(row);
    this.log('self_service', id, 'crear', row.nombre);
    if (window.IntelligenceSync) IntelligenceSync.onSelfServiceReport(row);
    this._save();
    return { ok: true, id };
  },

  sync() {
    if (window.IntelligenceSync) {
      IntelligenceSync.recalcFromErp();
      return { ok: true };
    }
    this._recalcAll();
    return { ok: true, offline: true };
  }
};

window.BiData = BiData;