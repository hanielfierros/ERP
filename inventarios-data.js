/**
 * INVENTARIOS DATA V14 — ERP Eben Ezer Aviation
 * Restaurante El Sabor Norteño · WM/MM · Jun 2025 – May 2026
 */
const InventariosData = {
  STORAGE_KEY: 'eea-inventarios-v14',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-INV-001', nombre: 'Lic. Sandra Vega', rol: 'supervisor', ip: '192.168.1.52', sesion: 'SES-INV-' + Date.now() },

  ROLES: {
    almacenista: { label: 'Almacenista', permisos: ['entrada', 'salida', 'ver', 'exportar'] },
    supervisor: { label: 'Supervisor de Inventarios', permisos: ['entrada', 'salida', 'transferir', 'ajustar', 'ver', 'exportar', 'aprobar_bajo'] },
    gerente: { label: 'Gerente de Operaciones', permisos: ['entrada', 'salida', 'transferir', 'ajustar', 'aprobar', 'ver', 'exportar', 'configurar'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar', 'auditar'] }
  },

  MENUS: [
    { id: 'dashboard', label: 'Dashboard de Inventarios', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'catalogo', label: 'Catálogo de Artículos', icon: 'package', group: 'Maestros' },
    { id: 'categorias', label: 'Categorías de Inventario', icon: 'tags', group: 'Maestros' },
    { id: 'unidades', label: 'Unidades de Medida', icon: 'ruler', group: 'Maestros' },
    { id: 'almacenes', label: 'Almacenes', icon: 'warehouse', group: 'Almacenes' },
    { id: 'ubicaciones', label: 'Ubicaciones', icon: 'map', group: 'Almacenes' },
    { id: 'entradas', label: 'Entradas de Inventario', icon: 'arrow-down-to-line', group: 'Movimientos' },
    { id: 'salidas', label: 'Salidas de Inventario', icon: 'arrow-up-from-line', group: 'Movimientos' },
    { id: 'movimientos', label: 'Movimientos / Kardex', icon: 'list-ordered', group: 'Movimientos' },
    { id: 'transferencias', label: 'Transferencias', icon: 'arrow-left-right', group: 'Movimientos' },
    { id: 'lotes-series', label: 'Lotes y Series', icon: 'barcode', group: 'Trazabilidad' },
    { id: 'inventario-fisico', label: 'Inventario Físico', icon: 'clipboard-check', group: 'Control' },
    { id: 'ajustes', label: 'Ajustes de Inventario', icon: 'sliders-horizontal', group: 'Control' },
    { id: 'mermas', label: 'Mermas y Pérdidas', icon: 'triangle-alert', group: 'Control' },
    { id: 'reabastecimiento', label: 'Reabastecimiento', icon: 'refresh-cw', group: 'Planeación' },
    { id: 'planeacion', label: 'Planeación de Inventarios', icon: 'calendar-clock', group: 'Planeación' },
    { id: 'costeo', label: 'Costeo de Inventarios', icon: 'calculator', group: 'Valorización' },
    { id: 'por-proyecto', label: 'Inventario por Proyecto', icon: 'folder-kanban', group: 'Proyectos' },
    { id: 'por-sucursal', label: 'Inventario por Sucursal', icon: 'map-pin', group: 'Consolidación' },
    { id: 'multiempresa', label: 'Inventario Multiempresa', icon: 'building-2', group: 'Consolidación' },
    { id: 'calidad', label: 'Calidad e Inspección', icon: 'shield-check', group: 'Calidad' },
    { id: 'integracion-compras', label: 'Integración Compras', icon: 'shopping-cart', group: 'Integraciones' },
    { id: 'integracion-ventas', label: 'Integración Ventas', icon: 'shopping-bag', group: 'Integraciones' },
    { id: 'kpis', label: 'Indicadores KPI', icon: 'gauge', group: 'BI' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.inventarios || this._generateSeed();
    if (!saved) this._save();
    this._recalcAll();
  },

  _load() { try { const r = localStorage.getItem(this.STORAGE_KEY); return r ? JSON.parse(r) : null; } catch { return null; } },
  _save() { try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data)); } catch {} },
  _ts() { return new Date().toISOString(); },
  _uid(p) { return p + '-' + Date.now().toString(36).toUpperCase().slice(-5); },
  _fmt(n) { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(n || 0); },
  _pct(n) { return (n || 0).toFixed(1) + '%'; },
  _num(n, d = 2) { return (n || 0).toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d }); },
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Inventarios', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.almacen && f.almacen !== 'Todos' && r.almacen_id !== f.almacen && r.almacen !== f.almacen) return false;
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

    const categorias_inventario = [
      { id: 'CAT-MP', codigo: 'MP', nombre: 'Materia Prima', familia: 'Alimentos', linea: 'Cocina', marca: 'Varios', ...this._meta() },
      { id: 'CAT-BEB', codigo: 'BEB', nombre: 'Bebidas', familia: 'Bebidas', linea: 'Bar', marca: 'Varios', ...this._meta() },
      { id: 'CAT-ABR', codigo: 'ABR', nombre: 'Abarrotes', familia: 'Secos', linea: 'Cocina', marca: 'Varios', ...this._meta() },
      { id: 'CAT-REF', codigo: 'REF', nombre: 'Refacciones', familia: 'Mantenimiento', linea: 'Equipos', marca: 'Industrial', ...this._meta() },
      { id: 'CAT-CON', codigo: 'CON', nombre: 'Consumibles', familia: 'Limpieza', linea: 'Operación', marca: 'Varios', ...this._meta() },
      { id: 'CAT-HER', codigo: 'HER', nombre: 'Herramientas', familia: 'Utensilios', linea: 'Cocina', marca: 'Profesional', ...this._meta() }
    ];

    const unidades_medida = [
      { id: 'UM-KG', codigo: 'KG', nombre: 'Kilogramo', tipo: 'Peso', factor_base: 1, ...this._meta() },
      { id: 'UM-LT', codigo: 'LT', nombre: 'Litro', tipo: 'Volumen', factor_base: 1, ...this._meta() },
      { id: 'UM-PZ', codigo: 'PZ', nombre: 'Pieza', tipo: 'Unidad', factor_base: 1, ...this._meta() },
      { id: 'UM-CJ', codigo: 'CJ', nombre: 'Caja', tipo: 'Empaque', factor_base: 12, equivale: 'PZ', ...this._meta() },
      { id: 'UM-LB', codigo: 'LB', nombre: 'Libra', tipo: 'Peso', factor_base: 0.4536, equivale: 'KG', ...this._meta() }
    ];

    const almacenes = [
      { id: 'ALM-CUL-01', codigo: 'CUL-01', nombre: 'Almacén Central Culiacán', tipo: 'Central', sucursal: 'Culiacán Centro', capacidad_m3: 450, ocupacion_pct: 0, valor_inventario: 0, ...this._meta() },
      { id: 'ALM-CUL-02', codigo: 'CUL-02', nombre: 'Almacén Refrigerado', tipo: 'Producción', sucursal: 'Culiacán Centro', capacidad_m3: 120, ocupacion_pct: 0, valor_inventario: 0, ...this._meta() },
      { id: 'ALM-TRN-01', codigo: 'TRN-01', nombre: 'Almacén en Tránsito', tipo: 'Tránsito', sucursal: '—', capacidad_m3: 80, ocupacion_pct: 0, valor_inventario: 0, ...this._meta() },
      { id: 'ALM-NOR-01', codigo: 'NOR-01', nombre: 'Almacén Norte Express', tipo: 'Regional', sucursal: 'Culiacán Norte', capacidad_m3: 180, ocupacion_pct: 0, valor_inventario: 0, ...this._meta() },
      { id: 'ALM-VIR-01', codigo: 'VIR-01', nombre: 'Almacén Virtual Catering', tipo: 'Virtual', sucursal: 'Catering', capacidad_m3: 0, ocupacion_pct: 0, valor_inventario: 0, ...this._meta() }
    ];

    const ubicaciones = [];
    ['A', 'B', 'C'].forEach(pasillo => {
      [1, 2, 3].forEach(est => {
        [1, 2].forEach(niv => {
          ubicaciones.push({
            id: `UB-${pasillo}${est}${niv}`, almacen_id: pasillo === 'C' ? 'ALM-CUL-02' : 'ALM-CUL-01',
            pasillo, estanteria: est, nivel: niv, posicion: `${pasillo}-${est}-${niv}`,
            ocupada: Math.random() > 0.3, articulo_id: null, ...this._meta()
          });
        });
      });
    });

    const articulosBase = [
      { sku: 'MP-CAR-001', nombre: 'Filete de Res', cat: 'CAT-MP', um: 'KG', costo: 185, min: 80, max: 200, reorden: 100, tipo: 'Materia Prima' },
      { sku: 'MP-CAM-001', nombre: 'Camarón Pacotilla', cat: 'CAT-MP', um: 'KG', costo: 220, min: 40, max: 100, reorden: 55, tipo: 'Materia Prima' },
      { sku: 'MP-TOM-001', nombre: 'Tomate Saladette', cat: 'CAT-MP', um: 'KG', costo: 18, min: 150, max: 400, reorden: 200, tipo: 'Materia Prima' },
      { sku: 'BEB-CER-001', nombre: 'Cerveza Nacional 355ml', cat: 'CAT-BEB', um: 'PZ', costo: 12, min: 500, max: 2000, reorden: 800, tipo: 'Producto' },
      { sku: 'BEB-REF-001', nombre: 'Refresco Cola 600ml', cat: 'CAT-BEB', um: 'PZ', costo: 8, min: 400, max: 1500, reorden: 600, tipo: 'Producto' },
      { sku: 'ABR-ARR-001', nombre: 'Arroz Super Extra 1kg', cat: 'CAT-ABR', um: 'PZ', costo: 22, min: 100, max: 300, reorden: 150, tipo: 'Materia Prima' },
      { sku: 'ABR-ACE-001', nombre: 'Aceite Vegetal 1L', cat: 'CAT-ABR', um: 'PZ', costo: 28, min: 80, max: 200, reorden: 100, tipo: 'Materia Prima' },
      { sku: 'REF-MOT-001', nombre: 'Motor Extractor Campana', cat: 'CAT-REF', um: 'PZ', costo: 4500, min: 1, max: 3, reorden: 1, tipo: 'Refacción' },
      { sku: 'CON-JAB-001', nombre: 'Jabón Industrial 5L', cat: 'CAT-CON', um: 'PZ', costo: 95, min: 20, max: 60, reorden: 25, tipo: 'Consumible' },
      { sku: 'HER-CUCH-001', nombre: 'Cuchillo Chef 8"', cat: 'CAT-HER', um: 'PZ', costo: 380, min: 10, max: 30, reorden: 12, tipo: 'Herramienta' },
      { sku: 'MP-LAC-001', nombre: 'Queso Manchego', cat: 'CAT-MP', um: 'KG', costo: 165, min: 30, max: 80, reorden: 40, tipo: 'Materia Prima' },
      { sku: 'KIT-EVT-001', nombre: 'Kit Evento 50 pax', cat: 'CAT-ABR', um: 'PZ', costo: 2800, min: 5, max: 20, reorden: 8, tipo: 'Kit' }
    ];

    const catalogo_articulos = articulosBase.map((a, i) => ({
      id: 'ART-' + String(i + 1).padStart(3, '0'), sku: a.sku, nombre: a.nombre, categoria_id: a.cat,
      tipo: a.tipo, unidad: a.um, costo_unitario: a.costo, costo_promedio: a.costo, costo_estandar: a.costo,
      stock_total: 0, stock_disponible: 0, stock_reservado: 0, valor_inventario: 0,
      stock_min: a.min, stock_max: a.max, punto_reorden: a.reorden, rotacion: 0, clasificacion_abc: 'B',
      descontinuado: false, especificaciones: 'Calidad restaurante · Cadena frío cuando aplica',
      imagen: '📦', almacen_principal: 'ALM-CUL-01', ...this._meta()
    }));

    const entradas_inventario = [];
    const salidas_inventario = [];
    const movimientos = [];
    const lotes_series = [];
    let entN = 1, salN = 1, movN = 1, lotN = 1;

    months.forEach((m, mi) => {
      catalogo_articulos.slice(0, 8).forEach((art, ai) => {
        const qty = Math.round((art.stock_max * 0.08) * (0.8 + Math.random() * 0.4));
        const entId = `ENT-${String(entN++).padStart(4, '0')}`;
        const tipoEnt = mi % 3 === 0 ? 'Compra' : (mi % 3 === 1 ? 'Transferencia' : 'Producción');
        entradas_inventario.push({
          id: entId, folio: entId, fecha: m + '-03', periodo: m, articulo_id: art.id, sku: art.sku, articulo: art.nombre,
          cantidad: qty, unidad: art.unidad, costo_unitario: art.costo_unitario, costo_total: qty * art.costo_unitario,
          tipo: tipoEnt, origen: tipoEnt === 'Compra' ? 'OC-00' + (mi + 1) : '—', almacen_id: 'ALM-CUL-01',
          almacen: 'Almacén Central Culiacán', estatus: 'confirmada', ...this._meta()
        });
        const movE = `MOV-${String(movN++).padStart(5, '0')}`;
        movimientos.push({
          id: movE, fecha: m + '-03', periodo: m, articulo_id: art.id, sku: art.sku, articulo: art.nombre,
          tipo: 'Entrada', subtipo: tipoEnt, cantidad: qty, saldo: 0, costo_unitario: art.costo_unitario,
          almacen_id: 'ALM-CUL-01', referencia: entId, usuario: 'Lic. Sandra Vega', ...this._meta()
        });

        if (ai < 5) {
          const salQty = Math.round(qty * (0.6 + Math.random() * 0.3));
          const salId = `SAL-${String(salN++).padStart(4, '0')}`;
          const tipoSal = mi % 2 === 0 ? 'Consumo Interno' : 'Venta';
          salidas_inventario.push({
            id: salId, folio: salId, fecha: m + '-12', periodo: m, articulo_id: art.id, sku: art.sku, articulo: art.nombre,
            cantidad: salQty, unidad: art.unidad, costo_unitario: art.costo_unitario, costo_total: salQty * art.costo_unitario,
            tipo: tipoSal, destino: tipoSal === 'Venta' ? 'POS-CUL' : 'Cocina', almacen_id: 'ALM-CUL-01',
            almacen: 'Almacén Central Culiacán', estatus: 'confirmada', ...this._meta()
          });
          movimientos.push({
            id: `MOV-${String(movN++).padStart(5, '0')}`, fecha: m + '-12', periodo: m, articulo_id: art.id, sku: art.sku, articulo: art.nombre,
            tipo: 'Salida', subtipo: tipoSal, cantidad: -salQty, saldo: 0, costo_unitario: art.costo_unitario,
            almacen_id: 'ALM-CUL-01', referencia: salId, usuario: 'Lic. Sandra Vega', ...this._meta()
          });
        }

        if (ai < 3 && mi % 4 === 0) {
          const lotId = `LOT-${String(lotN++).padStart(4, '0')}`;
          const fab = m + '-01', cad = m.startsWith('2025') ? '2026-0' + ((mi % 6) + 1) + '-15' : '2026-' + String((mi % 6) + 7).padStart(2, '0') + '-15';
          lotes_series.push({
            id: lotId, articulo_id: art.id, sku: art.sku, articulo: art.nombre, lote: lotId, serie: null,
            cantidad: qty, fabricacion: fab, caducidad: cad, almacen_id: 'ALM-CUL-02', estatus: 'activo', dias_caducidad: 0, ...this._meta()
          });
        }
      });
    });

    const transferencias = [
      { id: 'TRF-001', folio: 'TRF-001', fecha: '2025-09-10', origen_id: 'ALM-CUL-01', destino_id: 'ALM-NOR-01', origen: 'Central Culiacán', destino: 'Norte Express', articulos: 5, cantidad_total: 120, estatus: 'recibida', en_transito: false, ...this._meta() },
      { id: 'TRF-002', folio: 'TRF-002', fecha: '2026-02-15', origen_id: 'ALM-CUL-01', destino_id: 'ALM-TRN-01', origen: 'Central', destino: 'En Tránsito', articulos: 3, cantidad_total: 85, estatus: 'en_transito', en_transito: true, ...this._meta({ estatus: 'en_transito' }) },
      { id: 'TRF-003', folio: 'TRF-003', fecha: '2026-04-01', origen_id: 'ALM-CUL-02', destino_id: 'ALM-CUL-01', origen: 'Refrigerado', destino: 'Central', articulos: 2, cantidad_total: 45, estatus: 'pendiente', en_transito: false, ...this._meta({ estatus: 'pendiente' }) }
    ];

    const inventario_fisico = [
      { id: 'IFIS-001', tipo: 'General', fecha: '2025-12-20', almacen_id: 'ALM-CUL-01', articulos_contados: 12, diferencias: 2, exactitud_pct: 96.5, estatus: 'conciliado', ...this._meta() },
      { id: 'IFIS-002', tipo: 'Cíclico', fecha: '2026-03-10', almacen_id: 'ALM-CUL-02', articulos_contados: 8, diferencias: 0, exactitud_pct: 100, estatus: 'cerrado', ...this._meta() },
      { id: 'IFIS-003', tipo: 'Por Categoría', fecha: '2026-05-05', almacen_id: 'ALM-CUL-01', articulos_contados: 6, diferencias: 1, exactitud_pct: 98.2, estatus: 'en_proceso', ...this._meta({ estatus: 'en_proceso' }) }
    ];

    const ajustes_inventario = [
      { id: 'AJU-001', tipo: 'Positivo', articulo_id: 'ART-003', sku: 'MP-TOM-001', articulo: 'Tomate Saladette', cantidad: 15, motivo: 'Conteo físico', monto: 270, estatus: 'aprobado', requiere_aprobacion: false, ...this._meta() },
      { id: 'AJU-002', tipo: 'Negativo', articulo_id: 'ART-004', sku: 'BEB-CER-001', articulo: 'Cerveza Nacional', cantidad: -24, motivo: 'Corrección sistema', monto: -288, estatus: 'pendiente', requiere_aprobacion: true, ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AJU-003', tipo: 'Reclasificación', articulo_id: 'ART-006', sku: 'ABR-ARR-001', articulo: 'Arroz Super Extra', cantidad: 0, motivo: 'Cambio categoría MP→ABR', monto: 0, estatus: 'aprobado', requiere_aprobacion: false, ...this._meta() }
    ];

    const mermas = [
      { id: 'MER-001', fecha: '2025-08-18', articulo_id: 'ART-002', sku: 'MP-CAM-001', articulo: 'Camarón Pacotilla', cantidad: 8, costo: 1760, causa: 'Caducidad', almacen_id: 'ALM-CUL-02', estatus: 'registrada', ...this._meta() },
      { id: 'MER-002', fecha: '2025-11-22', articulo_id: 'ART-003', sku: 'MP-TOM-001', articulo: 'Tomate Saladette', cantidad: 25, costo: 450, causa: 'Desperdicio', almacen_id: 'ALM-CUL-01', estatus: 'registrada', ...this._meta() },
      { id: 'MER-003', fecha: '2026-01-14', articulo_id: 'ART-001', sku: 'MP-CAR-001', articulo: 'Filete de Res', cantidad: 3, costo: 555, causa: 'Daño en almacén', almacen_id: 'ALM-CUL-02', estatus: 'en_analisis', ...this._meta({ estatus: 'en_analisis' }) }
    ];

    const reabastecimiento = catalogo_articulos.map(a => ({
      id: 'REAB-' + a.id, articulo_id: a.id, sku: a.sku, articulo: a.nombre,
      stock_actual: 0, stock_min: a.stock_min, stock_max: a.stock_max, punto_reorden: a.punto_reorden,
      cantidad_sugerida: 0, dias_cobertura: 0, alerta: false, compra_sugerida: false, ...this._meta()
    }));

    const planeacion_inventarios = months.map((m, i) => ({
      id: 'PLAN-' + m, periodo: m, demanda_pronosticada: Math.round(280000 * (0.9 + Math.random() * 0.2)),
      rotacion_esperada: 4.2 + (i % 3) * 0.3, cobertura_dias: 18 + (i % 5), consumo_historico: Math.round(250000 * (0.85 + Math.random() * 0.25)),
      simulacion_stock: Math.round(320000 * (0.8 + Math.random() * 0.3)), ...this._meta()
    }));

    const costeo_inventarios = catalogo_articulos.map(a => ({
      id: 'COS-' + a.id, articulo_id: a.id, sku: a.sku, articulo: a.nombre,
      metodo: 'PEPS', costo_promedio: a.costo_promedio, costo_estandar: a.costo_estandar,
      valor_peps: 0, valor_promedio: 0, valor_total: 0, variacion: 0, ...this._meta()
    }));

    const inventario_proyecto = [
      { id: 'IPR-001', proyecto: 'Remodelación Terraza', articulos: 12, valor_asignado: 185000, consumido: 142000, transferencias: 3, rentabilidad_pct: 16, estatus: 'activo', ...this._meta() },
      { id: 'IPR-002', proyecto: 'Expansión Catering', articulos: 8, valor_asignado: 95000, consumido: 28000, transferencias: 1, rentabilidad_pct: 22, estatus: 'activo', ...this._meta() }
    ];

    const inventario_sucursal = [
      { id: 'ISUC-001', sucursal: 'Culiacán Centro (HQ)', almacenes: 3, articulos: 12, valor: 0, movimientos_mes: 0, rotacion: 0, ...this._meta() },
      { id: 'ISUC-002', sucursal: 'Culiacán Norte Express', almacenes: 1, articulos: 8, valor: 0, movimientos_mes: 0, rotacion: 0, ...this._meta() },
      { id: 'ISUC-003', sucursal: 'Catering Eventos', almacenes: 1, articulos: 6, valor: 0, movimientos_mes: 0, rotacion: 0, ...this._meta() }
    ];

    const inventario_empresa = [
      { id: 'IEMP-001', empresa: 'El Sabor Norteño, S.A. de C.V.', participacion: 100, valor_inventario: 0, articulos: 12, transferencias_interco: 0, ...this._meta() },
      { id: 'IEMP-002', empresa: 'Catering del Norteño, S. de R.L.', participacion: 80, valor_inventario: 0, articulos: 6, transferencias_interco: 2, ...this._meta() },
      { id: 'IEMP-003', empresa: 'ESN Bebidas Premium, S.A.', participacion: 60, valor_inventario: 0, articulos: 4, transferencias_interco: 1, ...this._meta() }
    ];

    const calidad_inspeccion = [
      { id: 'CAL-001', fecha: '2025-10-05', origen: 'Recepción OC-0008', articulo: 'Camarón Pacotilla', lote: 'LOT-0008', resultado: 'Conforme', inspector: 'Q.C. María López', liberacion: '2025-10-06', estatus: 'liberado', ...this._meta() },
      { id: 'CAL-002', fecha: '2026-02-18', origen: 'Recepción OC-0012', articulo: 'Filete de Res', lote: 'LOT-0015', resultado: 'No Conforme', inspector: 'Q.C. María López', liberacion: '—', estatus: 'retenido', ...this._meta({ estatus: 'retenido' }) },
      { id: 'CAL-003', fecha: '2026-04-22', origen: 'Inspección programada', articulo: 'Queso Manchego', lote: 'LOT-0020', resultado: 'Conforme', inspector: 'Q.C. María López', liberacion: '2026-04-22', estatus: 'certificado', ...this._meta() }
    ];

    const integracion_compras = months.slice(-6).map((m, i) => ({
      id: 'ICP-' + (i + 1), orden_compra: 'OC-00' + (7 + i), recepcion: 'REC-00' + (7 + i), fecha: m + '-14',
      articulos_recibidos: 3 + i, valor: Math.round(85000 * (1 + i * 0.1)), estatus: 'sincronizado',
      pendiente_abastecer: i === 5 ? 2 : 0, ...this._meta()
    }));

    const integracion_ventas = [
      { id: 'IVT-001', pedido: 'PED-2026-0451', fecha: '2026-05-18', articulo: 'Cerveza Nacional', cantidad_reservada: 120, cantidad_surtida: 120, backorder: 0, estatus: 'surtido', ...this._meta() },
      { id: 'IVT-002', pedido: 'PED-2026-0452', fecha: '2026-05-19', articulo: 'Kit Evento 50 pax', cantidad_reservada: 3, cantidad_surtida: 2, backorder: 1, estatus: 'parcial', ...this._meta({ estatus: 'parcial' }) },
      { id: 'IVT-003', pedido: 'PED-2026-0453', fecha: '2026-05-19', articulo: 'Filete de Res', cantidad_reservada: 25, cantidad_surtida: 0, backorder: 25, estatus: 'backorder', ...this._meta({ estatus: 'backorder' }) }
    ];

    const alertas = [];
    const configuracion = {
      id: 'CFG-INV-001', moneda_base: 'MXN', metodo_costeo_default: 'PEPS',
      politica_reabastecimiento: 'Punto de reorden', tolerancia_conteo_pct: 2,
      dias_alerta_caducidad: 30, aprobacion_ajuste_monto: 5000,
      tipos_movimiento: ['Entrada Compra', 'Entrada Producción', 'Salida Venta', 'Salida Consumo', 'Transferencia', 'Ajuste', 'Merma'],
      integraciones: { compras: true, ventas: true, produccion: true, contabilidad: true, finanzas: true, bi: true },
      ...this._meta()
    };

    return {
      categorias_inventario, unidades_medida, almacenes, ubicaciones, catalogo_articulos,
      entradas_inventario, salidas_inventario, movimientos, transferencias, lotes_series,
      inventario_fisico, ajustes_inventario, mermas, reabastecimiento, planeacion_inventarios,
      costeo_inventarios, inventario_proyecto, inventario_sucursal, inventario_empresa,
      calidad_inspeccion, integracion_compras, integracion_ventas, alertas, configuracion,
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'inventarios', registro_id: '—', accion: 'inicializar', detalle: 'Seed V14 — 12 meses WM' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Inventarios', accion: 'inicializar', entidad: 'sistema', detalle: 'Kardex y existencias generados' }],
      meta: { months, empresa: 'Restaurante El Sabor Norteño' }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;
    const diasAlerta = d.configuracion?.dias_alerta_caducidad || 30;

    d.catalogo_articulos.forEach(art => {
      const ent = d.entradas_inventario.filter(e => e.articulo_id === art.id && e.estatus === 'confirmada').reduce((s, e) => s + e.cantidad, 0);
      const sal = d.salidas_inventario.filter(s => s.articulo_id === art.id && s.estatus === 'confirmada').reduce((s, x) => s + x.cantidad, 0);
      const mer = d.mermas.filter(m => m.articulo_id === art.id).reduce((s, m) => s + m.cantidad, 0);
      const ajus = d.ajustes_inventario.filter(a => a.articulo_id === art.id && a.estatus === 'aprobado').reduce((s, a) => s + (a.cantidad || 0), 0);
      const reserv = d.integracion_ventas.filter(v => v.articulo === art.nombre).reduce((s, v) => s + (v.cantidad_reservada - v.cantidad_surtida), 0);

      art.stock_total = Math.max(0, ent - sal - mer + ajus);
      art.stock_reservado = Math.max(0, reserv);
      art.stock_disponible = Math.max(0, art.stock_total - art.stock_reservado);
      art.valor_inventario = art.stock_total * art.costo_promedio;
      art.rotacion = art.stock_total > 0 ? (sal / Math.max(art.stock_total, 1) * 12) : 0;
      art.clasificacion_abc = art.valor_inventario > 150000 ? 'A' : art.valor_inventario > 50000 ? 'B' : 'C';
    });

    let saldoRun = {};
    d.movimientos.sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach(m => {
      const k = m.articulo_id + '-' + m.almacen_id;
      saldoRun[k] = (saldoRun[k] || 0) + m.cantidad;
      m.saldo = saldoRun[k];
    });

    d.almacenes.forEach(alm => {
      const arts = d.catalogo_articulos.filter(a => a.almacen_principal === alm.id || alm.id === 'ALM-CUL-01');
      alm.valor_inventario = arts.reduce((s, a) => s + (a.valor_inventario * (alm.id === 'ALM-CUL-01' ? 0.7 : 0.15)), 0);
      alm.ocupacion_pct = Math.min(95, 45 + Math.random() * 35);
    });

    d.reabastecimiento.forEach(r => {
      const a = d.catalogo_articulos.find(x => x.id === r.articulo_id);
      if (!a) return;
      r.stock_actual = a.stock_disponible;
      r.cantidad_sugerida = Math.max(0, a.stock_max - a.stock_disponible);
      r.dias_cobertura = a.stock_disponible > 0 ? Math.round(a.stock_disponible / Math.max(a.punto_reorden / 30, 1)) : 0;
      r.alerta = a.stock_disponible <= a.punto_reorden;
      r.compra_sugerida = a.stock_disponible <= a.stock_min;
    });

    d.costeo_inventarios.forEach(c => {
      const a = d.catalogo_articulos.find(x => x.id === c.articulo_id);
      if (!a) return;
      c.valor_peps = a.stock_total * a.costo_unitario;
      c.valor_promedio = a.stock_total * a.costo_promedio;
      c.valor_total = c.valor_promedio;
      c.variacion = c.costo_estandar ? ((a.costo_promedio - c.costo_estandar) / c.costo_estandar * 100) : 0;
    });

    d.lotes_series.forEach(l => {
      const cad = new Date(l.caducidad);
      const hoy = new Date('2026-05-19');
      l.dias_caducidad = Math.round((cad - hoy) / 86400000);
      l.alerta_caducidad = l.dias_caducidad <= diasAlerta && l.dias_caducidad >= 0;
    });

    d.inventario_sucursal.forEach(s => {
      s.valor = Math.round(320000 * (s.id === 'ISUC-001' ? 0.75 : s.id === 'ISUC-002' ? 0.15 : 0.1));
      s.movimientos_mes = d.movimientos.filter(m => m.periodo === '2026-05').length;
      s.rotacion = 4.1 + Math.random() * 1.2;
    });

    d.inventario_empresa.forEach(e => {
      e.valor_inventario = e.id === 'IEMP-001' ? 2850000 : e.id === 'IEMP-002' ? 420000 : 180000;
    });

    d.alertas = [];
    d.catalogo_articulos.filter(a => a.stock_disponible <= a.punto_reorden).forEach(a => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Stock Bajo', referencia: a.sku, mensaje: `${a.nombre}: ${this._num(a.stock_disponible, 0)} ${a.unidad} (reorden: ${a.punto_reorden})`, severidad: a.stock_disponible <= a.stock_min ? 'alta' : 'media', ...this._meta() });
    });
    d.lotes_series.filter(l => l.alerta_caducidad).forEach(l => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Caducidad', referencia: l.lote, mensaje: `${l.articulo} caduca en ${l.dias_caducidad} días`, severidad: l.dias_caducidad <= 7 ? 'alta' : 'media', ...this._meta() });
    });
    d.ajustes_inventario.filter(a => a.estatus === 'pendiente').forEach(a => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Ajuste Pendiente', referencia: a.id, mensaje: `${a.tipo} ${a.articulo} — requiere aprobación`, severidad: 'media', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const valorTotal = d.catalogo_articulos.reduce((s, a) => s + a.valor_inventario, 0);
    const mermasTotal = d.mermas.reduce((s, m) => s + m.costo, 0);
    const rotacion = d.catalogo_articulos.reduce((s, a) => s + a.rotacion, 0) / Math.max(d.catalogo_articulos.length, 1);
    const diasInv = rotacion > 0 ? Math.round(365 / rotacion) : 0;
    const exactitud = d.inventario_fisico.length ? d.inventario_fisico.reduce((s, i) => s + i.exactitud_pct, 0) / d.inventario_fisico.length : 98;
    const nivelServicio = d.integracion_ventas.length ? (d.integracion_ventas.filter(v => v.estatus === 'surtido').length / d.integracion_ventas.length * 100) : 95;
    const obsoletos = d.catalogo_articulos.filter(a => a.descontinuado || a.rotacion < 1).length;

    return {
      valor_total: valorTotal, rotacion_inventario: rotacion, dias_inventario: diasInv,
      nivel_servicio: nivelServicio, exactitud_inventario: exactitud, mermas_total: mermasTotal,
      mermas_pct: valorTotal ? (mermasTotal / valorTotal * 100) : 0, obsolescencia: obsoletos,
      alertas_activas: d.alertas.length, articulos_total: d.catalogo_articulos.length,
      stock_bajo: d.catalogo_articulos.filter(a => a.stock_disponible <= a.punto_reorden).length,
      transferencias_transito: d.transferencias.filter(t => t.en_transito).length
    };
  },

  getAbcAnalysis() {
    const arts = [...this.data.catalogo_articulos].sort((a, b) => b.valor_inventario - a.valor_inventario);
    const total = arts.reduce((s, a) => s + a.valor_inventario, 0) || 1;
    let acum = 0;
    return arts.map(a => { acum += a.valor_inventario; return { sku: a.sku, nombre: a.nombre, valor: a.valor_inventario, pct: a.valor_inventario / total * 100, acum_pct: acum / total * 100, clase: a.clasificacion_abc }; });
  },

  getTendenciaMovimientos() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      entradas: this.data.entradas_inventario.filter(e => e.periodo === m).reduce((s, e) => s + e.costo_total, 0),
      salidas: this.data.salidas_inventario.filter(s => s.periodo === m).reduce((s, x) => s + x.costo_total, 0)
    }));
  },

  registrarEntrada(obj) {
    if (!this.can('entrada')) return { error: 'Sin permiso para entradas' };
    const art = this.data.catalogo_articulos.find(a => a.id === obj.articulo_id);
    if (!art) return { error: 'Artículo no encontrado' };
    const id = this._uid('ENT');
    const qty = parseFloat(obj.cantidad) || 0;
    const r = { id, folio: id, fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7), articulo_id: art.id, sku: art.sku, articulo: art.nombre, cantidad: qty, unidad: art.unidad, costo_unitario: art.costo_unitario, costo_total: qty * art.costo_unitario, tipo: obj.tipo || 'Ajuste', origen: obj.origen || 'Manual', almacen_id: obj.almacen_id || 'ALM-CUL-01', almacen: 'Almacén Central', estatus: 'confirmada', ...this._meta() };
    this.data.entradas_inventario.unshift(r);
    this.data.movimientos.unshift({ id: this._uid('MOV'), fecha: r.fecha, periodo: r.periodo, articulo_id: art.id, sku: art.sku, articulo: art.nombre, tipo: 'Entrada', subtipo: r.tipo, cantidad: qty, saldo: 0, costo_unitario: art.costo_unitario, almacen_id: r.almacen_id, referencia: id, usuario: this.CURRENT_USER.nombre, ...this._meta() });
    this.log('entradas_inventario', id, 'registrar', `+${qty} ${art.unidad} ${art.nombre}`);
    this._recalcAll();
    return { ok: true, id };
  },

  registrarSalida(obj) {
    if (!this.can('salida')) return { error: 'Sin permiso para salidas' };
    const art = this.data.catalogo_articulos.find(a => a.id === obj.articulo_id);
    if (!art) return { error: 'Artículo no encontrado' };
    const qty = parseFloat(obj.cantidad) || 0;
    if (qty > art.stock_disponible) return { error: `Stock insuficiente. Disponible: ${art.stock_disponible} ${art.unidad}` };
    const id = this._uid('SAL');
    const r = { id, folio: id, fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7), articulo_id: art.id, sku: art.sku, articulo: art.nombre, cantidad: qty, unidad: art.unidad, costo_unitario: art.costo_unitario, costo_total: qty * art.costo_unitario, tipo: obj.tipo || 'Consumo Interno', destino: obj.destino || 'Cocina', almacen_id: obj.almacen_id || 'ALM-CUL-01', almacen: 'Almacén Central', estatus: 'confirmada', ...this._meta() };
    this.data.salidas_inventario.unshift(r);
    this.data.movimientos.unshift({ id: this._uid('MOV'), fecha: r.fecha, periodo: r.periodo, articulo_id: art.id, sku: art.sku, articulo: art.nombre, tipo: 'Salida', subtipo: r.tipo, cantidad: -qty, saldo: 0, costo_unitario: art.costo_unitario, almacen_id: r.almacen_id, referencia: id, usuario: this.CURRENT_USER.nombre, ...this._meta() });
    this.log('salidas_inventario', id, 'registrar', `-${qty} ${art.unidad} ${art.nombre}`);
    this._recalcAll();
    return { ok: true, id };
  },

  registrarTransferencia(obj) {
    if (!this.can('transferir')) return { error: 'Sin permiso para transferencias' };
    const id = this._uid('TRF');
    const r = { id, folio: id, fecha: new Date().toISOString().slice(0, 10), origen_id: obj.origen_id, destino_id: obj.destino_id, origen: obj.origen, destino: obj.destino, articulos: obj.articulos || 1, cantidad_total: obj.cantidad || 0, estatus: 'en_transito', en_transito: true, ...this._meta({ estatus: 'en_transito' }) };
    this.data.transferencias.unshift(r);
    this.log('transferencias', id, 'crear', `${obj.origen} → ${obj.destino}`);
    this._recalcAll();
    return { ok: true, id };
  },

  aprobarAjuste(id) {
    if (!this.can('aprobar') && !this.can('aprobar_bajo')) return { error: 'Sin permiso de aprobación' };
    const a = this.data.ajustes_inventario.find(x => x.id === id);
    if (!a) return { error: 'Ajuste no encontrado' };
    a.estatus = 'aprobado'; a.updated_at = this._ts();
    if (a.cantidad) {
      this.data.movimientos.unshift({ id: this._uid('MOV'), fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7), articulo_id: a.articulo_id, sku: a.sku, articulo: a.articulo, tipo: 'Ajuste', subtipo: a.tipo, cantidad: a.cantidad, saldo: 0, costo_unitario: 0, almacen_id: 'ALM-CUL-01', referencia: id, usuario: this.CURRENT_USER.nombre, ...this._meta() });
    }
    this.log('ajustes_inventario', id, 'aprobar', a.motivo);
    this._recalcAll();
    return { ok: true };
  }
};

window.InventariosData = InventariosData;