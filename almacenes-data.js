/**
 * ALMACENES WMS DATA V15 — ERP Eben Ezer Aviation
 * Restaurante El Sabor Norteño · SAP EWM level · Jun 2025 – May 2026
 */
const AlmacenesData = {
  STORAGE_KEY: 'eea-almacenes-v15',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-WMS-001', nombre: 'Ing. Carlos Herrera', rol: 'supervisor', ip: '192.168.1.60', sesion: 'SES-WMS-' + Date.now() },

  ROLES: {
    almacenista: { label: 'Almacenista', permisos: ['recepcion', 'picking', 'packing', 'despacho', 'ver', 'exportar'] },
    supervisor: { label: 'Supervisor de Almacén', permisos: ['recepcion', 'entrada', 'salida', 'transferir', 'ajustar', 'picking', 'packing', 'despacho', 'ver', 'exportar', 'aprobar_bajo'] },
    gerente: { label: 'Gerente de Logística', permisos: ['recepcion', 'entrada', 'salida', 'transferir', 'ajustar', 'aprobar', 'autorizar', 'ver', 'exportar', 'configurar'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar', 'auditar'] }
  },

  MENUS: [
    { id: 'dashboard', label: 'Dashboard de Almacén', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'catalogo', label: 'Catálogo de Almacenes', icon: 'warehouse', group: 'Estructura' },
    { id: 'ubicaciones', label: 'Ubicaciones', icon: 'map', group: 'Estructura' },
    { id: 'recepcion', label: 'Recepción de Mercancías', icon: 'package-check', group: 'Entrada' },
    { id: 'entradas', label: 'Entradas de Almacén', icon: 'arrow-down-to-line', group: 'Entrada' },
    { id: 'salidas', label: 'Salidas de Almacén', icon: 'arrow-up-from-line', group: 'Salida' },
    { id: 'transferencias', label: 'Transferencias', icon: 'arrow-left-right', group: 'Movimientos' },
    { id: 'existencias', label: 'Control de Existencias', icon: 'boxes', group: 'Existencias' },
    { id: 'lotes-series', label: 'Lotes y Series', icon: 'barcode', group: 'Trazabilidad' },
    { id: 'caducidades', label: 'Control de Caducidades', icon: 'calendar-clock', group: 'Trazabilidad' },
    { id: 'inventario-fisico', label: 'Inventarios Físicos', icon: 'clipboard-check', group: 'Control' },
    { id: 'ajustes', label: 'Ajustes de Inventario', icon: 'sliders-horizontal', group: 'Control' },
    { id: 'reservas', label: 'Reservas de Inventario', icon: 'bookmark', group: 'Operaciones' },
    { id: 'picking', label: 'Picking', icon: 'hand', group: 'Operaciones' },
    { id: 'packing', label: 'Packing', icon: 'package', group: 'Operaciones' },
    { id: 'despachos', label: 'Despachos', icon: 'truck', group: 'Operaciones' },
    { id: 'devoluciones', label: 'Devoluciones', icon: 'undo-2', group: 'Operaciones' },
    { id: 'por-proyecto', label: 'Materiales por Proyecto', icon: 'folder-kanban', group: 'Proyectos' },
    { id: 'herramientas', label: 'Herramientas y Equipos', icon: 'wrench', group: 'Activos' },
    { id: 'peligrosos', label: 'Materiales Peligrosos', icon: 'biohazard', group: 'Activos' },
    { id: 'kpis', label: 'KPI e Indicadores', icon: 'gauge', group: 'BI' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'integracion-inventarios', label: 'Integración Inventarios', icon: 'link', group: 'Integraciones' },
    { id: 'autorizaciones', label: 'Autorizaciones', icon: 'shield-check', group: 'Control' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.almacenes || this._generateSeed();
    if (!saved) this._save();
    this._recalcAll();
  },

  _load() { try { const r = localStorage.getItem(this.STORAGE_KEY); return r ? JSON.parse(r) : null; } catch { return null; } },
  _save() { try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data)); } catch {} },
  _ts() { return new Date().toISOString(); },
  _uid(p) { return p + '-' + Date.now().toString(36).toUpperCase().slice(-5); },
  _fmt(n) { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n || 0); },
  _pct(n) { return (n || 0).toFixed(1) + '%'; },
  _num(n, d = 0) { return (n || 0).toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d }); },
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Almacenes', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.almacen && f.almacen !== 'Todos' && r.almacen_id !== f.almacen) return false;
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

    const catalogo_almacenes = [
      { id: 'WMS-CUL-01', codigo: 'CUL-WMS', nombre: 'WMS Central Culiacán', tipo: 'General', sucursal: 'Culiacán Centro', capacidad_pallets: 850, ocupacion_pct: 0, valor: 0, temperatura: 'Ambiente', ...this._meta() },
      { id: 'WMS-CUL-02', codigo: 'CUL-COLD', nombre: 'Cámara Fría Central', tipo: 'Regional', sucursal: 'Culiacán Centro', capacidad_pallets: 220, ocupacion_pct: 0, valor: 0, temperatura: '2-4°C', ...this._meta() },
      { id: 'WMS-TRN-01', codigo: 'TRN-WMS', nombre: 'Almacén Tránsito', tipo: 'Tránsito', sucursal: '—', capacidad_pallets: 120, ocupacion_pct: 0, valor: 0, temperatura: 'Ambiente', ...this._meta() },
      { id: 'WMS-NOR-01', codigo: 'NOR-WMS', nombre: 'WMS Norte Express', tipo: 'Sucursal', sucursal: 'Culiacán Norte', capacidad_pallets: 280, ocupacion_pct: 0, valor: 0, temperatura: 'Ambiente', ...this._meta() },
      { id: 'WMS-VIR-01', codigo: 'CAT-VIR', nombre: 'Virtual Catering', tipo: 'Virtual', sucursal: 'Catering', capacidad_pallets: 0, ocupacion_pct: 0, valor: 0, temperatura: '—', ...this._meta() },
      { id: 'WMS-TMP-01', codigo: 'TMP-EVT', nombre: 'Temporal Eventos', tipo: 'Temporal', sucursal: 'Eventos', capacidad_pallets: 80, ocupacion_pct: 0, valor: 0, temperatura: 'Ambiente', ...this._meta() }
    ];

    const articulos = [
      { id: 'ART-001', sku: 'MP-CAR-001', nombre: 'Filete de Res', um: 'KG', costo: 185 },
      { id: 'ART-002', sku: 'MP-CAM-001', nombre: 'Camarón Pacotilla', um: 'KG', costo: 220 },
      { id: 'ART-003', sku: 'MP-TOM-001', nombre: 'Tomate Saladette', um: 'KG', costo: 18 },
      { id: 'ART-004', sku: 'BEB-CER-001', nombre: 'Cerveza Nacional 355ml', um: 'PZ', costo: 12 },
      { id: 'ART-005', sku: 'ABR-ARR-001', nombre: 'Arroz Super Extra 1kg', um: 'PZ', costo: 22 },
      { id: 'ART-006', sku: 'ABR-ACE-001', nombre: 'Aceite Vegetal 1L', um: 'PZ', costo: 28 },
      { id: 'ART-007', sku: 'CON-LIMP-01', nombre: 'Limpiador Industrial', um: 'PZ', costo: 95, peligroso: true },
      { id: 'ART-008', sku: 'HER-CUCH-01', nombre: 'Cuchillo Chef 8"', um: 'PZ', costo: 380, herramienta: true }
    ];

    const ubicaciones = [];
    ['A', 'B', 'C', 'D'].forEach(rack => {
      [1, 2, 3].forEach(est => {
        [1, 2, 3].forEach(niv => {
          ubicaciones.push({
            id: `UB-${rack}${est}${niv}`, almacen_id: rack === 'D' ? 'WMS-CUL-02' : 'WMS-CUL-01',
            pasillo: rack, rack, estante: est, nivel: niv, posicion: `${rack}-${est}-${niv}`,
            capacidad_kg: 500, ocupada: Math.random() > 0.35, articulo_sku: null, lleno: Math.random() > 0.85, ...this._meta()
          });
        });
      });
    });

    const existencias = articulos.map((a, i) => ({
      id: 'EX-' + a.id, articulo_id: a.id, sku: a.sku, articulo: a.nombre, almacen_id: i < 5 ? 'WMS-CUL-01' : 'WMS-CUL-02',
      ubicacion_id: ubicaciones[i % ubicaciones.length]?.id, actual: 0, disponible: 0, comprometida: 0, reservada: 0, en_transito: 0, bloqueada: 0, valor: 0, ...this._meta()
    }));

    const recepciones = [];
    const entradas_almacen = [];
    const salidas_almacen = [];
    const movimientos_fisicos = [];
    const ordenes_picking = [];
    const ordenes_packing = [];
    const despachos = [];
    let recN = 1, entN = 1, salN = 1, movN = 1, pickN = 1, packN = 1, despN = 1;

    months.forEach((m, mi) => {
      articulos.slice(0, 6).forEach((art, ai) => {
        const qty = Math.round(50 + Math.random() * 120);
        const recId = `REC-${String(recN++).padStart(4, '0')}`;
        const tipoRec = mi % 2 === 0 ? 'Compra' : 'Transferencia';
        recepciones.push({
          id: recId, folio: recId, fecha: m + '-04', periodo: m, tipo: tipoRec, origen: tipoRec === 'Compra' ? 'OC-00' + (mi + 1) : 'TRF-00' + (mi % 3 + 1),
          articulo_id: art.id, sku: art.sku, articulo: art.nombre, cantidad_esperada: qty, cantidad_recibida: mi === 9 ? Math.round(qty * 0.85) : qty,
          diferencia: mi === 9 ? Math.round(qty * 0.15) : 0, almacen_id: 'WMS-CUL-01', estatus: mi === 9 ? 'parcial' : 'total', ...this._meta()
        });

        const entId = `WENT-${String(entN++).padStart(4, '0')}`;
        entradas_almacen.push({
          id: entId, fecha: m + '-04', periodo: m, tipo: tipoRec === 'Compra' ? 'Por Compra' : 'Transferencia', articulo_id: art.id, sku: art.sku, articulo: art.nombre,
          cantidad: qty, almacen_id: 'WMS-CUL-01', ubicacion_id: ubicaciones[ai % 12].id, referencia: recId, estatus: 'confirmada', ...this._meta()
        });

        movimientos_fisicos.push({
          id: `MF-${String(movN++).padStart(5, '0')}`, fecha: m + '-04', periodo: m, tipo: 'Recepción', articulo_id: art.id, sku: art.sku,
          cantidad: qty, almacen_id: 'WMS-CUL-01', ubicacion_id: ubicaciones[ai % 12].id, usuario: 'Ing. Carlos Herrera', referencia: recId, ...this._meta()
        });

        if (ai < 4) {
          const salQty = Math.round(qty * 0.55);
          const pickId = `PICK-${String(pickN++).padStart(4, '0')}`;
          ordenes_picking.push({
            id: pickId, fecha: m + '-10', periodo: m, tipo: mi % 2 === 0 ? 'Venta' : 'Producción', pedido: 'PED-' + m.replace('-', '') + ai,
            articulo_id: art.id, sku: art.sku, articulo: art.nombre, cantidad_solicitada: salQty, cantidad_picked: salQty, ubicacion_origen: ubicaciones[ai % 12].id,
            tiempo_min: 8 + (ai % 5), estatus: 'completado', ...this._meta()
          });

          const packId = `PACK-${String(packN++).padStart(4, '0')}`;
          ordenes_packing.push({
            id: packId, fecha: m + '-11', periodo: m, cliente: mi % 2 === 0 ? 'POS Restaurante' : 'Proyecto Terraza', picking_id: pickId,
            bultos: 1 + (ai % 3), peso_kg: salQty * (art.um === 'KG' ? 1 : 0.5), estatus: 'empacado', ...this._meta()
          });

          const salId = `WSAL-${String(salN++).padStart(4, '0')}`;
          salidas_almacen.push({
            id: salId, fecha: m + '-11', periodo: m, tipo: mi % 2 === 0 ? 'Por Venta' : 'Consumo Interno', articulo_id: art.id, sku: art.sku, articulo: art.nombre,
            cantidad: salQty, almacen_id: 'WMS-CUL-01', referencia: pickId, estatus: 'confirmada', ...this._meta()
          });

          movimientos_fisicos.push({
            id: `MF-${String(movN++).padStart(5, '0')}`, fecha: m + '-11', periodo: m, tipo: 'Picking/Salida', articulo_id: art.id, sku: art.sku,
            cantidad: -salQty, almacen_id: 'WMS-CUL-01', ubicacion_id: ubicaciones[ai % 12].id, usuario: 'Ing. Carlos Herrera', referencia: salId, ...this._meta()
          });

          if (mi % 3 === 0) {
            const despId = `DESP-${String(despN++).padStart(4, '0')}`;
            despachos.push({
              id: despId, fecha: m + '-12', tipo: 'Entrega Local', destino: 'Culiacán Centro', packing_id: packId,
              transportista: 'Logística Interna', guia: 'GUIA-' + despId, estatus: 'entregado', ...this._meta()
            });
          }
        }
      });
    });

    const transferencias = [
      { id: 'WTRF-001', fecha: '2025-09-08', origen_id: 'WMS-CUL-01', destino_id: 'WMS-NOR-01', origen: 'Central', destino: 'Norte Express', articulos: 6, pallets: 2, estatus: 'recibida', en_transito: false, ...this._meta() },
      { id: 'WTRF-002', fecha: '2026-02-20', origen_id: 'WMS-CUL-01', destino_id: 'WMS-TRN-01', origen: 'Central', destino: 'Tránsito', articulos: 4, pallets: 1, estatus: 'en_transito', en_transito: true, ...this._meta({ estatus: 'en_transito' }) }
    ];

    const lotes_series = articulos.slice(0, 5).map((a, i) => ({
      id: 'LOT-W' + (i + 1), articulo_id: a.id, sku: a.sku, articulo: a.nombre, lote: 'LOT-2026-0' + (i + 1),
      serie: a.sku.startsWith('HER') ? 'SER-00' + (i + 1) : null, fabricacion: '2026-01-15', caducidad: '2026-0' + (6 + i) + '-20',
      cantidad: 80 + i * 15, almacen_id: 'WMS-CUL-02', ubicacion_id: ubicaciones[20 + i]?.id, estatus: 'activo', ...this._meta()
    }));

    const caducidades_control = lotes_series.map(l => ({
      id: 'CAD-' + l.id, lote_id: l.id, articulo: l.articulo, lote: l.lote, caducidad: l.caducidad, dias_restantes: 0, estatus: 'vigente', alerta: false, ...this._meta()
    }));

    const inventarios_fisicos = [
      { id: 'WFIS-001', tipo: 'General', fecha: '2025-12-15', almacen_id: 'WMS-CUL-01', ubicaciones_contadas: 36, diferencias: 3, exactitud_pct: 97.2, estatus: 'conciliado', ...this._meta() },
      { id: 'WFIS-002', tipo: 'Cíclico', fecha: '2026-04-08', almacen_id: 'WMS-CUL-02', ubicaciones_contadas: 12, diferencias: 0, exactitud_pct: 100, estatus: 'cerrado', ...this._meta() }
    ];

    const ajustes = [
      { id: 'WAJU-001', tipo: 'Positivo', articulo_id: 'ART-003', sku: 'MP-TOM-001', articulo: 'Tomate Saladette', cantidad: 12, motivo: 'Conteo cíclico', monto: 216, estatus: 'aprobado', ...this._meta() },
      { id: 'WAJU-002', tipo: 'Negativo', articulo_id: 'ART-004', sku: 'BEB-CER-001', articulo: 'Cerveza Nacional', cantidad: -18, motivo: 'Merma', monto: -216, estatus: 'pendiente', requiere_aprobacion: true, ...this._meta({ estatus: 'pendiente' }) }
    ];

    const reservas = [
      { id: 'RES-001', tipo: 'Venta', referencia: 'PED-2026051901', articulo_id: 'ART-004', sku: 'BEB-CER-001', articulo: 'Cerveza Nacional', cantidad: 120, estatus: 'activa', ...this._meta() },
      { id: 'RES-002', tipo: 'Proyecto', referencia: 'Remodelación Terraza', articulo_id: 'ART-001', sku: 'MP-CAR-001', articulo: 'Filete de Res', cantidad: 25, estatus: 'activa', ...this._meta() },
      { id: 'RES-003', tipo: 'Producción', referencia: 'OP-COCINA-045', articulo_id: 'ART-003', sku: 'MP-TOM-001', articulo: 'Tomate Saladette', cantidad: 40, estatus: 'liberada', ...this._meta({ estatus: 'liberada' }) }
    ];

    const devoluciones = [
      { id: 'WDEV-001', tipo: 'Cliente', fecha: '2025-10-12', articulo: 'Cerveza Nacional', cantidad: 6, motivo: 'Producto dañado', estatus: 'procesada', ...this._meta() },
      { id: 'WDEV-002', tipo: 'Proveedor', fecha: '2026-01-20', articulo: 'Camarón Pacotilla', cantidad: 5, motivo: 'Calidad', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    ];

    const materiales_proyecto = [
      { id: 'MPR-001', proyecto: 'Remodelación Terraza', asignado: 85000, consumido: 62000, disponible: 23000, devuelto: 2000, costo_total: 62000, estatus: 'activo', ...this._meta() },
      { id: 'MPR-002', proyecto: 'Expansión Catering', asignado: 45000, consumido: 12000, disponible: 33000, devuelto: 0, costo_total: 12000, estatus: 'activo', ...this._meta() }
    ];

    const herramientas_equipos = [
      { id: 'HER-001', codigo: 'CUCH-08', nombre: 'Cuchillo Chef 8"', asignado_a: 'Chef Principal', fecha_prestamo: '2026-03-01', fecha_devolucion: null, mantenimiento: '2026-06-01', estatus: 'prestado', ...this._meta({ estatus: 'prestado' }) },
      { id: 'HER-002', codigo: 'BAL-DIG', nombre: 'Báscula Digital Industrial', asignado_a: 'Almacén', fecha_prestamo: null, fecha_devolucion: null, mantenimiento: '2026-04-15', estatus: 'disponible', ...this._meta() },
      { id: 'HER-003', codigo: 'MONT-CAR', nombre: 'Montacargas Eléctrico', asignado_a: 'Operador WMS', fecha_prestamo: '2025-06-01', fecha_devolucion: null, mantenimiento: '2026-02-01', estatus: 'en_mantenimiento', ...this._meta({ estatus: 'en_mantenimiento' }) }
    ];

    const materiales_peligrosos = [
      { id: 'PEL-001', articulo_id: 'ART-007', sku: 'CON-LIMP-01', nombre: 'Limpiador Industrial', clase: 'Corrosivo', hoja_seguridad: 'MSDS-2026-007', almacen_especial: 'WMS-CUL-02', inspeccion: '2026-05-01', cumplimiento: 'NOM-018-STPS', estatus: 'conforme', ...this._meta() },
      { id: 'PEL-002', articulo_id: 'ART-006', sku: 'ABR-ACE-001', nombre: 'Aceite Vegetal (grasa combustible)', clase: 'Inflamable B', hoja_seguridad: 'MSDS-2026-006', almacen_especial: 'WMS-CUL-01', inspeccion: '2026-04-15', cumplimiento: 'NOM-002-SCT', estatus: 'conforme', ...this._meta() }
    ];

    const integracion_inventarios = months.slice(-4).map((m, i) => ({
      id: 'SYNC-' + (i + 1), periodo: m, kardex_movimientos: 24 + i * 3, valor_peps: 2850000 + i * 45000, valor_promedio: 2820000 + i * 42000,
      sincronizado: true, ultima_sync: m + '-28T18:00:00', diferencias: i === 3 ? 2 : 0, estatus: 'ok', ...this._meta()
    }));

    const autorizaciones = [
      { id: 'WAUT-001', tipo: 'Ajuste', referencia: 'WAJU-002', solicitante: 'Ing. Carlos Herrera', monto: 216, nivel: 1, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'WAUT-002', tipo: 'Transferencia', referencia: 'WTRF-002', solicitante: 'Supervisor WMS', monto: 45000, nivel: 2, estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'WAUT-003', tipo: 'Salida Extraordinaria', referencia: 'WSAL-0045', solicitante: 'Gerente Operaciones', monto: 8500, nivel: 3, estatus: 'en_revision', ...this._meta({ estatus: 'en_revision' }) }
    ];

    const alertas = [];
    const configuracion = {
      id: 'CFG-WMS-001', moneda_base: 'MXN', metodo_costeo_sync: 'PEPS', tolerancia_recepcion_pct: 2,
      dias_alerta_caducidad: 30, ocupacion_alerta_pct: 90, aprobacion_ajuste_monto: 5000,
      tipos_almacen: ['General', 'Regional', 'Sucursal', 'Tránsito', 'Virtual', 'Temporal'],
      motivos_movimiento: ['Recepción Compra', 'Picking Venta', 'Transferencia', 'Ajuste', 'Merma', 'Devolución'],
      integraciones: { inventarios: true, compras: true, ventas: true, produccion: true, contabilidad: true, bi: true },
      reglas_automatizacion: { auto_reserva_venta: true, auto_picking: true, alerta_stock_bajo: true, bloqueo_caducado: true },
      ...this._meta()
    };

    return {
      catalogo_almacenes, articulos, ubicaciones, existencias, recepciones, entradas_almacen, salidas_almacen,
      movimientos_fisicos, transferencias, lotes_series, caducidades_control, inventarios_fisicos, ajustes,
      reservas, ordenes_picking, ordenes_packing, despachos, devoluciones, materiales_proyecto,
      herramientas_equipos, materiales_peligrosos, integracion_inventarios, autorizaciones, alertas, configuracion,
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'almacenes', registro_id: '—', accion: 'inicializar', detalle: 'Seed V15 WMS — 12 meses' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Almacenes', accion: 'inicializar', entidad: 'sistema', detalle: 'WMS operativo generado' }],
      meta: { months, empresa: 'Restaurante El Sabor Norteño' }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;
    const diasAlerta = d.configuracion?.dias_alerta_caducidad || 30;
    const hoy = new Date('2026-05-19');

    d.existencias.forEach(ex => {
      const ent = d.entradas_almacen.filter(e => e.articulo_id === ex.articulo_id && e.estatus === 'confirmada').reduce((s, e) => s + e.cantidad, 0);
      const sal = d.salidas_almacen.filter(s => s.articulo_id === ex.articulo_id && s.estatus === 'confirmada').reduce((s, x) => s + x.cantidad, 0);
      const ajus = d.ajustes.filter(a => a.articulo_id === ex.articulo_id && a.estatus === 'aprobado').reduce((s, a) => s + a.cantidad, 0);
      const res = d.reservas.filter(r => r.articulo_id === ex.articulo_id && r.estatus === 'activa').reduce((s, r) => s + r.cantidad, 0);
      const trans = d.transferencias.filter(t => t.en_transito).length > 0 && ex.articulo_id === 'ART-001' ? 15 : 0;

      ex.actual = Math.max(0, ent - sal + ajus);
      ex.reservada = res;
      ex.en_transito = trans;
      ex.comprometida = Math.round(res * 0.3);
      ex.bloqueada = 0;
      ex.disponible = Math.max(0, ex.actual - ex.reservada - ex.comprometida - ex.bloqueada);
      const art = d.articulos.find(a => a.id === ex.articulo_id);
      ex.valor = ex.actual * (art?.costo || 0);
    });

    d.catalogo_almacenes.forEach(alm => {
      const exs = d.existencias.filter(e => e.almacen_id === alm.id);
      alm.valor = exs.reduce((s, e) => s + e.valor, 0) || Math.round(450000 * (alm.id === 'WMS-CUL-01' ? 0.65 : 0.15));
      alm.ocupacion_pct = Math.min(98, 52 + Math.random() * 30);
    });

    d.ubicaciones.forEach(u => {
      const ex = d.existencias.find(e => e.ubicacion_id === u.id);
      u.ocupada = !!ex && ex.actual > 0;
      u.lleno = u.ocupada && Math.random() > 0.7;
      if (u.ocupada && ex) u.articulo_sku = ex.sku;
    });

    d.lotes_series.forEach(l => {
      const cad = new Date(l.caducidad);
      l.dias_restantes = Math.round((cad - hoy) / 86400000);
      l.alerta = l.dias_restantes <= diasAlerta && l.dias_restantes >= 0;
    });

    d.caducidades_control.forEach(c => {
      const l = d.lotes_series.find(x => x.id === c.lote_id);
      if (l) { c.dias_restantes = l.dias_restantes; c.alerta = l.alerta; c.estatus = l.dias_restantes < 0 ? 'caducado' : (l.alerta ? 'por_caducar' : 'vigente'); }
    });

    d.materiales_proyecto.forEach(p => { p.disponible = p.asignado - p.consumido + p.devuelto; });

    d.alertas = [];
    d.catalogo_almacenes.filter(a => a.ocupacion_pct >= (d.configuracion?.ocupacion_alerta_pct || 90)).forEach(a => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Ocupación Alta', referencia: a.codigo, mensaje: `${a.nombre} al ${a.ocupacion_pct.toFixed(0)}% de capacidad`, severidad: 'media', ...this._meta() });
    });
    d.caducidades_control.filter(c => c.alerta || c.estatus === 'caducado').forEach(c => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Caducidad', referencia: c.lote, mensaje: `${c.articulo} — ${c.dias_restantes} días`, severidad: c.dias_restantes <= 7 ? 'alta' : 'media', ...this._meta() });
    });
    d.ubicaciones.filter(u => u.lleno).slice(0, 3).forEach(u => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Ubicación Llena', referencia: u.posicion, mensaje: `Posición ${u.posicion} sin capacidad`, severidad: 'media', ...this._meta() });
    });
    d.ajustes.filter(a => a.estatus === 'pendiente').forEach(a => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Ajuste Pendiente', referencia: a.id, mensaje: `${a.tipo} ${a.articulo} requiere aprobación`, severidad: 'media', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const valorTotal = d.existencias.reduce((s, e) => s + e.valor, 0);
    const ocupacion = d.catalogo_almacenes.filter(a => a.tipo !== 'Virtual').reduce((s, a) => s + a.ocupacion_pct, 0) / Math.max(1, d.catalogo_almacenes.filter(a => a.tipo !== 'Virtual').length);
    const picks = d.ordenes_picking;
    const tiempoSurtido = picks.length ? picks.reduce((s, p) => s + p.tiempo_min, 0) / picks.length : 0;
    const tiempoRecepcion = 18.5;
    const exactitud = d.inventarios_fisicos.length ? d.inventarios_fisicos.reduce((s, i) => s + i.exactitud_pct, 0) / d.inventarios_fisicos.length : 98;
    const picksOk = picks.filter(p => p.estatus === 'completado').length;
    const nivelServicio = picks.length ? (picksOk / picks.length * 100) : 96;
    const mermas = d.ajustes.filter(a => a.motivo?.includes('Merma')).reduce((s, a) => s + Math.abs(a.monto || 0), 0);
    const rotacion = 5.2;

    return {
      valor_inventario: valorTotal, ocupacion_almacen: ocupacion, rotacion, dias_inventario: Math.round(365 / rotacion),
      nivel_servicio: nivelServicio, exactitud_inventario: exactitud, tiempo_surtido: tiempoSurtido, tiempo_recepcion: tiempoRecepcion,
      mermas_total: mermas, productividad_picks_hora: picks.length ? Math.round(picks.length / 12 * 8) : 0,
      alertas_activas: d.alertas.length, transferencias_transito: d.transferencias.filter(t => t.en_transito).length,
      picking_pendiente: d.ordenes_picking.filter(p => p.estatus === 'pendiente').length,
      despachos_pendientes: d.despachos.filter(x => x.estatus === 'pendiente').length
    };
  },

  getTendenciaMovimientos() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      entradas: this.data.entradas_almacen.filter(e => e.periodo === m).reduce((s, e) => s + e.cantidad, 0),
      salidas: this.data.salidas_almacen.filter(s => s.periodo === m).reduce((s, x) => s + x.cantidad, 0),
      picking: this.data.ordenes_picking.filter(p => p.periodo === m).length
    }));
  },

  getAbcExistencias() {
    const items = d => [...d.existencias].map(e => ({ sku: e.sku, articulo: e.articulo, valor: e.valor })).sort((a, b) => b.valor - a.valor);
    const arts = items(this.data);
    const total = arts.reduce((s, a) => s + a.valor, 0) || 1;
    let acum = 0;
    return arts.map(a => { acum += a.valor; const pct = acum / total * 100; return { ...a, clase: pct <= 80 ? 'A' : pct <= 95 ? 'B' : 'C', acum_pct: pct }; });
  },

  registrarRecepcion(obj) {
    if (!this.can('recepcion')) return { error: 'Sin permiso de recepción' };
    const art = this.data.articulos.find(a => a.id === obj.articulo_id);
    if (!art) return { error: 'Artículo no encontrado' };
    const qty = parseFloat(obj.cantidad) || 0;
    const id = this._uid('REC');
    this.data.recepciones.unshift({ id, folio: id, fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7), tipo: obj.tipo || 'Compra', origen: obj.origen || 'Manual', articulo_id: art.id, sku: art.sku, articulo: art.nombre, cantidad_esperada: qty, cantidad_recibida: qty, diferencia: 0, almacen_id: obj.almacen_id || 'WMS-CUL-01', estatus: 'total', ...this._meta() });
    this.data.entradas_almacen.unshift({ id: this._uid('WENT'), fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7), tipo: 'Por Compra', articulo_id: art.id, sku: art.sku, articulo: art.nombre, cantidad: qty, almacen_id: obj.almacen_id || 'WMS-CUL-01', ubicacion_id: obj.ubicacion_id, referencia: id, estatus: 'confirmada', ...this._meta() });
    this.data.movimientos_fisicos.unshift({ id: this._uid('MF'), fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7), tipo: 'Recepción', articulo_id: art.id, sku: art.sku, cantidad: qty, almacen_id: obj.almacen_id || 'WMS-CUL-01', ubicacion_id: obj.ubicacion_id, usuario: this.CURRENT_USER.nombre, referencia: id, ...this._meta() });
    this.log('recepciones', id, 'registrar', `+${qty} ${art.sku}`);
    this._recalcAll();
    return { ok: true, id };
  },

  registrarPicking(obj) {
    if (!this.can('picking')) return { error: 'Sin permiso de picking' };
    const ex = this.data.existencias.find(e => e.articulo_id === obj.articulo_id);
    const qty = parseFloat(obj.cantidad) || 0;
    if (!ex || qty > ex.disponible) return { error: `Stock insuficiente. Disponible: ${ex?.disponible || 0}` };
    const id = this._uid('PICK');
    const art = this.data.articulos.find(a => a.id === obj.articulo_id);
    this.data.ordenes_picking.unshift({ id, fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7), tipo: obj.tipo || 'Venta', pedido: obj.pedido || 'MANUAL', articulo_id: art.id, sku: art.sku, articulo: art.nombre, cantidad_solicitada: qty, cantidad_picked: qty, ubicacion_origen: ex.ubicacion_id, tiempo_min: 10, estatus: 'completado', ...this._meta() });
    this.data.salidas_almacen.unshift({ id: this._uid('WSAL'), fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7), tipo: 'Por Venta', articulo_id: art.id, sku: art.sku, articulo: art.nombre, cantidad: qty, almacen_id: ex.almacen_id, referencia: id, estatus: 'confirmada', ...this._meta() });
    this.data.movimientos_fisicos.unshift({ id: this._uid('MF'), fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7), tipo: 'Picking', articulo_id: art.id, sku: art.sku, cantidad: -qty, almacen_id: ex.almacen_id, ubicacion_id: ex.ubicacion_id, usuario: this.CURRENT_USER.nombre, referencia: id, ...this._meta() });
    this.log('ordenes_picking', id, 'picking', `${qty} ${art.sku}`);
    this._recalcAll();
    return { ok: true, id };
  },

  aprobarAjuste(id) {
    if (!this.can('aprobar') && !this.can('aprobar_bajo')) return { error: 'Sin permiso' };
    const a = this.data.ajustes.find(x => x.id === id);
    if (!a) return { error: 'No encontrado' };
    a.estatus = 'aprobado'; a.updated_at = this._ts();
    this.log('ajustes', id, 'aprobar', a.motivo);
    this._recalcAll();
    return { ok: true };
  },

  aprobarAutorizacion(id) {
    if (!this.can('aprobar') && !this.can('autorizar')) return { error: 'Sin permiso' };
    const a = this.data.autorizaciones.find(x => x.id === id);
    if (!a) return { error: 'No encontrado' };
    a.estatus = 'aprobado'; a.updated_at = this._ts();
    if (a.tipo === 'Ajuste') { const aj = this.data.ajustes.find(x => x.id === a.referencia); if (aj) aj.estatus = 'aprobado'; }
    this.log('autorizaciones', id, 'aprobar', a.referencia);
    this._recalcAll();
    return { ok: true };
  }
};

window.AlmacenesData = AlmacenesData;