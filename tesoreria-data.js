/**
 * TESORERÍA DATA V11 — ERP Eben Ezer Aviation
 * Restaurante El Sabor Norteño · Cash Management · Jun 2025 – May 2026
 *
 * RELACIONES:
 * cajas (1) ──< movimientos_caja (N)
 * cuentas_bancarias (1) ──< movimientos_bancarios (N)
 * transferencias_internas ── origen/destino caja o banco
 * programacion_pagos / programacion_cobros ── CxP / CxC
 * fondos_fijos ──< comprobaciones_fondo_fijo
 * anticipos ── empleado o proveedor
 * cheques ── cuenta_bancaria_id
 * inversiones_temporales / creditos ── posición financiera
 * alertas / autorizaciones ── flujos multinivel
 */
const TesoreriaData = {
  STORAGE_KEY: 'eea-tesoreria-v11',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-001', nombre: 'Lic. Marta Ruiz', rol: 'tesorero', ip: '192.168.1.25', sesion: 'SES-' + Date.now() },

  ROLES: {
    tesorero: { label: 'Tesorero', permisos: ['crear', 'editar', 'ver', 'transferir', 'exportar'] },
    analista: { label: 'Analista de Tesorería', permisos: ['crear', 'editar', 'ver', 'exportar'] },
    gerente: { label: 'Gerente Financiero', permisos: ['crear', 'editar', 'aprobar', 'ver', 'transferir', 'exportar'] },
    director: { label: 'Director de Finanzas', permisos: ['crear', 'editar', 'aprobar', 'autorizar', 'ver', 'transferir', 'exportar', 'configurar'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar'] }
  },

  MENUS: [
    { id: 'dashboard', label: 'Dashboard Tesorería', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'cajas', label: 'Cajas', icon: 'wallet', group: 'Efectivo' },
    { id: 'cuentas-bancarias', label: 'Cuentas Bancarias', icon: 'landmark', group: 'Bancos' },
    { id: 'movimientos-caja', label: 'Movimientos de Caja', icon: 'arrow-down-up', group: 'Efectivo' },
    { id: 'movimientos-bancarios', label: 'Movimientos Bancarios', icon: 'credit-card', group: 'Bancos' },
    { id: 'ingresos', label: 'Ingresos de Tesorería', icon: 'trending-up', group: 'Operación' },
    { id: 'egresos', label: 'Egresos de Tesorería', icon: 'trending-down', group: 'Operación' },
    { id: 'transferencias', label: 'Transferencias Internas', icon: 'repeat', group: 'Operación' },
    { id: 'programacion-pagos', label: 'Programación de Pagos', icon: 'calendar-clock', group: 'Programación' },
    { id: 'programacion-cobros', label: 'Programación de Cobros', icon: 'calendar-check', group: 'Programación' },
    { id: 'flujo-efectivo', label: 'Flujo de Efectivo', icon: 'waves', group: 'Análisis' },
    { id: 'posicion-diaria', label: 'Posición Financiera Diaria', icon: 'gauge', group: 'Análisis' },
    { id: 'conciliaciones', label: 'Conciliaciones Bancarias', icon: 'check-check', group: 'Control' },
    { id: 'fondos-fijos', label: 'Fondos Fijos', icon: 'coins', group: 'Efectivo' },
    { id: 'anticipos', label: 'Anticipos', icon: 'hand-coins', group: 'Operación' },
    { id: 'cheques', label: 'Cheques', icon: 'file-check', group: 'Bancos' },
    { id: 'inversiones', label: 'Inversiones Temporales', icon: 'chart-line', group: 'Inversiones' },
    { id: 'creditos', label: 'Administración de Créditos', icon: 'percent', group: 'Deuda' },
    { id: 'alertas', label: 'Alertas Financieras', icon: 'bell-ring', group: 'Control' },
    { id: 'autorizaciones', label: 'Autorizaciones', icon: 'shield-check', group: 'Control' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.tesoreria || this._generateSeed();
    if (!saved) this._save();
    this._recalcSaldos();
  },

  _load() { try { const r = localStorage.getItem(this.STORAGE_KEY); return r ? JSON.parse(r) : null; } catch { return null; } },
  _save() { try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data)); } catch {} },
  _ts() { return new Date().toISOString(); },
  _uid(p) { return p + '-' + Date.now().toString(36).toUpperCase().slice(-6) + Math.random().toString(36).slice(2, 5).toUpperCase(); },
  _fmt(n) { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n || 0); },
  _months() {
    const m = []; for (let y = 2025, mo = 6; m.length < 12; mo++) { if (mo > 12) { mo = 1; y++; } m.push(`${y}-${String(mo).padStart(2, '0')}`); }
    return m;
  },
  _meta(extra = {}) {
    const u = this.CURRENT_USER, t = this._ts();
    return { empresa_id: this.EMPRESA_ID, sucursal_id: this.SUCURSAL_ID, created_at: t, updated_at: t, created_by: u.nombre, updated_by: u.nombre, estatus: 'activo', deleted_at: null, ...extra };
  },

  can(action) { return (this.ROLES[this.CURRENT_USER.rol]?.permisos || []).includes(action); },

  log(entidad, registroId, accion, detalle, antes, despues) {
    const u = this.CURRENT_USER;
    this.data.bitacora.unshift({ id: this._uid('BIT'), ...this._meta(), usuario: u.nombre, rol: u.rol, ip: u.ip, sesion: u.sesion, entidad, registro_id: registroId, accion, detalle, valor_anterior: antes, valor_nuevo: despues });
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: u.nombre, ip: u.ip, sesion: u.sesion, modulo: 'Tesorería', accion, entidad, detalle });
    this._save();
  },

  _generateSeed() {
    const months = this._months();
    const ventas = [892000, 945000, 1023000, 978000, 1056000, 1124000, 1089000, 1152000, 1098000, 1185000, 1210000, 1245000];

    const cajas = [
      { id: 'CAJ-001', codigo: 'CG-01', nombre: 'Caja General Operativa', tipo: 'Operativa', sucursal: 'Culiacán Centro', responsable: 'Cajero Principal', fondo_apertura: 50000, saldo: 48500, limite_max: 80000, estatus_caja: 'abierta', ultimo_arqueo: '2026-05-28', ...this._meta() },
      { id: 'CAJ-002', codigo: 'CB-01', nombre: 'Caja Bar', tipo: 'Operativa', sucursal: 'Culiacán Centro', responsable: 'Bartender Turno', fondo_apertura: 15000, saldo: 12300, limite_max: 25000, estatus_caja: 'abierta', ultimo_arqueo: '2026-05-28', ...this._meta() },
      { id: 'CAJ-003', codigo: 'CA-01', nombre: 'Caja Administrativa', tipo: 'Administrativa', sucursal: 'Culiacán Centro', responsable: 'Auxiliar Contable', fondo_apertura: 10000, saldo: 8750, limite_max: 20000, estatus_caja: 'abierta', ultimo_arqueo: '2026-05-27', ...this._meta() }
    ];

    const cuentas_bancarias = [
      { id: 'BAN-001', banco: 'Banorte', numero: '0456789012', clabe: '072180004567890123', tipo: 'Cheques', moneda: 'MXN', saldo_inicial: 280000, saldo: 342800, saldo_disponible: 338600, saldo_comprometido: 4200, integracion: 'simulada', ultima_sync: '2026-05-29 08:00', ...this._meta() },
      { id: 'BAN-002', banco: 'BBVA México', numero: '0123456789', clabe: '012180001234567890', tipo: 'Cheques', moneda: 'MXN', saldo_inicial: 150000, saldo: 198450, saldo_disponible: 195450, saldo_comprometido: 3000, integracion: 'simulada', ultima_sync: '2026-05-29 08:00', ...this._meta() },
      { id: 'BAN-003', banco: 'Santander', numero: '0654321098', clabe: '014180006543210987', tipo: 'Inversión', moneda: 'MXN', saldo_inicial: 100000, saldo: 250000, saldo_disponible: 250000, saldo_comprometido: 0, integracion: 'manual', ultima_sync: '2026-05-25 10:00', ...this._meta() }
    ];

    const movimientos_caja = [];
    const movimientos_bancarios = [];
    const ingresos_tesoreria = [];
    const egresos_tesoreria = [];
    const transferencias_internas = [];

    months.forEach((month, mi) => {
      const venta = ventas[mi];
      const iva = Math.round(venta * 0.16);
      const total = venta + iva;
      const efectivo = Math.round(total * 0.35);
      const tarjeta = Math.round(total * 0.40);
      const transferencia = total - efectivo - tarjeta;

      movimientos_caja.push(
        { id: 'MC-' + month + '-IN', caja_id: 'CAJ-001', fecha: month + '-28', tipo: 'Ingreso', concepto: 'Ventas del día consolidadas', monto: efectivo, referencia: 'VTA-' + month, forma_pago: 'Efectivo', ...this._meta() },
        { id: 'MC-' + month + '-DEP', caja_id: 'CAJ-001', fecha: month + '-28', tipo: 'Depósito', concepto: 'Depósito a Banorte', monto: -Math.round(efectivo * 0.85), referencia: 'DEP-' + month, forma_pago: 'Transferencia', ...this._meta() }
      );
      movimientos_bancarios.push(
        { id: 'MB-' + month + '-DEP', cuenta_id: 'BAN-001', fecha: month + '-28', tipo: 'Depósito', concepto: 'Depósito ventas restaurante', monto: total * 0.65, referencia: 'DEP-' + month, conciliado: true, origen: 'Ventas/CxC', ...this._meta() },
        { id: 'MB-' + month + '-PAG', cuenta_id: 'BAN-001', fecha: month + '-18', tipo: 'Retiro', concepto: 'Pago proveedores insumos', monto: -Math.round(venta * 0.38 * 1.16), referencia: 'PAG-' + month, conciliado: true, origen: 'CxP', ...this._meta() },
        { id: 'MB-' + month + '-NOM', cuenta_id: 'BAN-002', fecha: month + '-15', tipo: 'Retiro', concepto: 'Nómina quincenal', monto: -Math.round(venta * 0.11), referencia: 'NOM-' + month, conciliado: true, origen: 'Nómina', ...this._meta() }
      );
      ingresos_tesoreria.push(
        { id: 'ING-' + month, fecha: month + '-28', origen: 'Ventas', cliente: 'Público General + Corporativos', monto: venta, iva, total, forma_pago: 'Mixto', cuenta_destino: 'BAN-001', estatus: 'confirmado', integracion: 'CxC', ...this._meta() },
        { id: 'ING-T-' + month, fecha: month + '-28', origen: 'Tarjetas', cliente: 'Adquirente BBVA', monto: tarjeta, iva: 0, total: tarjeta, forma_pago: 'Tarjeta', cuenta_destino: 'BAN-002', estatus: 'confirmado', integracion: 'Facturación', ...this._meta() }
      );
      egresos_tesoreria.push(
        { id: 'EGR-' + month + '-1', fecha: month + '-18', categoria: 'Proveedores', beneficiario: 'Distribuidora Cárnicos del Norte', monto: Math.round(venta * 0.20 * 1.16), forma_pago: 'Transferencia SPEI', cuenta_origen: 'BAN-001', estatus: 'pagado', integracion: 'CxP', ...this._meta() },
        { id: 'EGR-' + month + '-2', fecha: month + '-15', categoria: 'Nómina', beneficiario: 'Nómina Interna', monto: Math.round(venta * 0.11), forma_pago: 'Transferencia', cuenta_origen: 'BAN-002', estatus: 'pagado', integracion: 'RRHH', ...this._meta() },
        { id: 'EGR-' + month + '-3', fecha: month + '-01', categoria: 'Renta', beneficiario: 'Inmobiliaria Centro SA', monto: 45000, forma_pago: 'Transferencia', cuenta_origen: 'BAN-001', estatus: 'pagado', integracion: 'Contabilidad', ...this._meta() }
      );
      if (mi % 2 === 0) {
        transferencias_internas.push({
          id: 'TRF-' + month, fecha: month + '-20', tipo: 'Caja → Banco', origen_tipo: 'caja', origen_id: 'CAJ-001', destino_tipo: 'banco', destino_id: 'BAN-001',
          monto: Math.round(efectivo * 0.5), concepto: 'Concentración de efectivo', estatus: 'ejecutada', requiere_aprobacion: false, aprobado_por: 'Lic. Marta Ruiz', ...this._meta({ estatus: 'ejecutada' })
        });
      }
    });

    const programacion_pagos = [
      { id: 'PP-001', proveedor: 'Distribuidora Cárnicos del Norte', factura: 'FP-2026-05-001', fecha_programada: '2026-06-05', monto: 145800, prioridad: 'Alta', forma_pago: 'SPEI', cuenta: 'BAN-001', estatus: 'programado', autorizacion: 'pendiente', ...this._meta({ estatus: 'programado' }) },
      { id: 'PP-002', proveedor: 'Bebidas del Pacífico SA', factura: 'FP-2026-05-002', fecha_programada: '2026-06-08', monto: 68400, prioridad: 'Media', forma_pago: 'Transferencia', cuenta: 'BAN-001', estatus: 'autorizado', autorizacion: 'Gerente Financiero', ...this._meta({ estatus: 'autorizado' }) },
      { id: 'PP-003', proveedor: 'CFE Suministrador', factura: 'CFE-MAY-2026', fecha_programada: '2026-06-10', monto: 22800, prioridad: 'Alta', forma_pago: 'SPEI', cuenta: 'BAN-002', estatus: 'pendiente', autorizacion: '—', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'PP-004', proveedor: 'Lácteos Sinaloa', factura: 'FP-2026-04-003', fecha_programada: '2026-05-25', monto: 34200, prioridad: 'Media', forma_pago: 'Transferencia', cuenta: 'BAN-001', estatus: 'pagado', autorizacion: 'Director Finanzas', ...this._meta({ estatus: 'pagado' }) }
    ];

    const programacion_cobros = [
      { id: 'PC-001', cliente: 'Grupo Empresarial Pacífico', factura: 'FAC-202605-CORP', fecha_esperada: '2026-06-05', monto: 98500, probabilidad: 85, gestor: 'Lic. Patricia Gómez', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'PC-002', cliente: 'Hotel Fiesta Inn Culiacán', factura: 'FAC-202604-CORP', fecha_esperada: '2026-06-02', monto: 45200, probabilidad: 92, gestor: 'Lic. Patricia Gómez', estatus: 'confirmado', ...this._meta({ estatus: 'confirmado' }) },
      { id: 'PC-003', cliente: 'Corporativo Agroindustrial', factura: 'FAC-202605-CORP2', fecha_esperada: '2026-06-15', monto: 128000, probabilidad: 70, gestor: 'Carlos Mendoza', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    ];

    const flujo_efectivo = months.map((m, i) => {
      const ing = ventas[i] * 1.16;
      const egr = Math.round(ventas[i] * 0.78);
      return { periodo: m, ingresos: Math.round(ing), egresos: egr, neto: Math.round(ing - egr), acumulado: 0 };
    });
    flujo_efectivo.forEach((f, i) => { f.acumulado = flujo_efectivo.slice(0, i + 1).reduce((s, x) => s + x.neto, 0); });

    const posicion_diaria = {
      fecha: '2026-05-29',
      saldo_cajas: cajas.reduce((s, c) => s + c.saldo, 0),
      saldo_bancos: cuentas_bancarias.reduce((s, b) => s + b.saldo, 0),
      cobros_esperados_hoy: 45200,
      pagos_programados_hoy: 0,
      liquidez_disponible: 0,
      liquidez_comprometida: cuentas_bancarias.reduce((s, b) => s + b.saldo_comprometido, 0) + programacion_pagos.filter(p => p.estatus === 'autorizado').reduce((s, p) => s + p.monto, 0),
      inversiones_activas: 250000,
      creditos_vigentes: 790000
    };
    posicion_diaria.liquidez_disponible = posicion_diaria.saldo_cajas + posicion_diaria.saldo_bancos - posicion_diaria.liquidez_comprometida;

    const conciliaciones = [
      { id: 'CON-001', cuenta_id: 'BAN-001', periodo: '2026-05', saldo_libros: 342800, saldo_banco: 341600, diferencia: 1200, partidas_pendientes: 2, estatus: 'en_proceso', ajuste_generado: false, ...this._meta({ estatus: 'en_proceso' }) },
      { id: 'CON-002', cuenta_id: 'BAN-002', periodo: '2026-05', saldo_libros: 198450, saldo_banco: 198450, diferencia: 0, partidas_pendientes: 0, estatus: 'conciliada', ajuste_generado: false, ...this._meta({ estatus: 'conciliada' }) }
    ];

    const fondos_fijos = [
      { id: 'FF-001', nombre: 'Caja Chica Administración', responsable: 'Auxiliar Contable', monto_asignado: 10000, saldo_actual: 3250, ultima_reposicion: '2026-05-10', estatus: 'activo', ...this._meta() },
      { id: 'FF-002', nombre: 'Caja Chica Mantenimiento', responsable: 'Jefe Mantenimiento', monto_asignado: 5000, saldo_actual: 1800, ultima_reposicion: '2026-04-28', estatus: 'activo', ...this._meta() }
    ];

    const anticipos = [
      { id: 'ANT-001', tipo: 'Empleado', beneficiario: 'Carlos Mendoza', monto_otorgado: 8500, monto_aplicado: 7200, monto_pendiente: 1300, fecha: '2026-05-15', concepto: 'Compras urgentes cocina', estatus: 'parcial', ...this._meta() },
      { id: 'ANT-002', tipo: 'Proveedor', beneficiario: 'Equipos Gastronómicos MX', monto_otorgado: 50000, monto_aplicado: 0, monto_pendiente: 50000, fecha: '2026-05-20', concepto: 'Anticipo pedido horno', estatus: 'vigente', ...this._meta() },
      { id: 'ANT-003', tipo: 'Empleado', beneficiario: 'Ana Torres', monto_otorgado: 3200, monto_aplicado: 3200, monto_pendiente: 0, fecha: '2026-04-10', concepto: 'Viáticos capacitación', estatus: 'liquidado', ...this._meta({ estatus: 'liquidado' }) }
    ];

    const cheques = [
      { id: 'CHQ-001', numero: '0001245', cuenta_id: 'BAN-001', beneficiario: 'Inmobiliaria Centro SA', monto: 45000, fecha_emision: '2026-05-01', fecha_entrega: '2026-05-01', estatus: 'cobrado', ...this._meta({ estatus: 'cobrado' }) },
      { id: 'CHQ-002', numero: '0001246', cuenta_id: 'BAN-001', beneficiario: 'Distribuidora Cárnicos del Norte', monto: 98500, fecha_emision: '2026-05-18', fecha_entrega: '2026-05-19', estatus: 'entregado', ...this._meta({ estatus: 'entregado' }) },
      { id: 'CHQ-003', numero: '0000089', cuenta_id: 'BAN-002', beneficiario: 'Lácteos Sinaloa', monto: 34200, fecha_emision: '2026-05-22', fecha_entrega: null, estatus: 'emitido', ...this._meta({ estatus: 'emitido' }) }
    ];

    const inversiones_temporales = [
      { id: 'INV-001', instrumento: 'CETES 28 días', institucion: 'Banxico', monto: 150000, tasa: 10.5, fecha_inicio: '2026-04-01', vencimiento: '2026-04-29', rendimiento_esperado: 1312, rendimiento_real: 1312, estatus: 'liquidada', ...this._meta({ estatus: 'liquidada' }) },
      { id: 'INV-002', instrumento: 'Pagaré Banorte 90d', institucion: 'Banorte', monto: 250000, tasa: 9.8, fecha_inicio: '2026-03-15', vencimiento: '2026-06-13', rendimiento_esperado: 6125, rendimiento_real: 4200, estatus: 'activa', ...this._meta({ estatus: 'activa' }) },
      { id: 'INV-003', instrumento: 'Fondo Liquidez BBVA', institucion: 'BBVA', monto: 100000, tasa: 8.2, fecha_inicio: '2026-01-10', vencimiento: '—', rendimiento_esperado: 8200, rendimiento_real: 3400, estatus: 'activa', ...this._meta({ estatus: 'activa' }) }
    ];

    const creditos = [
      { id: 'CRE-001', institucion: 'Banorte', tipo: 'Crédito Simple', monto_original: 800000, saldo_actual: 580000, tasa_anual: 12.5, plazo_meses: 48, pago_mensual: 21200, proximo_pago: '2026-06-15', estatus: 'vigente', ...this._meta() },
      { id: 'CRE-002', institucion: 'Nafin', tipo: 'Crédito PyME', monto_original: 350000, saldo_actual: 210000, tasa_anual: 9.8, plazo_meses: 36, pago_mensual: 11200, proximo_pago: '2026-06-01', estatus: 'vigente', ...this._meta() }
    ];

    const amortizacion = [];
    let saldo = 580000;
    for (let i = 0; i < 6; i++) {
      const interes = Math.round(saldo * 0.125 / 12);
      const capital = 21200 - interes;
      saldo -= capital;
      amortizacion.push({ credito_id: 'CRE-001', periodo: i + 1, fecha: months[6 + i] || '2026-0' + (i + 1), pago: 21200, capital, interes, saldo_restante: Math.round(saldo) });
    }

    const alertas = [
      { id: 'ALR-001', tipo: 'Saldo Bajo', severidad: 'alta', mensaje: 'Caja Bar por debajo del 50% del fondo de apertura', entidad: 'CAJ-002', fecha: '2026-05-29', leida: false, rol_destino: 'tesorero', ...this._meta() },
      { id: 'ALR-002', tipo: 'Pago Próximo', severidad: 'media', mensaje: 'Pago programado Cárnicos del Norte — $145,800 el 05/06', entidad: 'PP-001', fecha: '2026-05-29', leida: false, rol_destino: 'gerente', ...this._meta() },
      { id: 'ALR-003', tipo: 'Conciliación', severidad: 'media', mensaje: 'Diferencia $1,200 en conciliación Banorte Mayo 2026', entidad: 'CON-001', fecha: '2026-05-28', leida: true, rol_destino: 'analista', ...this._meta() },
      { id: 'ALR-004', tipo: 'Inversión', severidad: 'baja', mensaje: 'Vencimiento Pagaré Banorte en 15 días', entidad: 'INV-002', fecha: '2026-05-29', leida: false, rol_destino: 'director', ...this._meta() },
      { id: 'ALR-005', tipo: 'Crédito', severidad: 'media', mensaje: 'Pago crédito Nafin programado 01/06/2026 — $11,200', entidad: 'CRE-002', fecha: '2026-05-29', leida: false, rol_destino: 'tesorero', ...this._meta() }
    ];

    const autorizaciones = [
      { id: 'AUT-001', tipo: 'Pago', referencia: 'PP-001', solicitante: 'Ing. Roberto Sánchez', monto: 145800, nivel_actual: 1, niveles_requeridos: 2, estatus: 'pendiente', fecha_solicitud: '2026-05-28', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-002', tipo: 'Transferencia', referencia: 'TRF-2026-05', solicitante: 'Cajero Principal', monto: 28500, nivel_actual: 2, niveles_requeridos: 2, estatus: 'aprobada', fecha_solicitud: '2026-05-20', aprobado_por: 'Gerente Financiero', ...this._meta({ estatus: 'aprobada' }) },
      { id: 'AUT-003', tipo: 'Anticipo', referencia: 'ANT-002', solicitante: 'Gerente Operaciones', monto: 50000, nivel_actual: 1, niveles_requeridos: 3, estatus: 'pendiente', fecha_solicitud: '2026-05-20', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-004', tipo: 'Ajuste Caja', referencia: 'CAJ-001', solicitante: 'Cajero Principal', monto: 500, nivel_actual: 1, niveles_requeridos: 1, estatus: 'rechazada', fecha_solicitud: '2026-05-15', ...this._meta({ estatus: 'rechazada' }) }
    ];

    const configuracion = {
      id: 'CFG-TES-001', empresa: 'El Sabor Norteño, S.A. de C.V.', moneda_base: 'MXN',
      tipo_cambio_usd: 17.25, limite_caja_sin_aprobacion: 15000, limite_transferencia_sin_aprobacion: 50000,
      limite_pago_tesorero: 100000, limite_pago_gerente: 500000, hora_corte_posicion: '18:00',
      integraciones: { contabilidad: true, cxc: true, cxp: true, cfdi: true, nomina: true, inventarios: true, compras: true, ventas: true },
      alertas_activas: true, sync_bancaria_auto: false, ...this._meta()
    };

    return {
      cajas, cuentas_bancarias, movimientos_caja, movimientos_bancarios, ingresos_tesoreria, egresos_tesoreria,
      transferencias_internas, programacion_pagos, programacion_cobros, flujo_efectivo, posicion_diaria,
      conciliaciones, fondos_fijos, anticipos, cheques, inversiones_temporales, creditos, amortizacion,
      alertas, autorizaciones, configuracion,
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', sesion: '—', entidad: 'tesoreria', registro_id: '—', accion: 'inicializar', detalle: 'Seed V11 — 12 meses' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', sesion: '—', modulo: 'Tesorería', accion: 'inicializar', entidad: 'sistema', detalle: 'Datos semilla generados' }],
      meta: { ventas, months, empresa: 'Restaurante El Sabor Norteño', sucursal: 'Culiacán Centro' }
    };
  },

  reset() { this.data = this._generateSeed(); this._save(); this._recalcSaldos(); },

  _recalcSaldos() {
    // Saldos ya cuadrados en seed; recalc opcional desde movimientos
  },

  getKpis() {
    const d = this.data;
    const saldoCajas = d.cajas.reduce((s, c) => s + c.saldo, 0);
    const saldoBancos = d.cuentas_bancarias.reduce((s, b) => s + b.saldo, 0);
    const cobrosPend = d.programacion_cobros.filter(c => c.estatus === 'pendiente').reduce((s, c) => s + c.monto, 0);
    const pagosPend = d.programacion_pagos.filter(p => ['pendiente', 'programado', 'autorizado'].includes(p.estatus)).reduce((s, p) => s + p.monto, 0);
    const flujoMes = d.flujo_efectivo[d.flujo_efectivo.length - 1];
    const invActivas = d.inversiones_temporales.filter(i => i.estatus === 'activa').reduce((s, i) => s + i.monto, 0);
    const creditosSaldo = d.creditos.reduce((s, c) => s + c.saldo_actual, 0);
    return {
      saldo_total: saldoCajas + saldoBancos + invActivas,
      saldo_bancario: saldoBancos,
      saldo_cajas: saldoCajas,
      cobros_pendientes: cobrosPend,
      pagos_pendientes: pagosPend,
      flujo_neto_mes: flujoMes?.neto || 0,
      flujo_neto_dia: Math.round((flujoMes?.neto || 0) / 22),
      liquidez: (saldoCajas + saldoBancos) / (pagosPend || 1),
      capital_trabajo: saldoCajas + saldoBancos + cobrosPend - pagosPend,
      inversiones_activas: invActivas,
      creditos_activos: creditosSaldo,
      alertas_sin_leer: d.alertas.filter(a => !a.leida).length
    };
  },

  validateTransferencia(origenTipo, origenId, monto) {
    if (monto <= 0) return { error: 'Monto debe ser positivo' };
    if (origenTipo === 'caja') {
      const c = this.data.cajas.find(x => x.id === origenId);
      if (!c) return { error: 'Caja no encontrada' };
      if (c.saldo - monto < 0 && !this.can('autorizar')) return { error: 'Saldo insuficiente — requiere autorización' };
    }
    if (origenTipo === 'banco') {
      const b = this.data.cuentas_bancarias.find(x => x.id === origenId);
      if (!b) return { error: 'Cuenta no encontrada' };
      if (b.saldo_disponible - monto < 0) return { error: 'Saldo disponible insuficiente' };
    }
    const limite = this.data.configuracion.limite_transferencia_sin_aprobacion;
    if (monto > limite && !this.can('aprobar')) return { error: `Transferencia > ${this._fmt(limite)} requiere aprobación` };
    return { ok: true, requiere_aprobacion: monto > limite };
  },

  addTransferencia(t) {
    const v = this.validateTransferencia(t.origen_tipo, t.origen_id, t.monto);
    if (v.error) return v;
    if (!this.can('transferir')) return { error: 'Sin permiso' };
    const item = { id: this._uid('TRF'), estatus: v.requiere_aprobacion ? 'pendiente_aprobacion' : 'ejecutada', requiere_aprobacion: v.requiere_aprobacion, ...this._meta({ estatus: v.requiere_aprobacion ? 'pendiente_aprobacion' : 'ejecutada' }), ...t };
    this.data.transferencias_internas.unshift(item);
    if (item.estatus === 'ejecutada') this._aplicarTransferencia(item);
    this.log('transferencias_internas', item.id, 'crear', item.concepto);
    this._save();
    return { ok: true, item };
  },

  _aplicarTransferencia(t) {
    const apply = (tipo, id, delta) => {
      if (tipo === 'caja') { const c = this.data.cajas.find(x => x.id === id); if (c) c.saldo += delta; }
      if (tipo === 'banco') { const b = this.data.cuentas_bancarias.find(x => x.id === id); if (b) { b.saldo += delta; b.saldo_disponible += delta; } }
    };
    apply(t.origen_tipo, t.origen_id, -t.monto);
    apply(t.destino_tipo, t.destino_id, t.monto);
  },

  aprobarAutorizacion(id) {
    if (!this.can('aprobar') && !this.can('autorizar')) return { error: 'Sin permiso' };
    const a = this.data.autorizaciones.find(x => x.id === id);
    if (!a) return { error: 'No encontrada' };
    if (a.nivel_actual < a.niveles_requeridos) { a.nivel_actual++; if (a.nivel_actual >= a.niveles_requeridos) a.estatus = 'aprobada'; }
    else a.estatus = 'aprobada';
    a.aprobado_por = this.CURRENT_USER.nombre;
    a.updated_at = this._ts();
    if (a.tipo === 'Transferencia' && a.estatus === 'aprobada') {
      const trf = this.data.transferencias_internas.find(t => t.id === a.referencia);
      if (trf && trf.estatus === 'pendiente_aprobacion') { trf.estatus = 'ejecutada'; this._aplicarTransferencia(trf); }
    }
    this.log('autorizaciones', id, 'aprobar', a.tipo);
    this._save();
    return { ok: true };
  },

  filter(rows, f) {
    return rows.filter(r => {
      if (r.deleted_at) return false;
      if (f.search) { const q = f.search.toLowerCase(); if (!Object.values(r).join(' ').toLowerCase().includes(q)) return false; }
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus && r.estatus_caja !== f.estatus && r.estatus_poliza !== f.estatus) return false;
      if (f.tipo && f.tipo !== 'Todos' && r.tipo !== f.tipo) return false;
      if (f.fechaDesde && (r.fecha || r.fecha_programada || r.fecha_esperada) < f.fechaDesde) return false;
      if (f.fechaHasta && (r.fecha || r.fecha_programada || r.fecha_esperada) > f.fechaHasta) return false;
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
    this.log(table, item.id, 'crear', JSON.stringify(item).slice(0, 150));
    this._save();
    return { ok: true, item };
  },

  crudUpdate(table, id, updates) {
    if (!this.can('editar')) return { error: 'Sin permiso' };
    const idx = this.data[table].findIndex(x => x.id === id);
    if (idx < 0) return { error: 'No encontrado' };
    Object.assign(this.data[table][idx], updates, { updated_at: this._ts(), updated_by: this.CURRENT_USER.nombre });
    this.log(table, id, 'editar', JSON.stringify(updates).slice(0, 150));
    this._save();
    return { ok: true };
  },

  crudDelete(table, id) {
    if (!this.can('editar')) return { error: 'Sin permiso' };
    const item = this.data[table].find(x => x.id === id);
    if (!item) return { error: 'No encontrado' };
    item.deleted_at = this._ts(); item.estatus = 'eliminado';
    this.log(table, id, 'eliminar', 'soft delete');
    this._save();
    return { ok: true };
  }
};

window.TesoreriaData = TesoreriaData;