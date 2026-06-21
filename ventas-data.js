/**
 * VENTAS DATA V18 — ERP Eben Ezer Aviation
 * Omnicanal Sales · Restaurante El Sabor Norteño · Culiacán · Jun 2025 – May 2026
 */
const VentasData = {
  STORAGE_KEY: 'eea-ventas-v18',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-VN-001', nombre: 'Lic. Ana Lucía Vega', rol: 'gerente', ip: '192.168.1.55', sesion: 'SES-VN-' + Date.now() },

  ROLES: {
    vendedor: { label: 'Vendedor', permisos: ['crear', 'cotizar', 'ver', 'exportar'] },
    gerente: { label: 'Gerente Comercial', permisos: ['crear', 'cotizar', 'aprobar', 'facturar', 'autorizar', 'ver', 'exportar'] },
    marketing_specialist: { label: 'Especialista Marketing', permisos: ['crear', 'ver', 'exportar', 'campanas'] },
    kam: { label: 'Key Account Manager', permisos: ['crear', 'cotizar', 'aprobar', 'contratos', 'ver', 'exportar'] },
    director: { label: 'Director Comercial', permisos: ['crear', 'cotizar', 'aprobar', 'facturar', 'autorizar', 'configurar', 'ver', 'exportar'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar', 'auditar'] }
  },

  MENUS: [
    { id: 'dashboard', label: 'Dashboard de Ventas', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'crm-comercial', label: 'CRM Comercial', icon: 'users-round', group: 'CRM' },
    { id: 'clientes', label: 'Clientes', icon: 'user-check', group: 'CRM' },
    { id: 'cotizaciones', label: 'Cotizaciones', icon: 'file-text', group: 'Comercial' },
    { id: 'catalogo', label: 'Catálogo Productos/Servicios', icon: 'utensils-crossed', group: 'Comercial' },
    { id: 'pedidos', label: 'Pedidos', icon: 'shopping-cart', group: 'Comercial' },
    { id: 'contratos', label: 'Contratos Comerciales', icon: 'file-signature', group: 'Comercial' },
    { id: 'entregas', label: 'Entregas Programadas', icon: 'truck', group: 'Operación' },
    { id: 'facturacion', label: 'Facturación', icon: 'receipt', group: 'Finanzas' },
    { id: 'cobrar', label: 'Cuentas por Cobrar', icon: 'wallet', group: 'Finanzas' },
    { id: 'cobranza', label: 'Cobranza', icon: 'hand-coins', group: 'Finanzas' },
    { id: 'comisiones', label: 'Comisiones', icon: 'badge-percent', group: 'Finanzas' },
    { id: 'metas', label: 'Metas de Venta', icon: 'target', group: 'Planeación' },
    { id: 'forecast', label: 'Forecast', icon: 'trending-up', group: 'Planeación' },
    { id: 'precios', label: 'Listas de Precios', icon: 'tags', group: 'Planeación' },
    { id: 'por-proyecto', label: 'Ventas por Proyecto', icon: 'folder-kanban', group: 'Especial' },
    { id: 'internacional', label: 'Ventas Internacionales', icon: 'globe', group: 'Especial' },
    { id: 'marketplace', label: 'Canales y Marketplace', icon: 'store', group: 'Especial' },
    { id: 'postventa', label: 'Postventa', icon: 'headphones', group: 'Servicio' },
    { id: 'kpis', label: 'KPI e Indicadores', icon: 'gauge', group: 'BI' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'autorizaciones', label: 'Autorizaciones', icon: 'shield-check', group: 'Control' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.ventas || this._generateSeed();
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Ventas', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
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
    const ventasMensuales = [892000, 945000, 1023000, 978000, 1056000, 1124000, 1089000, 1152000, 1098000, 1185000, 1210000, 1245000];
    const canales = ['Sucursal', 'Delivery', 'Catering B2B', 'Marketplace', 'Internacional'];
    const vendedores = ['Lic. Ana Lucía Vega', 'Carlos Mendoza', 'María Soto', 'Jorge Herrera', 'Patricia Ruiz'];

    const clientes = [
      { id: 'CLI-001', nombre: 'Grupo Pacífico Corporativo', tipo: 'Empresa', segmento: 'B2B Premium', rfc: 'GPC850101AB1', contacto: 'Ing. Ricardo Félix', email: 'compras@grupopacifico.mx', telefono: '667-712-3400', ciudad: 'Culiacán', credito_limite: 250000, credito_usado: 0, pedidos_anual: 0, ticket_promedio: 0, nps: 82, estatus: 'activo', ...this._meta() },
      { id: 'CLI-002', nombre: 'Hotel Marina Mazatlán', tipo: 'Hotelero', segmento: 'HORECA', rfc: 'HMM920315CD2', contacto: 'Chef Ejecutivo L. Torres', email: 'cocina@hotelmazatlan.mx', telefono: '669-981-2200', ciudad: 'Mazatlán', credito_limite: 180000, credito_usado: 0, pedidos_anual: 0, ticket_promedio: 0, nps: 78, estatus: 'activo', ...this._meta() },
      { id: 'CLI-003', nombre: 'Banco Regional Sinaloa', tipo: 'Financiero', segmento: 'Corporativo', rfc: 'BRS010620EF3', contacto: 'Lic. Sandra Núñez', email: 'eventos@brs.mx', telefono: '667-758-1100', ciudad: 'Culiacán', credito_limite: 120000, credito_usado: 0, pedidos_anual: 0, ticket_promedio: 0, nps: 85, estatus: 'activo', ...this._meta() },
      { id: 'CLI-004', nombre: 'Familia Rodríguez', tipo: 'Consumidor', segmento: 'Frecuente', rfc: 'XAXX010101000', contacto: 'Sra. Elena Rodríguez', email: 'elena.r@email.com', telefono: '667-123-4567', ciudad: 'Culiacán', credito_limite: 15000, credito_usado: 0, pedidos_anual: 0, ticket_promedio: 0, nps: 91, estatus: 'activo', ...this._meta() },
      { id: 'CLI-005', nombre: 'Eventos Premium Culiacán', tipo: 'Organizador', segmento: 'Eventos', rfc: 'EPC150810GH4', contacto: 'Arq. Diego Camacho', email: 'ventas@eventospremium.mx', telefono: '667-445-8899', ciudad: 'Culiacán', credito_limite: 200000, credito_usado: 0, pedidos_anual: 0, ticket_promedio: 0, nps: 76, estatus: 'activo', ...this._meta() },
      { id: 'CLI-006', nombre: 'Uber Eats — Agregador', tipo: 'Marketplace', segmento: 'Delivery', rfc: 'XEXX010101000', contacto: 'Portal Digital', email: 'restaurantes@ubereats.mx', telefono: '—', ciudad: 'Nacional', credito_limite: 0, credito_usado: 0, pedidos_anual: 0, ticket_promedio: 0, nps: 68, estatus: 'activo', ...this._meta() },
      { id: 'CLI-007', nombre: 'Rappi — Agregador', tipo: 'Marketplace', segmento: 'Delivery', rfc: 'XEXX010101000', contacto: 'Portal Digital', email: 'aliados@rappi.com', telefono: '—', ciudad: 'Nacional', credito_limite: 0, credito_usado: 0, pedidos_anual: 0, ticket_promedio: 0, nps: 65, estatus: 'activo', ...this._meta() },
      { id: 'CLI-008', nombre: 'PEMEX Oficinas Culiacán', tipo: 'Empresa', segmento: 'Institucional', rfc: 'PEM010101000', contacto: 'Admón. Servicios', email: 'servicios@pemex.cul', telefono: '667-712-9900', ciudad: 'Culiacán', credito_limite: 80000, credito_usado: 0, pedidos_anual: 0, ticket_promedio: 0, nps: 80, estatus: 'activo', ...this._meta() },
      { id: 'CLI-009', nombre: 'UAS — Campus Culiacán', tipo: 'Educativo', segmento: 'Institucional', rfc: 'UAS850101IJ5', contacto: 'Coord. Eventos', email: 'eventos@uas.edu.mx', telefono: '667-758-4400', ciudad: 'Culiacán', credito_limite: 60000, credito_usado: 0, pedidos_anual: 0, ticket_promedio: 0, nps: 74, estatus: 'activo', ...this._meta() },
      { id: 'CLI-010', nombre: 'Wedding Planner del Norte', tipo: 'Organizador', segmento: 'Bodas', rfc: 'WPN200101KL6', contacto: 'Lic. Valeria Ortiz', email: 'hola@weddingplanner.mx', telefono: '667-334-2211', ciudad: 'Los Mochis', credito_limite: 150000, credito_usado: 0, pedidos_anual: 0, ticket_promedio: 0, nps: 88, estatus: 'activo', ...this._meta() },
      { id: 'CLI-011', nombre: 'Tex-Mex Distributors LLC', tipo: 'Exportación', segmento: 'Internacional', rfc: 'XEXX010101000', contacto: 'John Miller', email: 'buyer@texmexdist.com', telefono: '+1-520-555-0198', ciudad: 'Phoenix, USA', credito_limite: 500000, credito_usado: 0, pedidos_anual: 0, ticket_promedio: 0, nps: 72, estatus: 'activo', ...this._meta() },
      { id: 'CLI-012', nombre: 'Mostrador / Walk-in', tipo: 'Consumidor', segmento: 'Retail', rfc: 'XAXX010101000', contacto: 'Público General', email: '—', telefono: '—', ciudad: 'Culiacán', credito_limite: 0, credito_usado: 0, pedidos_anual: 0, ticket_promedio: 0, nps: 84, estatus: 'activo', ...this._meta() }
    ];

    const productos = [
      { id: 'PRD-001', sku: 'MENU-TACOS-ARR', nombre: 'Tacos de Arrachera (orden 3 pzas)', categoria: 'Platillo', tipo: 'Producto', precio_base: 185, costo: 62, margen_pct: 0, canal: 'Sucursal', estatus: 'activo', ...this._meta() },
      { id: 'PRD-002', sku: 'MENU-AGUACHILE', nombre: 'Aguachile Negro Especial', categoria: 'Platillo', tipo: 'Producto', precio_base: 245, costo: 88, margen_pct: 0, canal: 'Sucursal', estatus: 'activo', ...this._meta() },
      { id: 'PRD-003', sku: 'MENU-CEVICHE', nombre: 'Ceviche Sinaloense', categoria: 'Platillo', tipo: 'Producto', precio_base: 195, costo: 72, margen_pct: 0, canal: 'Sucursal', estatus: 'activo', ...this._meta() },
      { id: 'PRD-004', sku: 'CAT-BUFFET-50', nombre: 'Buffet Catering 50 personas', categoria: 'Catering', tipo: 'Servicio', precio_base: 18500, costo: 6200, margen_pct: 0, canal: 'Catering B2B', estatus: 'activo', ...this._meta() },
      { id: 'PRD-005', sku: 'CAT-BUFFET-100', nombre: 'Buffet Catering 100 personas', categoria: 'Catering', tipo: 'Servicio', precio_base: 34000, costo: 11800, margen_pct: 0, canal: 'Catering B2B', estatus: 'activo', ...this._meta() },
      { id: 'PRD-006', sku: 'CAT-CHEF-DOM', nombre: 'Chef a Domicilio (4 hrs)', categoria: 'Servicio', tipo: 'Servicio', precio_base: 8500, costo: 2800, margen_pct: 0, canal: 'Catering B2B', estatus: 'activo', ...this._meta() },
      { id: 'PRD-007', sku: 'DEL-COMBO-FAM', nombre: 'Combo Familiar Delivery', categoria: 'Combo', tipo: 'Producto', precio_base: 420, costo: 145, margen_pct: 0, canal: 'Delivery', estatus: 'activo', ...this._meta() },
      { id: 'PRD-008', sku: 'DEL-COMBO-EJEC', nombre: 'Combo Ejecutivo Delivery', categoria: 'Combo', tipo: 'Producto', precio_base: 165, costo: 58, margen_pct: 0, canal: 'Delivery', estatus: 'activo', ...this._meta() },
      { id: 'PRD-009', sku: 'MKT-PROMO-2X1', nombre: 'Promo 2x1 Marketplace', categoria: 'Promoción', tipo: 'Producto', precio_base: 199, costo: 95, margen_pct: 0, canal: 'Marketplace', estatus: 'activo', ...this._meta() },
      { id: 'PRD-010', sku: 'INT-SALSA-EXP', nombre: 'Salsa Macha Export (caja 24)', categoria: 'Exportación', tipo: 'Producto', precio_base: 4800, costo: 2100, margen_pct: 0, canal: 'Internacional', estatus: 'activo', ...this._meta() },
      { id: 'PRD-011', sku: 'EVT-MONTAJE', nombre: 'Montaje y Servicio Evento', categoria: 'Eventos', tipo: 'Servicio', precio_base: 12000, costo: 4200, margen_pct: 0, canal: 'Catering B2B', estatus: 'activo', ...this._meta() },
      { id: 'PRD-012', sku: 'BEB-MARG-CLAS', nombre: 'Margarita Clásica', categoria: 'Bebida', tipo: 'Producto', precio_base: 95, costo: 22, margen_pct: 0, canal: 'Sucursal', estatus: 'activo', ...this._meta() }
    ];

    const listas_precios = [
      { id: 'LP-001', nombre: 'Lista General Sucursal', canal: 'Sucursal', vigencia: '2026-12-31', productos: 8, descuento_max_pct: 5, estatus: 'vigente', ...this._meta() },
      { id: 'LP-002', nombre: 'Lista Catering B2B', canal: 'Catering B2B', vigencia: '2026-12-31', productos: 5, descuento_max_pct: 12, estatus: 'vigente', ...this._meta() },
      { id: 'LP-003', nombre: 'Lista Delivery / Agregadores', canal: 'Delivery', vigencia: '2026-09-30', productos: 6, descuento_max_pct: 8, estatus: 'vigente', ...this._meta() },
      { id: 'LP-004', nombre: 'Lista Marketplace', canal: 'Marketplace', vigencia: '2026-08-31', productos: 4, descuento_max_pct: 15, estatus: 'vigente', ...this._meta() },
      { id: 'LP-005', nombre: 'Lista Exportación USD', canal: 'Internacional', vigencia: '2026-12-31', productos: 2, descuento_max_pct: 3, estatus: 'vigente', ...this._meta() }
    ];

    const cotizaciones = [];
    const pedidos = [];
    const entregas_programadas = [];
    const facturas = [];
    const cuentas_cobrar = [];
    const cobranza = [];
    const comisiones = [];
    let cotN = 1, pedN = 1, entN = 1, facN = 1, cxcN = 1, cobN = 1, comN = 1;

    months.forEach((m, mi) => {
      const metaVenta = ventasMensuales[mi];
      const numPedidos = 10 + (mi % 4);
      const pedidoBase = Math.round(metaVenta / numPedidos);

      for (let i = 0; i < numPedidos; i++) {
        const cli = clientes[(mi + i) % clientes.length];
        const canal = canales[(mi + i) % canales.length];
        const vend = vendedores[(mi + i) % vendedores.length];
        const variacion = 0.65 + Math.random() * 0.7;
        const subtotal = Math.round(pedidoBase * variacion);
        const iva = Math.round(subtotal * 0.16);
        const total = subtotal + iva;

        if (i % 3 === 0) {
          const cotId = `COT-${String(cotN++).padStart(4, '0')}`;
          const estCot = mi < 9 ? (i % 2 ? 'aprobada' : 'convertida') : (mi === 9 ? 'pendiente' : 'enviada');
          cotizaciones.push({
            id: cotId, folio: cotId, cliente_id: cli.id, cliente: cli.nombre, fecha: m + '-0' + (2 + (i % 5)),
            periodo: m, canal, vendedor: vend, validez_dias: 15, subtotal, iva, total,
            productos: productos[(mi + i) % productos.length].nombre,
            estatus: estCot, ...this._meta({ estatus: estCot })
          });
        }

        const pedId = `PED-${String(pedN++).padStart(4, '0')}`;
        const estPed = mi < 7 ? 'facturado' : (mi < 9 ? (i % 2 ? 'confirmado' : 'entregado') : (mi === 9 ? 'confirmado' : (mi === 10 ? 'pendiente' : 'confirmado')));
        pedidos.push({
          id: pedId, folio: pedId, cotizacion_id: i % 3 === 0 ? `COT-${String(cotN - 1).padStart(4, '0')}` : null,
          cliente_id: cli.id, cliente: cli.nombre, fecha: m + '-0' + (5 + (i % 4)), periodo: m,
          canal, vendedor: vend, items: 1 + (i % 5), subtotal, iva, total,
          proyecto_id: i % 4 === 0 ? 'PRY-EVT-2026' : null, estatus: estPed,
          ...this._meta({ estatus: estPed })
        });

        if (['confirmado', 'entregado', 'facturado'].includes(estPed)) {
          const entId = `ENT-VN-${String(entN++).padStart(4, '0')}`;
          const onTime = mi < 8 || Math.random() > 0.1;
          entregas_programadas.push({
            id: entId, pedido_id: pedId, folio: entId, fecha: m + '-0' + (7 + (i % 3)),
            periodo: m, cliente: cli.nombre, direccion: cli.ciudad + ' — ' + (canal === 'Delivery' ? 'Domicilio' : 'Punto entrega'),
            hora_programada: (12 + (i % 8)) + ':00', canal, on_time: onTime,
            estatus: estPed === 'facturado' ? 'entregada' : (estPed === 'entregado' ? 'entregada' : 'programada'),
            ...this._meta({ estatus: estPed === 'facturado' || estPed === 'entregado' ? 'entregada' : 'programada' })
          });
        }

        if (estPed === 'facturado' || (estPed === 'entregado' && mi < 9)) {
          const facId = `FAC-VN-${String(facN++).padStart(4, '0')}`;
          const estFac = mi < 6 ? 'cobrada' : (mi < 9 ? 'emitida' : 'pendiente');
          facturas.push({
            id: facId, folio: facId, pedido_id: pedId, cliente_id: cli.id, cliente: cli.nombre,
            fecha: m + '-1' + (0 + (i % 5)), periodo: m, subtotal, iva, total,
            cfdi: 'CFDI-4.0-' + facId, metodo_pago: canal === 'Marketplace' ? 'Transferencia' : 'PUE',
            estatus: estFac, ...this._meta({ estatus: estFac })
          });

          if (estFac !== 'cobrada' && cli.credito_limite > 0) {
            const cxcId = `CXC-${String(cxcN++).padStart(4, '0')}`;
            const diasVenc = mi < 8 ? -5 - (i % 15) : 15 + (i % 20);
            cuentas_cobrar.push({
              id: cxcId, factura_id: facId, cliente_id: cli.id, cliente: cli.nombre,
              fecha_emision: m + '-12', fecha_vencimiento: m + '-28', periodo: m,
              monto: total, saldo: estFac === 'emitida' ? total : 0, dias_vencimiento: diasVenc,
              estatus: diasVenc < 0 ? 'vencida' : (estFac === 'emitida' ? 'pendiente' : 'cobrada'),
              ...this._meta({ estatus: diasVenc < 0 ? 'vencida' : 'pendiente' })
            });
          }

          comisiones.push({
            id: `COM-${String(comN++).padStart(4, '0')}`, pedido_id: pedId, vendedor: vend,
            periodo: m, base: subtotal, pct: canal === 'Catering B2B' ? 5 : 3,
            monto: Math.round(subtotal * (canal === 'Catering B2B' ? 0.05 : 0.03)),
            estatus: mi < 8 ? 'pagada' : 'pendiente', ...this._meta({ estatus: mi < 8 ? 'pagada' : 'pendiente' })
          });
        }
      }
    });

    const contratos = [
      { id: 'CTR-VN-001', folio: 'CTR-VN-001', cliente_id: 'CLI-001', cliente: 'Grupo Pacífico Corporativo', tipo: 'Catering Anual', inicio: '2025-07-01', fin: '2026-06-30', monto_anual: 480000, eventos_mes: 4, renovacion_auto: true, kam: 'Jorge Herrera', estatus: 'vigente', ...this._meta() },
      { id: 'CTR-VN-002', folio: 'CTR-VN-002', cliente_id: 'CLI-002', cliente: 'Hotel Marina Mazatlán', tipo: 'Suministro HORECA', inicio: '2025-09-01', fin: '2026-08-31', monto_anual: 320000, eventos_mes: 8, renovacion_auto: true, kam: 'Patricia Ruiz', estatus: 'vigente', ...this._meta() },
      { id: 'CTR-VN-003', folio: 'CTR-VN-003', cliente_id: 'CLI-011', cliente: 'Tex-Mex Distributors LLC', tipo: 'Exportación', inicio: '2026-01-15', fin: '2027-01-14', monto_anual: 850000, eventos_mes: 2, renovacion_auto: false, kam: 'Jorge Herrera', estatus: 'vigente', ...this._meta() },
      { id: 'CTR-VN-004', folio: 'CTR-VN-004', cliente_id: 'CLI-008', cliente: 'PEMEX Oficinas Culiacán', tipo: 'Servicio Institucional', inicio: '2025-06-01', fin: '2026-05-31', monto_anual: 96000, eventos_mes: 20, renovacion_auto: true, kam: 'Carlos Mendoza', estatus: 'por_renovar', ...this._meta({ estatus: 'por_renovar' }) }
    ];

    cobranza.push(
      { id: 'COB-001', cliente_id: 'CLI-001', cliente: 'Grupo Pacífico Corporativo', gestor: 'Lic. Ana Lucía Vega', ultimo_contacto: '2026-05-28', promesa_pago: '2026-06-05', monto_total: 0, gestiones: 3, estatus: 'en_seguimiento', ...this._meta({ estatus: 'en_seguimiento' }) },
      { id: 'COB-002', cliente_id: 'CLI-005', cliente: 'Eventos Premium Culiacán', gestor: 'Carlos Mendoza', ultimo_contacto: '2026-05-15', promesa_pago: '2026-06-10', monto_total: 0, gestiones: 2, estatus: 'promesa', ...this._meta({ estatus: 'promesa' }) },
      { id: 'COB-003', cliente_id: 'CLI-003', cliente: 'Banco Regional Sinaloa', gestor: 'María Soto', ultimo_contacto: '2026-04-20', promesa_pago: null, monto_total: 0, gestiones: 1, estatus: 'al_dia', ...this._meta({ estatus: 'al_dia' }) }
    );

    const metas = months.map((m, i) => ({
      id: 'META-' + m, periodo: m, vendedor: 'Equipo Comercial', meta_monto: ventasMensuales[i],
      real_monto: 0, cumplimiento_pct: 0, meta_pedidos: 80 + (i % 20), real_pedidos: 0,
      meta_nuevos_clientes: 3 + (i % 3), real_nuevos: 0, estatus: 'activa', ...this._meta()
    }));

    const forecast = months.map((m, i) => ({
      id: 'FC-' + m, periodo: m, escenario: 'moderado', venta_forecast: Math.round(ventasMensuales[i] * 1.06),
      venta_real: ventasMensuales[i], variacion_pct: 0, confianza_pct: 82 + (i % 8),
      canal_principal: canales[i % canales.length], estatus: i < 11 ? 'cerrado' : 'proyectado',
      ...this._meta({ estatus: i < 11 ? 'cerrado' : 'proyectado' })
    }));

    forecast.push(
      { id: 'FC-2026-06', periodo: '2026-06', escenario: 'optimista', venta_forecast: 1320000, venta_real: 0, variacion_pct: 0, confianza_pct: 75, canal_principal: 'Catering B2B', estatus: 'proyectado', ...this._meta({ estatus: 'proyectado' }) },
      { id: 'FC-2026-07', periodo: '2026-07', escenario: 'conservador', venta_forecast: 1180000, venta_real: 0, variacion_pct: 0, confianza_pct: 68, canal_principal: 'Sucursal', estatus: 'proyectado', ...this._meta({ estatus: 'proyectado' }) }
    );

    const ventas_proyecto = [
      { id: 'VP-001', proyecto_id: 'PRY-EVT-2026', nombre: 'Expansión Sucursales 2026', pedidos: 0, ingresos: 0, margen_pct: 0, clientes: 4, estatus: 'activo', ...this._meta() },
      { id: 'VP-002', proyecto_id: 'PRY-CAT-2025', nombre: 'Catering Eventos Corporativos', pedidos: 0, ingresos: 0, margen_pct: 0, clientes: 6, estatus: 'activo', ...this._meta() },
      { id: 'VP-003', proyecto_id: 'PRY-OMNI-2026', nombre: 'Omnicanal Delivery Premium', pedidos: 0, ingresos: 0, margen_pct: 0, clientes: 3, estatus: 'activo', ...this._meta() }
    ];

    const internacional = [
      { id: 'INT-VN-001', cliente_id: 'CLI-011', cliente: 'Tex-Mex Distributors LLC', pais: 'USA', producto: 'Salsa Macha Export', incoterm: 'FOB', pedimento: 'PED-EXP-2026-001', monto_usd: 28500, monto_mxn: 513000, aduana: 'Nogales', estatus: 'en_transito', ...this._meta({ estatus: 'en_transito' }) },
      { id: 'INT-VN-002', cliente_id: 'CLI-011', cliente: 'Tex-Mex Distributors LLC', pais: 'USA', producto: 'Kit Catering Export', incoterm: 'CIF', pedimento: 'PED-EXP-2026-002', monto_usd: 42000, monto_mxn: 756000, aduana: 'Tijuana', estatus: 'liberado', ...this._meta() },
      { id: 'INT-VN-003', cliente_id: 'CLI-002', cliente: 'Hotel Marina Mazatlán', pais: 'Canadá', producto: 'Mariscos Congelados', incoterm: 'DDP', pedimento: 'PED-EXP-2026-003', monto_usd: 15800, monto_mxn: 284400, aduana: 'Vancouver', estatus: 'en_aduana', ...this._meta({ estatus: 'en_aduana' }) }
    ];

    const marketplace = [
      { id: 'MKT-001', canal: 'Uber Eats', cliente_id: 'CLI-006', comision_pct: 28, pedidos_mes: 0, ticket_promedio: 0, ingresos_mes: 0, calificacion: 4.6, estatus: 'activo', ...this._meta() },
      { id: 'MKT-002', canal: 'Rappi', cliente_id: 'CLI-007', comision_pct: 25, pedidos_mes: 0, ticket_promedio: 0, ingresos_mes: 0, calificacion: 4.4, estatus: 'activo', ...this._meta() },
      { id: 'MKT-003', canal: 'DiDi Food', cliente_id: 'CLI-012', comision_pct: 22, pedidos_mes: 0, ticket_promedio: 0, ingresos_mes: 0, calificacion: 4.2, estatus: 'activo', ...this._meta() },
      { id: 'MKT-004', canal: 'WhatsApp Pedidos', cliente_id: 'CLI-012', comision_pct: 0, pedidos_mes: 0, ticket_promedio: 0, ingresos_mes: 0, calificacion: 4.8, estatus: 'activo', ...this._meta() },
      { id: 'MKT-005', canal: 'Web Propia', cliente_id: 'CLI-012', comision_pct: 0, pedidos_mes: 0, ticket_promedio: 0, ingresos_mes: 0, calificacion: 4.7, estatus: 'activo', ...this._meta() }
    ];

    const postventa = [
      { id: 'PV-001', pedido_id: 'PED-0042', cliente: 'Familia Rodríguez', tipo: 'Encuesta NPS', fecha: '2026-05-20', calificacion: 9, comentario: 'Excelente servicio y sabor', resolucion: '—', estatus: 'cerrado', ...this._meta() },
      { id: 'PV-002', pedido_id: 'PED-0088', cliente: 'Grupo Pacífico Corporativo', tipo: 'Reclamo', fecha: '2026-04-12', calificacion: 3, comentario: 'Retraso en entrega catering', resolucion: 'Descuento 10% próximo evento', estatus: 'resuelto', ...this._meta({ estatus: 'resuelto' }) },
      { id: 'PV-003', pedido_id: 'PED-0115', cliente: 'Uber Eats — Agregador', tipo: 'Devolución', fecha: '2026-05-08', calificacion: 2, comentario: 'Pedido incompleto delivery', resolucion: 'Reembolso parcial', estatus: 'en_proceso', ...this._meta({ estatus: 'en_proceso' }) },
      { id: 'PV-004', pedido_id: 'PED-0098', cliente: 'Hotel Marina Mazatlán', tipo: 'Seguimiento', fecha: '2026-05-25', calificacion: 8, comentario: 'Satisfacción con menú degustación', resolucion: 'Propuesta menú verano', estatus: 'abierto', ...this._meta({ estatus: 'abierto' }) }
    ];

    const crm_comercial = {
      pipeline_valor: 2850000, oportunidades_abiertas: 18, leads_nuevos_mes: 24, conversion_pct: 34.2,
      etapas: [
        { etapa: 'Prospección', cantidad: 42, valor: 680000 },
        { etapa: 'Calificación', cantidad: 28, valor: 920000 },
        { etapa: 'Propuesta', cantidad: 15, valor: 750000 },
        { etapa: 'Negociación', cantidad: 8, valor: 420000 },
        { etapa: 'Cierre', cantidad: 5, valor: 280000 }
      ],
      actividades: [
        { id: 'ACT-001', tipo: 'Llamada', cliente: 'Grupo Pacífico Corporativo', fecha: '2026-05-28', vendedor: 'Jorge Herrera', resultado: 'Agendó degustación', estatus: 'completada', ...this._meta() },
        { id: 'ACT-002', tipo: 'Visita', cliente: 'Eventos Premium Culiacán', fecha: '2026-05-26', vendedor: 'Carlos Mendoza', resultado: 'Cotización buffet 200 pax', estatus: 'completada', ...this._meta() },
        { id: 'ACT-003', tipo: 'Email', cliente: 'Tex-Mex Distributors LLC', fecha: '2026-05-24', vendedor: 'Patricia Ruiz', resultado: 'Envío catálogo export', estatus: 'completada', ...this._meta() },
        { id: 'ACT-004', tipo: 'Demo', cliente: 'UAS — Campus Culiacán', fecha: '2026-06-02', vendedor: 'María Soto', resultado: 'Pendiente confirmación', estatus: 'programada', ...this._meta({ estatus: 'programada' }) }
      ]
    };

    const autorizaciones = [
      { id: 'AUT-VN-001', tipo: 'Descuento Especial', referencia: 'COT-0088', solicitante: 'Carlos Mendoza', cliente: 'Eventos Premium Culiacán', monto: 45000, descuento_pct: 15, nivel: 2, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-VN-002', tipo: 'Crédito Extendido', referencia: 'CLI-001', solicitante: 'Jorge Herrera', cliente: 'Grupo Pacífico Corporativo', monto: 320000, descuento_pct: 0, nivel: 3, estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'AUT-VN-003', tipo: 'Precio Especial Export', referencia: 'INT-VN-001', solicitante: 'Patricia Ruiz', cliente: 'Tex-Mex Distributors LLC', monto: 513000, descuento_pct: 8, nivel: 2, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    ];

    const alertas = [];
    const configuracion = {
      id: 'CFG-VN-001', moneda_base: 'MXN', iva_pct: 16, comision_base_pct: 3, comision_b2b_pct: 5,
      dias_credito_default: 30, limite_autorizacion_nivel1: 25000, limite_autorizacion_nivel2: 100000,
      limite_autorizacion_nivel3: 500000, ticket_promedio_objetivo: 1850, nps_objetivo: 75,
      canales: canales, segmentos: ['B2B Premium', 'HORECA', 'Corporativo', 'Frecuente', 'Eventos', 'Delivery', 'Internacional', 'Retail'],
      integraciones: { crm: true, marketing: true, inventarios: true, logistica: true, facturacion: true, tesoreria: true, bi: true, marketplace: true },
      ...this._meta()
    };

    return {
      clientes, productos, cotizaciones, pedidos, contratos, entregas_programadas, facturas,
      cuentas_cobrar, cobranza, comisiones, metas, forecast, listas_precios, ventas_proyecto,
      internacional, marketplace, postventa, crm_comercial, autorizaciones, alertas, configuracion,
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'ventas', registro_id: '—', accion: 'inicializar', detalle: 'Seed V18 Ventas Omnicanal — 12 meses Jun 2025 – May 2026' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Ventas', accion: 'inicializar', entidad: 'sistema', detalle: 'Restaurante El Sabor Norteño — Culiacán omnicanal' }],
      meta: { months, ventasMensuales, empresa: 'Restaurante El Sabor Norteño', sucursal: 'Culiacán', version: 'V18' }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;
    const hoy = new Date('2026-06-19');
    const periodoActual = '2026-05';

    d.productos.forEach(p => {
      p.margen_pct = p.precio_base ? ((p.precio_base - p.costo) / p.precio_base * 100) : 0;
    });

    d.clientes.forEach(c => {
      const peds = d.pedidos.filter(p => p.cliente_id === c.id);
      c.pedidos_anual = peds.length;
      c.ticket_promedio = peds.length ? peds.reduce((s, p) => s + p.total, 0) / peds.length : 0;
      const cxc = d.cuentas_cobrar.filter(x => x.cliente_id === c.id && x.saldo > 0);
      c.credito_usado = cxc.reduce((s, x) => s + x.saldo, 0);
    });

    d.metas.forEach(m => {
      const peds = d.pedidos.filter(p => p.periodo === m.periodo);
      m.real_monto = peds.reduce((s, p) => s + p.subtotal, 0) || d.meta.ventasMensuales[d.meta.months.indexOf(m.periodo)] || 0;
      m.real_pedidos = peds.length;
      m.cumplimiento_pct = m.meta_monto ? (m.real_monto / m.meta_monto * 100) : 0;
      m.real_nuevos = Math.min(m.meta_nuevos_clientes, 1 + Math.floor(Math.random() * 3));
    });

    d.forecast.forEach(f => {
      if (f.venta_real) f.variacion_pct = f.venta_forecast ? ((f.venta_real - f.venta_forecast) / f.venta_forecast * 100) : 0;
    });

    d.ventas_proyecto.forEach(vp => {
      const peds = d.pedidos.filter(p => p.proyecto_id === vp.proyecto_id);
      vp.pedidos = peds.length;
      vp.ingresos = peds.reduce((s, p) => s + p.subtotal, 0);
      vp.margen_pct = vp.ingresos ? 32 + Math.random() * 8 : 0;
    });

    d.marketplace.forEach(mk => {
      const canalMap = { 'Uber Eats': 'Marketplace', 'Rappi': 'Marketplace', 'DiDi Food': 'Delivery', 'WhatsApp Pedidos': 'Delivery', 'Web Propia': 'Sucursal' };
      const canal = canalMap[mk.canal] || 'Marketplace';
      const peds = d.pedidos.filter(p => p.periodo === periodoActual && (p.canal === canal || (mk.canal.includes('Uber') && p.cliente_id === 'CLI-006') || (mk.canal.includes('Rappi') && p.cliente_id === 'CLI-007')));
      mk.pedidos_mes = peds.length || Math.round(40 + Math.random() * 80);
      mk.ingresos_mes = peds.reduce((s, p) => s + p.subtotal, 0) || Math.round(35000 + Math.random() * 45000);
      mk.ticket_promedio = mk.pedidos_mes ? mk.ingresos_mes / mk.pedidos_mes : 0;
    });

    d.cuentas_cobrar.forEach(cxc => {
      const venc = new Date(cxc.fecha_vencimiento);
      const dias = Math.ceil((venc - hoy) / 86400000);
      cxc.dias_vencimiento = dias;
      if (cxc.saldo <= 0) cxc.estatus = 'cobrada';
      else if (dias < 0) cxc.estatus = 'vencida';
      else if (dias <= 7) cxc.estatus = 'por_vencer';
      else cxc.estatus = 'pendiente';
    });

    d.cobranza.forEach(cob => {
      const cxc = d.cuentas_cobrar.filter(x => x.cliente_id === cob.cliente_id && x.saldo > 0);
      cob.monto_total = cxc.reduce((s, x) => s + x.saldo, 0);
      if (cob.monto_total <= 0) cob.estatus = 'al_dia';
      else if (cxc.some(x => x.estatus === 'vencida')) cob.estatus = 'moroso';
    });

    d.crm_comercial.pipeline_valor = d.crm_comercial.etapas.reduce((s, e) => s + e.valor, 0);
    d.crm_comercial.conversion_pct = d.cotizaciones.length ? (d.cotizaciones.filter(c => c.estatus === 'convertida' || c.estatus === 'aprobada').length / d.cotizaciones.length * 100) : 34.2;

    d.alertas = [];
    d.cuentas_cobrar.filter(c => c.estatus === 'vencida').forEach(c => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'CxC Vencida', referencia: c.id, mensaje: `${c.cliente} — ${this._fmt(c.saldo)} vencida ${Math.abs(c.dias_vencimiento)} días`, severidad: 'alta', ...this._meta() });
    });
    d.cuentas_cobrar.filter(c => c.estatus === 'por_vencer').slice(0, 3).forEach(c => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'CxC Por Vencer', referencia: c.id, mensaje: `${c.cliente} vence en ${c.dias_vencimiento} días`, severidad: 'media', ...this._meta() });
    });
    d.metas.filter(m => m.periodo === periodoActual && m.cumplimiento_pct < 90).forEach(m => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Meta', referencia: m.id, mensaje: `Meta ${m.periodo}: ${this._pct(m.cumplimiento_pct)} cumplimiento`, severidad: 'media', ...this._meta() });
    });
    d.pedidos.filter(p => p.estatus === 'pendiente').forEach(p => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Pedido', referencia: p.folio, mensaje: `${p.folio} pendiente — ${p.cliente}`, severidad: 'media', ...this._meta() });
    });
    d.contratos.filter(c => c.estatus === 'por_renovar').forEach(c => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Contrato', referencia: c.folio, mensaje: `${c.cliente} — renovación próxima`, severidad: 'media', ...this._meta() });
    });
    d.postventa.filter(p => p.estatus === 'abierto' || p.estatus === 'en_proceso').forEach(p => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Postventa', referencia: p.id, mensaje: `${p.tipo}: ${p.cliente}`, severidad: p.calificacion <= 3 ? 'alta' : 'media', ...this._meta() });
    });
    d.autorizaciones.filter(a => a.estatus === 'pendiente').forEach(a => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Autorización', referencia: a.id, mensaje: `${a.tipo} — ${a.cliente}`, severidad: 'media', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const facturado = d.facturas.reduce((s, f) => s + f.total, 0);
    const cobrado = d.facturas.filter(f => f.estatus === 'cobrada').reduce((s, f) => s + f.total, 0);
    const cxcPendiente = d.cuentas_cobrar.filter(c => c.saldo > 0).reduce((s, c) => s + c.saldo, 0);
    const pedidosMes = d.pedidos.filter(p => p.periodo === '2026-05');
    const ventasMes = pedidosMes.reduce((s, p) => s + p.subtotal, 0);
    const metaMes = d.metas.find(m => m.periodo === '2026-05');
    const cumplimiento = metaMes?.cumplimiento_pct || 0;
    const ticketProm = pedidosMes.length ? ventasMes / pedidosMes.length : 0;
    const conversion = d.cotizaciones.length ? (d.cotizaciones.filter(c => ['convertida', 'aprobada'].includes(c.estatus)).length / d.cotizaciones.length * 100) : 0;
    const entregas = d.entregas_programadas;
    const otif = entregas.length ? (entregas.filter(e => e.on_time).length / entregas.length * 100) : 0;
    const npsProm = d.clientes.reduce((s, c) => s + (c.nps || 0), 0) / Math.max(1, d.clientes.length);
    const comisionesPend = d.comisiones.filter(c => c.estatus === 'pendiente').reduce((s, c) => s + c.monto, 0);

    return {
      ventas_mes: ventasMes, ventas_anual: d.meta.ventasMensuales.reduce((s, v) => s + v, 0),
      facturado_total: facturado, cobrado_total: cobrado, cxc_pendiente: cxcPendiente,
      pedidos_mes: pedidosMes.length, ticket_promedio: ticketProm, cumplimiento_meta: cumplimiento,
      conversion_cotizaciones: conversion, otif_entregas: otif, nps_promedio: npsProm,
      pipeline_valor: d.crm_comercial.pipeline_valor, alertas_activas: d.alertas.length,
      comisiones_pendientes: comisionesPend, clientes_activos: d.clientes.filter(c => c.estatus === 'activo').length
    };
  },

  getTendenciaVentas() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      ventas: this.data.pedidos.filter(p => p.periodo === m).reduce((s, p) => s + p.subtotal, 0) || this.data.meta.ventasMensuales[this.data.meta.months.indexOf(m)] || 0,
      meta: this.data.metas.find(x => x.periodo === m)?.meta_monto || 0,
      pedidos: this.data.pedidos.filter(p => p.periodo === m).length
    }));
  },

  getVentasPorCanal() {
    const map = {};
    this.data.pedidos.forEach(p => { map[p.canal] = (map[p.canal] || 0) + p.subtotal; });
    return Object.entries(map).map(([canal, monto]) => ({ canal, monto }));
  },

  getPedidosPorEstatus() {
    const map = {};
    this.data.pedidos.forEach(p => { map[p.estatus] = (map[p.estatus] || 0) + 1; });
    return Object.entries(map).map(([estatus, cantidad]) => ({ estatus, cantidad }));
  },

  crearPedido(obj) {
    if (!this.can('crear')) return { error: 'Sin permiso' };
    const cli = this.data.clientes.find(c => c.id === obj.cliente_id);
    const subtotal = obj.subtotal || 0;
    const iva = Math.round(subtotal * 0.16);
    const id = this._uid('PED');
    const ped = {
      id, folio: id, cliente_id: obj.cliente_id, cliente: cli?.nombre || obj.cliente || 'Cliente',
      cotizacion_id: obj.cotizacion_id || null, fecha: new Date().toISOString().slice(0, 10),
      periodo: new Date().toISOString().slice(0, 7), canal: obj.canal || 'Sucursal',
      vendedor: obj.vendedor || this.CURRENT_USER.nombre, items: obj.items || 1,
      subtotal, iva, total: subtotal + iva, proyecto_id: obj.proyecto_id || null,
      estatus: 'confirmado', ...this._meta({ estatus: 'confirmado' })
    };
    this.data.pedidos.unshift(ped);
    this.log('pedidos', id, 'crear', `${ped.cliente} — ${this._fmt(ped.total)}`);
    this._recalcAll();
    return { ok: true, id };
  },

  crearCotizacion(obj) {
    if (!this.can('cotizar') && !this.can('crear')) return { error: 'Sin permiso' };
    const cli = this.data.clientes.find(c => c.id === obj.cliente_id);
    const subtotal = obj.subtotal || 0;
    const iva = Math.round(subtotal * 0.16);
    const id = this._uid('COT');
    const cot = {
      id, folio: id, cliente_id: obj.cliente_id, cliente: cli?.nombre || obj.cliente,
      fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7),
      canal: obj.canal || 'Catering B2B', vendedor: obj.vendedor || this.CURRENT_USER.nombre,
      validez_dias: 15, subtotal, iva, total: subtotal + iva,
      productos: obj.productos || 'Paquete catering', estatus: 'enviada',
      ...this._meta({ estatus: 'enviada' })
    };
    this.data.cotizaciones.unshift(cot);
    this.log('cotizaciones', id, 'crear', cot.cliente);
    this._recalcAll();
    return { ok: true, id };
  },

  facturarPedido(pedidoId) {
    if (!this.can('facturar') && !this.can('autorizar')) return { error: 'Sin permiso' };
    const ped = this.data.pedidos.find(p => p.id === pedidoId);
    if (!ped) return { error: 'Pedido no encontrado' };
    if (ped.estatus === 'facturado') return { error: 'Pedido ya facturado' };
    if (!['confirmado', 'entregado', 'listo'].includes(ped.estatus)) return { error: 'Pedido no listo para facturar' };
    if (window.ComercialSync) ComercialSync.onPedidoFacturado(pedidoId);
    else {
      ped.estatus = 'facturado'; ped.updated_at = this._ts();
      const facId = this._uid('FAC');
      this.data.facturas.unshift({
        id: facId, folio: facId, pedido_id: pedidoId, cliente_id: ped.cliente_id, cliente: ped.cliente,
        fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7),
        subtotal: ped.subtotal, iva: ped.iva, total: ped.total, cfdi: 'CFDI-4.0-' + facId,
        estatus: 'emitida', ...this._meta({ estatus: 'emitida' })
      });
      this._recalcAll();
    }
    this.log('pedidos', pedidoId, 'facturar', ped.folio);
    return { ok: true };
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

window.VentasData = VentasData;