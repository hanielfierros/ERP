/**
 * Mock Data — Proxy de compatibilidad (ERP V32)
 * Los datos estáticos viven en window.ERPData, cargados por cargarDatosERP() en erp-data.js.
 * _hidratarProxies() sincroniza este objeto al iniciar la aplicación.
 */
const MockData = {
  empresa: {
    nombre: 'EBEN EZER AVIATION',
    sucursal: 'Culiacán HQ',
    rfc: 'EEA010101ABC',
    periodo: 'Jun 2026',
    ejercicio: 2026
  },

  /* Semilla local — reemplazada por ERPData.dashboard al cargar */
  kpisEjecutivos: [
    { id: 'ingresos', label: 'Ingresos', value: 48500000, format: 'currency', change: 12.4, status: 'green', sparkline: [38,42,40,45,43,48,47,49] },
    { id: 'egresos', label: 'Egresos', value: 32100000, format: 'currency', change: 8.2, status: 'yellow', sparkline: [28,30,29,31,30,32,31,32] },
    { id: 'utilidad', label: 'Utilidad Neta', value: 16400000, format: 'currency', change: 18.7, status: 'green', sparkline: [10,12,11,14,13,16,15,16.4] },
    { id: 'ebitda', label: 'EBITDA', value: 19200000, format: 'currency', change: 15.3, status: 'green', sparkline: [14,15,16,17,16,18,19,19.2] },
    { id: 'roi', label: 'ROI', value: 24.8, format: 'percent', change: 3.2, status: 'green', sparkline: [18,20,21,22,23,24,24.5,24.8] },
    { id: 'roa', label: 'ROA', value: 14.2, format: 'percent', change: 1.8, status: 'blue', sparkline: [10,11,12,12.5,13,13.5,14,14.2] },
    { id: 'roe', label: 'ROE', value: 28.5, format: 'percent', change: 4.1, status: 'green', sparkline: [20,22,24,25,26,27,28,28.5] },
    { id: 'liquidez', label: 'Liquidez Corriente', value: 2.34, format: 'ratio', change: 0.12, status: 'green', sparkline: [1.8,1.9,2.0,2.1,2.2,2.25,2.3,2.34] },
    { id: 'endeudamiento', label: 'Endeudamiento', value: 0.42, format: 'ratio', change: -0.05, status: 'green', sparkline: [0.55,0.52,0.50,0.48,0.46,0.44,0.43,0.42] },
    { id: 'rotacion', label: 'Rotación Inventario', value: 6.8, format: 'ratio', change: 0.4, status: 'blue', sparkline: [5.5,5.8,6.0,6.2,6.4,6.5,6.7,6.8] },
    { id: 'margen', label: 'Margen Bruto', value: 38.5, format: 'percent', change: 2.1, status: 'green', sparkline: [32,33,34,35,36,37,38,38.5] },
    { id: 'productividad', label: 'Productividad', value: 92.3, format: 'percent', change: 5.6, status: 'green', sparkline: [80,82,85,87,88,90,91,92.3] },
    { id: 'cumplimiento', label: 'Cumplimiento', value: 96.8, format: 'percent', change: 1.2, status: 'green', sparkline: [90,91,92,93,94,95,96,96.8] },
    { id: 'satisfaccion', label: 'Satisfacción Cliente', value: 4.6, format: 'score', change: 0.3, status: 'green', sparkline: [4.0,4.1,4.2,4.3,4.4,4.5,4.5,4.6] },
    { id: 'calidad', label: 'Calidad (FPY)', value: 97.2, format: 'percent', change: 0.8, status: 'green', sparkline: [94,95,95.5,96,96.5,97,97.1,97.2] },
    { id: 'eficiencia', label: 'Eficiencia Operativa', value: 88.4, format: 'percent', change: 3.5, status: 'blue', sparkline: [78,80,82,84,85,86,87,88.4] },
    { id: 'oee', label: 'OEE', value: 82.5, format: 'percent', change: 2.8, status: 'blue', sparkline: [72,74,76,78,79,80,81,82.5] },
    { id: 'cashflow', label: 'Cash Flow Operativo', value: 12800000, format: 'currency', change: 14.2, status: 'green', sparkline: [8,9,10,11,11.5,12,12.5,12.8] },
    { id: 'forecast', label: 'Forecast Q3', value: 52000000, format: 'currency', change: 7.2, status: 'blue', sparkline: [40,42,44,46,48,50,51,52] },
    { id: 'pipeline', label: 'Pipeline Comercial', value: 38500000, format: 'currency', change: 22.1, status: 'green', sparkline: [20,22,25,28,30,33,36,38.5] },
    { id: 'backlog', label: 'Backlog', value: 15200000, format: 'currency', change: 8.5, status: 'yellow', sparkline: [10,11,12,12.5,13,14,14.5,15.2] },
    { id: 'proyectos', label: 'Proyectos Activos', value: 18, format: 'number', change: 2, status: 'blue', sparkline: [12,13,14,15,15,16,17,18] },
    { id: 'ordenes', label: 'Órdenes Abiertas', value: 247, format: 'number', change: -12, status: 'yellow', sparkline: [280,270,260,255,250,248,247,247] },
    { id: 'inventario', label: 'Inventario Disponible', value: 8950000, format: 'currency', change: -3.2, status: 'orange', sparkline: [10,9.8,9.5,9.3,9.1,9.0,8.95,8.95] },
    { id: 'compras', label: 'Compras Pendientes', value: 4200000, format: 'currency', change: 15.0, status: 'yellow', sparkline: [2.5,2.8,3.0,3.2,3.5,3.8,4.0,4.2] },
    { id: 'facturacion', label: 'Facturación Mes', value: 4120000, format: 'currency', change: 9.8, status: 'green', sparkline: [3.2,3.4,3.5,3.7,3.8,3.9,4.0,4.12] },
    { id: 'cobranza', label: 'Cobranza Pendiente', value: 6800000, format: 'currency', change: -5.4, status: 'orange', sparkline: [8,7.5,7.2,7.0,6.9,6.85,6.8,6.8] }
  ],

  resumenes: {
    financiero: { ingresos: 48500000, egresos: 32100000, utilidad: 16400000, margen: 33.8 },
    operativo: { eficiencia: 88.4, oee: 82.5, ordenesActivas: 247, proyectosActivos: 18 },
    comercial: { ventas: 4120000, pipeline: 38500000, conversion: 34.2, nps: 72 },
    rrhh: { empleados: 156, rotacion: 8.2, satisfaccion: 4.3, capacitacion: 42 },
    inventario: { valor: 8950000, rotacion: 6.8, precision: 98.5, stockouts: 2.1 },
    compras: { pendientes: 4200000, proveedores: 89, cumplimiento: 94.2, ahorro: 1250000 },
    aduanas: { pedimentos: 34, tiempoDespacho: 2.8, cumplimiento: 97.5, costoUnitario: 48500 },
    logistica: { entregas: 189, onTime: 96.2, costoEnvio: 890000, rutas: 24 },
    calidad: { fpy: 97.2, ncAbiertas: 3, auditorias: 8, cumplimiento: 96.8 },
    mantenimiento: { ordenes: 45, mtbf: 720, mttr: 4.2, disponibilidad: 94.5 },
    riesgos: { activos: 12, criticos: 2, mitigados: 8, score: 72 },
    compliance: { normas: 28, cumplidas: 26, pendientes: 2, score: 96.8 }
  },

  okrs: [
    { objetivo: 'Incrementar ingresos 15% anual', progreso: 72, kr: 'Ingresos Q2: $48.5M vs meta $50M' },
    { objetivo: 'Reducir costos operativos 8%', progreso: 58, kr: 'Ahorro acumulado: $2.1M de $3.6M' },
    { objetivo: 'Mejorar satisfacción cliente a 4.8', progreso: 85, kr: 'NPS actual: 72, CSAT: 4.6' },
    { objetivo: 'Certificación OEA nivel AAA', progreso: 45, kr: '12 de 28 requisitos completados' },
    { objetivo: 'Digitalizar 80% procesos', progreso: 62, kr: '34 de 55 procesos digitalizados' }
  ],

  ticker: [
    { symbol: 'USD/MXN', value: 17.24, change: 0.12 },
    { symbol: 'IPC BMV', value: 54280, change: -185 },
    { symbol: 'EUR/MXN', value: 18.65, change: 0.08 },
    { symbol: 'Oro', value: 2345, change: 12.5 },
    { symbol: 'Petróleo WTI', value: 78.42, change: -1.2 },
    { symbol: 'S&P 500', value: 5280, change: 35 },
    { symbol: 'NASDAQ', value: 16850, change: 120 }
  ],

  notificaciones: [
    { id: 1, title: 'Pedimento pendiente de validación', body: 'Pedimento 24 48 3420 8001234 requiere revisión', time: 'Hace 15 min', type: 'alert' },
    { id: 2, title: 'Factura CFDI timbrada', body: 'Factura F-2026-0458 por $285,400 MXN', time: 'Hace 32 min', type: 'info' },
    { id: 3, title: 'Orden de compra aprobada', body: 'OC-2026-1123 por $1,250,000 MXN', time: 'Hace 1 hr', type: 'success' },
    { id: 4, title: 'Alerta de inventario bajo', body: 'SKU AERO-4521 bajo punto de reorden', time: 'Hace 2 hr', type: 'warning' },
    { id: 5, title: 'Proyecto hito completado', body: 'Proyecto MRO-XA-2026 alcanzó hito 3', time: 'Hace 3 hr', type: 'success' },
    { id: 6, title: 'Nómina procesada', body: 'Nómina quincenal Jun-2 procesada correctamente', time: 'Hace 5 hr', type: 'info' },
    { id: 7, title: 'Auditoría programada', body: 'Auditoría ISO 9001 programada para 20-Jun', time: 'Hace 1 día', type: 'info' }
  ],

  alertas: [
    { id: 1, level: 'red', title: 'Pedimento con error de clasificación', module: 'Aduanas' },
    { id: 2, level: 'orange', title: 'Cobranza vencida > 90 días: $1.2M', module: 'Finanzas' },
    { id: 3, level: 'yellow', title: 'Stock bajo en 5 SKUs críticos', module: 'Inventarios' }
  ],

  generateTableData(moduleId, count = 25) {
    const statuses = ['Activo', 'Pendiente', 'En Proceso', 'Completado', 'Cancelado'];
    const statusClasses = ['green', 'yellow', 'blue', 'green', 'gray'];
    const rows = [];
    for (let i = 1; i <= count; i++) {
      const si = Math.floor(Math.random() * statuses.length);
      rows.push({
        id: `${moduleId.toUpperCase().slice(0,3)}-2026-${String(i).padStart(4,'0')}`,
        fecha: `2026-06-${String(Math.max(1, Math.min(15, i))).padStart(2,'0')}`,
        descripcion: `Registro ${i} - ${moduleId}`,
        monto: Math.round(Math.random() * 500000 + 10000),
        responsable: ['García, J.', 'López, M.', 'Martínez, A.', 'Hernández, R.', 'Ruiz, C.'][i % 5],
        estado: statuses[si],
        estadoClass: statusClasses[si],
        prioridad: ['Alta', 'Media', 'Baja'][i % 3],
        departamento: ['Finanzas', 'Operaciones', 'Comercial', 'RRHH', 'Aduanas'][i % 5]
      });
    }
    return rows;
  },

  generateFinancialSeries(months = 12) {
    const labels = ['Jul','Ago','Sep','Oct','Nov','Dic','Ene','Feb','Mar','Abr','May','Jun'];
    const ingresos = [], egresos = [], utilidad = [];
    let base = 3500000;
    for (let i = 0; i < months; i++) {
      const ing = base + Math.random() * 800000;
      const egr = ing * (0.6 + Math.random() * 0.15);
      ingresos.push(Math.round(ing));
      egresos.push(Math.round(egr));
      utilidad.push(Math.round(ing - egr));
      base += 50000;
    }
    return { labels: labels.slice(-months), ingresos, egresos, utilidad };
  },

  pipelineStages: [
    { label: 'Prospección', count: 45, value: 8500000 },
    { label: 'Calificación', count: 28, value: 6200000 },
    { label: 'Propuesta', count: 15, value: 9800000 },
    { label: 'Negociación', count: 8, value: 7500000 },
    { label: 'Cierre', count: 4, value: 6500000 }
  ],

  formatValue(value, format) {
    switch (format) {
      case 'currency': return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(value);
      case 'percent': return value.toFixed(1) + '%';
      case 'ratio': return value.toFixed(2);
      case 'score': return value.toFixed(1) + '/5.0';
      case 'number': return new Intl.NumberFormat('es-MX').format(value);
      default: return String(value);
    }
  },

  hydrateFromSakura(sakura) {
    if (!sakura) return;
    this.empresa = {
      nombre: sakura.company?.trade_name || 'Sakura Nikkei Sushi',
      sucursal: sakura.branch?.name || 'Culiacán Centro',
      periodo: 'Jun 2026',
      ejercicio: 2026
    };
    const fk = sakura.financial_kpis || {};
    const fm = sakura.financial_monthly || [];
    const last = fm[fm.length - 1] || {};
    this.resumenes = {
      financiero: {
        ingresos: fk.annual_revenue_mxn || 0,
        egresos: (fk.annual_revenue_mxn || 0) * 0.68,
        utilidad: (fk.annual_ebitda_mxn || 0) * 1.2,
        margen: fk.annual_ebitda_margin_pct || 0
      },
      operativo: { eficiencia: 88, oee: 82, ordenesActivas: sakura.counts?.purchase_orders || 0, proyectosActivos: 3 },
      comercial: { ventas: last.revenue_mxn || 0, pipeline: 2800000, conversion: 34, nps: 72 },
      rrhh: { empleados: sakura.counts?.employees || 25, rotacion: 8.2, satisfaccion: 4.3, capacitacion: 42 },
      inventario: { valor: 890000, rotacion: 6.8, precision: 98.5, stockouts: 2.1 },
      compras: { pendientes: 420000, proveedores: sakura.suppliers?.length || 8, cumplimiento: 94, ahorro: 125000 },
      aduanas: { pedimentos: sakura.counts?.imports || 0, tiempoDespacho: 2.8, cumplimiento: 97.5, costoUnitario: 48500 },
      logistica: { entregas: 189, onTime: 96, costoEnvio: 89000, rutas: 24 },
      calidad: { fpy: 97, ncAbiertas: 3, auditorias: 8, cumplimiento: 96 },
      mantenimiento: { ordenes: 12, mtbf: 720, mttr: 4, disponibilidad: 94 },
      riesgos: { activos: 8, criticos: 1, mitigados: 6, score: 78 },
      compliance: { normas: 28, cumplidas: 26, pendientes: 2, score: 96 }
    };
    if (fk.annual_revenue_mxn) {
      this.kpisEjecutivos[0].value = fk.annual_revenue_mxn / 12;
      this.kpisEjecutivos[2].value = fk.annual_ebitda_mxn / 12 * 1.5;
      this.kpisEjecutivos[3].value = fk.annual_ebitda_mxn / 12;
    }
    this._sakura = sakura;
  },

  getSakuraSalesSample() {
    return this._sakura?.sales_sample || [];
  },

  getSakuraEmployees() {
    return this._sakura?.employees || [];
  },

  getSakuraProducts() {
    return this._sakura?.products || [];
  },

  getFinancialMonthly() {
    return this._sakura?.financial_monthly || [];
  }
};

window.MockData = MockData;