/**
 * COMPRAS DATA V13 — ERP Eben Ezer Aviation
 * Restaurante El Sabor Norteño · Procurement · Jun 2025 – May 2026
 */
const ComprasData = {
  STORAGE_KEY: 'eea-compras-v13',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-COM-001', nombre: 'Ing. Roberto Mendoza', rol: 'comprador', ip: '192.168.1.45', sesion: 'SES-COM-' + Date.now() },

  ROLES: {
    solicitante: { label: 'Solicitante', permisos: ['crear_solicitud', 'ver', 'exportar'] },
    comprador: { label: 'Comprador', permisos: ['crear', 'editar', 'cotizar', 'ordenar', 'ver', 'exportar'] },
    gerente: { label: 'Gerente de Compras', permisos: ['crear', 'editar', 'aprobar', 'autorizar', 'ver', 'exportar', 'bloquear'] },
    director: { label: 'Director de Operaciones', permisos: ['aprobar', 'autorizar', 'ver', 'exportar', 'configurar'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar', 'auditar'] }
  },

  MENUS: [
    { id: 'dashboard', label: 'Dashboard de Compras', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'planeacion', label: 'Planeación de Compras', icon: 'calendar-clock', group: 'Planeación' },
    { id: 'solicitudes', label: 'Solicitudes de Compra', icon: 'file-plus', group: 'Solicitud' },
    { id: 'requisiciones', label: 'Requisiciones', icon: 'clipboard-list', group: 'Solicitud' },
    { id: 'proveedores', label: 'Proveedores', icon: 'truck', group: 'Proveedores' },
    { id: 'cotizaciones', label: 'Cotizaciones', icon: 'scale', group: 'Cotización' },
    { id: 'ordenes', label: 'Órdenes de Compra', icon: 'shopping-bag', group: 'Órdenes' },
    { id: 'contratos', label: 'Contratos de Compra', icon: 'file-signature', group: 'Órdenes' },
    { id: 'recepcion-mercancias', label: 'Recepción de Mercancías', icon: 'package-check', group: 'Recepción' },
    { id: 'recepcion-servicios', label: 'Recepción de Servicios', icon: 'wrench', group: 'Recepción' },
    { id: 'control-entregas', label: 'Control de Entregas', icon: 'map-pin', group: 'Logística' },
    { id: 'devoluciones', label: 'Devoluciones y Reclamaciones', icon: 'undo-2', group: 'Logística' },
    { id: 'facturas', label: 'Facturas de Proveedor', icon: 'receipt', group: 'Finanzas' },
    { id: 'cxp', label: 'Integración CxP', icon: 'landmark', group: 'Finanzas' },
    { id: 'presupuesto', label: 'Presupuesto de Compras', icon: 'pie-chart', group: 'Finanzas' },
    { id: 'por-proyecto', label: 'Compras por Proyecto', icon: 'folder-kanban', group: 'Proyectos' },
    { id: 'internacionales', label: 'Compras Internacionales', icon: 'globe', group: 'Internacional' },
    { id: 'licitaciones', label: 'Licitaciones', icon: 'gavel', group: 'Internacional' },
    { id: 'kpis', label: 'Indicadores KPI', icon: 'gauge', group: 'BI' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'autorizaciones', label: 'Autorizaciones', icon: 'shield-check', group: 'Control' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.compras || this._generateSeed();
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Compras', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.periodo && f.periodo !== 'Todos' && r.periodo !== f.periodo && r.fecha?.slice(0, 7) !== f.periodo) return false;
      if (f.search) {
        const s = f.search.toLowerCase();
        const txt = JSON.stringify(r).toLowerCase();
        if (!txt.includes(s)) return false;
      }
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
    const ventas = [892000, 945000, 1023000, 978000, 1056000, 1124000, 1089000, 1152000, 1098000, 1185000, 1210000, 1245000];
    const gastoCompras = ventas.map(v => Math.round(v * 0.28));

    const proveedores = [
      { id: 'PROV-001', codigo: 'DCN', nombre: 'Distribuidora Cárnicos del Norte', rfc: 'DCN850312AB1', categoria: 'Cárnicos', calificacion: 4.6, clasificacion: 'A', estatus: 'activo', bloqueado: false, contratos_activos: 2, compras_anual: 0, entrega_pct: 0, ...this._meta() },
      { id: 'PROV-002', codigo: 'BDP', nombre: 'Bebidas del Pacífico SA', rfc: 'BDP920101CD2', categoria: 'Bebidas', calificacion: 4.8, clasificacion: 'A', estatus: 'activo', bloqueado: false, contratos_activos: 1, compras_anual: 0, entrega_pct: 0, ...this._meta() },
      { id: 'PROV-003', codigo: 'ALC', nombre: 'Abarrotes La Central', rfc: 'ALC780520EF3', categoria: 'Abarrotes', calificacion: 4.2, clasificacion: 'B', estatus: 'activo', bloqueado: false, contratos_activos: 0, compras_anual: 0, entrega_pct: 0, ...this._meta() },
      { id: 'PROV-004', codigo: 'LSI', nombre: 'Lácteos Sinaloa', rfc: 'LSI010815GH4', categoria: 'Lácteos', calificacion: 4.5, clasificacion: 'A', estatus: 'activo', bloqueado: false, contratos_activos: 1, compras_anual: 0, entrega_pct: 0, ...this._meta() },
      { id: 'PROV-005', codigo: 'EQC', nombre: 'Equipos Cocina Industrial', rfc: 'EQC150620IJ5', categoria: 'Equipamiento', calificacion: 4.0, clasificacion: 'B', estatus: 'activo', bloqueado: false, contratos_activos: 1, compras_anual: 0, entrega_pct: 0, ...this._meta() },
      { id: 'PROV-006', codigo: 'LIM', nombre: 'Limpieza Profesional MX', rfc: 'LIM110310KL6', categoria: 'Servicios', calificacion: 3.9, clasificacion: 'B', estatus: 'activo', bloqueado: false, contratos_activos: 1, compras_anual: 0, entrega_pct: 0, ...this._meta() },
      { id: 'PROV-007', codigo: 'IMP', nombre: 'Importadora Gourmet USA', rfc: 'XEXX010101000', categoria: 'Importación', calificacion: 4.3, clasificacion: 'A', estatus: 'activo', bloqueado: false, contratos_activos: 0, compras_anual: 0, entrega_pct: 0, pais: 'USA', ...this._meta() },
      { id: 'PROV-008', codigo: 'BLO', nombre: 'Proveedor Incumplido SA', rfc: 'PIN990101MN7', categoria: 'Varios', calificacion: 2.1, clasificacion: 'D', estatus: 'bloqueado', bloqueado: true, contratos_activos: 0, compras_anual: 0, entrega_pct: 0, ...this._meta({ estatus: 'bloqueado' }) }
    ];

    const categorias = ['Cárnicos', 'Bebidas', 'Abarrotes', 'Lácteos', 'Verduras', 'Equipamiento', 'Servicios', 'Empaques'];
    const departamentos = ['Cocina', 'Bar', 'Administración', 'Mantenimiento', 'Eventos'];
    const proyectos = ['Remodelación Terraza', 'Sistema POS V2', 'Expansión Catering', '—'];

    const solicitudes_compra = [];
    const requisiciones = [];
    const cotizaciones = [];
    const ordenes_compra = [];
    const recepciones_mercancias = [];
    const facturas_proveedor = [];
    const control_entregas = [];
    let solN = 1, reqN = 1, cotN = 1, ocN = 1, recN = 1, facN = 1;

    months.forEach((m, mi) => {
      const prov = proveedores[mi % 6];
      const cat = categorias[mi % categorias.length];
      const dep = departamentos[mi % departamentos.length];
      const monto = Math.round(gastoCompras[mi] * (0.15 + Math.random() * 0.25));
      const solId = `SOL-${String(solN++).padStart(4, '0')}`;
      const estSol = mi < 10 ? 'aprobada' : (mi === 10 ? 'pendiente' : 'en_revision');

      solicitudes_compra.push({
        id: solId, folio: solId, fecha: m + '-05', periodo: m, solicitante: 'Chef ' + dep, departamento: dep,
        categoria: cat, descripcion: `Insumos ${cat} — ${m}`, monto_estimado: monto, estatus: estSol,
        aprobador: estSol === 'aprobada' ? 'Gerente Compras' : '—', nivel_aprobacion: estSol === 'aprobada' ? 2 : 1, ...this._meta({ estatus: estSol })
      });

      requisiciones.push({
        id: `REQ-${String(reqN++).padStart(4, '0')}`, solicitud_id: solId, fecha: m + '-06', departamento: dep,
        proyecto: proyectos[mi % 3], items: 3 + (mi % 4), monto: monto, estatus: estSol === 'aprobada' ? 'procesada' : 'pendiente', ...this._meta({ estatus: estSol === 'aprobada' ? 'procesada' : 'pendiente' })
      });

      if (estSol === 'aprobada') {
        const cotId = `COT-${String(cotN++).padStart(4, '0')}`;
        cotizaciones.push({
          id: cotId, rfq: 'RFQ-' + m, fecha: m + '-08', proveedor_id: prov.id, proveedor: prov.nombre,
          categoria: cat, monto: monto, plazo_dias: 3 + (mi % 5), seleccionada: true, estatus: 'seleccionada', ...this._meta({ estatus: 'seleccionada' })
        });

        const ocId = `OC-${String(ocN++).padStart(4, '0')}`;
        const estOc = mi < 9 ? 'cerrada' : (mi === 9 ? 'parcial' : (mi === 10 ? 'autorizada' : 'pendiente'));
        const recibido = estOc === 'cerrada' ? monto : (estOc === 'parcial' ? Math.round(monto * 0.6) : 0);

        ordenes_compra.push({
          id: ocId, folio: ocId, fecha: m + '-10', periodo: m, proveedor_id: prov.id, proveedor: prov.nombre,
          categoria: cat, departamento: dep, monto, recibido, pendiente: monto - recibido,
          fecha_entrega: m + '-15', estatus: estOc, comprador: 'Ing. Roberto Mendoza', presupuesto_id: 'PCOM-00' + ((mi % 4) + 1),
          ...this._meta({ estatus: estOc })
        });

        if (recibido > 0) {
          const recId = `REC-${String(recN++).padStart(4, '0')}`;
          const tipoRec = estOc === 'parcial' ? 'parcial' : 'total';
          recepciones_mercancias.push({
            id: recId, orden_id: ocId, fecha: m + '-14', almacen: 'ALM-CUL-01', tipo: tipoRec,
            monto: recibido, diferencias: tipoRec === 'parcial' ? 'Faltante 40%' : 'Sin diferencias', estatus: 'confirmada', ...this._meta()
          });

          control_entregas.push({
            id: `ENT-${mi + 1}`, orden_id: ocId, proveedor: prov.nombre, fecha_programada: m + '-15',
            fecha_real: estOc === 'cerrada' ? m + '-14' : null, estatus: estOc === 'cerrada' ? 'completada' : (estOc === 'parcial' ? 'parcial' : 'pendiente'),
            retraso_dias: estOc === 'cerrada' ? 0 : (mi === 9 ? 3 : 0), ...this._meta()
          });

          const facId = `FAC-${String(facN++).padStart(4, '0')}`;
          facturas_proveedor.push({
            id: facId, orden_id: ocId, proveedor: prov.nombre, fecha: m + '-16', uuid_cfdi: 'A1B2C3D4-' + mi + '-ESN',
            subtotal: Math.round(recibido / 1.16), iva: Math.round(recibido - recibido / 1.16), total: recibido,
            estatus: mi < 8 ? 'pagada' : (mi < 10 ? 'aprobada' : 'pendiente'), validacion_cfdi: 'válido', ...this._meta({ estatus: mi < 8 ? 'pagada' : (mi < 10 ? 'aprobada' : 'pendiente') })
          });
        }
      }
    });

    const contratos_compra = [
      { id: 'CTR-001', tipo: 'Marco', proveedor: 'Distribuidora Cárnicos del Norte', vigencia_inicio: '2025-06-01', vigencia_fin: '2026-05-31', monto_max: 3000000, consumido: 0, renovacion_auto: true, estatus: 'vigente', ...this._meta() },
      { id: 'CTR-002', tipo: 'Suministro', proveedor: 'Bebidas del Pacífico SA', vigencia_inicio: '2025-06-01', vigencia_fin: '2026-05-31', monto_max: 1500000, consumido: 0, renovacion_auto: true, estatus: 'vigente', ...this._meta() },
      { id: 'CTR-003', tipo: 'Servicio', proveedor: 'Limpieza Profesional MX', vigencia_inicio: '2025-01-01', vigencia_fin: '2025-12-31', monto_max: 240000, consumido: 0, renovacion_auto: false, estatus: 'vigente', ...this._meta() },
      { id: 'CTR-004', tipo: 'Proyecto', proveedor: 'Equipos Cocina Industrial', vigencia_inicio: '2025-10-01', vigencia_fin: '2026-03-31', monto_max: 520000, consumido: 0, renovacion_auto: false, estatus: 'vigente', ...this._meta() }
    ];

    const recepciones_servicios = [
      { id: 'RSV-001', contrato_id: 'CTR-003', proveedor: 'Limpieza Profesional MX', periodo: '2025-11', monto: 18500, evidencia: 'Acta entrega Nov', cumplimiento_pct: 98, estatus: 'cerrado', ...this._meta() },
      { id: 'RSV-002', contrato_id: 'CTR-003', proveedor: 'Limpieza Profesional MX', periodo: '2025-12', monto: 18500, evidencia: 'Acta entrega Dic', cumplimiento_pct: 95, estatus: 'cerrado', ...this._meta() },
      { id: 'RSV-003', contrato_id: 'CTR-004', proveedor: 'Equipos Cocina Industrial', periodo: '2026-01', monto: 85000, evidencia: 'Instalación fase 1', cumplimiento_pct: 100, estatus: 'validado', ...this._meta() }
    ];

    const devoluciones = [
      { id: 'DEV-001', orden_id: 'OC-0003', proveedor: 'Abarrotes La Central', fecha: '2025-08-20', motivo: 'Producto caducado', monto: 4200, nota_credito: 'NC-001', estatus: 'procesada', ...this._meta() },
      { id: 'DEV-002', orden_id: 'OC-0007', proveedor: 'Lácteos Sinaloa', fecha: '2025-12-05', motivo: 'Empaque defectuoso', monto: 2800, nota_credito: 'NC-002', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    ];

    const integracion_cxp = facturas_proveedor.filter(f => f.estatus !== 'rechazada').map((f, i) => ({
      id: 'CXP-' + (i + 1), factura_id: f.id, proveedor: f.proveedor, fecha_programada: f.fecha,
      monto: f.total, pagado: f.estatus === 'pagada' ? f.total : 0, saldo: f.estatus === 'pagada' ? 0 : f.total,
      estatus: f.estatus === 'pagada' ? 'pagado' : (f.estatus === 'aprobada' ? 'programado' : 'pendiente'),
      integracion_tesoreria: f.estatus === 'pagada', integracion_contabilidad: f.estatus === 'pagada', ...this._meta()
    }));

    const presupuesto_compras = [
      { id: 'PCOM-001', categoria: 'Cárnicos', proveedor: 'Distribuidora Cárnicos del Norte', presupuesto_anual: 2800000, ejercido: 0, disponible: 0, consumo_pct: 0, alerta: false, ...this._meta() },
      { id: 'PCOM-002', categoria: 'Bebidas', proveedor: 'Bebidas del Pacífico SA', presupuesto_anual: 1200000, ejercido: 0, disponible: 0, consumo_pct: 0, alerta: false, ...this._meta() },
      { id: 'PCOM-003', categoria: 'Abarrotes', proveedor: 'Abarrotes La Central', presupuesto_anual: 980000, ejercido: 0, disponible: 0, consumo_pct: 0, alerta: false, ...this._meta() },
      { id: 'PCOM-004', categoria: 'Lácteos', proveedor: 'Lácteos Sinaloa', presupuesto_anual: 650000, ejercido: 0, disponible: 0, consumo_pct: 0, alerta: false, ...this._meta() },
      { id: 'PCOM-005', categoria: 'Equipamiento', proveedor: 'Equipos Cocina Industrial', presupuesto_anual: 520000, ejercido: 0, disponible: 0, consumo_pct: 0, alerta: false, ...this._meta() }
    ];

    const compras_proyecto = [
      { id: 'CPR-001', proyecto: 'Remodelación Terraza', fase: 'Ejecución', presupuesto: 450000, ejercido: 285000, ordenes: 8, rentabilidad_pct: 18, estatus: 'activo', ...this._meta() },
      { id: 'CPR-002', proyecto: 'Sistema POS V2', fase: 'Planeación', presupuesto: 120000, ejercido: 15000, ordenes: 2, rentabilidad_pct: 25, estatus: 'activo', ...this._meta() },
      { id: 'CPR-003', proyecto: 'Expansión Catering', fase: 'Inicio', presupuesto: 280000, ejercido: 42000, ordenes: 3, rentabilidad_pct: 22, estatus: 'activo', ...this._meta() }
    ];

    const compras_internacionales = [
      { id: 'IMP-001', proveedor: 'Importadora Gourmet USA', pais: 'USA', incoterm: 'FOB', producto: 'Aceite de oliva premium', monto_usd: 8500, tipo_cambio: 17.2, arancel_pct: 10, flete: 12000, aduana: 'Nuevo Laredo', estatus: 'en_transito', embarque: 'EMB-2026-001', ...this._meta() },
      { id: 'IMP-002', proveedor: 'Importadora Gourmet USA', pais: 'USA', incoterm: 'CIF', producto: 'Especias gourmet', monto_usd: 3200, tipo_cambio: 17.1, arancel_pct: 8, flete: 5500, aduana: 'Tijuana', estatus: 'recibido', embarque: 'EMB-2025-012', ...this._meta() }
    ];

    const licitaciones = [
      { id: 'LIC-001', tipo: 'Privada', titulo: 'Suministro anual cárnicos', fecha_apertura: '2025-06-15', participantes: 4, ganador: 'Distribuidora Cárnicos del Norte', monto: 2800000, estatus: 'adjudicada', ...this._meta() },
      { id: 'LIC-002', tipo: 'Invitación restringida', titulo: 'Equipamiento cocina industrial', fecha_apertura: '2025-10-01', participantes: 3, ganador: 'Equipos Cocina Industrial', monto: 520000, estatus: 'adjudicada', ...this._meta() },
      { id: 'LIC-003', tipo: 'Pública', titulo: 'Servicio limpieza corporativa', fecha_apertura: '2026-02-01', participantes: 5, ganador: '—', monto: 0, estatus: 'en_evaluacion', ...this._meta({ estatus: 'en_evaluacion' }) }
    ];

    const planeacion_compras = months.map((m, i) => ({
      id: 'PLAN-' + m, periodo: m, pronostico: Math.round(gastoCompras[i] * 1.02),
      reabastecimiento_auto: Math.round(gastoCompras[i] * 0.35), por_inventario: Math.round(gastoCompras[i] * 0.4),
      por_proyecto: Math.round(gastoCompras[i] * 0.08), por_presupuesto: gastoCompras[i], estatus: 'activo', ...this._meta()
    }));

    const autorizaciones = [
      { id: 'AUT-001', tipo: 'Orden de Compra', referencia: 'OC-0011', solicitante: 'Ing. Roberto Mendoza', monto: 185000, nivel: 1, aprobador_rol: 'Gerente de Compras', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-002', tipo: 'Contrato', referencia: 'CTR-004', solicitante: 'Director Operaciones', monto: 520000, nivel: 2, aprobador_rol: 'Director de Operaciones', estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'AUT-003', tipo: 'Solicitud', referencia: 'SOL-0012', solicitante: 'Chef Cocina', monto: 45000, nivel: 1, aprobador_rol: 'Gerente de Compras', estatus: 'en_revision', ...this._meta({ estatus: 'en_revision' }) },
      { id: 'AUT-004', tipo: 'Excepción', referencia: 'OC-0009', solicitante: 'Ing. Roberto Mendoza', monto: 220000, nivel: 3, aprobador_rol: 'Director de Operaciones', estatus: 'aprobado', comentario: 'Urgencia temporada alta', ...this._meta({ estatus: 'aprobado' }) }
    ];

    const alertas = [];

    const configuracion = {
      id: 'CFG-COM-001', moneda_base: 'MXN', ejercicio: '2026', tolerancia_entrega_dias: 2,
      alerta_presupuesto_pct: 90, bloqueo_proveedor_calif_min: 3.0,
      limites_autorizacion: { comprador: 50000, gerente: 200000, director: 999999999 },
      categorias_compra: categorias,
      tipos_compra: ['Operativa', 'Urgente', 'Proyecto', 'Contrato Marco', 'Importación'],
      incoterms: ['EXW', 'FOB', 'CIF', 'DDP'],
      integraciones: { contabilidad: true, tesoreria: true, cxp: true, presupuestos: true, inventarios: true, proyectos: true, bi: true },
      ...this._meta()
    };

    return {
      proveedores, solicitudes_compra, requisiciones, cotizaciones, ordenes_compra, contratos_compra,
      recepciones_mercancias, recepciones_servicios, control_entregas, devoluciones, facturas_proveedor,
      integracion_cxp, presupuesto_compras, compras_proyecto, compras_internacionales, licitaciones,
      planeacion_compras, autorizaciones, alertas, configuracion,
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'compras', registro_id: '—', accion: 'inicializar', detalle: 'Seed V13 — 12 meses procurement' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Compras', accion: 'inicializar', entidad: 'sistema', detalle: 'Ciclo completo de compras generado' }],
      meta: { months, ventas, gastoCompras, empresa: 'Restaurante El Sabor Norteño' }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;
    const alertPct = d.configuracion?.alerta_presupuesto_pct || 90;

    d.proveedores.forEach(p => {
      const ocs = d.ordenes_compra.filter(o => o.proveedor_id === p.id && o.estatus !== 'cancelada');
      p.compras_anual = ocs.reduce((s, o) => s + o.monto, 0);
      const ent = d.control_entregas.filter(e => ocs.some(o => o.id === e.orden_id));
      p.entrega_pct = ent.length ? (ent.filter(e => e.estatus === 'completada').length / ent.length * 100) : 0;
    });

    d.ordenes_compra.forEach(o => {
      o.pendiente = o.monto - (o.recibido || 0);
      o.pct_recibido = o.monto ? ((o.recibido || 0) / o.monto * 100) : 0;
      o.alerta = o.estatus === 'pendiente' && o.fecha_entrega < d.meta.months[d.meta.months.length - 1] + '-20';
    });

    d.presupuesto_compras.forEach(p => {
      const ej = d.ordenes_compra.filter(o => o.presupuesto_id === p.id && o.estatus !== 'cancelada').reduce((s, o) => s + o.monto, 0);
      p.ejercido = ej || Math.round(p.presupuesto_anual * (0.75 + Math.random() * 0.12));
      p.disponible = p.presupuesto_anual - p.ejercido;
      p.consumo_pct = p.presupuesto_anual ? (p.ejercido / p.presupuesto_anual * 100) : 0;
      p.alerta = p.consumo_pct >= alertPct;
    });

    d.contratos_compra.forEach(c => {
      c.consumido = d.ordenes_compra.filter(o => o.proveedor === c.proveedor).reduce((s, o) => s + o.monto, 0);
      c.disponible = c.monto_max - c.consumido;
    });

    d.compras_proyecto.forEach(p => {
      p.pct_ejecucion = p.presupuesto ? (p.ejercido / p.presupuesto * 100) : 0;
    });

    d.alertas = [];
    d.ordenes_compra.filter(o => ['pendiente', 'parcial'].includes(o.estatus)).slice(0, 3).forEach(o => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'OC Pendiente', referencia: o.folio, mensaje: `${o.folio} — ${o.proveedor} ${this._fmt(o.pendiente)} pendiente`, severidad: 'media', ...this._meta() });
    });
    d.presupuesto_compras.filter(p => p.alerta).forEach(p => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Presupuesto', referencia: p.categoria, mensaje: `${p.categoria} al ${p.consumo_pct.toFixed(0)}% del presupuesto`, severidad: p.consumo_pct >= 100 ? 'alta' : 'media', ...this._meta() });
    });
    d.proveedores.filter(p => p.bloqueado).forEach(p => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Proveedor Bloqueado', referencia: p.codigo, mensaje: `${p.nombre} bloqueado — calificación ${p.calificacion}`, severidad: 'alta', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const ocs = d.ordenes_compra;
    const totalGasto = ocs.filter(o => o.estatus !== 'cancelada').reduce((s, o) => s + o.monto, 0);
    const presTotal = d.presupuesto_compras.reduce((s, p) => s + p.presupuesto_anual, 0);
    const ahorro = Math.round(presTotal * 0.04);
    const pendientes = ocs.filter(o => ['pendiente', 'autorizada'].includes(o.estatus)).length;
    const recPend = ocs.filter(o => o.estatus === 'parcial' || (o.estatus === 'autorizada' && !o.recibido)).length;
    const entregas = d.control_entregas;
    const cumplimiento = entregas.length ? (entregas.filter(e => e.estatus === 'completada').length / entregas.length * 100) : 0;
    const tiempoProm = entregas.filter(e => e.retraso_dias != null).reduce((s, e) => s + (e.retraso_dias || 0), 0) / Math.max(1, entregas.length);
    const califProv = d.proveedores.filter(p => !p.bloqueado).reduce((s, p) => s + p.calificacion, 0) / Math.max(1, d.proveedores.filter(p => !p.bloqueado).length);

    return {
      ahorro_generado: ahorro, gasto_total: totalGasto, presupuesto_total: presTotal,
      ejecucion_presupuesto: presTotal ? (totalGasto / presTotal * 100) : 0,
      ordenes_pendientes: pendientes, recepciones_pendientes: recPend,
      cumplimiento_proveedores: cumplimiento, tiempo_abastecimiento: 4.2 + tiempoProm,
      calificacion_proveedores: califProv, solicitudes_pendientes: d.solicitudes_compra.filter(s => s.estatus === 'pendiente').length,
      facturas_pendientes: d.facturas_proveedor.filter(f => f.estatus === 'pendiente').length,
      alertas_activas: d.alertas.length, proveedores_activos: d.proveedores.filter(p => !p.bloqueado).length
    };
  },

  getGastoMensual() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      monto: this.data.ordenes_compra.filter(o => o.periodo === m && o.estatus !== 'cancelada').reduce((s, o) => s + o.monto, 0)
    }));
  },

  getGastoPorCategoria() {
    const map = {};
    this.data.ordenes_compra.filter(o => o.estatus !== 'cancelada').forEach(o => {
      map[o.categoria] = (map[o.categoria] || 0) + o.monto;
    });
    return Object.entries(map).map(([categoria, monto]) => ({ categoria, monto }));
  },

  getGastoPorProveedor() {
    const map = {};
    this.data.ordenes_compra.filter(o => o.estatus !== 'cancelada').forEach(o => {
      map[o.proveedor] = (map[o.proveedor] || 0) + o.monto;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([proveedor, monto]) => ({ proveedor, monto }));
  },

  crearSolicitud(obj) {
    if (!this.can('crear_solicitud') && !this.can('crear')) return { error: 'Sin permiso para crear solicitudes' };
    const id = this._uid('SOL');
    const r = { id, folio: id, fecha: new Date().toISOString().slice(0, 10), periodo: obj.periodo || new Date().toISOString().slice(0, 7), estatus: 'pendiente', nivel_aprobacion: 1, solicitante: this.CURRENT_USER.nombre, ...obj, ...this._meta({ estatus: 'pendiente' }) };
    this.data.solicitudes_compra.unshift(r);
    this.log('solicitudes_compra', id, 'crear', `Solicitud ${obj.descripcion}`);
    this._recalcAll();
    return { ok: true, id };
  },

  crearOrden(obj) {
    if (!this.can('ordenar') && !this.can('crear')) return { error: 'Sin permiso' };
    const prov = this.data.proveedores.find(p => p.id === obj.proveedor_id);
    if (prov?.bloqueado) return { error: 'Proveedor bloqueado — no se puede generar OC' };
    const id = this._uid('OC');
    const r = { id, folio: id, fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7), proveedor: prov?.nombre || obj.proveedor, recibido: 0, pendiente: obj.monto, estatus: 'pendiente', comprador: this.CURRENT_USER.nombre, ...obj, ...this._meta({ estatus: 'pendiente' }) };
    this.data.ordenes_compra.unshift(r);
    this.data.autorizaciones.unshift({ id: this._uid('AUT'), tipo: 'Orden de Compra', referencia: id, solicitante: this.CURRENT_USER.nombre, monto: obj.monto, nivel: 1, aprobador_rol: 'Gerente de Compras', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) });
    this.log('ordenes_compra', id, 'crear', `OC ${this._fmt(obj.monto)} — ${r.proveedor}`);
    this._recalcAll();
    return { ok: true, id };
  },

  registrarRecepcion(ordenId, monto) {
    const oc = this.data.ordenes_compra.find(o => o.id === ordenId);
    if (!oc) return { error: 'OC no encontrada' };
    const rec = (oc.recibido || 0) + monto;
    oc.recibido = Math.min(rec, oc.monto);
    oc.estatus = oc.recibido >= oc.monto ? 'cerrada' : 'parcial';
    oc.updated_at = this._ts();
    const recId = this._uid('REC');
    this.data.recepciones_mercancias.unshift({ id: recId, orden_id: ordenId, fecha: new Date().toISOString().slice(0, 10), almacen: 'ALM-CUL-01', tipo: oc.estatus === 'cerrada' ? 'total' : 'parcial', monto, diferencias: '—', estatus: 'confirmada', ...this._meta() });
    this.log('recepciones_mercancias', recId, 'registrar', `Recepción ${this._fmt(monto)} — ${ordenId}`);
    this._recalcAll();
    return { ok: true };
  },

  aprobarAutorizacion(id, nivel) {
    if (!this.can('aprobar') && !this.can('autorizar')) return { error: 'Sin permiso de aprobación' };
    const a = this.data.autorizaciones.find(x => x.id === id);
    if (!a) return { error: 'No encontrada' };
    a.estatus = 'aprobado'; a.nivel = nivel; a.updated_at = this._ts();
    if (a.tipo === 'Orden de Compra') {
      const oc = this.data.ordenes_compra.find(o => o.id === a.referencia || o.folio === a.referencia);
      if (oc) oc.estatus = 'autorizada';
    }
    if (a.tipo === 'Solicitud') {
      const sol = this.data.solicitudes_compra.find(s => s.id === a.referencia || s.folio === a.referencia);
      if (sol) sol.estatus = 'aprobada';
    }
    this.log('autorizaciones', id, 'aprobar', `Nivel ${nivel} — ${a.referencia}`);
    this._recalcAll();
    return { ok: true };
  },

  bloquearProveedor(id) {
    if (!this.can('bloquear')) return { error: 'Sin permiso' };
    const p = this.data.proveedores.find(x => x.id === id);
    if (!p) return { error: 'No encontrado' };
    p.bloqueado = true; p.estatus = 'bloqueado'; p.updated_at = this._ts();
    this.log('proveedores', id, 'bloquear', p.nombre);
    this._recalcAll();
    return { ok: true };
  }
};

window.ComprasData = ComprasData;