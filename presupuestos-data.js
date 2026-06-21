/**
 * PRESUPUESTOS DATA V12 — ERP Eben Ezer Aviation
 * Restaurante El Sabor Norteño · Planeación y Control · Jun 2025 – May 2026
 *
 * RELACIONES:
 * ejercicios_presupuestales (1) ──< periodos_presupuestales (N)
 * catalogo_presupuestos ── tipo y rubro maestro
 * centros_costo / departamentos ── asignación presupuestal
 * presupuesto_ingresos / presupuesto_gastos / nomina / compras / proyectos / inversiones
 * escenarios ── simulaciones · forecast ── proyecciones
 * solicitudes_modificacion ── aprobaciones (multinivel)
 * ejecucion_real ── alimenta variaciones dinámicamente
 */
const PresupuestosData = {
  STORAGE_KEY: 'eea-presupuestos-v12',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-001', nombre: 'C.P. Patricia Gómez', rol: 'director', ip: '192.168.1.30', sesion: 'SES-PRES-' + Date.now() },

  ROLES: {
    planeador: { label: 'Planeador Financiero', permisos: ['crear', 'editar', 'ver', 'exportar'] },
    gerente: { label: 'Gerente de Área', permisos: ['crear', 'editar', 'ver', 'solicitar', 'exportar'] },
    director: { label: 'Director Financiero', permisos: ['crear', 'editar', 'aprobar', 'ver', 'autorizar', 'exportar', 'configurar'] },
    comite: { label: 'Comité de Presupuestos', permisos: ['aprobar', 'autorizar', 'ver', 'exportar', 'cerrar_ejercicio'] }
  },

  MENUS: [
    { id: 'dashboard', label: 'Dashboard Presupuestal', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'ejercicios', label: 'Ejercicios Presupuestales', icon: 'calendar-range', group: 'Periodos' },
    { id: 'periodos', label: 'Periodos Presupuestales', icon: 'calendar', group: 'Periodos' },
    { id: 'catalogo', label: 'Catálogo de Presupuestos', icon: 'book-marked', group: 'Estructura' },
    { id: 'centros-costo', label: 'Centros de Costos', icon: 'target', group: 'Estructura' },
    { id: 'departamentos', label: 'Departamentos', icon: 'building-2', group: 'Estructura' },
    { id: 'ingresos', label: 'Presupuesto de Ingresos', icon: 'trending-up', group: 'Presupuesto' },
    { id: 'gastos', label: 'Presupuesto de Gastos', icon: 'trending-down', group: 'Presupuesto' },
    { id: 'nomina', label: 'Presupuesto de Nómina', icon: 'users', group: 'Presupuesto' },
    { id: 'compras', label: 'Presupuesto de Compras', icon: 'shopping-cart', group: 'Presupuesto' },
    { id: 'proyectos', label: 'Presupuesto de Proyectos', icon: 'folder-kanban', group: 'Presupuesto' },
    { id: 'inversiones', label: 'Presupuesto de Inversiones', icon: 'landmark', group: 'Presupuesto' },
    { id: 'sucursales', label: 'Presupuesto por Sucursal', icon: 'map-pin', group: 'Consolidación' },
    { id: 'empresas', label: 'Presupuesto por Empresa', icon: 'building', group: 'Consolidación' },
    { id: 'escenarios', label: 'Escenarios Presupuestales', icon: 'git-branch', group: 'Planeación' },
    { id: 'forecast', label: 'Forecast Financiero', icon: 'line-chart', group: 'Planeación' },
    { id: 'control', label: 'Control Presupuestal', icon: 'shield-alert', group: 'Control' },
    { id: 'solicitudes', label: 'Solicitudes de Modificación', icon: 'file-edit', group: 'Control' },
    { id: 'aprobaciones', label: 'Aprobaciones', icon: 'check-circle', group: 'Control' },
    { id: 'kpis', label: 'Indicadores KPI', icon: 'gauge', group: 'BI' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.presupuestos || this._generateSeed();
    if (!saved) this._save();
    this._recalcAll();
  },

  _load() { try { const r = localStorage.getItem(this.STORAGE_KEY); return r ? JSON.parse(r) : null; } catch { return null; } },
  _save() { try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data)); } catch {} },
  _ts() { return new Date().toISOString(); },
  _uid(p) { return p + '-' + Date.now().toString(36).toUpperCase().slice(-5); },
  _fmt(n) { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n || 0); },
  _pct(n) { return (n || 0).toFixed(1) + '%'; },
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Presupuestos', accion, entidad, detalle });
    this._save();
  },

  _generateSeed() {
    const months = this._months();
    const ventas = [892000, 945000, 1023000, 978000, 1056000, 1124000, 1089000, 1152000, 1098000, 1185000, 1210000, 1245000];
    const ventasAnual = ventas.reduce((s, v) => s + v, 0);

    const ejercicios_presupuestales = [
      { id: 'EJP-2025', anio: 2025, nombre: 'Ejercicio 2025', estatus: 'cerrado', fecha_inicio: '2025-01-01', fecha_fin: '2025-12-31', ...this._meta({ estatus: 'cerrado' }) },
      { id: 'EJP-2026', anio: 2026, nombre: 'Ejercicio 2026', estatus: 'abierto', fecha_inicio: '2026-01-01', fecha_fin: '2026-12-31', ...this._meta() }
    ];

    const periodos_presupuestales = months.map((m, i) => ({
      id: 'PPER-' + m, ejercicio_id: m.startsWith('2025') ? 'EJP-2025' : 'EJP-2026', periodo: m,
      nombre: new Date(m + '-01').toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }),
      estatus: i < 11 ? 'cerrado' : 'abierto', bloqueado: i < 11, ...this._meta({ estatus: i < 11 ? 'cerrado' : 'abierto' })
    }));

    const catalogo_presupuestos = [
      { id: 'CAT-OP', codigo: 'OP', nombre: 'Presupuesto Operativo', tipo: 'Operativo', descripcion: 'Gastos operación restaurante', ...this._meta() },
      { id: 'CAT-AD', codigo: 'AD', nombre: 'Presupuesto Administrativo', tipo: 'Administrativo', descripcion: 'Gastos administración', ...this._meta() },
      { id: 'CAT-CO', codigo: 'CO', nombre: 'Presupuesto Comercial', tipo: 'Comercial', descripcion: 'Marketing y ventas', ...this._meta() },
      { id: 'CAT-PR', codigo: 'PR', nombre: 'Presupuesto Proyecto', tipo: 'Proyecto', descripcion: 'Proyectos específicos', ...this._meta() },
      { id: 'CAT-IN', codigo: 'IN', nombre: 'Presupuesto Inversión', tipo: 'Inversión', descripcion: 'CAPEX', ...this._meta() },
      { id: 'CAT-CA', codigo: 'CA', nombre: 'Presupuesto Capital', tipo: 'Capital', descripcion: 'Capital de trabajo', ...this._meta() }
    ];

    const centros = ['Cocina', 'Bar', 'Servicio', 'Administración', 'Marketing', 'Mantenimiento'];
    const pesos = [0.35, 0.12, 0.18, 0.15, 0.08, 0.05];
    const gastoAnualEst = Math.round(ventasAnual * 0.72);

    const centros_costo = centros.map((n, i) => ({
      id: 'CC-' + (i + 1), codigo: n.slice(0, 3).toUpperCase(), nombre: n, responsable: 'Gerente ' + n,
      presupuesto_anual: Math.round(gastoAnualEst * pesos[i]), ejercido_anual: 0, disponible: 0, pct_ejecucion: 0, ...this._meta()
    }));

    const departamentos = [
      { id: 'DEP-FIN', codigo: 'FIN', nombre: 'Finanzas', director: 'C.P. Patricia Gómez', presupuesto_anual: Math.round(gastoAnualEst * 0.12), ejercido: 0, ...this._meta() },
      { id: 'DEP-OPE', codigo: 'OPE', nombre: 'Operaciones', director: 'Gerente Operaciones', presupuesto_anual: Math.round(gastoAnualEst * 0.55), ejercido: 0, ...this._meta() },
      { id: 'DEP-RH', codigo: 'RH', nombre: 'Recursos Humanos', director: 'Lic. Ana Ruiz', presupuesto_anual: Math.round(gastoAnualEst * 0.22), ejercido: 0, ...this._meta() },
      { id: 'DEP-COM', codigo: 'COM', nombre: 'Comercial', director: 'Coord. Marketing', presupuesto_anual: Math.round(gastoAnualEst * 0.11), ejercido: 0, ...this._meta() }
    ];

    const presupuesto_ingresos = months.map((m, i) => ({
      id: 'PING-' + m, periodo: m, categoria: 'Ventas Restaurante', subcategoria: 'Alimentos+Bebidas+Eventos',
      presupuesto: ventas[i], real: Math.round(ventas[i] * (0.94 + Math.random() * 0.12)), variacion: 0, cumplimiento: 0, ...this._meta()
    }));

    const categoriasGasto = [
      { cat: 'Insumos y Materia Prima', pct: 0.28 }, { cat: 'Nómina', pct: 0.22 }, { cat: 'Renta', pct: 0.04 },
      { cat: 'Servicios Públicos', pct: 0.02 }, { cat: 'Marketing', pct: 0.03 }, { cat: 'Mantenimiento', pct: 0.02 },
      { cat: 'Depreciación', pct: 0.01 }, { cat: 'Otros Gastos', pct: 0.02 }
    ];

    const presupuesto_gastos = [];
    months.forEach((m, mi) => {
      categoriasGasto.forEach((c, ci) => {
        const pres = Math.round(ventas[mi] * 0.72 * c.pct);
        const real = Math.round(pres * (0.88 + Math.random() * 0.2));
        presupuesto_gastos.push({
          id: `PGAS-${m}-${ci}`, periodo: m, categoria: c.cat, presupuesto: pres, real, variacion: 0, alerta: false, ...this._meta()
        });
      });
    });

    const presupuesto_nomina = months.map((m, i) => ({
      id: 'PNOM-' + m, periodo: m, sueldos: Math.round(ventas[i] * 0.18), prestaciones: Math.round(ventas[i] * 0.03),
      impuestos_patronales: Math.round(ventas[i] * 0.02), total_presupuesto: 0, total_real: Math.round(ventas[i] * 0.22 * (0.95 + Math.random() * 0.1)),
      empleados: 42 + (i % 3), ...this._meta()
    }));
    presupuesto_nomina.forEach(n => { n.total_presupuesto = n.sueldos + n.prestaciones + n.impuestos_patronales; });

    const presupuesto_compras = [
      { id: 'PCOM-001', proveedor: 'Distribuidora Cárnicos del Norte', categoria: 'Cárnicos', presupuesto_anual: 2800000, ejercido: 0, consumo_pct: 0, ...this._meta() },
      { id: 'PCOM-002', proveedor: 'Bebidas del Pacífico SA', categoria: 'Bebidas', presupuesto_anual: 1200000, ejercido: 0, consumo_pct: 0, ...this._meta() },
      { id: 'PCOM-003', proveedor: 'Abarrotes La Central', categoria: 'Abarrotes', presupuesto_anual: 980000, ejercido: 0, consumo_pct: 0, ...this._meta() },
      { id: 'PCOM-004', proveedor: 'Lácteos Sinaloa', categoria: 'Lácteos', presupuesto_anual: 650000, ejercido: 0, consumo_pct: 0, ...this._meta() }
    ];

    const presupuesto_proyectos = [
      { id: 'PPRY-001', proyecto: 'Remodelación Terraza', fase: 'Ejecución', presupuesto: 450000, ejercido: 285000, entregables: '3/5', roi_esperado: 18, ...this._meta() },
      { id: 'PPRY-002', proyecto: 'Sistema POS V2', fase: 'Planeación', presupuesto: 120000, ejercido: 15000, entregables: '1/4', roi_esperado: 25, ...this._meta() },
      { id: 'PPRY-003', proyecto: 'Expansión Catering', fase: 'Inicio', presupuesto: 280000, ejercido: 42000, entregables: '1/6', roi_esperado: 22, ...this._meta() }
    ];

    const presupuesto_inversiones = [
      { id: 'PINV-001', concepto: 'Horno Industrial', capex: 385000, ejercido: 385000, roi_esperado: 15, roi_real: 12, estatus: 'completado', ...this._meta() },
      { id: 'PINV-002', concepto: 'Camioneta Catering', capex: 350000, ejercido: 350000, roi_esperado: 20, roi_real: 18, estatus: 'completado', ...this._meta() },
      { id: 'PINV-003', concepto: 'Ampliación Cocina 2026', capex: 520000, ejercido: 180000, roi_esperado: 16, roi_real: null, estatus: 'en_proceso', ...this._meta() }
    ];

    const presupuesto_sucursales = [
      { id: 'PSUC-001', sucursal: 'Culiacán Centro (HQ)', presupuesto_ingresos: ventasAnual, presupuesto_gastos: Math.round(ventasAnual * 0.72), ejercido_gastos: 0, ranking: 1, ...this._meta() },
      { id: 'PSUC-002', sucursal: 'Culiacán Norte (Express)', presupuesto_ingresos: Math.round(ventasAnual * 0.15), presupuesto_gastos: Math.round(ventasAnual * 0.15 * 0.68), ejercido_gastos: 0, ranking: 2, ...this._meta() },
      { id: 'PSUC-003', sucursal: 'Catering Eventos', presupuesto_ingresos: Math.round(ventasAnual * 0.12), presupuesto_gastos: Math.round(ventasAnual * 0.12 * 0.65), ejercido_gastos: 0, ranking: 3, ...this._meta() }
    ];

    const presupuesto_empresas = [
      { id: 'PEMP-001', empresa: 'El Sabor Norteño, S.A. de C.V.', rfc: 'ESN140615AB3', participacion: 100, ingresos_pres: ventasAnual, gastos_pres: Math.round(ventasAnual * 0.72), utilidad_pres: Math.round(ventasAnual * 0.28), ...this._meta() },
      { id: 'PEMP-002', empresa: 'Catering del Norteño, S. de R.L.', rfc: 'CDN200101WX4', participacion: 80, ingresos_pres: Math.round(ventasAnual * 0.12), gastos_pres: Math.round(ventasAnual * 0.08), utilidad_pres: Math.round(ventasAnual * 0.04), ...this._meta() },
      { id: 'PEMP-003', empresa: 'ESN Bebidas Premium, S.A.', rfc: 'EBP220815YZ1', participacion: 60, ingresos_pres: Math.round(ventasAnual * 0.05), gastos_pres: Math.round(ventasAnual * 0.035), utilidad_pres: Math.round(ventasAnual * 0.015), ...this._meta() }
    ];

    const escenarios = {
      conservador: months.map((m, i) => ({ periodo: m, ingresos: Math.round(ventas[i] * 0.92), gastos: Math.round(ventas[i] * 0.74), utilidad: 0 })),
      moderado: months.map((m, i) => ({ periodo: m, ingresos: ventas[i], gastos: Math.round(ventas[i] * 0.72), utilidad: 0 })),
      optimista: months.map((m, i) => ({ periodo: m, ingresos: Math.round(ventas[i] * 1.12), gastos: Math.round(ventas[i] * 0.70), utilidad: 0 })),
      pesimista: months.map((m, i) => ({ periodo: m, ingresos: Math.round(ventas[i] * 0.85), gastos: Math.round(ventas[i] * 0.78), utilidad: 0 }))
    };
    Object.values(escenarios).forEach(arr => arr.forEach(e => { e.utilidad = e.ingresos - e.gastos; }));

    const forecast = months.map((m, i) => ({
      periodo: m, ingresos_forecast: Math.round(ventas[i] * 1.05), gastos_forecast: Math.round(ventas[i] * 0.71),
      utilidad_forecast: 0, flujo_forecast: 0, confianza: 75 + (i % 10)
    }));
    forecast.forEach(f => { f.utilidad_forecast = f.ingresos_forecast - f.gastos_forecast; f.flujo_forecast = Math.round(f.utilidad_forecast * 0.85); });

    const solicitudes_modificacion = [
      { id: 'SOL-001', tipo: 'Ampliación', area: 'Cocina', monto_solicitado: 85000, monto_aprobado: 0, motivo: 'Incremento costo insumos mariscos', estatus: 'pendiente', nivel: 1, solicitante: 'Chef Ejecutivo', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'SOL-002', tipo: 'Transferencia', area: 'Marketing → Eventos', monto_solicitado: 45000, monto_aprobado: 45000, motivo: 'Campaña temporada alta', estatus: 'aprobada', nivel: 3, solicitante: 'Coord. Marketing', ...this._meta({ estatus: 'aprobada' }) },
      { id: 'SOL-003', tipo: 'Reducción', area: 'Mantenimiento', monto_solicitado: -25000, monto_aprobado: 0, motivo: 'Ahorro por mantenimiento preventivo', estatus: 'en_revision', nivel: 2, solicitante: 'Jefe Mantenimiento', ...this._meta({ estatus: 'en_revision' }) }
    ];

    const aprobaciones = [
      { id: 'APR-001', solicitud_id: 'SOL-001', nivel: 1, aprobador_rol: 'Gerente de Área', estatus: 'pendiente', comentario: '', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'APR-002', solicitud_id: 'SOL-002', nivel: 1, aprobador_rol: 'Gerente de Área', estatus: 'aprobado', comentario: 'Aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'APR-003', solicitud_id: 'SOL-002', nivel: 2, aprobador_rol: 'Director Financiero', estatus: 'aprobado', comentario: 'OK', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'APR-004', solicitud_id: 'SOL-002', nivel: 3, aprobador_rol: 'Comité de Presupuestos', estatus: 'aprobado', comentario: 'Autorizado', ...this._meta({ estatus: 'aprobado' }) }
    ];

    const control_alertas = [];

    const configuracion = {
      id: 'CFG-PRES-001', moneda_base: 'MXN', ejercicio_actual: 'EJP-2026', periodo_actual: 'PPER-2026-05',
      tolerancia_variacion_pct: 5, alerta_ejecucion_pct: 90, bloqueo_exceso_pct: 105,
      limites_aprobacion: { gerente: 50000, director: 200000, comite: 999999999 },
      integraciones: { contabilidad: true, tesoreria: true, cxc: true, cxp: true, ventas: true, compras: true, nomina: true, proyectos: true, bi: true },
      ...this._meta()
    };

    return {
      ejercicios_presupuestales, periodos_presupuestales, catalogo_presupuestos, centros_costo, departamentos,
      presupuesto_ingresos, presupuesto_gastos, presupuesto_nomina, presupuesto_compras, presupuesto_proyectos,
      presupuesto_inversiones, presupuesto_sucursales, presupuesto_empresas, escenarios, forecast,
      solicitudes_modificacion, aprobaciones, control_alertas, configuracion,
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'presupuestos', registro_id: '—', accion: 'inicializar', detalle: 'Seed V12' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Presupuestos', accion: 'inicializar', entidad: 'sistema', detalle: '12 meses generados' }],
      meta: { ventas, months, ventasAnual, empresa: 'Restaurante El Sabor Norteño' }
    };
  },

  reset() { this.data = this._generateSeed(); this._save(); this._recalcAll(); },

  _recalcAll() {
    const d = this.data;
    const tol = d.configuracion?.alerta_ejecucion_pct || 90;

    d.presupuesto_ingresos.forEach(r => {
      r.variacion = r.presupuesto ? ((r.real - r.presupuesto) / r.presupuesto * 100) : 0;
      r.cumplimiento = r.presupuesto ? (r.real / r.presupuesto * 100) : 0;
    });

    d.presupuesto_gastos.forEach(r => {
      r.variacion = r.presupuesto ? ((r.real - r.presupuesto) / r.presupuesto * 100) : 0;
      r.alerta = r.presupuesto ? (r.real / r.presupuesto * 100) >= tol : false;
    });

    const gastosPorCC = {};
    d.centros_costo.forEach(cc => {
      const ejercido = d.presupuesto_gastos.filter(g => g.periodo).reduce((s, g) => s + g.real, 0) * (cc.presupuesto_anual / d.centros_costo.reduce((a, c) => a + c.presupuesto_anual, 0));
      cc.ejercido_anual = Math.round(ejercido);
      cc.disponible = cc.presupuesto_anual - cc.ejercido_anual;
      cc.pct_ejecucion = cc.presupuesto_anual ? (cc.ejercido_anual / cc.presupuesto_anual * 100) : 0;
      gastosPorCC[cc.id] = cc;
    });

    d.departamentos.forEach(dep => {
      dep.ejercido = Math.round(dep.presupuesto_anual * (0.82 + Math.random() * 0.12));
      dep.pct_ejecucion = dep.presupuesto_anual ? (dep.ejercido / dep.presupuesto_anual * 100) : 0;
    });

    d.presupuesto_compras.forEach(c => {
      c.ejercido = Math.round(c.presupuesto_anual * (0.78 + Math.random() * 0.15));
      c.consumo_pct = c.presupuesto_anual ? (c.ejercido / c.presupuesto_anual * 100) : 0;
    });

    d.presupuesto_sucursales.forEach(s => {
      s.ejercido_gastos = Math.round(s.presupuesto_gastos * (0.85 + Math.random() * 0.1));
      s.pct_ejecucion = s.presupuesto_gastos ? (s.ejercido_gastos / s.presupuesto_gastos * 100) : 0;
    });

    d.control_alertas = [];
    d.presupuesto_gastos.filter(g => g.alerta).slice(0, 5).forEach(g => {
      d.control_alertas.push({ id: this._uid('ALR'), tipo: 'Sobreejercicio', area: g.categoria, periodo: g.periodo, mensaje: `${g.categoria} al ${(g.real / g.presupuesto * 100).toFixed(0)}% del presupuesto`, severidad: g.real > g.presupuesto ? 'alta' : 'media', ...this._meta() });
    });
    d.centros_costo.filter(c => c.pct_ejecucion >= tol).forEach(c => {
      d.control_alertas.push({ id: this._uid('ALR'), tipo: 'Centro de Costo', area: c.nombre, periodo: d.configuracion.periodo_actual, mensaje: `Ejecución ${c.pct_ejecucion.toFixed(1)}%`, severidad: c.pct_ejecucion >= 100 ? 'alta' : 'media', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const ingPres = d.presupuesto_ingresos.reduce((s, r) => s + r.presupuesto, 0);
    const ingReal = d.presupuesto_ingresos.reduce((s, r) => s + r.real, 0);
    const gasPres = d.presupuesto_gastos.reduce((s, r) => s + r.presupuesto, 0);
    const gasReal = d.presupuesto_gastos.reduce((s, r) => s + r.real, 0);
    const ejecGlobal = gasPres ? (gasReal / gasPres * 100) : 0;
    const desvGlobal = gasPres ? ((gasReal - gasPres) / gasPres * 100) : 0;
    return {
      ingresos_presupuesto: ingPres, ingresos_real: ingReal, cumplimiento_ingresos: ingPres ? (ingReal / ingPres * 100) : 0,
      gastos_presupuesto: gasPres, gastos_real: gasReal, ejecucion_global: ejecGlobal, desviacion_global: desvGlobal,
      utilidad_pres: ingPres - gasPres, utilidad_real: ingReal - gasReal,
      roi: ingPres ? ((ingReal - gasReal) / ingPres * 100) : 0,
      alertas_activas: d.control_alertas.length,
      solicitudes_pendientes: d.solicitudes_modificacion.filter(s => s.estatus === 'pendiente' || s.estatus === 'en_revision').length,
      periodo_actual: d.configuracion.periodo_actual
    };
  },

  getComparativoMensual() {
    return this.data.meta.months.map(m => {
      const ing = this.data.presupuesto_ingresos.find(r => r.periodo === m);
      const gas = this.data.presupuesto_gastos.filter(r => r.periodo === m);
      return {
        periodo: m,
        ing_pres: ing?.presupuesto || 0, ing_real: ing?.real || 0,
        gas_pres: gas.reduce((s, g) => s + g.presupuesto, 0),
        gas_real: gas.reduce((s, g) => s + g.real, 0)
      };
    });
  },

  updatePresupuesto(table, id, field, value) {
    if (!this.can('editar')) return { error: 'Sin permiso' };
    const item = this.data[table]?.find(x => x.id === id);
    if (!item) return { error: 'No encontrado' };
    const antes = item[field];
    item[field] = typeof antes === 'number' ? parseFloat(value) || 0 : value;
    item.updated_at = this._ts();
    item.updated_by = this.CURRENT_USER.nombre;
    this.log(table, id, 'editar', `${field}: ${antes} → ${item[field]}`);
    this._recalcAll();
    return { ok: true };
  },

  crudAdd(table, record) {
    if (!this.can('crear')) return { error: 'Sin permiso' };
    const item = { id: this._uid(table.slice(0, 4).toUpperCase()), ...this._meta(), ...record };
    this.data[table].unshift(item);
    this.log(table, item.id, 'crear', JSON.stringify(item).slice(0, 120));
    this._recalcAll();
    return { ok: true, item };
  },

  crudUpdate(table, id, updates) {
    if (!this.can('editar')) return { error: 'Sin permiso' };
    const idx = this.data[table].findIndex(x => x.id === id);
    if (idx < 0) return { error: 'No encontrado' };
    Object.assign(this.data[table][idx], updates, { updated_at: this._ts(), updated_by: this.CURRENT_USER.nombre });
    this.log(table, id, 'editar', JSON.stringify(updates).slice(0, 120));
    this._recalcAll();
    return { ok: true };
  },

  solicitarModificacion(sol) {
    if (!this.can('solicitar') && !this.can('crear')) return { error: 'Sin permiso' };
    const item = { id: this._uid('SOL'), estatus: 'pendiente', nivel: 1, monto_aprobado: 0, ...this._meta({ estatus: 'pendiente' }), ...sol };
    this.data.solicitudes_modificacion.unshift(item);
    this.data.aprobaciones.unshift({ id: this._uid('APR'), solicitud_id: item.id, nivel: 1, aprobador_rol: 'Gerente de Área', estatus: 'pendiente', comentario: '', ...this._meta({ estatus: 'pendiente' }) });
    this.log('solicitudes_modificacion', item.id, 'solicitar', item.motivo);
    this._recalcAll();
    return { ok: true, item };
  },

  aprobarSolicitud(solId, nivel) {
    if (!this.can('aprobar') && !this.can('autorizar')) return { error: 'Sin permiso' };
    const apr = this.data.aprobaciones.find(a => a.solicitud_id === solId && a.nivel === nivel);
    if (!apr) return { error: 'Aprobación no encontrada' };
    apr.estatus = 'aprobado'; apr.comentario = 'Aprobado por ' + this.CURRENT_USER.nombre; apr.updated_at = this._ts();
    const sol = this.data.solicitudes_modificacion.find(s => s.id === solId);
    if (sol) {
      sol.nivel = nivel + 1;
      if (nivel >= 3) { sol.estatus = 'aprobada'; sol.monto_aprobado = sol.monto_solicitado; }
      else {
        this.data.aprobaciones.push({ id: this._uid('APR'), solicitud_id: solId, nivel: nivel + 1, aprobador_rol: ['', 'Director Financiero', 'Comité de Presupuestos'][nivel], estatus: 'pendiente', comentario: '', ...this._meta({ estatus: 'pendiente' }) });
      }
    }
    this.log('aprobaciones', apr.id, 'aprobar', `Nivel ${nivel}`);
    this._recalcAll();
    return { ok: true };
  },

  cerrarEjercicio(id) {
    if (!this.can('cerrar_ejercicio')) return { error: 'Sin permiso' };
    const e = this.data.ejercicios_presupuestales.find(x => x.id === id);
    if (!e) return { error: 'No encontrado' };
    e.estatus = 'cerrado'; e.updated_at = this._ts();
    this.log('ejercicios_presupuestales', id, 'cerrar', e.nombre);
    this._save();
    return { ok: true };
  },

  simularNomina(incrementoPct, contrataciones) {
    const d = this.data;
    const base = d.presupuesto_nomina.reduce((s, n) => s + n.total_presupuesto, 0);
    const extra = base * (incrementoPct / 100) + contrataciones * 18500 * 12;
    return { base_anual: base, proyeccion: Math.round(base + extra), incremento: incrementoPct, contrataciones };
  },

  filter(rows, f) {
    return rows.filter(r => {
      if (r.deleted_at) return false;
      if (f.search) { const q = f.search.toLowerCase(); if (!Object.values(r).join(' ').toLowerCase().includes(q)) return false; }
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.periodo && f.periodo !== 'Todos' && r.periodo !== f.periodo) return false;
      return true;
    });
  },

  paginate(rows, page, size) {
    const pages = Math.max(1, Math.ceil(rows.length / size));
    const p = Math.min(Math.max(1, page), pages);
    return { rows: rows.slice((p - 1) * size, p * size), page: p, pages, total: rows.length };
  }
};

window.PresupuestosData = PresupuestosData;