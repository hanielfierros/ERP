/**
 * PRODUCCION DATA V21 — ERP Eben Ezer Aviation
 * Manufactura Alimentaria · El Sabor Norteño · Jun 2025 – May 2026 · IndustrialSync
 */
const ProduccionData = {
  STORAGE_KEY: 'eea-produccion-v21',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-PRD-001', nombre: 'Ing. Carlos Mendoza', rol: 'gerente_planta', ip: '192.168.1.88', sesion: 'SES-PRD-' + Date.now() },

  ROLES: {
    operador: { label: 'Operador de Línea', permisos: ['ver', 'registrar', 'reportar'] },
    supervisor: { label: 'Supervisor de Planta', permisos: ['ver', 'exportar', 'registrar', 'editar', 'aprobar', 'asignar'] },
    planner: { label: 'Planner Producción', permisos: ['ver', 'exportar', 'crear', 'editar', 'planificar', 'mrp', 'mps'] },
    gerente_planta: { label: 'Gerente de Planta', permisos: ['crear', 'editar', 'aprobar', 'autorizar', 'configurar', 'ver', 'exportar', 'planificar', 'mrp', 'mps', 'asignar'] },
    auditor: { label: 'Auditor Producción', permisos: ['ver', 'exportar', 'auditar'] }
  },

  LINEAS: ['Línea Empanizado', 'Línea Cocina Caliente', 'Línea Repostería', 'Línea Empaque', 'Línea Catering Prep'],
  PRODUCTOS: ['Tamales Norteños', 'Burritos de Frijol', 'Salsa Roja Premium', 'Pan Dulce Tradicional', 'Platillo Catering 150 pax', 'Empanadas de Queso', 'Guacamole Industrial', 'Postre Tres Leches'],
  TURNOS_NOMBRES: ['Matutino', 'Vespertino', 'Nocturno'],

  MENUS: [
    { id: 'dashboard', label: 'Dashboard Producción', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'mps', label: 'MPS — Plan Maestro', icon: 'calendar-range', group: 'Planificación' },
    { id: 'mrp', label: 'MRP — Requerimientos', icon: 'package-search', group: 'Planificación' },
    { id: 'ordenes', label: 'Órdenes de Producción', icon: 'clipboard-list', group: 'Ejecución' },
    { id: 'piso', label: 'Piso de Producción', icon: 'factory', group: 'Ejecución' },
    { id: 'procesos', label: 'Procesos', icon: 'workflow', group: 'Ejecución' },
    { id: 'materiales', label: 'Consumo Materiales', icon: 'boxes', group: 'Materiales' },
    { id: 'calidad', label: 'Calidad en Línea', icon: 'shield-check', group: 'Control' },
    { id: 'costos', label: 'Costos Producción', icon: 'calculator', group: 'Control' },
    { id: 'capacidad', label: 'Capacidad', icon: 'gauge', group: 'Control' },
    { id: 'mantenimiento', label: 'Mantenimiento', icon: 'wrench', group: 'Planta' },
    { id: 'tqm', label: 'TQM / Mejora', icon: 'award', group: 'Calidad' },
    { id: 'trazabilidad', label: 'Trazabilidad', icon: 'scan-barcode', group: 'Calidad' },
    { id: 'personal', label: 'Personal', icon: 'users', group: 'Recursos' },
    { id: 'seguridad', label: 'Seguridad Industrial', icon: 'hard-hat', group: 'Planta' },
    { id: 'kpis', label: 'KPI Producción', icon: 'bar-chart-2', group: 'BI' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'ia', label: 'IA Predictiva', icon: 'sparkles', group: 'BI' },
    { id: 'autorizaciones', label: 'Autorizaciones', icon: 'shield-check', group: 'Control' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'turnos', label: 'Turnos', icon: 'clock', group: 'Recursos' },
    { id: 'scrap', label: 'Scrap / Mermas', icon: 'trash-2', group: 'Control' },
    { id: 'integracion', label: 'Integración', icon: 'plug', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.produccion || this._generateSeed();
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Producción', accion, entidad, detalle });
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
    const lineas = this.LINEAS;
    const productos = this.PRODUCTOS;
    const responsables = ['Ing. Carlos Mendoza', 'Chef Kenji Yamamoto', 'Sup. María López', 'Planner Roberto Vega', 'Téc. Sofía Herrera'];

    const lineas_produccion = lineas.map((nombre, i) => ({
      id: `LINEA-${String(i + 1).padStart(3, '0')}`, codigo: `LN-${i + 1}`, nombre, area: ['Proceso', 'Cocción', 'Horneado', 'Empaque', 'Catering'][i],
      capacidad_hr: [420, 380, 520, 600, 280][i], velocidad_objetivo: [95, 88, 92, 98, 85][i],
      oee_objetivo: 82, operadores_requeridos: [6, 8, 5, 4, 7][i],
      estatus: i === 2 && months.length > 8 ? 'mantenimiento' : 'activa',
      ...this._meta({ estatus: i === 2 && months.length > 8 ? 'mantenimiento' : 'activa' })
    }));

    const operadores = [];
    const nombresOp = ['Juan Pérez', 'Ana García', 'Luis Torres', 'Carmen Ruiz', 'Pedro Sánchez', 'Laura Díaz', 'Miguel Castro', 'Elena Morales', 'Diego Flores', 'Rosa Vega', 'Héctor Núñez', 'Patricia Limón'];
    nombresOp.forEach((nombre, i) => {
      operadores.push({
        id: `OPR-${String(i + 1).padStart(3, '0')}`, nombre, linea: lineas[i % lineas.length],
        turno: this.TURNOS_NOMBRES[i % 3], certificacion: ['BPM', 'HACCP', 'Manipulación', 'Empaque'][i % 4],
        productividad_pct: 88 + Math.round(Math.random() * 11), estatus: 'activo', ...this._meta()
      });
    });

    const turnos = this.TURNOS_NOMBRES.map((nombre, i) => ({
      id: `TUR-${String(i + 1).padStart(3, '0')}`, nombre, hora_inicio: ['06:00', '14:00', '22:00'][i],
      hora_fin: ['14:00', '22:00', '06:00'][i], operadores: operadores.filter(o => o.turno === nombre).length,
      supervisor: responsables[i % responsables.length], estatus: 'activo', ...this._meta()
    }));

    const procesos = [
      { id: 'PROC-001', codigo: 'PR-EMP', nombre: 'Empanizado y Preparación', linea: lineas[0], etapas: 5, tiempo_std_min: 45, estatus: 'activo', ...this._meta() },
      { id: 'PROC-002', codigo: 'PR-COC', nombre: 'Cocción Industrial', linea: lineas[1], etapas: 4, tiempo_std_min: 60, estatus: 'activo', ...this._meta() },
      { id: 'PROC-003', codigo: 'PR-REP', nombre: 'Horneado Repostería', linea: lineas[2], etapas: 6, tiempo_std_min: 90, estatus: 'activo', ...this._meta() },
      { id: 'PROC-004', codigo: 'PR-EMPQ', nombre: 'Empaque y Etiquetado', linea: lineas[3], etapas: 3, tiempo_std_min: 25, estatus: 'activo', ...this._meta() },
      { id: 'PROC-005', codigo: 'PR-CAT', nombre: 'Preparación Catering', linea: lineas[4], etapas: 7, tiempo_std_min: 120, estatus: 'activo', ...this._meta() }
    ];

    const ordenes_produccion = [];
    const mps = [];
    const mrp = [];
    const consumo_materiales = [];
    const lotes = [];
    const paros_linea = [];
    const scrap = [];
    const costos = [];
    const oee_mensual = [];
    let opN = 1, mpsN = 1, mrpN = 1, lotN = 1, parN = 1, scrN = 1, cosN = 1;

    const materiales = ['Masa de maíz', 'Frijol negro', 'Chile guajillo', 'Harina de trigo', 'Queso Oaxaca', 'Aguacate Hass', 'Azúcar refinada', 'Empaque termoformado'];

    months.forEach((m, mi) => {
      lineas.forEach((linea, li) => {
        if (li > 2 && mi % 2 !== 0) return;

        const prod = productos[(mi + li) % productos.length];
        const plan = Math.round(800 + Math.random() * 2200);
        const real = Math.round(plan * (0.82 + Math.random() * 0.16));
        const opId = `OP-${String(opN++).padStart(4, '0')}`;
        const estOp = mi >= 10 && li % 2 === 0 ? 'en_proceso' : (mi < 9 ? 'cerrada' : (mi === 11 ? 'liberada' : 'programada'));
        ordenes_produccion.push({
          id: opId, folio: opId, producto: prod, linea, periodo: m,
          fecha_inicio: m + '-' + String(3 + (li % 20)).padStart(2, '0'),
          fecha_fin: estOp === 'cerrada' ? m + '-' + String(8 + (li % 18)).padStart(2, '0') : null,
          cantidad_plan: plan, cantidad_real: estOp === 'programada' ? 0 : real,
          unidad: li === 4 ? 'pax' : 'kg', prioridad: ['alta', 'media', 'baja'][(mi + li) % 3],
          responsable: responsables[li % responsables.length], estatus: estOp,
          ...this._meta({ estatus: estOp })
        });

        mps.push({
          id: `MPS-${String(mpsN++).padStart(4, '0')}`, periodo: m, producto: prod, linea,
          demanda: plan, produccion_plan: plan, stock_seguridad: Math.round(plan * 0.12),
          cumplimiento_pct: 0, estatus: mi < 10 ? 'confirmado' : 'revision', ...this._meta({ estatus: mi < 10 ? 'confirmado' : 'revision' })
        });

        if (li < 3) {
          materiales.slice(0, 3 + li).forEach((mat, mi2) => {
            mrp.push({
              id: `MRP-${String(mrpN++).padStart(4, '0')}`, periodo: m, material: mat, producto: prod,
              requerido: Math.round(50 + Math.random() * 400), disponible: Math.round(40 + Math.random() * 350),
              faltante: 0, fecha_necesidad: m + '-15', estatus: 'calculado', ...this._meta()
            });
            consumo_materiales.push({
              id: `CON-${m.replace('-', '')}-${String(mi2 + 1).padStart(3, '0')}`, periodo: m, material: mat,
              orden_id: opId, linea, cantidad: Math.round(30 + Math.random() * 180), unidad: 'kg',
              costo_unitario: Math.round(12 + Math.random() * 85), estatus: 'consumido', ...this._meta()
            });
          });
        }

        const lotId = `LOT-${m.replace('-', '')}-${String(lotN++).padStart(3, '0')}`;
        lotes.push({
          id: lotId, codigo: lotId, producto: prod, linea, orden_id: opId, periodo: m,
          cantidad: real, fecha_produccion: m + '-10', fecha_caducidad: m.slice(0, 4) + '-' + String(parseInt(m.slice(5), 10) + 2).padStart(2, '0') + '-10',
          trazabilidad_ok: true, estatus: estOp === 'cerrada' ? 'liberado' : 'en_proceso',
          ...this._meta({ estatus: estOp === 'cerrada' ? 'liberado' : 'en_proceso' })
        });

        const disp = 88 + Math.random() * 10;
        const rend = 90 + Math.random() * 8;
        const cal = 94 + Math.random() * 5;
        const oee = Math.round(disp * rend * cal / 100) / 100;
        oee_mensual.push({
          id: `OEE-${m.replace('-', '')}-L${li + 1}`, periodo: m, linea, linea_id: lineas_produccion[li].id,
          disponibilidad_pct: Math.round(disp * 10) / 10, rendimiento_pct: Math.round(rend * 10) / 10,
          calidad_pct: Math.round(cal * 10) / 10, oee_pct: Math.round(oee * 10) / 10,
          horas_plan: 160, horas_paros: Math.round(Math.random() * 18), produccion_kg: real,
          estatus: 'calculado', ...this._meta()
        });

        if (mi % 3 === li % 3) {
          const minParo = 15 + Math.round(Math.random() * 120);
          paros_linea.push({
            id: `PAR-${String(parN++).padStart(4, '0')}`, linea, periodo: m,
            fecha: m + '-' + String(12 + (li % 10)).padStart(2, '0'),
            tipo: ['Mecánico', 'Setup', 'Falta material', 'Calidad', 'Limpieza'][(mi + li) % 5],
            minutos: minParo, descripcion: `Paro ${linea} — ajuste operativo`,
            estatus: mi < 9 ? 'cerrado' : 'abierto', ...this._meta({ estatus: mi < 9 ? 'cerrado' : 'abierto' })
          });
        }

        if (mi % 2 === 0) {
          const cantScrap = Math.round(real * (0.01 + Math.random() * 0.04));
          scrap.push({
            id: `SCR-${String(scrN++).padStart(4, '0')}`, linea, producto: prod, periodo: m,
            cantidad: cantScrap, unidad: 'kg', motivo: ['Sobreproducción', 'Defecto empaque', 'Temperatura', 'Caducidad corta', 'Prueba línea'][(mi + li) % 5],
            costo: Math.round(cantScrap * (8 + Math.random() * 22)), estatus: 'registrado', ...this._meta()
          });
        }

        costos.push({
          id: `CST-${String(cosN++).padStart(4, '0')}`, periodo: m, linea, producto: prod,
          materia_prima: Math.round(real * (12 + Math.random() * 8)),
          mano_obra: Math.round(real * (3 + Math.random() * 2)),
          energia: Math.round(real * (1.2 + Math.random() * 0.8)),
          overhead: Math.round(real * (2 + Math.random() * 1.5)),
          costo_total: 0, costo_unitario: 0, estatus: 'calculado', ...this._meta()
        });
      });
    });

    const capacidad_lineas = lineas_produccion.map(l => ({
      id: `CAP-${l.id}`, linea: l.nombre, linea_id: l.id,
      capacidad_teorica_hr: l.capacidad_hr, utilizacion_pct: 0, cuello_botella: false,
      turnos_activos: 2 + Math.round(Math.random()), estatus: 'activo', ...this._meta()
    }));

    const mantenimiento_ordenes = [
      { id: 'MNT-001', equipo: 'Horno Rational SCC-101', linea: lineas[1], tipo: 'Preventivo', fecha: '2026-05-28', duracion_hrs: 4, responsable: 'Mtto. Industrial', estatus: 'programado', ...this._meta({ estatus: 'programado' }) },
      { id: 'MNT-002', equipo: 'Empacadora Flow Pack', linea: lineas[3], tipo: 'Correctivo', fecha: '2026-05-15', duracion_hrs: 2, responsable: 'Téc. Sofía Herrera', estatus: 'completado', ...this._meta({ estatus: 'completado' }) },
      { id: 'MNT-003', equipo: 'Mezcladora 200L', linea: lineas[0], tipo: 'Preventivo', fecha: '2026-06-05', duracion_hrs: 3, responsable: 'Mtto. Industrial', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    ];

    const controles_calidad = lotes.slice(0, 12).map((l, i) => ({
      id: `QC-${String(i + 1).padStart(3, '0')}`, lote_id: l.id, producto: l.producto, linea: l.linea,
      inspeccion: `INS-PRD-${String(i + 1).padStart(3, '0')}`, fpy_pct: 96 + Math.round(Math.random() * 3),
      temperatura_ok: true, estatus: 'conforme', ...this._meta({ estatus: 'conforme' })
    }));

    const tqm_programas = [
      { id: 'TQM-001', titulo: 'Reducción scrap empaque', area: lineas[3], responsable: 'Sup. María López', avance_pct: 70, meta_scrap_pct: 2, estatus: 'en_proceso', ...this._meta() },
      { id: 'TQM-002', titulo: 'OEE Cocina Caliente > 85%', area: lineas[1], responsable: 'Ing. Carlos Mendoza', avance_pct: 55, meta_scrap_pct: 0, estatus: 'en_proceso', ...this._meta() },
      { id: 'TQM-003', titulo: 'Estandarización changeover', area: 'Todas', responsable: 'Planner Roberto Vega', avance_pct: 100, meta_scrap_pct: 0, estatus: 'cerrado', ...this._meta({ estatus: 'cerrado' }) }
    ];

    const seguridad_industrial = [
      { id: 'SEG-001', tipo: 'EPP', descripcion: 'Uso guantes nitrilo línea empaque', cumplimiento_pct: 96, incidentes: 0, estatus: 'conforme', ...this._meta() },
      { id: 'SEG-002', tipo: 'Procedimiento', descripcion: 'Bloqueo energía hornos', cumplimiento_pct: 100, incidentes: 0, estatus: 'conforme', ...this._meta() },
      { id: 'SEG-003', tipo: 'Capacitación', descripcion: 'Manejo químicos limpieza CIP', cumplimiento_pct: 88, incidentes: 1, estatus: 'en_seguimiento', ...this._meta({ estatus: 'en_seguimiento' }) }
    ];

    const metas_produccion = [
      { id: 'META-001', indicador: 'OEE Planta', meta: 82, actual: 0, unidad: '%', periodo: '2026-05', estatus: 'activa', ...this._meta() },
      { id: 'META-002', indicador: 'Cumplimiento Plan', meta: 95, actual: 0, unidad: '%', periodo: '2026-05', estatus: 'activa', ...this._meta() },
      { id: 'META-003', indicador: 'Scrap Rate', meta: 3, actual: 0, unidad: '%', periodo: '2026-05', estatus: 'activa', ...this._meta() },
      { id: 'META-004', indicador: 'Productividad', meta: 92, actual: 0, unidad: '%', periodo: '2026-05', estatus: 'activa', ...this._meta() }
    ];

    const ia_insights = [
      { id: 'IA-PRD-001', tipo: 'Predicción', referencia: lineas[1], mensaje: 'Cuello de botella probable en Cocina Caliente — demanda catering +18% próxima semana', confianza: 0.86, estatus: 'activo', ...this._meta() },
      { id: 'IA-PRD-002', tipo: 'Mantenimiento', referencia: 'MNT-001', mensaje: 'Vibración anómala horno — ventana óptima mantenimiento en 72 hrs', confianza: 0.79, estatus: 'activo', ...this._meta() },
      { id: 'IA-PRD-003', tipo: 'Scrap', referencia: lineas[3], mensaje: 'Tendencia scrap empaque +0.4% — correlación turno nocturno', confianza: 0.81, estatus: 'activo', ...this._meta() }
    ];

    const autorizaciones = [
      { id: 'AUT-PRD-001', tipo: 'Liberación lote condicional', referencia: 'LOT-202605-012', solicitante: 'Sup. María López', linea: lineas[3], nivel: 2, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-PRD-002', tipo: 'Sobreproducción', referencia: 'OP-0142', solicitante: 'Planner Roberto Vega', linea: lineas[0], nivel: 1, estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'AUT-PRD-003', tipo: 'Paro extendido', referencia: 'PAR-0028', solicitante: 'Ing. Carlos Mendoza', linea: lineas[2], nivel: 3, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    ];

    const configuracion = {
      id: 'CFG-PRD-001', empresa: 'Restaurante El Sabor Norteño', sucursal: 'Planta Culiacán',
      meta_oee: 82, meta_cumplimiento: 95, meta_scrap: 3, meta_productividad: 92,
      turnos_por_dia: 3, horizonte_mps_semanas: 8, horizonte_mrp_dias: 21,
      integraciones: { industrial_sync: true, inventarios: true, compras: true, calidad: true, mantenimiento: true, bi: true },
      lineas_activas: lineas,
      ...this._meta()
    };

    return {
      lineas_produccion, ordenes_produccion, mps, mrp, procesos, consumo_materiales, lotes,
      paros_linea, operadores, turnos, scrap, costos, oee_mensual,
      capacidad_lineas, mantenimiento_ordenes, controles_calidad, tqm_programas,
      seguridad_industrial, metas_produccion, ia_insights, autorizaciones, alertas: [],
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'produccion', registro_id: '—', accion: 'inicializar', detalle: 'Seed V21 Producción — 12 meses · IndustrialSync activo' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Producción', accion: 'inicializar', entidad: 'sistema', detalle: 'Manufactura alimentaria · El Sabor Norteño · 25 menús' }],
      configuracion,
      meta: { months, empresa: 'Restaurante El Sabor Norteño', sucursal: 'Culiacán', version: 'V21', lineas: this.LINEAS }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    d.costos.forEach(c => {
      c.costo_total = (c.materia_prima || 0) + (c.mano_obra || 0) + (c.energia || 0) + (c.overhead || 0);
      c.costo_unitario = c.costo_total && d.ordenes_produccion.find(o => o.linea === c.linea && o.periodo === c.periodo)
        ? Math.round(c.costo_total / Math.max(1, d.ordenes_produccion.find(o => o.linea === c.linea && o.periodo === c.periodo).cantidad_real || 1) * 100) / 100
        : c.costo_unitario;
    });

    d.mrp.forEach(r => { r.faltante = Math.max(0, (r.requerido || 0) - (r.disponible || 0)); r.estatus = r.faltante > 0 ? 'faltante' : 'cubierto'; });

    d.ordenes_produccion.forEach(o => {
      o.cumplimiento_pct = o.cantidad_plan ? Math.min(100, Math.round((o.cantidad_real / o.cantidad_plan) * 1000) / 10) : 0;
      o.scrap_kg = d.scrap.filter(s => s.linea === o.linea && s.periodo === o.periodo).reduce((sum, s) => sum + s.cantidad, 0);
    });

    d.mps.forEach(m => {
      const ops = d.ordenes_produccion.filter(o => o.producto === m.producto && o.periodo === m.periodo);
      const real = ops.reduce((s, o) => s + (o.cantidad_real || 0), 0);
      m.cumplimiento_pct = m.produccion_plan ? Math.min(100, Math.round((real / m.produccion_plan) * 1000) / 10) : 0;
    });

    const ultimoMes = d.meta.months[d.meta.months.length - 1];
    const oeeMes = d.oee_mensual.filter(o => o.periodo === ultimoMes);
    const oeeProm = oeeMes.length ? oeeMes.reduce((s, o) => s + o.oee_pct, 0) / oeeMes.length : 0;

    const opsMes = d.ordenes_produccion.filter(o => o.periodo === ultimoMes);
    const planTotal = opsMes.reduce((s, o) => s + (o.cantidad_plan || 0), 0);
    const realTotal = opsMes.reduce((s, o) => s + (o.cantidad_real || 0), 0);
    const cumplimientoPlan = planTotal ? (realTotal / planTotal) * 100 : 0;

    const scrapMes = d.scrap.filter(s => s.periodo === ultimoMes).reduce((s, x) => s + x.cantidad, 0);
    const scrapRate = realTotal ? (scrapMes / realTotal) * 100 : 0;

    const prodProm = d.operadores.length ? d.operadores.reduce((s, o) => s + o.productividad_pct, 0) / d.operadores.length : 0;

    d.capacidad_lineas.forEach(cap => {
      const oeeL = d.oee_mensual.filter(o => o.linea === cap.linea && o.periodo === ultimoMes);
      const linea = d.lineas_produccion.find(l => l.nombre === cap.linea);
      const prodHr = oeeL.length ? oeeL.reduce((s, o) => s + o.produccion_kg, 0) / Math.max(1, oeeL.length) : 0;
      cap.utilizacion_pct = linea ? Math.min(100, Math.round((prodHr / linea.capacidad_hr) * 1000) / 10) : 0;
    });
    const maxUtil = Math.max(...d.capacidad_lineas.map(c => c.utilizacion_pct), 0);
    d.capacidad_lineas.forEach(cap => { cap.cuello_botella = cap.utilizacion_pct >= maxUtil - 2 && maxUtil >= 75; });

    d.lineas_produccion.forEach(l => {
      const oeeL = d.oee_mensual.filter(o => o.linea_id === l.id && o.periodo === ultimoMes);
      l.oee_actual = oeeL.length ? Math.round(oeeL.reduce((s, o) => s + o.oee_pct, 0) / oeeL.length * 10) / 10 : 0;
      l.paros_abiertos = d.paros_linea.filter(p => p.linea === l.nombre && p.estatus === 'abierto').length;
    });

    d.metas_produccion.forEach(m => {
      if (m.indicador === 'OEE Planta') m.actual = oeeProm;
      if (m.indicador === 'Cumplimiento Plan') m.actual = cumplimientoPlan;
      if (m.indicador === 'Scrap Rate') m.actual = scrapRate;
      if (m.indicador === 'Productividad') m.actual = prodProm;
      m.cumplimiento_pct = m.unidad === '%' && m.indicador === 'Scrap Rate'
        ? (m.actual <= m.meta ? 100 : Math.max(0, 100 - (m.actual - m.meta) * 25))
        : Math.min(100, (m.actual / m.meta) * 100);
    });

    d.alertas = [];
    d.paros_linea.filter(p => p.estatus === 'abierto').forEach(p => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Paro Línea', referencia: p.id, mensaje: `${p.linea} — ${p.tipo} ${p.minutos} min`, severidad: p.minutos > 60 ? 'alta' : 'media', ...this._meta() });
    });
    d.mrp.filter(r => r.faltante > 0).slice(0, 5).forEach(r => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Faltante MRP', referencia: r.id, mensaje: `${r.material} faltante ${r.faltante} u`, severidad: 'alta', ...this._meta() });
    });
    d.capacidad_lineas.filter(c => c.cuello_botella).forEach(c => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Cuello de Botella', referencia: c.linea_id, mensaje: `${c.linea} utilización ${c.utilizacion_pct}%`, severidad: 'alta', ...this._meta() });
    });
    d.metas_produccion.filter(m => m.cumplimiento_pct < 85).forEach(m => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Meta', referencia: m.id, mensaje: `${m.indicador} bajo meta (${m.actual.toFixed(1)})`, severidad: 'media', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const ultimoMes = d.meta.months[d.meta.months.length - 1];
    const oeeMes = d.oee_mensual.filter(o => o.periodo === ultimoMes);
    const oee = oeeMes.length ? oeeMes.reduce((s, o) => s + o.oee_pct, 0) / oeeMes.length : 0;
    const opsMes = d.ordenes_produccion.filter(o => o.periodo === ultimoMes);
    const plan = opsMes.reduce((s, o) => s + (o.cantidad_plan || 0), 0);
    const real = opsMes.reduce((s, o) => s + (o.cantidad_real || 0), 0);
    const cumplimiento = plan ? (real / plan) * 100 : 0;
    const scrapMes = d.scrap.filter(s => s.periodo === ultimoMes).reduce((s, x) => s + x.cantidad, 0);
    const scrapRate = real ? (scrapMes / real) * 100 : 0;
    const productividad = d.operadores.length ? d.operadores.reduce((s, o) => s + o.productividad_pct, 0) / d.operadores.length : 0;
    const ordenesActivas = d.ordenes_produccion.filter(o => o.estatus === 'en_proceso' || o.estatus === 'liberada').length;
    const parosAbiertos = d.paros_linea.filter(p => p.estatus === 'abierto').length;
    const faltantesMrp = d.mrp.filter(r => r.faltante > 0).length;
    const cuellos = d.capacidad_lineas.filter(c => c.cuello_botella).length;
    const costoMes = d.costos.filter(c => c.periodo === ultimoMes).reduce((s, c) => s + (c.costo_total || 0), 0);

    return {
      oee, cumplimiento_plan: cumplimiento, scrap_rate: scrapRate, productividad,
      ordenes_activas: ordenesActivas, paros_abiertos: parosAbiertos, faltantes_mrp: faltantesMrp,
      cuellos_botella: cuellos, produccion_mes_kg: real, costo_mes: costoMes, alertas_activas: d.alertas.length
    };
  },

  getTendenciaOee() {
    return this.data.meta.months.map(m => {
      const rows = this.data.oee_mensual.filter(o => o.periodo === m);
      return {
        periodo: m,
        oee: rows.length ? rows.reduce((s, o) => s + o.oee_pct, 0) / rows.length : 0,
        disponibilidad: rows.length ? rows.reduce((s, o) => s + o.disponibilidad_pct, 0) / rows.length : 0,
        rendimiento: rows.length ? rows.reduce((s, o) => s + o.rendimiento_pct, 0) / rows.length : 0,
        calidad: rows.length ? rows.reduce((s, o) => s + o.calidad_pct, 0) / rows.length : 0
      };
    });
  },

  getOeePorLinea() {
    const ultimoMes = this.data.meta.months[this.data.meta.months.length - 1];
    return this.data.lineas_produccion.map(l => {
      const rows = this.data.oee_mensual.filter(o => o.linea_id === l.id && o.periodo === ultimoMes);
      return { linea: l.nombre, oee: rows.length ? rows.reduce((s, o) => s + o.oee_pct, 0) / rows.length : 0 };
    });
  },

  getBottleneckData() {
    return this.data.capacidad_lineas.map(c => ({
      linea: c.linea, utilizacion: c.utilizacion_pct, cuello_botella: c.cuello_botella
    })).sort((a, b) => b.utilizacion - a.utilizacion);
  },

  getScrapPorLinea() {
    const ultimoMes = this.data.meta.months[this.data.meta.months.length - 1];
    const map = {};
    this.data.scrap.filter(s => s.periodo === ultimoMes).forEach(s => { map[s.linea] = (map[s.linea] || 0) + s.cantidad; });
    return Object.entries(map).map(([linea, cantidad]) => ({ linea, cantidad }));
  },

  getShopFloorState() {
    return this.data.lineas_produccion.map(l => {
      const op = this.data.ordenes_produccion.find(o => o.linea === l.nombre && (o.estatus === 'en_proceso' || o.estatus === 'liberada'));
      const cap = this.data.capacidad_lineas.find(c => c.linea === l.nombre);
      return {
        id: l.id, nombre: l.nombre, estatus: l.estatus, oee: l.oee_actual || 0,
        orden: op?.folio || '—', producto: op?.producto || 'Sin orden', velocidad: 70 + Math.round(Math.random() * 25),
        contador: op?.cantidad_real || 0, utilizacion: cap?.utilizacion_pct || 0, paros: l.paros_abiertos || 0,
        cuello: cap?.cuello_botella || false
      };
    });
  },

  crearOrden(obj) {
    if (!this.can('crear') && !this.can('planificar')) return { error: 'Sin permiso para crear orden' };
    const id = obj.id || this._uid('OP');
    const fecha = obj.fecha || new Date().toISOString().slice(0, 10);
    const orden = {
      id, folio: id, producto: obj.producto || this.PRODUCTOS[0], linea: obj.linea || this.LINEAS[0],
      periodo: fecha.slice(0, 7), fecha_inicio: fecha, fecha_fin: null,
      cantidad_plan: obj.cantidad_plan || 1000, cantidad_real: 0, unidad: 'kg',
      prioridad: obj.prioridad || 'media', responsable: obj.responsable || this.CURRENT_USER.nombre,
      cumplimiento_pct: 0, estatus: 'programada', ...this._meta({ estatus: 'programada' })
    };
    this.data.ordenes_produccion.unshift(orden);
    this.log('ordenes_produccion', id, 'crear', `${orden.producto} · ${orden.linea}`);
    if (window.IndustrialSync) IndustrialSync.onOrdenProduccion(orden);
    else this._recalcAll();
    return { ok: true, id };
  },

  registrarParo(obj) {
    if (!this.can('registrar') && !this.can('editar')) return { error: 'Sin permiso para registrar paro' };
    const id = obj.id || this._uid('PAR');
    const fecha = obj.fecha || new Date().toISOString().slice(0, 10);
    const paro = {
      id, linea: obj.linea || this.LINEAS[0], periodo: fecha.slice(0, 7), fecha,
      tipo: obj.tipo || 'Operativo', minutos: obj.minutos || 30,
      descripcion: obj.descripcion || 'Paro registrado en línea', estatus: 'abierto',
      ...this._meta({ estatus: 'abierto' })
    };
    this.data.paros_linea.unshift(paro);
    this.log('paros_linea', id, 'registrar', `${paro.linea} — ${paro.tipo}`);
    if (window.IndustrialSync) IndustrialSync.onParoLinea(paro);
    else this._recalcAll();
    return { ok: true, id };
  },

  aprobarAutorizacion(id) {
    if (!this.can('aprobar') && !this.can('autorizar')) return { error: 'Sin permiso' };
    const a = this.data.autorizaciones.find(x => x.id === id);
    if (!a) return { error: 'No encontrado' };
    a.estatus = 'aprobado'; a.updated_at = this._ts();
    this.log('autorizaciones', id, 'aprobar', a.referencia);
    this._recalcAll();
    return { ok: true };
  }
};

window.ProduccionData = ProduccionData;