/**
 * CONTABILIDAD DATA V10 — ERP Eben Ezer Aviation
 * Restaurante El Sabor Norteño · NIF · SAT · Jun 2025 – May 2026
 *
 * TABLAS PRINCIPALES Y RELACIONES:
 * ─────────────────────────────────────────────────────────────
 * catalogo_cuentas (1) ──< poliza_movimientos (N) >── polizas (1)
 * centros_costo (1) ──< poliza_movimientos.centro_costo_id
 * departamentos (1) ──< polizas.departamento_id
 * ejercicios_fiscales (1) ──< periodos_contables (N)
 * periodos_contables (1) ──< polizas.periodo_id
 * asientos_automaticos ──> genera polizas vía reglas
 * conciliaciones ── cuenta_bancaria_id / cuenta_contable_id
 * bitacora_cambios / auditoria — trazabilidad global
 * empresas_consolidacion — multiempresa demo
 */
const ContabilidadData = {
  STORAGE_KEY: 'eea-contabilidad-v10',
  CURRENT_USER: { id: 'USR-001', nombre: 'Admin ERP', rol: 'administrador', ip: '192.168.1.10' },

  ROLES: {
    contador: { label: 'Contador', permisos: ['crear', 'editar', 'ver'] },
    supervisor: { label: 'Supervisor Contable', permisos: ['crear', 'editar', 'aprobar', 'ver'] },
    gerente: { label: 'Gerente Financiero', permisos: ['crear', 'editar', 'aprobar', 'cancelar', 'cerrar_periodo', 'ver'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar'] },
    administrador: { label: 'Administrador', permisos: ['crear', 'editar', 'aprobar', 'cancelar', 'cerrar_periodo', 'reabrir_periodo', 'configurar', 'ver', 'exportar'] }
  },

  MENUS: [
    { id: 'dashboard', label: 'Dashboard Contable', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'catalogo', label: 'Catálogo de Cuentas', icon: 'book-open', group: 'Estructura' },
    { id: 'clasificacion', label: 'Clasificación Contable', icon: 'folder-tree', group: 'Estructura' },
    { id: 'polizas', label: 'Pólizas Contables', icon: 'file-stack', group: 'Operación' },
    { id: 'movimientos', label: 'Movimientos Contables', icon: 'arrow-left-right', group: 'Operación' },
    { id: 'centros-costo', label: 'Centros de Costos', icon: 'target', group: 'Estructura' },
    { id: 'departamentos', label: 'Departamentos', icon: 'building', group: 'Estructura' },
    { id: 'ejercicios', label: 'Ejercicios Fiscales', icon: 'calendar-range', group: 'Periodos' },
    { id: 'periodos', label: 'Periodos Contables', icon: 'calendar-clock', group: 'Periodos' },
    { id: 'asientos-auto', label: 'Asientos Automáticos', icon: 'zap', group: 'Integración' },
    { id: 'diario', label: 'Diario General', icon: 'notebook', group: 'Libros' },
    { id: 'mayor', label: 'Libro Mayor', icon: 'book-marked', group: 'Libros' },
    { id: 'balanza', label: 'Balanza de Comprobación', icon: 'scale', group: 'Estados' },
    { id: 'resultados', label: 'Estado de Resultados', icon: 'trending-up', group: 'Estados' },
    { id: 'balance', label: 'Balance General', icon: 'landmark', group: 'Estados' },
    { id: 'flujo', label: 'Flujo de Efectivo', icon: 'waves', group: 'Estados' },
    { id: 'consolidacion', label: 'Consolidación Financiera', icon: 'git-merge', group: 'Grupo' },
    { id: 'conciliaciones', label: 'Conciliaciones', icon: 'check-check', group: 'Control' },
    { id: 'auditoria', label: 'Auditoría Contable', icon: 'shield', group: 'Control' },
    { id: 'config', label: 'Configuración Contable', icon: 'settings', group: 'Sistema' },
    { id: 'reportes', label: 'Reportes Contables', icon: 'file-output', group: 'Sistema' },
    { id: 'bitacora', label: 'Bitácora de Cambios', icon: 'history', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.contabilidad || this._generateSeed();
    if (!saved) this._save();
  },

  _load() {
    try { const r = localStorage.getItem(this.STORAGE_KEY); return r ? JSON.parse(r) : null; } catch { return null; }
  },
  _save() { try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data)); } catch {} },

  _ts() { return new Date().toISOString(); },
  _uid(p) { return p + '-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(); },
  _fmt(n) { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n || 0); },
  _months() {
    const m = [];
    for (let y = 2025, mo = 6; m.length < 12; mo++) { if (mo > 12) { mo = 1; y++; } m.push(`${y}-${String(mo).padStart(2, '0')}`); }
    return m;
  },
  _meta(extra = {}) {
    const u = this.CURRENT_USER;
    const t = this._ts();
    return { created_at: t, updated_at: t, created_by: u.nombre, updated_by: u.nombre, estatus: 'activo', deleted_at: null, ...extra };
  },

  can(action) {
    const rol = this.CURRENT_USER.rol;
    return (this.ROLES[rol]?.permisos || []).includes(action);
  },

  logBitacora(entidad, registroId, accion, antes, despues) {
    const entry = {
      id: this._uid('BIT'), ...this._meta(),
      usuario: this.CURRENT_USER.nombre, rol: this.CURRENT_USER.rol, ip: this.CURRENT_USER.ip,
      entidad, registro_id: registroId, accion, valor_anterior: antes, valor_nuevo: despues
    };
    this.data.bitacora_cambios.unshift(entry);
    this.data.auditoria.unshift({
      id: this._uid('AUD'), ...this._meta(),
      usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip,
      modulo: 'Contabilidad', accion, entidad, detalle: `${accion} · ${entidad} · ${registroId}`
    });
    this._save();
  },

  /* ── SEED ── */
  _generateSeed() {
    const months = this._months();
    const ventas = [892000, 945000, 1023000, 978000, 1056000, 1124000, 1089000, 1152000, 1098000, 1185000, 1210000, 1245000];

    const centros_costo = [
      { id: 'CC-001', codigo: 'COC', nombre: 'Cocina', responsable: 'Chef Ejecutivo', presupuesto_anual: 4200000, ...this._meta() },
      { id: 'CC-002', codigo: 'BAR', nombre: 'Bar', responsable: 'Jefe de Barra', presupuesto_anual: 1800000, ...this._meta() },
      { id: 'CC-003', codigo: 'SRV', nombre: 'Servicio', responsable: 'Maître', presupuesto_anual: 3200000, ...this._meta() },
      { id: 'CC-004', codigo: 'ADM', nombre: 'Administración', responsable: 'Contador', presupuesto_anual: 2800000, ...this._meta() },
      { id: 'CC-005', codigo: 'MKT', nombre: 'Marketing', responsable: 'Coord. Marketing', presupuesto_anual: 1500000, ...this._meta() },
      { id: 'CC-006', codigo: 'MNT', nombre: 'Mantenimiento', responsable: 'Jefe Mantenimiento', presupuesto_anual: 950000, ...this._meta() }
    ];

    const departamentos = [
      { id: 'DEP-001', codigo: 'FIN', nombre: 'Finanzas y Contabilidad', director: 'C.P. Patricia Gómez', ...this._meta() },
      { id: 'DEP-002', codigo: 'OPE', nombre: 'Operaciones Restaurante', director: 'Gerente Operaciones', ...this._meta() },
      { id: 'DEP-003', codigo: 'RH', nombre: 'Recursos Humanos', director: 'Lic. Ana Ruiz', ...this._meta() },
      { id: 'DEP-004', codigo: 'COM', nombre: 'Compras', director: 'Ing. Roberto Sánchez', ...this._meta() }
    ];

    const catalogo_cuentas = [
      { id: 'CTA-1000', codigo: '1000', nombre: 'ACTIVO', nivel: 1, padre_id: null, tipo: 'Activo', naturaleza: 'Deudora', rubro: 'Activo', requiere_cc: false, saldo: 0, ...this._meta() },
      { id: 'CTA-1100', codigo: '1100', nombre: 'Activo Circulante', nivel: 2, padre_id: 'CTA-1000', tipo: 'Activo', naturaleza: 'Deudora', rubro: 'Activo Circulante', requiere_cc: false, saldo: 0, ...this._meta() },
      { id: 'CTA-1101', codigo: '1101', nombre: 'Caja General', nivel: 3, padre_id: 'CTA-1100', tipo: 'Activo', naturaleza: 'Deudora', rubro: 'Activo Circulante', requiere_cc: true, saldo: 48500, ...this._meta() },
      { id: 'CTA-1102', codigo: '1102', nombre: 'Bancos — Banorte', nivel: 3, padre_id: 'CTA-1100', tipo: 'Activo', naturaleza: 'Deudora', rubro: 'Activo Circulante', requiere_cc: false, saldo: 342800, ...this._meta() },
      { id: 'CTA-1103', codigo: '1103', nombre: 'Bancos — BBVA', nivel: 3, padre_id: 'CTA-1100', tipo: 'Activo', naturaleza: 'Deudora', rubro: 'Activo Circulante', requiere_cc: false, saldo: 198450, ...this._meta() },
      { id: 'CTA-1200', codigo: '1200', nombre: 'Clientes', nivel: 3, padre_id: 'CTA-1100', tipo: 'Activo', naturaleza: 'Deudora', rubro: 'Activo Circulante', requiere_cc: false, saldo: 89400, ...this._meta() },
      { id: 'CTA-1300', codigo: '1300', nombre: 'Inventarios', nivel: 3, padre_id: 'CTA-1100', tipo: 'Activo', naturaleza: 'Deudora', rubro: 'Activo Circulante', requiere_cc: true, saldo: 186200, ...this._meta() },
      { id: 'CTA-1400', codigo: '1400', nombre: 'IVA Acreditable', nivel: 3, padre_id: 'CTA-1100', tipo: 'Activo', naturaleza: 'Deudora', rubro: 'Activo Circulante', requiere_cc: false, saldo: 0, ...this._meta() },
      { id: 'CTA-1500', codigo: '1500', nombre: 'Activo Fijo', nivel: 2, padre_id: 'CTA-1000', tipo: 'Activo', naturaleza: 'Deudora', rubro: 'Activo Fijo', requiere_cc: true, saldo: 0, ...this._meta() },
      { id: 'CTA-1501', codigo: '1501', nombre: 'Equipo de Cocina', nivel: 3, padre_id: 'CTA-1500', tipo: 'Activo', naturaleza: 'Deudora', rubro: 'Activo Fijo', requiere_cc: true, saldo: 457188, ...this._meta() },
      { id: 'CTA-1502', codigo: '1502', nombre: 'Mobiliario y Equipo', nivel: 3, padre_id: 'CTA-1500', tipo: 'Activo', naturaleza: 'Deudora', rubro: 'Activo Fijo', requiere_cc: true, saldo: 240667, ...this._meta() },
      { id: 'CTA-1509', codigo: '1509', nombre: 'Depreciación Acumulada', nivel: 3, padre_id: 'CTA-1500', tipo: 'Activo', naturaleza: 'Acreedora', rubro: 'Activo Fijo', requiere_cc: false, saldo: -448145, ...this._meta() },
      { id: 'CTA-2000', codigo: '2000', nombre: 'PASIVO', nivel: 1, padre_id: null, tipo: 'Pasivo', naturaleza: 'Acreedora', rubro: 'Pasivo', requiere_cc: false, saldo: 0, ...this._meta() },
      { id: 'CTA-2100', codigo: '2100', nombre: 'Pasivo Corto Plazo', nivel: 2, padre_id: 'CTA-2000', tipo: 'Pasivo', naturaleza: 'Acreedora', rubro: 'Pasivo Corto Plazo', requiere_cc: false, saldo: 0, ...this._meta() },
      { id: 'CTA-2101', codigo: '2101', nombre: 'Proveedores', nivel: 3, padre_id: 'CTA-2100', tipo: 'Pasivo', naturaleza: 'Acreedora', rubro: 'Pasivo Corto Plazo', requiere_cc: false, saldo: 124500, ...this._meta() },
      { id: 'CTA-2102', codigo: '2102', nombre: 'IVA Trasladado por Pagar', nivel: 3, padre_id: 'CTA-2100', tipo: 'Pasivo', naturaleza: 'Acreedora', rubro: 'Pasivo Corto Plazo', requiere_cc: false, saldo: 0, ...this._meta() },
      { id: 'CTA-2103', codigo: '2103', nombre: 'ISR por Pagar', nivel: 3, padre_id: 'CTA-2100', tipo: 'Pasivo', naturaleza: 'Acreedora', rubro: 'Pasivo Corto Plazo', requiere_cc: false, saldo: 186400, ...this._meta() },
      { id: 'CTA-2200', codigo: '2200', nombre: 'Pasivo Largo Plazo', nivel: 2, padre_id: 'CTA-2000', tipo: 'Pasivo', naturaleza: 'Acreedora', rubro: 'Pasivo Largo Plazo', requiere_cc: false, saldo: 0, ...this._meta() },
      { id: 'CTA-2201', codigo: '2201', nombre: 'Créditos Bancarios', nivel: 3, padre_id: 'CTA-2200', tipo: 'Pasivo', naturaleza: 'Acreedora', rubro: 'Pasivo Largo Plazo', requiere_cc: false, saldo: 790000, ...this._meta() },
      { id: 'CTA-3000', codigo: '3000', nombre: 'CAPITAL', nivel: 1, padre_id: null, tipo: 'Capital', naturaleza: 'Acreedora', rubro: 'Capital Contable', requiere_cc: false, saldo: 0, ...this._meta() },
      { id: 'CTA-3100', codigo: '3100', nombre: 'Capital Social', nivel: 2, padre_id: 'CTA-3000', tipo: 'Capital', naturaleza: 'Acreedora', rubro: 'Capital Contable', requiere_cc: false, saldo: 1500000, ...this._meta() },
      { id: 'CTA-3200', codigo: '3200', nombre: 'Utilidades Retenidas', nivel: 2, padre_id: 'CTA-3000', tipo: 'Capital', naturaleza: 'Acreedora', rubro: 'Capital Contable', requiere_cc: false, saldo: 0, ...this._meta() },
      { id: 'CTA-4000', codigo: '4000', nombre: 'INGRESOS', nivel: 1, padre_id: null, tipo: 'Ingreso', naturaleza: 'Acreedora', rubro: 'Ingresos', requiere_cc: true, saldo: 0, ...this._meta() },
      { id: 'CTA-4100', codigo: '4100', nombre: 'Ventas Alimentos', nivel: 2, padre_id: 'CTA-4000', tipo: 'Ingreso', naturaleza: 'Acreedora', rubro: 'Ingresos', requiere_cc: true, saldo: 0, ...this._meta() },
      { id: 'CTA-4200', codigo: '4200', nombre: 'Ventas Bebidas', nivel: 2, padre_id: 'CTA-4000', tipo: 'Ingreso', naturaleza: 'Acreedora', rubro: 'Ingresos', requiere_cc: true, saldo: 0, ...this._meta() },
      { id: 'CTA-4300', codigo: '4300', nombre: 'Ventas Eventos', nivel: 2, padre_id: 'CTA-4000', tipo: 'Ingreso', naturaleza: 'Acreedora', rubro: 'Ingresos', requiere_cc: true, saldo: 0, ...this._meta() },
      { id: 'CTA-5000', codigo: '5000', nombre: 'COSTOS', nivel: 1, padre_id: null, tipo: 'Costo', naturaleza: 'Deudora', rubro: 'Costos', requiere_cc: true, saldo: 0, ...this._meta() },
      { id: 'CTA-5100', codigo: '5100', nombre: 'Costo de Ventas', nivel: 2, padre_id: 'CTA-5000', tipo: 'Costo', naturaleza: 'Deudora', rubro: 'Costos', requiere_cc: true, saldo: 0, ...this._meta() },
      { id: 'CTA-6000', codigo: '6000', nombre: 'GASTOS', nivel: 1, padre_id: null, tipo: 'Gasto', naturaleza: 'Deudora', rubro: 'Gastos Operativos', requiere_cc: true, saldo: 0, ...this._meta() },
      { id: 'CTA-6100', codigo: '6100', nombre: 'Gastos de Personal', nivel: 2, padre_id: 'CTA-6000', tipo: 'Gasto', naturaleza: 'Deudora', rubro: 'Gastos Operativos', requiere_cc: true, saldo: 0, ...this._meta() },
      { id: 'CTA-6200', codigo: '6200', nombre: 'Renta', nivel: 2, padre_id: 'CTA-6000', tipo: 'Gasto', naturaleza: 'Deudora', rubro: 'Gastos Operativos', requiere_cc: true, saldo: 0, ...this._meta() },
      { id: 'CTA-6300', codigo: '6300', nombre: 'Servicios Públicos', nivel: 2, padre_id: 'CTA-6000', tipo: 'Gasto', naturaleza: 'Deudora', rubro: 'Gastos Operativos', requiere_cc: true, saldo: 0, ...this._meta() },
      { id: 'CTA-6400', codigo: '6400', nombre: 'Depreciación', nivel: 2, padre_id: 'CTA-6000', tipo: 'Gasto', naturaleza: 'Deudora', rubro: 'Gastos Operativos', requiere_cc: true, saldo: 0, ...this._meta() }
    ];

    const ejercicios_fiscales = [
      { id: 'EJF-2025', anio: 2025, fecha_inicio: '2025-01-01', fecha_fin: '2025-12-31', estatus_contable: 'cerrado', ...this._meta({ estatus: 'cerrado' }) },
      { id: 'EJF-2026', anio: 2026, fecha_inicio: '2026-01-01', fecha_fin: '2026-12-31', estatus_contable: 'abierto', ...this._meta() }
    ];

    const periodos_contables = months.map((m, i) => ({
      id: 'PER-' + m, ejercicio_id: m.startsWith('2025') ? 'EJF-2025' : 'EJF-2026',
      periodo: m, nombre: new Date(m + '-01').toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }),
      estatus: i < 11 ? 'cerrado' : 'abierto', bloqueado: i < 11,
      fecha_cierre: i < 11 ? m + '-28' : null, cerrado_por: i < 11 ? 'C.P. Patricia Gómez' : null,
      ...this._meta({ estatus: i < 11 ? 'cerrado' : 'abierto' })
    }));

    const asientos_automaticos = [
      { id: 'AA-001', modulo_origen: 'Ventas', evento: 'Factura emitida', cuenta_debe: '1101', cuenta_haber: '4100', descripcion: 'Venta alimentos mostrador', activo: true, porcentaje_iva: 16, ...this._meta() },
      { id: 'AA-002', modulo_origen: 'Compras', evento: 'Factura proveedor', cuenta_debe: '5100', cuenta_haber: '2101', descripcion: 'Compra insumos cocina', activo: true, porcentaje_iva: 16, ...this._meta() },
      { id: 'AA-003', modulo_origen: 'Nómina', evento: 'Pago nómina quincenal', cuenta_debe: '6100', cuenta_haber: '1102', descripcion: 'Sueldos y salarios', activo: true, ...this._meta() },
      { id: 'AA-004', modulo_origen: 'Bancos', evento: 'Depósito ventas', cuenta_debe: '1102', cuenta_haber: '1101', descripcion: 'Traspaso caja a banco', activo: true, ...this._meta() },
      { id: 'AA-005', modulo_origen: 'Tesorería', evento: 'Pago proveedor', cuenta_debe: '2101', cuenta_haber: '1102', descripcion: 'Liquidación CxP', activo: true, ...this._meta() },
      { id: 'AA-006', modulo_origen: 'Inventarios', evento: 'Entrada inventario', cuenta_debe: '1300', cuenta_haber: '2101', descripcion: 'Recepción mercancía', activo: true, ...this._meta() },
      { id: 'AA-007', modulo_origen: 'Activos Fijos', evento: 'Depreciación mensual', cuenta_debe: '6400', cuenta_haber: '1509', descripcion: 'Depreciación equipo', activo: true, ...this._meta() }
    ];

    const polizas = [];
    const poliza_movimientos = [];
    let totalIngresos = 0, totalCostos = 0, totalGastos = 0, ivaTras = 0, ivaAcre = 0;

    months.forEach((month, mi) => {
      const venta = ventas[mi];
      const alim = Math.round(venta * 0.62), beb = Math.round(venta * 0.28), evt = venta - alim - beb;
      const iva = Math.round(venta * 0.16);
      const costo = Math.round(venta * 0.38);
      const nomina = Math.round(venta * 0.22);
      const renta = 45000, servicios = 18500, depr = 12000;
      const periodo_id = 'PER-' + month;

      totalIngresos += venta; totalCostos += costo;
      totalGastos += nomina + renta + servicios + depr;
      ivaTras += iva; ivaAcre += Math.round(costo * 0.16);

      const polVenta = { id: 'POL-ING-' + month, numero: 'PI-' + month.replace('-', ''), tipo: 'Ingreso', fecha: month + '-28', concepto: 'Registro ventas del periodo', periodo_id, departamento_id: 'DEP-002', total_debe: venta + iva, total_haber: venta + iva, estatus_poliza: 'contabilizada', aprobacion: { nivel1: true, nivel2: true, aprobado_por: 'C.P. Patricia Gómez' }, origen: 'Ventas (automático)', adjuntos: 1, ...this._meta({ estatus: 'contabilizada' }) };
      polizas.push(polVenta);
      [['1101', venta * 0.35 + iva, 0], ['1102', venta * 0.65, 0], ['4100', 0, alim], ['4200', 0, beb], ['4300', 0, evt], ['2102', 0, iva]].forEach(([cta, d, h], idx) => {
        if (d || h) poliza_movimientos.push({ id: `MOV-${month}-V${idx}`, poliza_id: polVenta.id, cuenta_codigo: cta, centro_costo_id: 'CC-001', debe: d, haber: h, concepto: polVenta.concepto, fecha: polVenta.fecha, ...this._meta() });
      });

      const polEgr = { id: 'POL-EGR-' + month, numero: 'PE-' + month.replace('-', ''), tipo: 'Egreso', fecha: month + '-18', concepto: 'Costos y gastos operativos', periodo_id, departamento_id: 'DEP-001', total_debe: costo + nomina + renta + servicios + depr + Math.round(costo * 0.16), total_haber: costo + nomina + renta + servicios + depr + Math.round(costo * 0.16), estatus_poliza: 'contabilizada', aprobacion: { nivel1: true, nivel2: true, aprobado_por: 'C.P. Patricia Gómez' }, origen: 'Compras/Nómina (automático)', adjuntos: 2, ...this._meta({ estatus: 'contabilizada' }) };
      polizas.push(polEgr);
      const ivaC = Math.round(costo * 0.16);
      [['5100', costo, 0], ['1400', ivaC, 0], ['6100', nomina, 0], ['6200', renta, 0], ['6300', servicios, 0], ['6400', depr, 0], ['2101', 0, costo + ivaC], ['1102', 0, nomina + renta + servicios + depr]].forEach(([cta, d, h], idx) => {
        if (d || h) poliza_movimientos.push({ id: `MOV-${month}-E${idx}`, poliza_id: polEgr.id, cuenta_codigo: cta, centro_costo_id: 'CC-004', debe: d, haber: h, concepto: polEgr.concepto, fecha: polEgr.fecha, ...this._meta() });
      });

      if (mi === 11) {
        const polCierre = { id: 'POL-CIERRE-' + month, numero: 'PC-202605', tipo: 'Cierre', fecha: '2026-05-31', concepto: 'Póliza de cierre mensual', periodo_id, departamento_id: 'DEP-001', total_debe: venta, total_haber: venta, estatus_poliza: 'aprobada', aprobacion: { nivel1: true, nivel2: false, aprobado_por: 'C.P. Patricia Gómez' }, origen: 'Manual', adjuntos: 0, ...this._meta({ estatus: 'aprobada' }) };
        polizas.push(polCierre);
      }
    });

    const conciliaciones = [
      { id: 'CON-001', tipo: 'Bancaria', cuenta: '1102 — Banorte', periodo: '2026-05', saldo_libros: 342800, saldo_banco: 341600, diferencia: 1200, partidas: 2, estatus: 'en_proceso', ...this._meta() },
      { id: 'CON-002', tipo: 'Bancaria', cuenta: '1103 — BBVA', periodo: '2026-05', saldo_libros: 198450, saldo_banco: 198450, diferencia: 0, partidas: 0, estatus: 'conciliada', ...this._meta({ estatus: 'conciliada' }) },
      { id: 'CON-003', tipo: 'Contable', cuenta: '2101 — Proveedores', periodo: '2026-05', saldo_libros: 124500, saldo_banco: 124500, diferencia: 0, partidas: 0, estatus: 'conciliada', ...this._meta({ estatus: 'conciliada' }) }
    ];

    const empresas_consolidacion = [
      { id: 'EMP-001', nombre: 'El Sabor Norteño, S.A. de C.V.', rfc: 'ESN140615AB3', participacion: 100, ingresos: totalIngresos, activos: 1320000, pasivos: 1100900, utilidad: totalIngresos - totalCostos - totalGastos, ...this._meta() },
      { id: 'EMP-002', nombre: 'Catering del Norteño, S. de R.L.', rfc: 'CDN200101WX4', participacion: 80, ingresos: Math.round(totalIngresos * 0.12), activos: 320000, pasivos: 85000, utilidad: Math.round(totalIngresos * 0.02), ...this._meta() },
      { id: 'EMP-003', nombre: 'ESN Bebidas Premium, S.A.', rfc: 'EBP220815YZ1', participacion: 60, ingresos: Math.round(totalIngresos * 0.05), activos: 180000, pasivos: 42000, utilidad: Math.round(totalIngresos * 0.008), ...this._meta() }
    ];

    const configuracion = {
      id: 'CFG-001', empresa: 'El Sabor Norteño, S.A. de C.V.', rfc: 'ESN140615AB3',
      regimen_fiscal: '601 — General de Ley PM', moneda_base: 'MXN', ejercicio_actual: 'EJF-2026',
      periodo_actual: 'PER-2026-05', decimales: 2, metodo_inventario: 'PEPS',
      metodo_depreciacion: 'Línea recta', nif_version: 'NIF 2024', auto_asientos: true,
      ...this._meta()
    };

    catalogo_cuentas.find(c => c.codigo === '2102').saldo = ivaTras - ivaAcre;
    catalogo_cuentas.find(c => c.codigo === '1400').saldo = ivaAcre;
    catalogo_cuentas.find(c => c.codigo === '4100').saldo = -Math.round(totalIngresos * 0.62);
    catalogo_cuentas.find(c => c.codigo === '4200').saldo = -Math.round(totalIngresos * 0.28);
    catalogo_cuentas.find(c => c.codigo === '4300').saldo = -(totalIngresos - Math.round(totalIngresos * 0.62) - Math.round(totalIngresos * 0.28));
    catalogo_cuentas.find(c => c.codigo === '5100').saldo = totalCostos;
    catalogo_cuentas.find(c => c.codigo === '6100').saldo = Math.round(totalIngresos * 0.22 * 12 / 12 * 12);
    const utilidad = totalIngresos - totalCostos - totalGastos;
    catalogo_cuentas.find(c => c.codigo === '3200').saldo = -utilidad;

    return {
      catalogo_cuentas, centros_costo, departamentos, ejercicios_fiscales, periodos_contables,
      asientos_automaticos, polizas, poliza_movimientos, conciliaciones, empresas_consolidacion,
      configuracion,
      bitacora_cambios: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'administrador', ip: '127.0.0.1', entidad: 'contabilidad', registro_id: '—', accion: 'inicializar', valor_anterior: null, valor_nuevo: 'Seed V10' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Contabilidad', accion: 'inicializar', entidad: 'sistema', detalle: 'Datos semilla 12 meses generados' }],
      meta: { totalIngresos, totalCostos, totalGastos, utilidad, ivaTras, ivaAcre, ventas, months }
    };
  },

  reset() { this.data = this._generateSeed(); this._save(); },

  getCuenta(codigo) { return this.data.catalogo_cuentas.find(c => c.codigo === codigo && !c.deleted_at); },

  isPeriodoAbierto(periodoId) {
    const p = this.data.periodos_contables.find(x => x.id === periodoId);
    return p && p.estatus === 'abierto' && !p.bloqueado;
  },

  validatePoliza(movimientos) {
    const debe = movimientos.reduce((s, m) => s + (m.debe || 0), 0);
    const haber = movimientos.reduce((s, m) => s + (m.haber || 0), 0);
    return { valid: Math.abs(debe - haber) < 0.01, debe, haber, diff: debe - haber };
  },

  addPoliza(poliza, movimientos) {
    const v = this.validatePoliza(movimientos);
    if (!v.valid) return { error: `Póliza descuadrada: diferencia ${this._fmt(v.diff)}` };
    if (!this.isPeriodoAbierto(poliza.periodo_id)) return { error: 'Periodo contable cerrado o bloqueado' };
    if (!this.can('crear')) return { error: 'Sin permiso para crear pólizas' };
    const id = this._uid('POL');
    const p = { id, numero: 'PD-' + Date.now().toString().slice(-6), estatus_poliza: 'borrador', aprobacion: { nivel1: false, nivel2: false }, origen: 'Manual', adjuntos: 0, total_debe: v.debe, total_haber: v.haber, ...this._meta(), ...poliza };
    this.data.polizas.unshift(p);
    movimientos.forEach((m, i) => {
      this.data.poliza_movimientos.unshift({ id: this._uid('MOV'), poliza_id: id, ...m, ...this._meta() });
    });
    this.logBitacora('polizas', id, 'crear', null, p);
    this._save();
    return { ok: true, poliza: p };
  },

  aprobarPoliza(id, nivel) {
    if (!this.can('aprobar')) return { error: 'Sin permiso' };
    const p = this.data.polizas.find(x => x.id === id);
    if (!p) return { error: 'No encontrada' };
    if (nivel === 1) p.aprobacion.nivel1 = true;
    if (nivel === 2) { if (!p.aprobacion.nivel1) return { error: 'Requiere aprobación nivel 1' }; p.aprobacion.nivel2 = true; p.estatus_poliza = 'contabilizada'; p.estatus = 'contabilizada'; }
    p.aprobacion.aprobado_por = this.CURRENT_USER.nombre;
    p.updated_at = this._ts();
    this.logBitacora('polizas', id, 'aprobar_nivel_' + nivel, null, p.estatus_poliza);
    this._save();
    return { ok: true };
  },

  cancelarPoliza(id, motivo) {
    if (!this.can('cancelar')) return { error: 'Sin permiso' };
    const p = this.data.polizas.find(x => x.id === id);
    if (!p) return { error: 'No encontrada' };
    p.estatus_poliza = 'cancelada'; p.estatus = 'cancelada'; p.motivo_cancelacion = motivo;
    this.logBitacora('polizas', id, 'cancelar', 'contabilizada', motivo);
    this._save();
    return { ok: true };
  },

  cerrarPeriodo(id) {
    if (!this.can('cerrar_periodo')) return { error: 'Sin permiso' };
    const p = this.data.periodos_contables.find(x => x.id === id);
    if (!p || p.estatus === 'cerrado') return { error: 'Periodo no válido' };
    p.estatus = 'cerrado'; p.bloqueado = true; p.fecha_cierre = this._ts().slice(0, 10); p.cerrado_por = this.CURRENT_USER.nombre;
    this.logBitacora('periodos_contables', id, 'cerrar', 'abierto', 'cerrado');
    this._save();
    return { ok: true };
  },

  reabrirPeriodo(id) {
    if (!this.can('reabrir_periodo')) return { error: 'Sin permiso' };
    const p = this.data.periodos_contables.find(x => x.id === id);
    if (!p) return { error: 'No encontrado' };
    p.estatus = 'abierto'; p.bloqueado = false;
    this.logBitacora('periodos_contables', id, 'reabrir', 'cerrado', 'abierto');
    this._save();
    return { ok: true };
  },

  getBalanza(periodoFilter) {
    const cuentas = this.data.catalogo_cuentas.filter(c => c.nivel >= 3 && !c.deleted_at);
    return cuentas.map(c => {
      const movs = this.data.poliza_movimientos.filter(m => m.cuenta_codigo === c.codigo && (!periodoFilter || m.fecha?.startsWith(periodoFilter)));
      const cargos = movs.reduce((s, m) => s + m.debe, 0);
      const abonos = movs.reduce((s, m) => s + m.haber, 0);
      const saldoIni = c.saldo - (c.naturaleza === 'Deudora' ? cargos - abonos : abonos - cargos);
      const saldoFin = c.naturaleza === 'Deudora' ? saldoIni + cargos - abonos : saldoIni + abonos - cargos;
      return { codigo: c.codigo, nombre: c.nombre, saldo_inicial: saldoIni, cargos, abonos, saldo_final: saldoFin };
    });
  },

  getMayor(codigoCuenta) {
    const movs = this.data.poliza_movimientos.filter(m => m.cuenta_codigo === codigoCuenta).sort((a, b) => a.fecha.localeCompare(b.fecha));
    let saldo = 0;
    const cta = this.getCuenta(codigoCuenta);
    const deudora = cta?.naturaleza === 'Deudora';
    return movs.map(m => {
      saldo += deudora ? m.debe - m.haber : m.haber - m.debe;
      return { ...m, saldo_acumulado: saldo, poliza: this.data.polizas.find(p => p.id === m.poliza_id)?.numero };
    });
  },

  getEstadoResultados() {
    const ing = this.data.meta.totalIngresos;
    const cost = this.data.meta.totalCostos;
    const gast = this.data.meta.totalGastos;
    const utilBruta = ing - cost;
    const utilOper = utilBruta - gast;
    const isr = Math.round(utilOper * 0.3);
    const utilNeta = utilOper - isr;
    return {
      ingresos: [{ concepto: 'Ventas Alimentos', monto: Math.round(ing * 0.62) }, { concepto: 'Ventas Bebidas', monto: Math.round(ing * 0.28) }, { concepto: 'Ventas Eventos', monto: ing - Math.round(ing * 0.62) - Math.round(ing * 0.28) }],
      costos: [{ concepto: 'Costo de Ventas', monto: cost }],
      gastos: [{ concepto: 'Gastos de Personal', monto: Math.round(ing * 0.22 * 12) }, { concepto: 'Renta', monto: 540000 }, { concepto: 'Servicios', monto: 222000 }, { concepto: 'Depreciación', monto: 144000 }],
      utilidad_bruta: utilBruta, utilidad_operativa: utilOper, isr, utilidad_neta: utilNeta,
      margen_bruto: (utilBruta / ing * 100), margen_neto: (utilNeta / ing * 100)
    };
  },

  getBalanceGeneral() {
    const activoCirc = 48500 + 342800 + 198450 + 89400 + 186200 + this.data.meta.ivaAcre;
    const activoFijo = 457188 + 240667 - 448145;
    const pasivoCP = 124500 + (this.data.meta.ivaTras - this.data.meta.ivaAcre) + 186400;
    const pasivoLP = 790000;
    const capital = 1500000 + this.data.meta.utilidad;
    return {
      activo: { circulante: activoCirc, fijo: activoFijo, total: activoCirc + activoFijo },
      pasivo: { corto_plazo: pasivoCP, largo_plazo: pasivoLP, total: pasivoCP + pasivoLP },
      capital: { social: 1500000, utilidades: this.data.meta.utilidad, total: capital },
      ecuacion: (activoCirc + activoFijo) - (pasivoCP + pasivoLP + capital)
    };
  },

  getFlujoEfectivo() {
    const op = this.data.meta.utilidad + 144000;
    const inv = -85000;
    const fin = -254400;
    return {
      directo: { operacion: op, inversion: inv, financiamiento: fin, neto: op + inv + fin },
      indirecto: { utilidad: this.data.meta.utilidad, depreciacion: 144000, cambio_cxc: -12000, cambio_cxp: 18000, neto_operacion: op, inversion: inv, financiamiento: fin, neto: op + inv + fin }
    };
  },

  getKpis() {
    const er = this.getEstadoResultados();
    const bal = this.getBalanceGeneral();
    return {
      activo_total: bal.activo.total, pasivo_total: bal.pasivo.total, capital: bal.capital.total,
      utilidad_neta: er.utilidad_neta, margen_neto: er.margen_neto,
      polizas_mes: this.data.polizas.filter(p => p.fecha?.startsWith('2026-05')).length,
      polizas_pendientes: this.data.polizas.filter(p => p.estatus_poliza === 'borrador' || p.estatus_poliza === 'aprobada').length,
      periodo_actual: this.data.configuracion.periodo_actual,
      cuentas_activas: this.data.catalogo_cuentas.filter(c => !c.deleted_at).length
    };
  },

  filter(rows, f) {
    return rows.filter(r => {
      if (f.search) { const q = f.search.toLowerCase(); if (!Object.values(r).join(' ').toLowerCase().includes(q)) return false; }
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus && r.estatus_poliza !== f.estatus) return false;
      if (f.tipo && f.tipo !== 'Todos' && r.tipo !== f.tipo) return false;
      if (f.fechaDesde && r.fecha < f.fechaDesde) return false;
      if (f.fechaHasta && r.fecha > f.fechaHasta) return false;
      return true;
    });
  },

  paginate(rows, page, size) {
    const pages = Math.max(1, Math.ceil(rows.length / size));
    const p = Math.min(Math.max(1, page), pages);
    return { rows: rows.slice((p - 1) * size, p * size), page: p, pages, total: rows.length };
  },

  crudAdd(table, record) {
    if (!this.can('crear')) return { error: 'Sin permiso' };
    const item = { id: this._uid(table.slice(0, 3).toUpperCase()), ...this._meta(), ...record };
    this.data[table].unshift(item);
    this.logBitacora(table, item.id, 'crear', null, JSON.stringify(item).slice(0, 200));
    this._save();
    return { ok: true, item };
  },

  crudUpdate(table, id, updates) {
    if (!this.can('editar')) return { error: 'Sin permiso' };
    const idx = this.data[table].findIndex(x => x.id === id);
    if (idx < 0) return { error: 'No encontrado' };
    const antes = JSON.stringify(this.data[table][idx]);
    this.data[table][idx] = { ...this.data[table][idx], ...updates, updated_at: this._ts(), updated_by: this.CURRENT_USER.nombre };
    this.logBitacora(table, id, 'editar', antes.slice(0, 200), JSON.stringify(this.data[table][idx]).slice(0, 200));
    this._save();
    return { ok: true };
  },

  crudDelete(table, id) {
    if (!this.can('editar')) return { error: 'Sin permiso' };
    const item = this.data[table].find(x => x.id === id);
    if (!item) return { error: 'No encontrado' };
    item.deleted_at = this._ts(); item.estatus = 'eliminado';
    this.logBitacora(table, id, 'eliminar', 'activo', 'eliminado');
    this._save();
    return { ok: true };
  }
};

window.ContabilidadData = ContabilidadData;