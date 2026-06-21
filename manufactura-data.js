/**
 * MANUFACTURA DATA V21 — ERP Eben Ezer Aviation
 * Manufactura Avanzada · El Sabor Norteño · Jun 2025 – May 2026 · IndustrialSync
 */
const ManufacturaData = {
  STORAGE_KEY: 'eea-manufactura-v21',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-MF-001', nombre: 'Ing. Roberto Vega', rol: 'gerente_planta', ip: '192.168.1.88', sesion: 'SES-MF-' + Date.now() },

  ROLES: {
    ingeniero: { label: 'Ingeniero de Manufactura', permisos: ['ver', 'exportar', 'disenar', 'bom', 'eco', 'procesos'] },
    supervisor: { label: 'Supervisor de Piso', permisos: ['ver', 'exportar', 'operar', 'ordenes', 'wip', 'calidad', 'reportar'] },
    planner: { label: 'Planner MRP', permisos: ['ver', 'exportar', 'planear', 'ordenes', 'materiales', 'capacidad'] },
    gerente_planta: { label: 'Gerente de Planta', permisos: ['crear', 'editar', 'aprobar', 'autorizar', 'ver', 'exportar', 'planear', 'operar', 'eco', 'configurar', 'kpis'] },
    auditor: { label: 'Auditor Manufactura', permisos: ['ver', 'exportar', 'auditar', 'trazabilidad'] }
  },

  LINEAS: ['Línea Sashimi IQF', 'Línea Salsa Premium', 'Línea Empanizado', 'Línea Masa y Repostería', 'Línea Envasado MAP', 'Línea Catering Batch'],
  ESTACIONES: ['Recepción MP', 'Preparación', 'Cocción / Proceso', 'Enfriamiento IQF', 'Empaque MAP', 'Etiquetado GS1', 'Liberación QA'],
  ECO_ESTADOS: ['borrador', 'analisis_impacto', 'ingenieria', 'calidad', 'produccion', 'aprobado', 'implementado', 'rechazado'],

  MENUS: [
    { id: 'dashboard', label: 'Dashboard Manufactura', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'producto', label: 'Productos', icon: 'package', group: 'Ingeniería' },
    { id: 'procesos', label: 'Procesos', icon: 'workflow', group: 'Ingeniería' },
    { id: 'bom', label: 'BOM Multinivel', icon: 'git-branch', group: 'Ingeniería' },
    { id: 'planeacion', label: 'Planeación MRP', icon: 'calendar-range', group: 'Planificación' },
    { id: 'piso', label: 'Piso de Producción', icon: 'factory', group: 'Operación' },
    { id: 'automatizacion', label: 'Automatización', icon: 'cpu', group: 'Operación' },
    { id: 'ordenes', label: 'Órdenes de Fabricación', icon: 'clipboard-list', group: 'Operación' },
    { id: 'calidad', label: 'Calidad en Línea', icon: 'badge-check', group: 'Calidad' },
    { id: 'materiales', label: 'Materiales', icon: 'boxes', group: 'Suministro' },
    { id: 'capacidad', label: 'Capacidad', icon: 'gauge', group: 'Planificación' },
    { id: 'mantenimiento', label: 'Mantenimiento', icon: 'wrench', group: 'Planta' },
    { id: 'calidad-ingenieria', label: 'Calidad Ingeniería', icon: 'ruler', group: 'Calidad' },
    { id: 'trazabilidad', label: 'Trazabilidad', icon: 'scan-barcode', group: 'Calidad' },
    { id: 'costos', label: 'Costos', icon: 'calculator', group: 'Finanzas' },
    { id: 'seguridad', label: 'Seguridad Industrial', icon: 'hard-hat', group: 'Planta' },
    { id: 'kpis', label: 'KPI Manufactura', icon: 'bar-chart-2', group: 'BI' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'ia', label: 'IA Predictiva', icon: 'sparkles', group: 'BI' },
    { id: 'eco', label: 'ECO / Cambios', icon: 'git-pull-request', group: 'Ingeniería' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'scada', label: 'SCADA / IoT', icon: 'radio', group: 'Automatización' },
    { id: 'robots', label: 'Robots / Cobots', icon: 'bot', group: 'Automatización' },
    { id: 'integracion', label: 'Integración', icon: 'plug', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.manufactura || this._generateSeed();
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Manufactura', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.linea && f.linea !== 'Todos' && r.linea !== f.linea) return false;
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
    const responsables = ['Ing. Roberto Vega', 'Ing. Patricia Solís', 'Sup. Marco Delgado', 'Planner Ana Ruiz', 'Téc. IoT Luis Herrera'];
    const lineas = this.LINEAS;

    const productos = [
      { id: 'PRD-MF-001', sku: 'SN-SASH-001', nombre: 'Sashimi Mix Premium IQF', familia: 'Mariscos', uom: 'kg', costo_std: 285, lead_time_dias: 2, linea: lineas[0], estatus: 'activo', ...this._meta() },
      { id: 'PRD-MF-002', sku: 'SN-SALSA-010', nombre: 'Salsa Norteña Especial', familia: 'Salsas', uom: 'L', costo_std: 42, lead_time_dias: 1, linea: lineas[1], estatus: 'activo', ...this._meta() },
      { id: 'PRD-MF-003', sku: 'SN-EMP-020', nombre: 'Empanizado Panko Crispy', familia: 'Proteínas', uom: 'kg', costo_std: 118, lead_time_dias: 1, linea: lineas[2], estatus: 'activo', ...this._meta() },
      { id: 'PRD-MF-004', sku: 'SN-MASA-030', nombre: 'Masa Premium Repostería', familia: 'Masa', uom: 'kg', costo_std: 38, lead_time_dias: 1, linea: lineas[3], estatus: 'activo', ...this._meta() },
      { id: 'PRD-MF-005', sku: 'SN-RAMEN-040', nombre: 'Ramen Base Concentrado', familia: 'Caldo', uom: 'L', costo_std: 55, lead_time_dias: 2, linea: lineas[1], estatus: 'activo', ...this._meta() },
      { id: 'PRD-MF-006', sku: 'SN-CAT-150', nombre: 'Kit Banquete 150 pax', familia: 'Catering', uom: 'kit', costo_std: 18500, lead_time_dias: 3, linea: lineas[5], estatus: 'activo', ...this._meta() },
      { id: 'PRD-MF-007', sku: 'SN-MAP-050', nombre: 'Empaque MAP Atún', familia: 'Envasado', uom: 'paq', costo_std: 22, lead_time_dias: 1, linea: lineas[4], estatus: 'activo', ...this._meta() }
    ];

    const bom_multinivel = [
      { id: 'BOM-001', producto_id: 'PRD-MF-001', producto: 'Sashimi Mix Premium IQF', nivel: 0, componente: 'Sashimi Mix Premium IQF', sku: 'SN-SASH-001', cantidad: 1, uom: 'kg', tipo: 'PT', padre_id: null, ...this._meta() },
      { id: 'BOM-001-1', producto_id: 'PRD-MF-001', producto: 'Sashimi Mix Premium IQF', nivel: 1, componente: 'Atún sashimi grade A', sku: 'MP-ATUN-01', cantidad: 0.55, uom: 'kg', tipo: 'MP', padre_id: 'BOM-001', ...this._meta() },
      { id: 'BOM-001-2', producto_id: 'PRD-MF-001', producto: 'Sashimi Mix Premium IQF', nivel: 1, componente: 'Salmón noruego', sku: 'MP-SALM-02', cantidad: 0.30, uom: 'kg', tipo: 'MP', padre_id: 'BOM-001', ...this._meta() },
      { id: 'BOM-001-3', producto_id: 'PRD-MF-001', producto: 'Sashimi Mix Premium IQF', nivel: 1, componente: 'Salsa ponzu base', sku: 'SN-SALSA-010', cantidad: 0.08, uom: 'L', tipo: 'SF', padre_id: 'BOM-001', ...this._meta() },
      { id: 'BOM-001-4', producto_id: 'PRD-MF-001', producto: 'Sashimi Mix Premium IQF', nivel: 1, componente: 'Film IQF', sku: 'INS-FILM-09', cantidad: 0.02, uom: 'kg', tipo: 'INS', padre_id: 'BOM-001', ...this._meta() },
      { id: 'BOM-002', producto_id: 'PRD-MF-002', producto: 'Salsa Norteña Especial', nivel: 0, componente: 'Salsa Norteña Especial', sku: 'SN-SALSA-010', cantidad: 1, uom: 'L', tipo: 'PT', padre_id: null, ...this._meta() },
      { id: 'BOM-002-1', producto_id: 'PRD-MF-002', producto: 'Salsa Norteña Especial', nivel: 1, componente: 'Chile serrano molido', sku: 'MP-CHILE-11', cantidad: 0.12, uom: 'kg', tipo: 'MP', padre_id: 'BOM-002', ...this._meta() },
      { id: 'BOM-002-2', producto_id: 'PRD-MF-002', producto: 'Salsa Norteña Especial', nivel: 1, componente: 'Tomate deshidratado', sku: 'MP-TOM-12', cantidad: 0.35, uom: 'kg', tipo: 'MP', padre_id: 'BOM-002', ...this._meta() },
      { id: 'BOM-002-3', producto_id: 'PRD-MF-002', producto: 'Salsa Norteña Especial', nivel: 1, componente: 'Vinagre de arroz', sku: 'MP-VIN-13', cantidad: 0.08, uom: 'L', tipo: 'MP', padre_id: 'BOM-002', ...this._meta() },
      { id: 'BOM-003', producto_id: 'PRD-MF-003', producto: 'Empanizado Panko Crispy', nivel: 0, componente: 'Empanizado Panko Crispy', sku: 'SN-EMP-020', cantidad: 1, uom: 'kg', tipo: 'PT', padre_id: null, ...this._meta() },
      { id: 'BOM-003-1', producto_id: 'PRD-MF-003', producto: 'Empanizado Panko Crispy', nivel: 1, componente: 'Pechuga de pollo', sku: 'MP-POL-20', cantidad: 0.72, uom: 'kg', tipo: 'MP', padre_id: 'BOM-003', ...this._meta() },
      { id: 'BOM-003-2', producto_id: 'PRD-MF-003', producto: 'Empanizado Panko Crispy', nivel: 1, componente: 'Harina panko', sku: 'MP-PANKO-21', cantidad: 0.18, uom: 'kg', tipo: 'MP', padre_id: 'BOM-003', ...this._meta() },
      { id: 'BOM-003-3', producto_id: 'PRD-MF-003', producto: 'Empanizado Panko Crispy', nivel: 1, componente: 'Aceite freído', sku: 'MP-ACE-22', cantidad: 0.10, uom: 'L', tipo: 'MP', padre_id: 'BOM-003', ...this._meta() },
      { id: 'BOM-006', producto_id: 'PRD-MF-006', producto: 'Kit Banquete 150 pax', nivel: 0, componente: 'Kit Banquete 150 pax', sku: 'SN-CAT-150', cantidad: 1, uom: 'kit', tipo: 'PT', padre_id: null, ...this._meta() },
      { id: 'BOM-006-1', producto_id: 'PRD-MF-006', producto: 'Kit Banquete 150 pax', nivel: 1, componente: 'Sashimi Mix Premium IQF', sku: 'SN-SASH-001', cantidad: 45, uom: 'kg', tipo: 'SF', padre_id: 'BOM-006', ...this._meta() },
      { id: 'BOM-006-2', producto_id: 'PRD-MF-006', producto: 'Kit Banquete 150 pax', nivel: 1, componente: 'Empanizado Panko Crispy', sku: 'SN-EMP-020', cantidad: 60, uom: 'kg', tipo: 'SF', padre_id: 'BOM-006', ...this._meta() },
      { id: 'BOM-006-3', producto_id: 'PRD-MF-006', producto: 'Kit Banquete 150 pax', nivel: 1, componente: 'Salsa Norteña Especial', sku: 'SN-SALSA-010', cantidad: 25, uom: 'L', tipo: 'SF', padre_id: 'BOM-006', ...this._meta() }
    ];

    const procesos_manufactura = [
      { id: 'PRC-MF-001', codigo: 'RUT-SASH-01', nombre: 'Ruta Sashimi IQF', linea: lineas[0], version: '2.4', estaciones: 6, tiempo_ciclo_min: 18, oee_objetivo: 82, estatus: 'activo', ...this._meta() },
      { id: 'PRC-MF-002', codigo: 'RUT-SALSA-01', nombre: 'Ruta Salsa Premium', linea: lineas[1], version: '1.8', estaciones: 4, tiempo_ciclo_min: 12, oee_objetivo: 85, estatus: 'activo', ...this._meta() },
      { id: 'PRC-MF-003', codigo: 'RUT-EMP-01', nombre: 'Ruta Empanizado', linea: lineas[2], version: '3.1', estaciones: 5, tiempo_ciclo_min: 14, oee_objetivo: 80, estatus: 'activo', ...this._meta() },
      { id: 'PRC-MF-004', codigo: 'RUT-MASA-01', nombre: 'Ruta Masa Repostería', linea: lineas[3], version: '1.2', estaciones: 3, tiempo_ciclo_min: 22, oee_objetivo: 78, estatus: 'activo', ...this._meta() },
      { id: 'PRC-MF-005', codigo: 'RUT-MAP-01', nombre: 'Ruta Envasado MAP', linea: lineas[4], version: '2.0', estaciones: 4, tiempo_ciclo_min: 8, oee_objetivo: 88, estatus: 'activo', ...this._meta() },
      { id: 'PRC-MF-006', codigo: 'RUT-CAT-01', nombre: 'Ruta Catering Batch', linea: lineas[5], version: '1.5', estaciones: 7, tiempo_ciclo_min: 45, oee_objetivo: 75, estatus: 'activo', ...this._meta() }
    ];

    const ordenes_manufactura = [];
    const wip = [];
    const lotes_serializacion = [];
    const costos = [];
    let ofN = 1, wipN = 1, lotN = 1, cosN = 1;

    months.forEach((m, mi) => {
      productos.forEach((p, pi) => {
        if (pi > 2 && mi % 2 !== 0) return;
        const ofId = `OF-${String(ofN++).padStart(5, '0')}`;
        const qtyPlan = Math.round(80 + Math.random() * 420);
        const qtyReal = Math.round(qtyPlan * (0.82 + Math.random() * 0.16));
        const scrap = Math.round(qtyPlan * (0.01 + Math.random() * 0.04));
        const est = mi < 9 ? (mi < 7 ? 'cerrada' : 'en_proceso') : (mi === 11 && pi % 2 === 0 ? 'liberada' : 'planificada');
        ordenes_manufactura.push({
          id: ofId, producto_id: p.id, producto: p.nombre, sku: p.sku, linea: p.linea,
          fecha_inicio: m + '-' + String(3 + (pi % 20)).padStart(2, '0'),
          fecha_fin: est === 'cerrada' ? m + '-' + String(18 + (pi % 10)).padStart(2, '0') : null,
          periodo: m, cantidad_plan: qtyPlan, cantidad_real: est === 'planificada' ? 0 : qtyReal,
          scrap_qty: est === 'planificada' ? 0 : scrap, prioridad: pi % 3 === 0 ? 'alta' : 'normal',
          responsable: responsables[pi % responsables.length], estatus: est,
          disponibilidad_pct: 0, rendimiento_pct: 0, calidad_pct: 0, oee_pct: 0,
          eficiencia_linea_pct: 0, ...this._meta({ estatus: est })
        });

        if (est === 'en_proceso' || est === 'liberada') {
          const wipId = `WIP-${String(wipN++).padStart(4, '0')}`;
          wip.push({
            id: wipId, of_id: ofId, producto: p.nombre, linea: p.linea,
            estacion: this.ESTACIONES[(pi + mi) % this.ESTACIONES.length],
            cantidad: Math.round(qtyReal * 0.35), tiempo_espera_min: Math.round(5 + Math.random() * 45),
            estatus: 'en_proceso', ...this._meta({ estatus: 'en_proceso' })
          });
        }

        const lotId = `LOT-${m.replace('-', '')}-${String(lotN++).padStart(3, '0')}`;
        lotes_serializacion.push({
          id: lotId, of_id: ofId, producto: p.nombre, serial: `SN${m.replace('-', '')}${String(lotN).padStart(4, '0')}`,
          fecha: m + '-15', periodo: m, cantidad: qtyReal, trazabilidad_ok: mi < 10,
          gs1: `7501234${String(lotN).padStart(6, '0')}`, estatus: est === 'cerrada' ? 'liberado' : 'en_proceso',
          ...this._meta({ estatus: est === 'cerrada' ? 'liberado' : 'en_proceso' })
        });

        if (mi % 2 === 0) {
          const costoVar = qtyReal * p.costo_std * (0.92 + Math.random() * 0.12);
          costos.push({
            id: `CST-${String(cosN++).padStart(4, '0')}`, of_id: ofId, producto: p.nombre, periodo: m,
            costo_std: Math.round(qtyPlan * p.costo_std), costo_real: Math.round(costoVar),
            variacion_pct: 0, scrap_costo: Math.round(scrap * p.costo_std * 0.6),
            linea: p.linea, estatus: 'calculado', ...this._meta()
          });
        }
      });
    });

    const plc_sensores = [];
    let senN = 1;
    const sensorTipos = [
      { tag: 'TEMP-IQF-01', unidad: '°C', min: -22, max: -18, linea: lineas[0] },
      { tag: 'TEMP-SALSA-01', unidad: '°C', min: 82, max: 92, linea: lineas[1] },
      { tag: 'PRES-MAP-01', unidad: 'mbar', min: 180, max: 220, linea: lineas[4] },
      { tag: 'VEL-EMP-01', unidad: 'm/min', min: 8, max: 14, linea: lineas[2] },
      { tag: 'HUM-ALM-01', unidad: '%RH', min: 40, max: 65, linea: 'Almacén MP' },
      { tag: 'O2-MAP-01', unidad: '%', min: 0.5, max: 2.0, linea: lineas[4] },
      { tag: 'VIB-COBOT-01', unidad: 'mm/s', min: 0, max: 4.5, linea: lineas[2] },
      { tag: 'FLOW-SALSA-01', unidad: 'L/min', min: 12, max: 28, linea: lineas[1] }
    ];
    months.forEach((m, mi) => {
      sensorTipos.forEach((s, si) => {
        if (si > 4 && mi % 2 !== 0) return;
        const valor = s.min + Math.random() * (s.max - s.min);
        const fuera = valor < s.min || valor > s.max;
        plc_sensores.push({
          id: `SEN-${String(senN++).padStart(4, '0')}`, tag: s.tag, linea: s.linea,
          valor: Math.round(valor * 100) / 100, unidad: s.unidad, min: s.min, max: s.max,
          timestamp: m + '-15T' + String(8 + si).padStart(2, '0') + ':30:00', periodo: m,
          fuera_rango: fuera, estatus: fuera ? 'alarma' : 'normal', protocolo: 'OPC-UA',
          ...this._meta({ estatus: fuera ? 'alarma' : 'normal' })
        });
      });
    });

    const robots = [
      { id: 'ROB-001', nombre: 'Cobot Empanizado UR5e', linea: lineas[2], tipo: 'cobot', tareas: 'Colocación bandeja / pick&place', uptime_pct: 94, ciclos_dia: 1240, estatus: 'operativo', ...this._meta() },
      { id: 'ROB-002', nombre: 'Brazo Paletizado KUKA', linea: lineas[4], tipo: 'industrial', tareas: 'Paletizado cajas MAP', uptime_pct: 91, ciclos_dia: 680, estatus: 'operativo', ...this._meta() },
      { id: 'ROB-003', nombre: 'AGV Almacén MP', linea: 'Logística interna', tipo: 'agv', tareas: 'Abastecimiento líneas', uptime_pct: 88, ciclos_dia: 96, estatus: 'operativo', ...this._meta() },
      { id: 'ROB-004', nombre: 'Visión QC Sashimi', linea: lineas[0], tipo: 'vision', tareas: 'Inspección color / porción', uptime_pct: 96, ciclos_dia: 2100, estatus: 'operativo', ...this._meta() },
      { id: 'ROB-005', nombre: 'Cobot Etiquetado GS1', linea: lineas[4], tipo: 'cobot', tareas: 'Aplicación etiqueta GS1', uptime_pct: 72, ciclos_dia: 890, estatus: 'mantenimiento', ...this._meta({ estatus: 'mantenimiento' }) }
    ];

    const eco_cambios = [
      { id: 'ECO-001', titulo: 'Cambio film IQF biodegradable', producto: 'Sashimi Mix Premium IQF', tipo: 'material', impacto: 'medio', solicitante: 'Ing. Patricia Solís', fecha: '2026-02-10', workflow_paso: 6, estatus: 'implementado', ...this._meta({ estatus: 'implementado' }) },
      { id: 'ECO-002', titulo: 'Ajuste temperatura cocción salsa', producto: 'Salsa Norteña Especial', tipo: 'proceso', impacto: 'alto', solicitante: 'Sup. Marco Delgado', fecha: '2026-03-22', workflow_paso: 4, estatus: 'calidad', ...this._meta({ estatus: 'calidad' }) },
      { id: 'ECO-003', titulo: 'Nuevo proveedor panko importado', producto: 'Empanizado Panko Crispy', tipo: 'proveedor', impacto: 'medio', solicitante: 'Planner Ana Ruiz', fecha: '2026-04-05', workflow_paso: 2, estatus: 'analisis_impacto', ...this._meta({ estatus: 'analisis_impacto' }) },
      { id: 'ECO-004', titulo: 'Rediseño kit banquete 150 pax', producto: 'Kit Banquete 150 pax', tipo: 'diseno', impacto: 'alto', solicitante: 'Ing. Roberto Vega', fecha: '2026-05-18', workflow_paso: 1, estatus: 'borrador', ...this._meta({ estatus: 'borrador' }) },
      { id: 'ECO-005', titulo: 'Upgrade cobot etiquetado GS1', producto: 'Empaque MAP Atún', tipo: 'automatizacion', impacto: 'bajo', solicitante: 'Téc. IoT Luis Herrera', fecha: '2026-01-08', workflow_paso: 7, estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) }
    ];

    const planeacion_mrp = months.map((m, mi) => ({
      id: `MRP-${m}`, periodo: m, demanda_forecast: Math.round(1200 + mi * 85 + Math.random() * 200),
      capacidad_disponible: Math.round(1400 + mi * 40), ordenes_sugeridas: 4 + (mi % 3),
      faltantes_mp: mi % 4 === 0 ? 2 : 0, estatus: mi < 11 ? 'cerrado' : 'abierto',
      ...this._meta({ estatus: mi < 11 ? 'cerrado' : 'abierto' })
    }));

    const materiales_mp = [
      { id: 'MP-ATUN-01', nombre: 'Atún sashimi grade A', categoria: 'Mariscos', stock: 420, min: 200, uom: 'kg', costo: 320, estatus: 'activo', ...this._meta() },
      { id: 'MP-SALM-02', nombre: 'Salmón noruego', categoria: 'Mariscos', stock: 280, min: 150, uom: 'kg', costo: 410, estatus: 'activo', ...this._meta() },
      { id: 'MP-CHILE-11', nombre: 'Chile serrano molido', categoria: 'Especias', stock: 95, min: 80, uom: 'kg', costo: 45, estatus: 'activo', ...this._meta() },
      { id: 'MP-PANKO-21', nombre: 'Harina panko', categoria: 'Harinas', stock: 62, min: 100, uom: 'kg', costo: 38, estatus: 'critico', ...this._meta({ estatus: 'critico' }) },
      { id: 'INS-FILM-09', nombre: 'Film IQF', categoria: 'Empaque', stock: 540, min: 200, uom: 'rollo', costo: 12, estatus: 'activo', ...this._meta() }
    ];

    const capacidad_lineas = lineas.map((l, i) => ({
      id: `CAP-${i + 1}`, linea: l, turnos: 2, horas_turno: 10, capacidad_hr: 45 + i * 8,
      utilizacion_pct: 0, cuello_botella: false, estatus: 'activo', ...this._meta()
    }));

    const mantenimiento_ordenes = [
      { id: 'MNT-001', activo: 'Túnel IQF #2', tipo: 'preventivo', fecha: '2026-05-10', duracion_hrs: 4, tecnico: 'Mtto. Carlos Ruiz', estatus: 'programado', ...this._meta({ estatus: 'programado' }) },
      { id: 'MNT-002', activo: 'Cobot Etiquetado GS1', tipo: 'correctivo', fecha: '2026-05-28', duracion_hrs: 6, tecnico: 'Mtto. Carlos Ruiz', estatus: 'en_curso', ...this._meta({ estatus: 'en_curso' }) },
      { id: 'MNT-003', activo: 'Bomba salsa premium', tipo: 'preventivo', fecha: '2026-04-15', duracion_hrs: 2, tecnico: 'Mtto. Elena Paz', estatus: 'cerrado', ...this._meta({ estatus: 'cerrado' }) }
    ];

    const calidad_linea = [];
    let qcN = 1;
    months.forEach((m, mi) => {
      if (mi % 2 !== 0) return;
      lineas.slice(0, 4).forEach((l, li) => {
        calidad_linea.push({
          id: `QC-${String(qcN++).padStart(4, '0')}`, linea: l, fecha: m + '-12', periodo: m,
          fpy_pct: 94 + Math.round(Math.random() * 5), defectos: Math.round(Math.random() * 8),
          tipo_defecto: ['Porción', 'Temperatura', 'Etiqueta', 'Empaque'][li % 4],
          estatus: 'registrado', ...this._meta()
        });
      });
    });

    const calidad_ingenieria = [
      { id: 'PPAP-001', producto: 'Sashimi Mix Premium IQF', fase: 'PPAP Nivel 3', resultado: 'aprobado', fecha: '2025-11-20', estatus: 'vigente', ...this._meta() },
      { id: 'PPAP-002', producto: 'Empanizado Panko Crispy', fase: 'PPAP Nivel 2', resultado: 'condicionado', fecha: '2026-03-05', estatus: 'revision', ...this._meta({ estatus: 'revision' }) },
      { id: 'FMEA-001', producto: 'Salsa Norteña Especial', fase: 'FMEA Proceso', resultado: 'RPN 128', fecha: '2026-01-15', estatus: 'vigente', ...this._meta() }
    ];

    const seguridad_eventos = [
      { id: 'SEG-001', tipo: 'Casi accidente', area: lineas[2], fecha: '2026-02-18', severidad: 'media', descripcion: 'Resbalón zona lavado empanizado', estatus: 'cerrado', ...this._meta({ estatus: 'cerrado' }) },
      { id: 'SEG-002', tipo: 'EPP', area: lineas[0], fecha: '2026-04-02', severidad: 'baja', descripcion: 'Guante dañado operador IQF', estatus: 'cerrado', ...this._meta({ estatus: 'cerrado' }) }
    ];

    const metas_manufactura = [
      { id: 'META-MF-001', indicador: 'OEE Planta', meta: 80, actual: 0, unidad: '%', periodo: '2026-05', estatus: 'activa', ...this._meta() },
      { id: 'META-MF-002', indicador: 'Scrap Rate', meta: 2.5, actual: 0, unidad: '%', periodo: '2026-05', estatus: 'activa', ...this._meta() },
      { id: 'META-MF-003', indicador: 'OTIF Órdenes', meta: 95, actual: 0, unidad: '%', periodo: '2026-05', estatus: 'activa', ...this._meta() },
      { id: 'META-MF-004', indicador: 'Eficiencia Línea', meta: 88, actual: 0, unidad: '%', periodo: '2026-05', estatus: 'activa', ...this._meta() },
      { id: 'META-MF-005', indicador: 'FPY Calidad', meta: 97, actual: 0, unidad: '%', periodo: '2026-05', estatus: 'activa', ...this._meta() }
    ];

    const predicciones_ia = months.slice(-6).map((m, i) => ({
      id: `IA-${i + 1}`, periodo: m, modelo: 'OEE Forecast LSTM',
      prediccion_oee: 78 + Math.round(Math.random() * 8),
      prediccion_scrap: 1.8 + Math.random() * 1.2,
      confianza_pct: 82 + Math.round(Math.random() * 12),
      recomendacion: ['Ajustar turno IQF', 'Revisar stock panko', 'Programar PM túnel IQF', 'Optimizar batch catering'][i % 4],
      estatus: 'activo', ...this._meta()
    }));

    const configuracion = {
      id: 'CFG-MF-001', empresa: 'Planta Manufactura El Sabor Norteño', sucursal: 'Culiacán, Sinaloa',
      meta_oee: 80, meta_scrap: 2.5, meta_otif: 95, meta_fpy: 97,
      turnos: 2, horas_turno: 10, protocolo_scada: 'OPC-UA / MQTT',
      integraciones: { industrial_sync: true, inventarios: true, compras: true, calidad: true, mantenimiento: true, scada: true, mes: true },
      lineas_activas: lineas,
      ...this._meta()
    };

    return {
      productos, bom_multinivel, procesos_manufactura, ordenes_manufactura, plc_sensores, robots,
      eco_cambios, lotes_serializacion, wip, costos, planeacion_mrp, materiales_mp, capacidad_lineas,
      mantenimiento_ordenes, calidad_linea, calidad_ingenieria, seguridad_eventos, metas_manufactura,
      predicciones_ia, cuellos_botella: [], kpis_linea: [], alertas: [],
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'manufactura', registro_id: '—', accion: 'inicializar', detalle: 'Seed V21 Manufactura — 12 meses · IndustrialSync activo' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Manufactura', accion: 'inicializar', entidad: 'sistema', detalle: 'Planta avanzada El Sabor Norteño · SCADA · Robots · ECO' }],
      configuracion,
      meta: { months, empresa: 'Planta Manufactura El Sabor Norteño', sucursal: 'Culiacán', version: 'V21', lineas }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    d.ordenes_manufactura.forEach(of => {
      const plan = of.cantidad_plan || 1;
      const real = of.cantidad_real || 0;
      const scrap = of.scrap_qty || 0;
      const disp = of.estatus === 'planificada' ? 0 : 82 + Math.round(Math.random() * 14);
      const rend = real > 0 ? Math.min(100, (real / plan) * 100) : 0;
      const cal = real > 0 ? Math.max(0, ((real - scrap) / real) * 100) : 0;
      of.disponibilidad_pct = disp;
      of.rendimiento_pct = Math.round(rend * 10) / 10;
      of.calidad_pct = Math.round(cal * 10) / 10;
      of.oee_pct = Math.round((disp / 100) * (rend / 100) * (cal / 100) * 1000) / 10;
      of.eficiencia_linea_pct = Math.round(rend * 0.95 * 10) / 10;
      of.scrap_pct = real > 0 ? Math.round((scrap / (real + scrap)) * 1000) / 10 : 0;
    });

    d.costos.forEach(c => {
      c.variacion_pct = c.costo_std ? Math.round(((c.costo_real - c.costo_std) / c.costo_std) * 1000) / 10 : 0;
    });

    d.capacidad_lineas.forEach(cap => {
      const ofs = d.ordenes_manufactura.filter(o => o.linea === cap.linea && o.periodo === '2026-05');
      const prod = ofs.reduce((s, o) => s + (o.cantidad_real || 0), 0);
      const teorica = cap.capacidad_hr * cap.turnos * cap.horas_turno * 22;
      cap.utilizacion_pct = teorica ? Math.min(100, Math.round((prod / teorica) * 1000) / 10) : 0;
      cap.cuello_botella = cap.utilizacion_pct >= 85;
    });

    d.cuellos_botella = d.capacidad_lineas.filter(c => c.cuello_botella).map(c => ({
      id: this._uid('CB'), linea: c.linea, utilizacion_pct: c.utilizacion_pct,
      estacion_critica: d.wip.filter(w => w.linea === c.linea).sort((a, b) => b.tiempo_espera_min - a.tiempo_espera_min)[0]?.estacion || 'Proceso',
      tiempo_espera_min: d.wip.filter(w => w.linea === c.linea).reduce((s, w) => s + w.tiempo_espera_min, 0),
      severidad: c.utilizacion_pct >= 92 ? 'alta' : 'media', ...this._meta()
    }));

    d.kpis_linea = this.LINEAS.map(linea => {
      const ofs = d.ordenes_manufactura.filter(o => o.linea === linea && o.estatus !== 'planificada');
      const oee = ofs.length ? ofs.reduce((s, o) => s + o.oee_pct, 0) / ofs.length : 0;
      const efic = ofs.length ? ofs.reduce((s, o) => s + o.eficiencia_linea_pct, 0) / ofs.length : 0;
      const scrap = ofs.length ? ofs.reduce((s, o) => s + o.scrap_pct, 0) / ofs.length : 0;
      return { linea, oee_pct: Math.round(oee * 10) / 10, eficiencia_pct: Math.round(efic * 10) / 10, scrap_pct: Math.round(scrap * 10) / 10, ordenes: ofs.length };
    });

    const k = this.getKpis();
    d.metas_manufactura.forEach(m => {
      if (m.indicador === 'OEE Planta') m.actual = k.oee_planta;
      if (m.indicador === 'Scrap Rate') m.actual = k.scrap_rate;
      if (m.indicador === 'OTIF Órdenes') m.actual = k.otif;
      if (m.indicador === 'Eficiencia Línea') m.actual = k.eficiencia_linea;
      if (m.indicador === 'FPY Calidad') m.actual = k.fpy;
      m.cumplimiento_pct = m.unidad === '%' && m.indicador === 'Scrap Rate'
        ? (m.actual <= m.meta ? 100 : Math.max(0, 100 - (m.actual - m.meta) * 25))
        : Math.min(100, (m.actual / m.meta) * 100);
    });

    d.materiales_mp.forEach(mp => { mp.estatus = mp.stock < mp.min ? 'critico' : 'activo'; });

    d.alertas = [];
    d.plc_sensores.filter(s => s.fuera_rango || s.estatus === 'alarma').slice(0, 5).forEach(s => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'SCADA', referencia: s.tag, mensaje: `${s.tag} = ${s.valor}${s.unidad} fuera de rango`, severidad: 'alta', ...this._meta() });
    });
    d.cuellos_botella.forEach(cb => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Cuello de Botella', referencia: cb.linea, mensaje: `${cb.linea} — utilización ${cb.utilizacion_pct}%`, severidad: cb.severidad, ...this._meta() });
    });
    d.materiales_mp.filter(m => m.estatus === 'critico').forEach(m => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Material', referencia: m.id, mensaje: `${m.nombre} bajo mínimo (${m.stock} ${m.uom})`, severidad: 'media', ...this._meta() });
    });
    d.eco_cambios.filter(e => e.estatus === 'calidad' || e.estatus === 'analisis_impacto').forEach(e => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'ECO', referencia: e.id, mensaje: `${e.id} pendiente — ${e.titulo}`, severidad: 'media', ...this._meta() });
    });
    d.robots.filter(r => r.uptime_pct < 80).forEach(r => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Robot', referencia: r.id, mensaje: `${r.nombre} uptime ${r.uptime_pct}%`, severidad: 'media', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const ofs = d.ordenes_manufactura.filter(o => o.estatus !== 'planificada');
    const oeePlanta = ofs.length ? ofs.reduce((s, o) => s + o.oee_pct, 0) / ofs.length : 0;
    const eficiencia = ofs.length ? ofs.reduce((s, o) => s + o.eficiencia_linea_pct, 0) / ofs.length : 0;
    const scrapRate = ofs.length ? ofs.reduce((s, o) => s + o.scrap_pct, 0) / ofs.length : 0;
    const cerradas = d.ordenes_manufactura.filter(o => o.estatus === 'cerrada' || o.estatus === 'liberada');
    const otif = cerradas.length ? (cerradas.filter(o => o.cantidad_real >= o.cantidad_plan * 0.95).length / cerradas.length * 100) : 100;
    const fpy = d.calidad_linea.length ? d.calidad_linea.reduce((s, q) => s + q.fpy_pct, 0) / d.calidad_linea.length : 97;
    const ofsMes = d.ordenes_manufactura.filter(o => o.periodo === '2026-05').length;
    const wipActivo = d.wip.filter(w => w.estatus === 'en_proceso').length;
    const alarmasScada = d.plc_sensores.filter(s => s.estatus === 'alarma').length;
    const ecoPendientes = d.eco_cambios.filter(e => !['implementado', 'rechazado', 'aprobado'].includes(e.estatus)).length;

    return {
      oee_planta: Math.round(oeePlanta * 10) / 10, eficiencia_linea: Math.round(eficiencia * 10) / 10,
      scrap_rate: Math.round(scrapRate * 10) / 10, otif: Math.round(otif * 10) / 10, fpy,
      ordenes_mes: ofsMes, wip_activo: wipActivo, cuellos_botella: d.cuellos_botella.length,
      alarmas_scada: alarmasScada, eco_pendientes: ecoPendientes, alertas_activas: d.alertas.length,
      robots_operativos: d.robots.filter(r => r.estatus === 'operativo').length
    };
  },

  getTendenciaOEE() {
    return this.data.meta.months.map(m => {
      const ofs = this.data.ordenes_manufactura.filter(o => o.periodo === m && o.estatus !== 'planificada');
      return {
        periodo: m,
        oee: ofs.length ? Math.round(ofs.reduce((s, o) => s + o.oee_pct, 0) / ofs.length * 10) / 10 : 0,
        eficiencia: ofs.length ? Math.round(ofs.reduce((s, o) => s + o.eficiencia_linea_pct, 0) / ofs.length * 10) / 10 : 0,
        scrap: ofs.length ? Math.round(ofs.reduce((s, o) => s + o.scrap_pct, 0) / ofs.length * 10) / 10 : 0
      };
    });
  },

  getBomTree(productoId) {
    const items = this.data.bom_multinivel.filter(b => b.producto_id === productoId);
    const root = items.find(b => b.nivel === 0);
    if (!root) return null;
    const build = (padreId, nivel) => items.filter(b => b.padre_id === padreId).map(b => ({
      ...b, hijos: build(b.id, nivel + 1)
    }));
    return { ...root, hijos: build(root.id, 1) };
  },

  getScadaLive() {
    const tags = [...new Set(this.data.plc_sensores.map(s => s.tag))];
    return tags.map(tag => {
      const readings = this.data.plc_sensores.filter(s => s.tag === tag);
      return readings.sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0];
    });
  },

  getEcoWorkflow(ecoId) {
    const eco = this.data.eco_cambios.find(e => e.id === ecoId);
    if (!eco) return null;
    const paso = eco.workflow_paso || 1;
    return this.ECO_ESTADOS.map((est, i) => ({
      paso: i + 1, estado: est, activo: i + 1 === paso, completado: i + 1 < paso,
      label: est.replace(/_/g, ' ')
    }));
  },

  crearOrden(obj) {
    if (!this.can('crear') && !this.can('planear')) return { error: 'Sin permiso para crear OF' };
    const id = obj.id || this._uid('OF');
    const fecha = obj.fecha_inicio || new Date().toISOString().slice(0, 10);
    const of = {
      id, producto_id: obj.producto_id, producto: obj.producto, sku: obj.sku,
      linea: obj.linea, fecha_inicio: fecha, fecha_fin: null, periodo: fecha.slice(0, 7),
      cantidad_plan: obj.cantidad_plan || 100, cantidad_real: 0, scrap_qty: 0,
      prioridad: obj.prioridad || 'normal', responsable: obj.responsable || this.CURRENT_USER.nombre,
      estatus: 'planificada', disponibilidad_pct: 0, rendimiento_pct: 0, calidad_pct: 0, oee_pct: 0, eficiencia_linea_pct: 0,
      ...this._meta({ estatus: 'planificada' })
    };
    this.data.ordenes_manufactura.unshift(of);
    this.log('ordenes_manufactura', id, 'crear', `${of.producto} × ${of.cantidad_plan}`);
    if (window.IndustrialSync) IndustrialSync.onOrdenFabricacion(of);
    else this._recalcAll();
    return { ok: true, id };
  },

  avanzarEco(id) {
    if (!this.can('eco') && !this.can('aprobar')) return { error: 'Sin permiso ECO' };
    const eco = this.data.eco_cambios.find(e => e.id === id);
    if (!eco) return { error: 'ECO no encontrado' };
    const paso = eco.workflow_paso || 1;
    if (paso >= this.ECO_ESTADOS.length) return { error: 'ECO ya en paso final' };
    eco.workflow_paso = paso + 1;
    eco.estatus = this.ECO_ESTADOS[paso];
    eco.updated_at = this._ts();
    this.log('eco_cambios', id, 'avanzar', `Paso ${eco.workflow_paso}: ${eco.estatus}`);
    if (window.IndustrialSync) IndustrialSync.onEcoCambio(eco);
    else this._recalcAll();
    return { ok: true, estatus: eco.estatus };
  },

  sync() {
    if (window.IndustrialSync) { IndustrialSync.recalcAll(); return { ok: true }; }
    this._recalcAll();
    return { ok: true, offline: true };
  }
};

window.ManufacturaData = ManufacturaData;