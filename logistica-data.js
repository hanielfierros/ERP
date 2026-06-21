/**
 * LOGÍSTICA DATA V16 — ERP Eben Ezer Aviation
 * Supply Chain & Transportation · El Sabor Norteño · Jun 2025 – May 2026
 */
const LogisticaData = {
  STORAGE_KEY: 'eea-logistica-v16',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-LOG-001', nombre: 'Lic. Fernando Ríos', rol: 'supervisor', ip: '192.168.1.70', sesion: 'SES-LOG-' + Date.now() },

  ROLES: {
    logistico: { label: 'Logístico', permisos: ['programar', 'rastrear', 'ver', 'exportar'] },
    supervisor: { label: 'Supervisor de Transporte', permisos: ['programar', 'asignar', 'rastrear', 'aprobar_bajo', 'ver', 'exportar'] },
    gerente: { label: 'Gerente Supply Chain', permisos: ['programar', 'asignar', 'aprobar', 'autorizar', 'configurar', 'ver', 'exportar'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar', 'auditar'] }
  },

  MENUS: [
    { id: 'dashboard', label: 'Dashboard Logístico', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'planeacion', label: 'Planeación Logística', icon: 'calendar-clock', group: 'Planeación' },
    { id: 'centros', label: 'Centros Logísticos', icon: 'building-2', group: 'Red' },
    { id: 'wms', label: 'Gestión Almacenes WMS', icon: 'warehouse', group: 'Red' },
    { id: 'recepcion', label: 'Recepción de Mercancías', icon: 'package-check', group: 'Operaciones' },
    { id: 'inventario', label: 'Inventario Logístico', icon: 'boxes', group: 'Operaciones' },
    { id: 'transporte', label: 'Transporte', icon: 'truck', group: 'Transporte' },
    { id: 'flotilla', label: 'Flotilla Vehicular', icon: 'car-front', group: 'Transporte' },
    { id: 'operadores', label: 'Operadores y Conductores', icon: 'user-check', group: 'Transporte' },
    { id: 'rutas', label: 'Gestión de Rutas', icon: 'route', group: 'Rutas' },
    { id: 'embarques', label: 'Programación de Embarques', icon: 'ship', group: 'Embarques' },
    { id: 'entregas', label: 'Gestión de Entregas', icon: 'package-open', group: 'Entregas' },
    { id: 'gps', label: 'Seguimiento GPS', icon: 'map-pin', group: 'Tracking' },
    { id: 'internacional', label: 'Comercio Internacional', icon: 'globe', group: 'Internacional' },
    { id: 'contenedores', label: 'Gestión de Contenedores', icon: 'container', group: 'Internacional' },
    { id: 'costos', label: 'Costos Logísticos', icon: 'wallet', group: 'Finanzas' },
    { id: 'mantenimiento', label: 'Mantenimiento de Flotilla', icon: 'wrench', group: 'Flotilla' },
    { id: 'combustible', label: 'Gestión de Combustible', icon: 'fuel', group: 'Flotilla' },
    { id: 'incidencias', label: 'Incidencias Logísticas', icon: 'triangle-alert', group: 'Control' },
    { id: 'devoluciones', label: 'Devoluciones (Reverse)', icon: 'undo-2', group: 'Control' },
    { id: 'sla', label: 'SLA y Nivel de Servicio', icon: 'clock', group: 'SLA' },
    { id: 'proveedores', label: 'Proveedores Logísticos', icon: 'handshake', group: 'Proveedores' },
    { id: 'kpis', label: 'KPI Logísticos', icon: 'gauge', group: 'BI' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'autorizaciones', label: 'Autorizaciones', icon: 'shield-check', group: 'Control' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.logistica || this._generateSeed();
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Logística', accion, entidad, detalle });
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

    const centros_logisticos = [
      { id: 'CD-CUL', codigo: 'CD-CUL', nombre: 'Centro Distribución Culiacán', tipo: 'CD', region: 'Noroeste', capacidad_ton: 1200, ocupacion_pct: 0, ...this._meta() },
      { id: 'HUB-MTY', codigo: 'HUB-MTY', nombre: 'Hub Monterrey', tipo: 'Hub', region: 'Norte', capacidad_ton: 800, ocupacion_pct: 0, ...this._meta() },
      { id: 'XD-CDMX', codigo: 'XD-CDMX', nombre: 'Cross Dock CDMX', tipo: 'Cross Docking', region: 'Centro', capacidad_ton: 500, ocupacion_pct: 0, ...this._meta() },
      { id: 'CD-INT', codigo: 'CD-INT', nombre: 'Centro Internacional Laredo', tipo: 'Internacional', region: 'Frontera', capacidad_ton: 600, ocupacion_pct: 0, ...this._meta() }
    ];

    const planeacion_logistica = months.map((m, i) => ({
      id: 'PLAN-' + m, periodo: m, demanda: Math.round(420 + i * 15), abastecimiento: Math.round(380 + i * 12),
      distribucion: Math.round(350 + i * 10), transporte_capacidad: Math.round(95 + (i % 5)), rutas_planificadas: 18 + (i % 4), ...this._meta()
    }));

    const flotilla = [
      { id: 'VEH-001', placa: 'ABC-12-34', tipo: 'Tractocamión', marca: 'Freightliner', modelo: 'Cascadia 2022', capacidad_kg: 25000, km_odometro: 185000, estatus: 'operativo', utilizacion_pct: 0, ...this._meta() },
      { id: 'VEH-002', placa: 'DEF-56-78', tipo: 'Camión 3.5T', marca: 'Isuzu', modelo: 'ELF 2023', capacidad_kg: 3500, km_odometro: 42000, estatus: 'operativo', utilizacion_pct: 0, ...this._meta() },
      { id: 'VEH-003', placa: 'GHI-90-12', tipo: 'Camión Refrigerado', marca: 'Hino', modelo: '500 2021', capacidad_kg: 8000, km_odometro: 98000, estatus: 'operativo', utilizacion_pct: 0, ...this._meta() },
      { id: 'VEH-004', placa: 'JKL-34-56', tipo: 'Van Última Milla', marca: 'Nissan', modelo: 'Urvan 2024', capacidad_kg: 1200, km_odometro: 15000, estatus: 'operativo', utilizacion_pct: 0, ...this._meta() },
      { id: 'VEH-005', placa: 'MNO-78-90', tipo: 'Motocicleta Reparto', marca: 'Italika', modelo: 'DM 2023', capacidad_kg: 80, km_odometro: 8500, estatus: 'operativo', utilizacion_pct: 0, ...this._meta() },
      { id: 'VEH-006', placa: 'PQR-11-22', tipo: 'Tractocamión', marca: 'Kenworth', modelo: 'T680 2020', capacidad_kg: 28000, km_odometro: 320000, estatus: 'mantenimiento', utilizacion_pct: 0, ...this._meta({ estatus: 'mantenimiento' }) }
    ];

    const operadores = [
      { id: 'OP-001', nombre: 'Juan Pérez García', licencia: 'Federal A', vigencia: '2027-03-15', certificaciones: 'HAZMAT, Defensiva', calificacion: 4.8, viajes_mes: 0, disponible: true, ...this._meta() },
      { id: 'OP-002', nombre: 'Miguel Ángel Soto', licencia: 'Federal B', vigencia: '2026-11-20', certificaciones: 'Refrigerados', calificacion: 4.5, viajes_mes: 0, disponible: true, ...this._meta() },
      { id: 'OP-003', nombre: 'Carlos Hernández', licencia: 'Estatal C', vigencia: '2026-08-10', certificaciones: 'Última Milla', calificacion: 4.2, viajes_mes: 0, disponible: false, ...this._meta() },
      { id: 'OP-004', nombre: 'Roberto Díaz', licencia: 'Federal A', vigencia: '2027-01-05', certificaciones: 'Internacional', calificacion: 4.9, viajes_mes: 0, disponible: true, ...this._meta() }
    ];

    const rutas = [];
    const embarques = [];
    const entregas = [];
    const tracking_gps = [];
    const costos_logisticos = [];
    let rutN = 1, embN = 1, entN = 1, gpsN = 1;

    const ciudades = [
      { origen: 'Culiacán', destino: 'Mazatlán', km: 220, tipo: 'Regional' },
      { origen: 'Culiacán', destino: 'Los Mochis', km: 195, tipo: 'Regional' },
      { origen: 'Culiacán', destino: 'Monterrey', km: 1150, tipo: 'Nacional' },
      { origen: 'Culiacán', destino: 'CDMX', km: 1280, tipo: 'Nacional' },
      { origen: 'Culiacán', destino: 'Guadalajara', km: 780, tipo: 'Nacional' },
      { origen: 'Laredo', destino: 'Culiacán', km: 1050, tipo: 'Internacional' }
    ];

    months.forEach((m, mi) => {
      ciudades.forEach((c, ci) => {
        if (ci > 2 && mi % 2 !== 0) return;
        const rutId = `RUT-${String(rutN++).padStart(4, '0')}`;
        const estRut = mi < 10 ? 'completada' : (mi === 10 ? 'activa' : 'programada');
        rutas.push({
          id: rutId, codigo: rutId, fecha: m + '-08', periodo: m, origen: c.origen, destino: c.destino,
          distancia_km: c.km, tipo: c.tipo, vehiculo_id: flotilla[ci % 4].id, operador_id: operadores[ci % 3].id,
          tiempo_est_hrs: Math.round(c.km / 65), estatus: estRut, optimizada: true, ...this._meta({ estatus: estRut })
        });

        const embId = `EMB-${String(embN++).padStart(4, '0')}`;
        const estEmb = mi < 9 ? 'entregado' : (mi === 9 ? 'en_transito' : (mi === 10 ? 'programado' : 'pendiente'));
        const costoFlete = Math.round(c.km * 28 + Math.random() * 5000);
        embarques.push({
          id: embId, folio: embId, fecha: m + '-07', periodo: m, ruta_id: rutId, origen: c.origen, destino: c.destino,
          tipo_transporte: c.tipo === 'Internacional' ? 'Terrestre' : 'Terrestre', peso_kg: Math.round(800 + Math.random() * 4000),
          bultos: 5 + (ci % 8), vehiculo_id: flotilla[ci % 4].id, operador_id: operadores[ci % 3].id,
          costo_estimado: costoFlete, estatus: estEmb, ...this._meta({ estatus: estEmb })
        });

        costos_logisticos.push({
          id: 'COS-' + embId, embarque_id: embId, periodo: m, combustible: Math.round(costoFlete * 0.35), casetas: Math.round(c.km * 2.5),
          flete: Math.round(costoFlete * 0.45), seguro: Math.round(costoFlete * 0.05), operador: Math.round(costoFlete * 0.12),
          total: costoFlete, ...this._meta()
        });

        if (estEmb !== 'pendiente') {
          const entId = `ENT-${String(entN++).padStart(4, '0')}`;
          const onTime = mi < 8 || Math.random() > 0.15;
          entregas.push({
            id: entId, embarque_id: embId, fecha: m + '-09', tipo: c.tipo === 'Internacional' ? 'Internacional' : (c.km < 300 ? 'Local' : 'Nacional'),
            destino: c.destino, cliente: 'Cliente / Sucursal ' + c.destino, pod: onTime ? 'Firmado digital' : 'Pendiente',
            on_time: onTime, estatus: estEmb === 'entregado' ? 'entregada' : estEmb, ...this._meta({ estatus: estEmb === 'entregado' ? 'entregada' : estEmb })
          });
        }

        if (estEmb === 'en_transito' || estEmb === 'entregado') {
          const lat = 24.8 + (ci * 0.3) + (mi * 0.02);
          const lng = -107.4 - (ci * 0.5);
          tracking_gps.push({
            id: `GPS-${String(gpsN++).padStart(4, '0')}`, embarque_id: embId, vehiculo_id: flotilla[ci % 4].id,
            fecha: m + '-09T14:30:00', lat, lng, velocidad_kmh: 72 + (ci % 20), combustible_pct: 65 - (ci % 15),
            geocerca: 'Ruta ' + c.destino, alerta: false, ...this._meta()
          });
        }
      });
    });

    const inventario_logistico = [
      { id: 'IL-001', sku: 'MP-CAR-001', articulo: 'Filete de Res', disponible: 420, en_transito: 85, reservado: 60, danado: 5, devuelto: 0, ubicacion: 'CD-CUL', ...this._meta() },
      { id: 'IL-002', sku: 'BEB-CER-001', articulo: 'Cerveza Nacional', disponible: 2800, en_transito: 400, reservado: 350, danado: 12, devuelto: 8, ubicacion: 'CD-CUL', ...this._meta() },
      { id: 'IL-003', sku: 'KIT-EVT-001', articulo: 'Kit Evento 50 pax', disponible: 15, en_transito: 3, reservado: 5, danado: 0, devuelto: 1, ubicacion: 'HUB-MTY', ...this._meta() }
    ];

    const recepciones_logisticas = months.slice(-6).map((m, i) => ({
      id: 'REC-L' + (i + 1), fecha: m + '-05', origen: 'Proveedor / OC', destino_cd: 'CD-CUL', tipo: i % 2 ? 'Parcial' : 'Total',
      bultos: 12 + i, incidencias: i === 4 ? 1 : 0, inspeccion: 'Aprobada', estatus: 'recibida', ...this._meta()
    }));

    const transporte_modalidades = [
      { id: 'TR-TER', modalidad: 'Terrestre', activo: true, viajes: 0, costo_prom: 0, ...this._meta() },
      { id: 'TR-AER', modalidad: 'Aéreo', activo: true, viajes: 8, costo_prom: 45000, ...this._meta() },
      { id: 'TR-MAR', modalidad: 'Marítimo', activo: false, viajes: 2, costo_prom: 120000, ...this._meta() },
      { id: 'TR-MUL', modalidad: 'Multimodal', activo: true, viajes: 4, costo_prom: 85000, ...this._meta() }
    ];

    const comercio_internacional = [
      { id: 'INT-001', tipo: 'Importación', pais: 'USA', pedimento: 'PED-2026-001234', incoterm: 'FOB', arancel: 12500, agente: 'Aduanas del Norte', estatus: 'liberado', ...this._meta() },
      { id: 'INT-002', tipo: 'Exportación', pais: 'USA', pedimento: 'PED-2026-005678', incoterm: 'CIF', arancel: 0, agente: 'Logística Fronteriza', estatus: 'en_aduana', ...this._meta({ estatus: 'en_aduana' }) }
    ];

    const contenedores = [
      { id: 'CNT-001', numero: 'MSCU1234567', tipo: '40HC', ubicacion: 'Puerto Mazatlán', estatus: 'en_transito', costo_dia: 85, dias: 3, ...this._meta() },
      { id: 'CNT-002', numero: 'HLXU9876543', tipo: '20DC', ubicacion: 'CD-CUL', estatus: 'entregado', costo_dia: 65, dias: 0, ...this._meta() }
    ];

    const mantenimiento_flotilla = [
      { id: 'MNT-001', vehiculo_id: 'VEH-006', tipo: 'Preventivo', taller: 'Taller Freightliner Culiacán', fecha: '2026-05-10', costo: 28500, garantia: true, estatus: 'en_proceso', ...this._meta({ estatus: 'en_proceso' }) },
      { id: 'MNT-002', vehiculo_id: 'VEH-001', tipo: 'Correctivo', taller: 'Servicio Rápido Diesel', fecha: '2026-03-22', costo: 15200, garantia: false, estatus: 'completado', ...this._meta() }
    ];

    const combustible = flotilla.filter(v => v.estatus === 'operativo').map((v, i) => ({
      id: 'FUEL-' + v.id, vehiculo_id: v.id, placa: v.placa, fecha: '2026-05-18', litros: 180 + i * 20, costo: (180 + i * 20) * 24.5,
      rendimiento_km_l: 4.2 + (i % 3) * 0.3, tarjeta: 'TC-00' + (i + 1), ruta: 'RUT-0045', ...this._meta()
    }));

    const incidencias = [
      { id: 'INC-001', fecha: '2025-11-15', tipo: 'Retraso', embarque_id: 'EMB-0018', descripcion: 'Clima — cierre carretera 4hrs', severidad: 'media', accion_correctiva: 'Ruta alterna', estatus: 'cerrada', ...this._meta() },
      { id: 'INC-002', fecha: '2026-02-08', tipo: 'Daño', embarque_id: 'EMB-0032', descripcion: '2 bultos dañados en tránsito', severidad: 'alta', accion_correctiva: 'Reclamo seguro', estatus: 'en_proceso', ...this._meta({ estatus: 'en_proceso' }) },
      { id: 'INC-003', fecha: '2026-05-12', tipo: 'Geocerca', embarque_id: 'EMB-0048', descripcion: 'Desvío no autorizado — alerta GPS', severidad: 'media', accion_correctiva: 'Contacto operador', estatus: 'abierta', ...this._meta({ estatus: 'abierta' }) }
    ];

    const devoluciones_reverse = [
      { id: 'REV-001', solicitud: 'DEV-CLI-045', fecha: '2026-04-10', origen: 'Cliente Mazatlán', motivo: 'Producto incorrecto', estatus: 'recolectado', reingreso: 'pendiente', ...this._meta() },
      { id: 'REV-002', solicitud: 'DEV-PROV-012', fecha: '2026-05-05', origen: 'Proveedor', motivo: 'Exceso inventario', estatus: 'evaluacion', reingreso: '—', ...this._meta({ estatus: 'evaluacion' }) }
    ];

    const sla_servicio = months.slice(-6).map((m, i) => ({
      id: 'SLA-' + m, periodo: m, entregas_totales: 45 + i * 3, entregas_tiempo: 42 + i * 2, otif_pct: 0, fill_rate_pct: 96 + (i % 3),
      lead_time_dias: 2.1 + (i * 0.1), ciclo_dias: 4.5, ...this._meta()
    }));

    const proveedores_logisticos = [
      { id: '3PL-001', nombre: 'Transportes del Pacífico SA', tipo: '3PL', servicios: 'FTL, LTL, Refrigerado', calificacion: 4.6, contrato_vigente: true, ...this._meta() },
      { id: '3PL-002', nombre: 'Paquetería Express MX', tipo: 'Paquetería', servicios: 'Última Milla, Nacional', calificacion: 4.3, contrato_vigente: true, ...this._meta() },
      { id: '3PL-003', nombre: 'Aduanas y Logística Internacional', tipo: 'Agente Aduanal', servicios: 'Import/Export', calificacion: 4.8, contrato_vigente: true, ...this._meta() },
      { id: '4PL-001', nombre: 'Supply Chain Solutions Corp', tipo: '4PL', servicios: 'Gestión integral SC', calificacion: 4.5, contrato_vigente: false, ...this._meta() }
    ];

    const autorizaciones = [
      { id: 'AUT-L001', tipo: 'Embarque Especial', referencia: 'EMB-0052', solicitante: 'Lic. Fernando Ríos', monto: 45000, nivel: 2, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-L002', tipo: 'Gasto Extraordinario', referencia: 'INC-002', solicitante: 'Supervisor Transporte', monto: 12000, nivel: 1, estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) }
    ];

    const wms_resumen = [
      { id: 'WMS-01', almacen: 'WMS Central Culiacán', picking_pend: 3, packing_pend: 2, despacho_pend: 1, existencias: 2850000, sync: true, ...this._meta() },
      { id: 'WMS-02', almacen: 'Cámara Fría', picking_pend: 1, packing_pend: 0, despacho_pend: 0, existencias: 420000, sync: true, ...this._meta() }
    ];

    const alertas = [];
    const configuracion = {
      id: 'CFG-LOG-001', moneda_base: 'MXN', otif_meta_pct: 95, fill_rate_meta_pct: 98,
      geocercas_activas: 12, tarifario_km: 28, sla_entrega_hrs: 48,
      incoterms: ['EXW', 'FOB', 'CIF', 'DDP', 'DAP'],
      tipos_transporte: ['Terrestre', 'Aéreo', 'Marítimo', 'Ferroviario', 'Multimodal'],
      integraciones: { inventarios: true, almacenes: true, compras: true, ventas: true, gps: true, bi: true },
      ...this._meta()
    };

    return {
      centros_logisticos, planeacion_logistica, flotilla, operadores, rutas, embarques, entregas,
      tracking_gps, inventario_logistico, recepciones_logisticas, transporte_modalidades,
      comercio_internacional, contenedores, costos_logisticos, mantenimiento_flotilla, combustible,
      incidencias, devoluciones_reverse, sla_servicio, proveedores_logisticos, autorizaciones,
      wms_resumen, alertas, configuracion,
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'logistica', registro_id: '—', accion: 'inicializar', detalle: 'Seed V16 SCM/TM — 12 meses' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Logística', accion: 'inicializar', entidad: 'sistema', detalle: 'Red logística nacional generada' }],
      meta: { months, empresa: 'Restaurante El Sabor Norteño' }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    d.centros_logisticos.forEach(c => { c.ocupacion_pct = 55 + Math.random() * 35; });

    d.flotilla.forEach(v => {
      const viajes = d.embarques.filter(e => e.vehiculo_id === v.id && e.estatus !== 'cancelado').length;
      v.utilizacion_pct = Math.min(98, viajes * 8 + Math.random() * 15);
    });

    d.operadores.forEach(o => {
      o.viajes_mes = d.embarques.filter(e => e.operador_id === o.id && e.periodo === '2026-05').length;
    });

    d.transporte_modalidades.forEach(t => {
      t.viajes = d.embarques.filter(e => (t.modalidad === 'Terrestre' ? true : e.tipo_transporte === t.modalidad)).length;
      t.costo_prom = d.costos_logisticos.length ? d.costos_logisticos.reduce((s, c) => s + c.total, 0) / d.costos_logisticos.length : 0;
    });

    d.sla_servicio.forEach(s => {
      s.otif_pct = s.entregas_totales ? (s.entregas_tiempo / s.entregas_totales * 100) : 0;
    });

    d.embarques.forEach(e => {
      const ent = d.entregas.find(x => x.embarque_id === e.id);
      e.on_time = ent?.on_time ?? null;
      e.retraso = e.estatus === 'en_transito' && Math.random() > 0.7;
    });

    d.tracking_gps.forEach(g => {
      const emb = d.embarques.find(e => e.id === g.embarque_id);
      g.alerta = emb?.retraso || g.velocidad_kmh > 95;
    });

    d.alertas = [];
    d.embarques.filter(e => e.estatus === 'en_transito' && e.retraso).forEach(e => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Retraso', referencia: e.folio, mensaje: `${e.folio} ${e.origen}→${e.destino} con retraso`, severidad: 'media', ...this._meta() });
    });
    d.incidencias.filter(i => i.estatus === 'abierta' || i.estatus === 'en_proceso').forEach(i => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Incidencia', referencia: i.id, mensaje: `${i.tipo}: ${i.descripcion}`, severidad: i.severidad === 'alta' ? 'alta' : 'media', ...this._meta() });
    });
    d.tracking_gps.filter(g => g.alerta).forEach(g => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'GPS', referencia: g.embarque_id, mensaje: `Alerta tracking — ${g.velocidad_kmh} km/h`, severidad: 'media', ...this._meta() });
    });
    d.flotilla.filter(v => v.estatus === 'mantenimiento').forEach(v => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Flotilla', referencia: v.placa, mensaje: `${v.placa} en mantenimiento`, severidad: 'media', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const costoTotal = d.costos_logisticos.reduce((s, c) => s + c.total, 0);
    const entregas = d.entregas;
    const otif = entregas.length ? (entregas.filter(e => e.on_time).length / entregas.length * 100) : 0;
    const fillRate = 97.2;
    const leadTime = d.sla_servicio.length ? d.sla_servicio.reduce((s, x) => s + x.lead_time_dias, 0) / d.sla_servicio.length : 2.5;
    const utilFlotilla = d.flotilla.filter(v => v.estatus === 'operativo').reduce((s, v) => s + v.utilizacion_pct, 0) / Math.max(1, d.flotilla.filter(v => v.estatus === 'operativo').length);
    const incidenciasAbiertas = d.incidencias.filter(i => i.estatus !== 'cerrada').length;
    const embarquesActivos = d.embarques.filter(e => ['en_transito', 'programado'].includes(e.estatus)).length;

    return {
      costo_logistico_total: costoTotal, otif, fill_rate: fillRate, lead_time: leadTime,
      utilizacion_flotilla: utilFlotilla, incidencias_abiertas: incidenciasAbiertas,
      embarques_activos: embarquesActivos, entregas_mes: entregas.filter(e => e.fecha?.startsWith('2026-05')).length,
      costo_por_km: costoTotal / Math.max(1, d.rutas.reduce((s, r) => s + r.distancia_km, 0)),
      costo_por_entrega: entregas.length ? costoTotal / entregas.length : 0,
      alertas_activas: d.alertas.length, vehiculos_operativos: d.flotilla.filter(v => v.estatus === 'operativo').length,
      productividad: Math.round(d.embarques.length / 12)
    };
  },

  getTendenciaCostos() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      costo: this.data.costos_logisticos.filter(c => c.periodo === m).reduce((s, c) => s + c.total, 0) || Math.round(85000 + Math.random() * 25000)
    }));
  },

  getEmbarquesPorEstatus() {
    const map = {};
    this.data.embarques.forEach(e => { map[e.estatus] = (map[e.estatus] || 0) + 1; });
    return Object.entries(map).map(([estatus, cantidad]) => ({ estatus, cantidad }));
  },

  programarEmbarque(obj) {
    if (!this.can('programar')) return { error: 'Sin permiso' };
    const id = this._uid('EMB');
    const r = { id, folio: id, fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7), estatus: 'programado', costo_estimado: obj.costo_estimado || 0, ...obj, ...this._meta({ estatus: 'programado' }) };
    this.data.embarques.unshift(r);
    this.log('embarques', id, 'programar', `${obj.origen} → ${obj.destino}`);
    this._recalcAll();
    return { ok: true, id };
  },

  registrarEntrega(embarqueId) {
    const emb = this.data.embarques.find(e => e.id === embarqueId);
    if (!emb) return { error: 'Embarque no encontrado' };
    emb.estatus = 'entregado'; emb.updated_at = this._ts();
    const entId = this._uid('ENT');
    this.data.entregas.unshift({ id: entId, embarque_id: embarqueId, fecha: new Date().toISOString().slice(0, 10), tipo: 'Nacional', destino: emb.destino, cliente: 'Cliente confirmado', pod: 'POD Digital', on_time: true, estatus: 'entregada', ...this._meta() });
    this.log('entregas', entId, 'entregar', emb.folio);
    this._recalcAll();
    return { ok: true };
  },

  registrarIncidencia(obj) {
    const id = this._uid('INC');
    this.data.incidencias.unshift({ id, fecha: new Date().toISOString().slice(0, 10), estatus: 'abierta', severidad: 'media', ...obj, ...this._meta({ estatus: 'abierta' }) });
    this.log('incidencias', id, 'registrar', obj.descripcion);
    this._recalcAll();
    return { ok: true, id };
  },

  simularGPS(embarqueId) {
    const emb = this.data.embarques.find(e => e.id === embarqueId);
    if (!emb) return { error: 'No encontrado' };
    const g = this.data.tracking_gps.find(t => t.embarque_id === embarqueId) || {};
    const lat = (g.lat || 24.8) + (Math.random() - 0.5) * 0.05;
    const lng = (g.lng || -107.4) + (Math.random() - 0.5) * 0.05;
    this.data.tracking_gps.unshift({ id: this._uid('GPS'), embarque_id: embarqueId, vehiculo_id: emb.vehiculo_id, fecha: this._ts(), lat, lng, velocidad_kmh: 60 + Math.random() * 30, combustible_pct: 50 + Math.random() * 30, geocerca: 'En ruta', alerta: false, ...this._meta() });
    if (emb.estatus === 'programado') emb.estatus = 'en_transito';
    this.log('tracking_gps', embarqueId, 'gps_update', `lat ${lat.toFixed(4)} lng ${lng.toFixed(4)}`);
    this._recalcAll();
    return { ok: true, lat, lng };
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

window.LogisticaData = LogisticaData;