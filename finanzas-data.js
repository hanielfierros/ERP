/* Finanzas Data — Restaurante El Sabor Norteño · Jun 2025 – May 2026 */
const FinanzasData = {
  STORAGE_KEY: 'eea-finanzas-v9',
  empresa: {
    nombre: 'Restaurante El Sabor Norteño',
    razonSocial: 'El Sabor Norteño, S.A. de C.V.',
    rfc: 'ESN140615AB3',
    ciudad: 'Culiacán',
    estado: 'Sinaloa',
    regimen: 'Régimen General de Ley Personas Morales',
    moneda: 'MXN'
  },

  SUBMODULES: [
    { id: 'dashboard', label: 'Dashboard General', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'contabilidad', label: 'Contabilidad General', icon: 'book-open', group: 'Contabilidad' },
    { id: 'cxc', label: 'Cuentas por Cobrar', icon: 'users', group: 'Cobranza' },
    { id: 'cxp', label: 'Cuentas por Pagar', icon: 'truck', group: 'Pagos' },
    { id: 'tesoreria', label: 'Tesorería', icon: 'wallet', group: 'Tesorería' },
    { id: 'presupuestos', label: 'Presupuestos', icon: 'pie-chart', group: 'Planeación' },
    { id: 'cfdi', label: 'Facturación CFDI', icon: 'file-text', group: 'Fiscal' },
    { id: 'activos', label: 'Activos Fijos', icon: 'building-2', group: 'Activos' },
    { id: 'impuestos', label: 'Impuestos', icon: 'landmark', group: 'Fiscal' },
    { id: 'costos', label: 'Costos', icon: 'chef-hat', group: 'Operaciones' },
    { id: 'bancos', label: 'Gestión Bancaria', icon: 'landmark', group: 'Bancos' },
    { id: 'ingresos', label: 'Gestión de Ingresos', icon: 'trending-up', group: 'Ingresos' },
    { id: 'egresos', label: 'Gestión de Egresos', icon: 'trending-down', group: 'Egresos' },
    { id: 'viaticos', label: 'Viáticos', icon: 'plane', group: 'Gastos' },
    { id: 'cobranza', label: 'Gestión de Cobranza', icon: 'phone-call', group: 'Cobranza' },
    { id: 'planeacion', label: 'Planeación Financiera', icon: 'line-chart', group: 'Planeación' },
    { id: 'bi', label: 'BI Financiero', icon: 'bar-chart-3', group: 'Inteligencia' },
    { id: 'auditoria', label: 'Auditoría', icon: 'shield-check', group: 'Cumplimiento' },
    { id: 'inversiones', label: 'Inversiones', icon: 'piggy-bank', group: 'Inversiones' },
    { id: 'multiempresa', label: 'Multiempresa', icon: 'building', group: 'Grupo' },
    { id: 'deuda', label: 'Financiamiento', icon: 'credit-card', group: 'Deuda' }
  ],

  data: null,

  init() {
    const saved = this._load();
    if (saved) {
      this.data = saved;
      return;
    }
    this.data = window.ERPData?.modulos?.finanzas || this._generateSeed();
    this._save();
  },

  _load() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },

  _save() {
    try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data)); } catch {}
  },

  reset() {
    this.data = window.ERPData?.modulos?.finanzas || this._generateSeed();
    this._save();
  },

  logAudit(action, entity, detail) {
    this.data.auditoria.unshift({
      id: 'AUD-' + Date.now(),
      fecha: new Date().toISOString().slice(0, 19).replace('T', ' '),
      usuario: 'Admin ERP',
      accion: action,
      entidad: entity,
      detalle: detail
    });
    this._save();
  },

  /* ── Generadores de utilidad ── */
  _months() {
    const m = [];
    for (let y = 2025, mo = 6; m.length < 12; mo++) {
      if (mo > 12) { mo = 1; y++; }
      m.push(`${y}-${String(mo).padStart(2, '0')}`);
    }
    return m;
  },

  _date(month, day = 15) {
    return `${month}-${String(day).padStart(2, '0')}`;
  },

  _fmt(n) {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n);
  },

  _pct(n) { return (n * 100).toFixed(1) + '%'; },

  _uid(prefix) {
    return prefix + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  },

  /* ── Seed principal ── */
  _generateSeed() {
    const months = this._months();
    const centros = ['Cocina', 'Bar', 'Servicio', 'Administración', 'Marketing', 'Mantenimiento'];

    const catalogoCuentas = [
      { id: '1000', nombre: 'Activos', nivel: 1, padre: null, tipo: 'Activo', naturaleza: 'Deudora' },
      { id: '1100', nombre: 'Efectivo y Equivalentes', nivel: 2, padre: '1000', tipo: 'Activo', naturaleza: 'Deudora' },
      { id: '1101', nombre: 'Caja General', nivel: 3, padre: '1100', tipo: 'Activo', naturaleza: 'Deudora', saldo: 48500 },
      { id: '1102', nombre: 'Caja Bar', nivel: 3, padre: '1100', tipo: 'Activo', naturaleza: 'Deudora', saldo: 12300 },
      { id: '1110', nombre: 'Banorte Cta. 0456789012', nivel: 3, padre: '1100', tipo: 'Activo', naturaleza: 'Deudora', saldo: 342800 },
      { id: '1111', nombre: 'BBVA Cta. 0123456789', nivel: 3, padre: '1100', tipo: 'Activo', naturaleza: 'Deudora', saldo: 198450 },
      { id: '1200', nombre: 'Cuentas por Cobrar', nivel: 2, padre: '1000', tipo: 'Activo', naturaleza: 'Deudora', saldo: 0 },
      { id: '1300', nombre: 'Inventarios', nivel: 2, padre: '1000', tipo: 'Activo', naturaleza: 'Deudora', saldo: 186200 },
      { id: '1400', nombre: 'Activos Fijos', nivel: 2, padre: '1000', tipo: 'Activo', naturaleza: 'Deudora', saldo: 1245000 },
      { id: '2000', nombre: 'Pasivos', nivel: 1, padre: null, tipo: 'Pasivo', naturaleza: 'Acreedora' },
      { id: '2100', nombre: 'Cuentas por Pagar', nivel: 2, padre: '2000', tipo: 'Pasivo', naturaleza: 'Acreedora', saldo: 0 },
      { id: '2200', nombre: 'IVA Trasladado por Pagar', nivel: 2, padre: '2000', tipo: 'Pasivo', naturaleza: 'Acreedora', saldo: 0 },
      { id: '2210', nombre: 'IVA Acreditable', nivel: 2, padre: '2000', tipo: 'Activo', naturaleza: 'Deudora', saldo: 0 },
      { id: '2300', nombre: 'ISR por Pagar', nivel: 2, padre: '2000', tipo: 'Pasivo', naturaleza: 'Acreedora', saldo: 0 },
      { id: '2400', nombre: 'Deuda Bancaria', nivel: 2, padre: '2000', tipo: 'Pasivo', naturaleza: 'Acreedora', saldo: 580000 },
      { id: '3000', nombre: 'Capital Contable', nivel: 1, padre: null, tipo: 'Capital', naturaleza: 'Acreedora', saldo: 1500000 },
      { id: '4000', nombre: 'Ingresos', nivel: 1, padre: null, tipo: 'Ingreso', naturaleza: 'Acreedora' },
      { id: '4100', nombre: 'Ventas Alimentos', nivel: 2, padre: '4000', tipo: 'Ingreso', naturaleza: 'Acreedora' },
      { id: '4200', nombre: 'Ventas Bebidas', nivel: 2, padre: '4000', tipo: 'Ingreso', naturaleza: 'Acreedora' },
      { id: '4300', nombre: 'Ventas Eventos/Catering', nivel: 2, padre: '4000', tipo: 'Ingreso', naturaleza: 'Acreedora' },
      { id: '5000', nombre: 'Costo de Ventas', nivel: 1, padre: null, tipo: 'Costo', naturaleza: 'Deudora' },
      { id: '6000', nombre: 'Gastos Operativos', nivel: 1, padre: null, tipo: 'Gasto', naturaleza: 'Deudora' },
      { id: '6100', nombre: 'Nómina', nivel: 2, padre: '6000', tipo: 'Gasto', naturaleza: 'Deudora' },
      { id: '6200', nombre: 'Renta Local', nivel: 2, padre: '6000', tipo: 'Gasto', naturaleza: 'Deudora' },
      { id: '6300', nombre: 'Servicios (Luz, Agua, Gas)', nivel: 2, padre: '6000', tipo: 'Gasto', naturaleza: 'Deudora' }
    ];

    const clientes = [
      { id: 'CLI-001', nombre: 'Grupo Empresarial Pacífico', rfc: 'GEP850312KL9', contacto: 'Lic. Marta Ruiz', telefono: '667-123-4567', limiteCredito: 150000, diasCredito: 30, saldo: 0 },
      { id: 'CLI-002', nombre: 'Hotel Fiesta Inn Culiacán', rfc: 'HFI920101MN4', contacto: 'Carlos Mendoza', telefono: '667-234-5678', limiteCredito: 80000, diasCredito: 15, saldo: 0 },
      { id: 'CLI-003', nombre: 'Catering Eventos del Valle', rfc: 'CEV180520PQ2', contacto: 'Ana Torres', telefono: '667-345-6789', limiteCredito: 50000, diasCredito: 7, saldo: 0 },
      { id: 'CLI-004', nombre: 'Corporativo Agroindustrial Sinaloa', rfc: 'CAS010101RS8', contacto: 'Ing. Roberto Sánchez', telefono: '667-456-7890', limiteCredito: 200000, diasCredito: 45, saldo: 0 },
      { id: 'CLI-005', nombre: 'Público General (Mostrador)', rfc: 'XAXX010101000', contacto: '—', telefono: '—', limiteCredito: 0, diasCredito: 0, saldo: 0 }
    ];

    const proveedores = [
      { id: 'PROV-001', nombre: 'Distribuidora Cárnicos del Norte', rfc: 'DCN850101AB1', giro: 'Cárnicos', contacto: 'Jorge Herrera', telefono: '667-111-2222', diasCredito: 15, saldo: 0 },
      { id: 'PROV-002', nombre: 'Abarrotes La Central', rfc: 'ALC900202CD2', giro: 'Abarrotes', contacto: 'María López', telefono: '667-222-3333', diasCredito: 7, saldo: 0 },
      { id: 'PROV-003', nombre: 'Bebidas del Pacífico SA', rfc: 'BDP880303EF3', giro: 'Bebidas', contacto: 'Pedro Castro', telefono: '667-333-4444', diasCredito: 30, saldo: 0 },
      { id: 'PROV-004', nombre: 'Lácteos Sinaloa', rfc: 'LSI750404GH4', giro: 'Lácteos', contacto: 'Laura Vega', telefono: '667-444-5555', diasCredito: 15, saldo: 0 },
      { id: 'PROV-005', nombre: 'CFE Suministrador', rfc: 'CFE370814QI0', giro: 'Servicios', contacto: 'Atención Cliente', telefono: '071', diasCredito: 0, saldo: 0 },
      { id: 'PROV-006', nombre: 'Gas Natural del Noroeste', rfc: 'GNN920505IJ5', giro: 'Servicios', contacto: 'Atención Cliente', telefono: '071', diasCredito: 0, saldo: 0 },
      { id: 'PROV-007', nombre: 'Equipos Gastronómicos MX', rfc: 'EGM100606KL6', giro: 'Equipo', contacto: 'Ricardo Núñez', telefono: '55-1234-5678', diasCredito: 60, saldo: 0 }
    ];

    const cuentasBancarias = [
      { id: 'BAN-001', banco: 'Banorte', numero: '0456789012', clabe: '072180004567890123', tipo: 'Cheques', saldoInicial: 280000, saldo: 342800, moneda: 'MXN' },
      { id: 'BAN-002', banco: 'BBVA México', numero: '0123456789', clabe: '012180001234567890', tipo: 'Cheques', saldoInicial: 150000, saldo: 198450, moneda: 'MXN' }
    ];

    const cajas = [
      { id: 'CAJ-001', nombre: 'Caja General', responsable: 'Cajero Principal', fondoFijo: 50000, saldo: 48500 },
      { id: 'CAJ-002', nombre: 'Caja Bar', responsable: 'Bartender Turno', fondoFijo: 15000, saldo: 12300 }
    ];

    const facturasEmitidas = [];
    const cobros = [];
    const facturasProveedor = [];
    const pagosProveedor = [];
    const movimientosTesoreria = [];
    const movimientosBancarios = [];
    const ingresos = [];
    const egresos = [];
    const cfdis = [];
    const polizas = [];
    const movimientosContables = [];

    let totalVentas = 0, totalCompras = 0, ivaTrasladado = 0, ivaAcreditable = 0;

    const ventasMensuales = [892000, 945000, 1023000, 978000, 1056000, 1124000, 1089000, 1152000, 1098000, 1185000, 1210000, 1245000];
    const metodosPago = ['Efectivo', 'Tarjeta Débito', 'Tarjeta Crédito', 'Transferencia SPEI', 'Transferencia'];

    months.forEach((month, mi) => {
      const ventaMes = ventasMensuales[mi];
      const alimentos = Math.round(ventaMes * 0.62);
      const bebidas = Math.round(ventaMes * 0.28);
      const eventos = ventaMes - alimentos - bebidas;
      const subtotal = ventaMes;
      const iva = Math.round(subtotal * 0.16);
      const total = subtotal + iva;

      totalVentas += ventaMes;
      ivaTrasladado += iva;

      const facId = `FAC-${month.replace('-', '')}-001`;
      const uuid = this._uuidCfdi();
      facturasEmitidas.push({
        id: facId, fecha: this._date(month, 28), clienteId: 'CLI-005', cliente: 'Público General',
        subtotal, iva, total, metodoPago: metodosPago[mi % 5], estatus: 'Pagada', diasMora: 0, uuid
      });
      cfdis.push({
        id: 'CFDI-' + facId, uuid, fecha: this._date(month, 28), tipo: 'I', receptor: 'Público en General',
        rfcReceptor: 'XAXX010101000', subtotal, iva, total, estatus: 'Vigente', metodoPago: 'PUE',
        formaPago: mi % 2 === 0 ? '01' : '04', conceptos: [
          { descripcion: 'Consumo de alimentos', cantidad: 1, importe: alimentos },
          { descripcion: 'Consumo de bebidas', cantidad: 1, importe: bebidas },
          { descripcion: 'Servicio de eventos/catering', cantidad: 1, importe: eventos }
        ]
      });
      cobros.push({
        id: 'COB-' + month.replace('-', ''), fecha: this._date(month, 28), clienteId: 'CLI-005',
        facturaId: facId, monto: total, metodoPago: metodosPago[mi % 5], referencia: 'REF-' + month
      });
      ingresos.push({
        id: 'ING-' + month, fecha: this._date(month, 28), categoria: 'Ventas Restaurante',
        subcategoria: mi % 3 === 0 ? 'Alimentos' : mi % 3 === 1 ? 'Bebidas' : 'Eventos',
        centroCosto: mi % 2 === 0 ? 'Cocina' : 'Bar', monto: ventaMes, metodoPago: metodosPago[mi % 5], estatus: 'Confirmado'
      });

      if (mi % 2 === 0) {
        const cli = clientes[mi % 4];
        const montoCorp = Math.round(ventaMes * 0.08);
        const ivaCorp = Math.round(montoCorp * 0.16);
        const facCorp = `FAC-${month.replace('-', '')}-CORP`;
        const venc = this._date(month, 5);
        const pagada = mi < 10;
        facturasEmitidas.push({
          id: facCorp, fecha: this._date(month, 5), clienteId: cli.id, cliente: cli.nombre,
          subtotal: montoCorp, iva: ivaCorp, total: montoCorp + ivaCorp,
          metodoPago: 'Transferencia SPEI', estatus: pagada ? 'Pagada' : 'Pendiente',
          diasMora: pagada ? 0 : Math.max(0, (mi === 10 ? 25 : 10)), uuid: this._uuidCfdi()
        });
        if (pagada) {
          cobros.push({
            id: 'COB-' + facCorp, fecha: this._date(month, 20), clienteId: cli.id,
            facturaId: facCorp, monto: montoCorp + ivaCorp, metodoPago: 'Transferencia SPEI', referencia: facCorp
          });
        }
      }

      const compraMes = Math.round(ventaMes * 0.38);
      const prov = proveedores[mi % 4];
      const ivaCompra = Math.round(compraMes * 0.16);
      totalCompras += compraMes;
      ivaAcreditable += ivaCompra;
      const fpId = `FP-${month.replace('-', '')}-001`;
      facturasProveedor.push({
        id: fpId, fecha: this._date(month, 10), proveedorId: prov.id, proveedor: prov.nombre,
        subtotal: compraMes, iva: ivaCompra, total: compraMes + ivaCompra, estatus: 'Pagada', uuid: this._uuidCfdi()
      });
      pagosProveedor.push({
        id: 'PAG-' + month, fecha: this._date(month, 18), proveedorId: prov.id,
        facturaId: fpId, monto: compraMes + ivaCompra, metodoPago: 'Transferencia', bancoId: 'BAN-001'
      });
      egresos.push({
        id: 'EGR-' + month + '-001', fecha: this._date(month, 18), categoria: 'Compras Insumos',
        subcategoria: prov.giro, centroCosto: 'Cocina', monto: compraMes, proveedor: prov.nombre,
        estatus: 'Autorizado', autorizadoPor: 'Gerente General'
      });

      const nomina = Math.round(ventaMes * 0.22);
      egresos.push({
        id: 'EGR-' + month + '-002', fecha: this._date(month, 15), categoria: 'Nómina',
        subcategoria: 'Sueldos y Salarios', centroCosto: 'Administración', monto: nomina,
        proveedor: 'Nómina Interna', estatus: 'Autorizado', autorizadoPor: 'Director Financiero'
      });

      const renta = 45000;
      egresos.push({
        id: 'EGR-' + month + '-003', fecha: this._date(month, 1), categoria: 'Renta',
        subcategoria: 'Arrendamiento Local', centroCosto: 'Administración', monto: renta,
        proveedor: 'Inmobiliaria Centro SA', estatus: 'Autorizado', autorizadoPor: 'Gerente General'
      });

      movimientosTesoreria.push(
        { id: 'TES-' + month + '-IN', fecha: this._date(month, 28), tipo: 'Ingreso', concepto: 'Ventas del mes', monto: total, origen: 'Caja General', destino: 'Banorte', estatus: 'Conciliado' },
        { id: 'TES-' + month + '-OUT', fecha: this._date(month, 18), tipo: 'Egreso', concepto: 'Pago proveedores', monto: compraMes + ivaCompra, origen: 'Banorte', destino: prov.nombre, estatus: 'Conciliado' }
      );
      movimientosBancarios.push(
        { id: 'MB-' + month + '-DEP', fecha: this._date(month, 28), cuentaId: 'BAN-001', tipo: 'Depósito', concepto: 'Depósito ventas', monto: total, saldo: null, conciliado: true },
        { id: 'MB-' + month + '-RET', fecha: this._date(month, 18), cuentaId: 'BAN-001', tipo: 'Retiro', concepto: 'Pago ' + prov.nombre, monto: compraMes + ivaCompra, saldo: null, conciliado: true }
      );

      polizas.push({
        id: 'POL-' + month, fecha: this._date(month, 28), tipo: 'Diario', concepto: 'Registro ventas ' + month,
        estatus: 'Contabilizada', totalDebe: total, totalHaber: total,
        movimientos: [
          { cuenta: '1101', debe: total * 0.3, haber: 0, concepto: 'Caja' },
          { cuenta: '1110', debe: total * 0.7, haber: 0, concepto: 'Banco' },
          { cuenta: '4100', debe: 0, haber: alimentos, concepto: 'Ventas alimentos' },
          { cuenta: '4200', debe: 0, haber: bebidas, concepto: 'Ventas bebidas' },
          { cuenta: '4300', debe: 0, haber: eventos, concepto: 'Ventas eventos' },
          { cuenta: '2200', debe: 0, haber: iva, concepto: 'IVA trasladado' }
        ]
      });
    });

    clientes.forEach(c => {
      const facs = facturasEmitidas.filter(f => f.clienteId === c.id);
      const pagos = cobros.filter(p => p.clienteId === c.id);
      c.saldo = facs.reduce((s, f) => s + (f.estatus === 'Pendiente' ? f.total : 0), 0);
    });
    proveedores.forEach(p => {
      const facs = facturasProveedor.filter(f => f.proveedorId === p.id && f.estatus === 'Pendiente');
      p.saldo = facs.reduce((s, f) => s + f.total, 0);
    });

    const ivaNeto = ivaTrasladado - ivaAcreditable;
    catalogoCuentas.find(c => c.id === '1200').saldo = clientes.reduce((s, c) => s + c.saldo, 0);
    catalogoCuentas.find(c => c.id === '2200').saldo = Math.max(0, ivaNeto);
    catalogoCuentas.find(c => c.id === '2210').saldo = Math.max(0, -ivaNeto);
    catalogoCuentas.find(c => c.id === '2100').saldo = proveedores.reduce((s, p) => s + p.saldo, 0);

    const presupuestos = centros.map((cc, i) => ({
      id: 'PRES-' + cc, centroCosto: cc, anio: 2026,
      presupuestoAnual: [420000, 180000, 320000, 280000, 150000, 95000][i],
      meses: months.map((m, mi) => {
        const base = ventasMensuales[mi] * [0.35, 0.12, 0.18, 0.15, 0.08, 0.05][i];
        const real = base * (0.92 + Math.random() * 0.16);
        return { mes: m, presupuesto: Math.round(base), real: Math.round(real), variacion: 0 };
      })
    }));
    presupuestos.forEach(p => p.meses.forEach(m => {
      m.variacion = m.presupuesto ? ((m.real - m.presupuesto) / m.presupuesto * 100) : 0;
    }));

    const activos = [
      { id: 'AF-001', nombre: 'Horno Industrial Rational', categoria: 'Equipo Cocina', fechaAdq: '2023-03-15', costo: 385000, vidaUtil: 10, depreciacionAcum: 96250, valorNeto: 288750, centroCosto: 'Cocina' },
      { id: 'AF-002', nombre: 'Refrigerador Walk-in 20m³', categoria: 'Refrigeración', fechaAdq: '2022-08-01', costo: 245000, vidaUtil: 8, depreciacionAcum: 76562, valorNeto: 168438, centroCosto: 'Cocina' },
      { id: 'AF-003', nombre: 'Mobiliario Comedor (40 mesas)', categoria: 'Mobiliario', fechaAdq: '2021-11-20', costo: 180000, vidaUtil: 5, depreciacionAcum: 108000, valorNeto: 72000, centroCosto: 'Servicio' },
      { id: 'AF-004', nombre: 'Sistema POS y Tablets', categoria: 'Tecnología', fechaAdq: '2024-06-01', costo: 85000, vidaUtil: 3, depreciacionAcum: 28333, valorNeto: 56667, centroCosto: 'Administración' },
      { id: 'AF-005', nombre: 'Camioneta Reparto Catering', categoria: 'Transporte', fechaAdq: '2023-01-10', costo: 350000, vidaUtil: 5, depreciacionAcum: 140000, valorNeto: 210000, centroCosto: 'Marketing' }
    ];

    const platillos = [
      { id: 'PLT-001', nombre: 'Arrachera Norteña', categoria: 'Plato Fuerte', materialDirecto: 85, manoObra: 32, gastosIndirectos: 18, costoTotal: 135, precioVenta: 320, margen: 57.8 },
      { id: 'PLT-002', nombre: 'Aguachile Estilo Sinaloa', categoria: 'Entrada', materialDirecto: 62, manoObra: 22, gastosIndirectos: 14, costoTotal: 98, precioVenta: 195, margen: 49.7 },
      { id: 'PLT-003', nombre: 'Camarones al Mojo de Ajo', categoria: 'Plato Fuerte', materialDirecto: 95, manoObra: 28, gastosIndirectos: 16, costoTotal: 139, precioVenta: 285, margen: 51.2 },
      { id: 'PLT-004', nombre: 'Michelada Especial', categoria: 'Bebida', materialDirecto: 18, manoObra: 8, gastosIndirectos: 5, costoTotal: 31, precioVenta: 89, margen: 65.2 },
      { id: 'PLT-005', nombre: 'Postre Cajeta La Lechera', categoria: 'Postre', materialDirecto: 28, manoObra: 12, gastosIndirectos: 8, costoTotal: 48, precioVenta: 95, margen: 49.5 }
    ];

    const viaticos = [
      { id: 'VIA-001', solicitante: 'Carlos Mendoza', destino: 'CDMX — Expo HORECA', fechaInicio: '2025-09-10', fechaFin: '2025-09-14', montoSolicitado: 18500, montoComprobado: 17200, estatus: 'Comprobado', reembolso: 0 },
      { id: 'VIA-002', solicitante: 'Ana Torres', destino: 'Guadalajara — Capacitación Chef', fechaInicio: '2026-01-15', fechaFin: '2026-01-17', montoSolicitado: 9800, montoComprobado: 10200, estatus: 'Reembolso Pendiente', reembolso: 400 },
      { id: 'VIA-003', solicitante: 'Roberto Sánchez', destino: 'Mazatlán — Feria Gastronómica', fechaInicio: '2026-04-05', fechaFin: '2026-04-07', montoSolicitado: 7500, montoComprobado: 0, estatus: 'Autorizado', reembolso: 0 }
    ];

    const escenarios = {
      optimista: months.map((m, i) => ({ mes: m, ingresos: Math.round(ventasMensuales[i] * 1.15), egresos: Math.round(ventasMensuales[i] * 0.72) })),
      realista: months.map((m, i) => ({ mes: m, ingresos: ventasMensuales[i], egresos: Math.round(ventasMensuales[i] * 0.78) })),
      pesimista: months.map((m, i) => ({ mes: m, ingresos: Math.round(ventasMensuales[i] * 0.85), egresos: Math.round(ventasMensuales[i] * 0.82) }))
    };

    const creditos = [
      { id: 'CRE-001', institucion: 'Banorte', tipo: 'Crédito Simple', montoOriginal: 800000, saldoActual: 580000, tasaAnual: 12.5, plazoMeses: 48, pagoMensual: 21200, inicio: '2024-01-15' },
      { id: 'CRE-002', institucion: 'Nafin', tipo: 'Crédito PyME', montoOriginal: 350000, saldoActual: 210000, tasaAnual: 9.8, plazoMeses: 36, pagoMensual: 11200, inicio: '2025-03-01' }
    ];

    const amortizacion = [];
    let saldo = 800000;
    for (let i = 0; i < 12; i++) {
      const interes = Math.round(saldo * 0.125 / 12);
      const capital = 21200 - interes;
      saldo -= capital;
      amortizacion.push({ periodo: i + 1, mes: months[i], pago: 21200, capital, interes, saldoRestante: Math.round(saldo) });
    }

    const inversiones = [
      { id: 'INV-001', instrumento: 'CETES 28 días', monto: 150000, tasa: 10.5, fechaInicio: '2025-12-01', vencimiento: '2025-12-29', rendimiento: 1312, estatus: 'Vencido' },
      { id: 'INV-002', instrumento: 'Fondo Liquidez BBVA', monto: 250000, tasa: 8.2, fechaInicio: '2026-01-15', vencimiento: '—', rendimiento: 4270, estatus: 'Activo' },
      { id: 'INV-003', instrumento: 'UDIBONOS', monto: 100000, tasa: 4.5, fechaInicio: '2026-03-01', vencimiento: '2027-03-01', rendimiento: 4500, estatus: 'Activo' }
    ];

    const empresasGrupo = [
      { id: 'EMP-001', nombre: 'El Sabor Norteño, S.A. de C.V.', rfc: 'ESN140615AB3', participacion: 100, ingresos: totalVentas, activos: 2180000, pasivos: 890000 },
      { id: 'EMP-002', nombre: 'Catering del Norteño, S. de R.L.', rfc: 'CDN200101WX4', participacion: 80, ingresos: Math.round(totalVentas * 0.12), activos: 320000, pasivos: 85000 },
      { id: 'EMP-003', nombre: 'ESN Bebidas Premium, S.A.', rfc: 'EBP220815YZ1', participacion: 60, ingresos: Math.round(totalVentas * 0.05), activos: 180000, pasivos: 42000 }
    ];

    const conciliaciones = cuentasBancarias.map(b => ({
      id: 'CON-' + b.id, cuentaId: b.id, periodo: '2026-05', saldoLibros: b.saldo, saldoBanco: b.saldo - 1200,
      diferencia: 1200, partidasPendientes: 2, estatus: 'En Proceso'
    }));

    const declaraciones = months.slice(-3).map((m, i) => ({
      id: 'DEC-' + m, periodo: m, tipo: i === 0 ? 'IVA Mensual' : i === 1 ? 'ISR Provisional' : 'DIOT',
      monto: [ivaNeto / 12, Math.round(totalVentas * 0.02 / 12), Math.round(ivaAcreditable / 12)][i],
      fechaPresentacion: this._date(m, 17), estatus: 'Presentada'
    }));

    const cobranzaMorosos = clientes.filter(c => c.saldo > 0).map(c => {
      const facs = facturasEmitidas.filter(f => f.clienteId === c.id && f.estatus === 'Pendiente');
      const diasMora = facs.length ? Math.max(...facs.map(f => f.diasMora)) : 0;
      return { ...c, diasMora, facturasPendientes: facs.length, ultimoContacto: '2026-05-15', gestor: 'Lic. Patricia Gómez' };
    });

    const checklist = [
      { id: 'CHK-001', requisito: 'CFDI timbrados vigentes', cumple: true, evidencia: 'SAT Consulta Masiva' },
      { id: 'CHK-002', requisito: 'Pólizas contabilizadas al cierre', cumple: true, evidencia: 'Mayor general mayo 2026' },
      { id: 'CHK-003', requisito: 'Conciliación bancaria al día', cumple: false, evidencia: 'Diferencia $1,200 Banorte' },
      { id: 'CHK-004', requisito: 'Declaraciones fiscales presentadas', cumple: true, evidencia: 'Acuses SAT mayo 2026' },
      { id: 'CHK-005', requisito: 'Depreciación mensual registrada', cumple: true, evidencia: 'Póliza POL-2026-05' },
      { id: 'CHK-006', requisito: 'Autorización de egresos >$50,000', cumple: true, evidencia: 'Flujo firmado DG' }
    ];

    polizas.forEach(p => p.movimientos.forEach(m => {
      movimientosContables.push({
        id: 'MOV-' + p.id + '-' + m.cuenta, polizaId: p.id, fecha: p.fecha, cuenta: m.cuenta,
        concepto: m.concepto, debe: m.debe, haber: m.haber
      });
    }));

    return {
      catalogoCuentas, clientes, proveedores, cuentasBancarias, cajas,
      facturasEmitidas, cobros, facturasProveedor, pagosProveedor,
      movimientosTesoreria, movimientosBancarios, ingresos, egresos, cfdis,
      polizas, movimientosContables, presupuestos, activos, platillos, viaticos,
      escenarios, creditos, amortizacion, inversiones, empresasGrupo,
      conciliaciones, declaraciones, cobranzaMorosos, checklist,
      auditoria: [{ id: 'AUD-INIT', fecha: '2026-06-19 10:00:00', usuario: 'Sistema', accion: 'Inicialización', entidad: 'Finanzas', detalle: 'Datos semilla generados — 12 meses' }],
      flujoEfectivo: months.map((m, i) => ({
        mes: m, operacion: ventasMensuales[i] - Math.round(ventasMensuales[i] * 0.78),
        inversion: i % 4 === 0 ? -25000 : 0, financiamiento: -21200, neto: 0
      })),
      meta: { totalVentas, totalCompras, ivaTrasladado, ivaAcreditable, ivaNeto, ventasMensuales, months }
    };
  },

  _uuidCfdi() {
    const h = () => Math.random().toString(16).slice(2, 6);
    return `${h()}${h()}-${h()}-4${h().slice(1)}-${h()}-${h()}${h()}${h()}`;
  },

  /* ── KPIs calculados ── */
  getKpis() {
    const d = this.data;
    const activos = 2180000, pasivos = 890000, capital = 1500000;
    const utilidad = d.meta.totalVentas - d.meta.totalCompras - Math.round(d.meta.totalVentas * 0.35);
    const ebitda = utilidad + 185000;
    return {
      liquidez: (d.cajas.reduce((s, c) => s + c.saldo, 0) + d.cuentasBancarias.reduce((s, b) => s + b.saldo, 0)) / (pasivos || 1),
      ebitda,
      roi: utilidad / activos * 100,
      roe: utilidad / capital * 100,
      margenNeto: utilidad / d.meta.totalVentas * 100,
      endeudamiento: pasivos / activos * 100,
      ventasAnuales: d.meta.totalVentas,
      cxpTotal: d.proveedores.reduce((s, p) => s + p.saldo, 0),
      cxcTotal: d.clientes.reduce((s, c) => s + c.saldo, 0),
      efectivoTotal: d.cajas.reduce((s, c) => s + c.saldo, 0) + d.cuentasBancarias.reduce((s, b) => s + b.saldo, 0),
      ivaPorPagar: d.meta.ivaNeto
    };
  },

  getCollectionKpis() {
    const pendientes = this.data.facturasEmitidas.filter(f => f.estatus === 'Pendiente');
    const totalPendiente = pendientes.reduce((s, f) => s + f.total, 0);
    const dso = pendientes.length ? Math.round(pendientes.reduce((s, f) => s + f.diasMora, 0) / pendientes.length) : 0;
    return { totalPendiente, facturasPendientes: pendientes.length, dso, morosos: this.data.cobranzaMorosos.length };
  },

  /* ── CRUD genérico ── */
  add(collection, record) {
    const id = record.id || this._uid(collection.slice(0, 3).toUpperCase());
    const item = { ...record, id };
    this.data[collection].unshift(item);
    this.logAudit('Crear', collection, id);
    this._save();
    return item;
  },

  update(collection, id, updates) {
    const idx = this.data[collection].findIndex(x => x.id === id);
    if (idx < 0) return null;
    this.data[collection][idx] = { ...this.data[collection][idx], ...updates };
    this.logAudit('Editar', collection, id);
    this._save();
    return this.data[collection][idx];
  },

  remove(collection, id) {
    const idx = this.data[collection].findIndex(x => x.id === id);
    if (idx < 0) return false;
    this.data[collection].splice(idx, 1);
    this.logAudit('Eliminar', collection, id);
    this._save();
    return true;
  },

  filterData(rows, filters) {
    return rows.filter(r => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const text = Object.values(r).join(' ').toLowerCase();
        if (!text.includes(q)) return false;
      }
      if (filters.estatus && filters.estatus !== 'Todos' && r.estatus !== filters.estatus) return false;
      if (filters.fechaDesde && r.fecha < filters.fechaDesde) return false;
      if (filters.fechaHasta && r.fecha > filters.fechaHasta) return false;
      if (filters.centroCosto && filters.centroCosto !== 'Todos' && r.centroCosto !== filters.centroCosto) return false;
      if (filters.categoria && filters.categoria !== 'Todos' && r.categoria !== filters.categoria) return false;
      return true;
    });
  },

  paginate(rows, page, pageSize) {
    const total = rows.length;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    const p = Math.min(Math.max(1, page), pages);
    return { rows: rows.slice((p - 1) * pageSize, p * pageSize), page: p, pages, total };
  }
};

window.FinanzasData = FinanzasData;