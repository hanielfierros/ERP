/**
 * TRANSPORTE DATA V17 — ERP Eben Ezer Aviation
 * Fleet & Transportation Management · El Sabor Norteño · Jun 2025 – May 2026
 */
const TransporteData = {
  STORAGE_KEY: 'eea-transporte-v17',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-TR-001', nombre: 'Ing. Patricia Morales', rol: 'supervisor', ip: '192.168.1.82', sesion: 'SES-TR-' + Date.now() },

  ROLES: {
    operador: { label: 'Operador de Flota', permisos: ['programar', 'rastrear', 'ver', 'exportar'] },
    supervisor: { label: 'Supervisor de Transporte', permisos: ['programar', 'asignar', 'rastrear', 'aprobar_bajo', 'ver', 'exportar'] },
    gerente: { label: 'Gerente de Operaciones', permisos: ['programar', 'asignar', 'aprobar', 'autorizar', 'configurar', 'ver', 'exportar'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar', 'auditar'] }
  },

  MENUS: [
    { id: 'dashboard', label: 'Dashboard de Transporte', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'flota', label: 'Flota Vehicular', icon: 'truck', group: 'Flota' },
    { id: 'conductores', label: 'Conductores y Operadores', icon: 'user-check', group: 'Flota' },
    { id: 'viajes', label: 'Programación de Viajes', icon: 'calendar-clock', group: 'Operaciones' },
    { id: 'rutas', label: 'Gestión de Rutas', icon: 'route', group: 'Operaciones' },
    { id: 'personal', label: 'Transporte de Personal', icon: 'users', group: 'Operaciones' },
    { id: 'carga', label: 'Transporte de Carga', icon: 'package', group: 'Operaciones' },
    { id: 'entregas', label: 'Entregas y Distribución', icon: 'package-check', group: 'Distribución' },
    { id: 'recolecciones', label: 'Recolecciones', icon: 'package-minus', group: 'Distribución' },
    { id: 'gps', label: 'Monitoreo GPS', icon: 'map-pin', group: 'Tracking' },
    { id: 'combustible', label: 'Control de Combustible', icon: 'fuel', group: 'Costos' },
    { id: 'mantenimiento', label: 'Mantenimiento Vehicular', icon: 'wrench', group: 'Flota' },
    { id: 'neumaticos', label: 'Neumáticos y Llantas', icon: 'circle-dot', group: 'Flota' },
    { id: 'documental', label: 'Control Documental', icon: 'file-badge', group: 'Cumplimiento' },
    { id: 'seguridad', label: 'Seguridad Operacional', icon: 'shield-alert', group: 'Cumplimiento' },
    { id: 'costos', label: 'Costos de Transporte', icon: 'wallet', group: 'Finanzas' },
    { id: 'facturacion', label: 'Facturación del Transporte', icon: 'receipt', group: 'Finanzas' },
    { id: 'por-proyecto', label: 'Transporte por Proyecto', icon: 'folder-kanban', group: 'Proyectos' },
    { id: 'internacional', label: 'Transporte Internacional', icon: 'globe', group: 'Internacional' },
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
    this.data = saved || window.ERPData?.modulos?.transporte || this._generateSeed();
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Transporte', accion, entidad, detalle });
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

    const flota = [
      { id: 'VEH-001', placa: 'ABC-12-34', tipo: 'Tractocamión', marca: 'Freightliner', modelo: 'Cascadia 2022', capacidad_kg: 25000, km_odometro: 185000, rendimiento_km_l: 4.2, estatus: 'operativo', utilizacion_pct: 0, asignado_a: null, ...this._meta() },
      { id: 'VEH-002', placa: 'DEF-56-78', tipo: 'Camión 3.5T', marca: 'Isuzu', modelo: 'ELF 2023', capacidad_kg: 3500, km_odometro: 42000, rendimiento_km_l: 6.8, estatus: 'operativo', utilizacion_pct: 0, asignado_a: null, ...this._meta() },
      { id: 'VEH-003', placa: 'GHI-90-12', tipo: 'Camión Refrigerado', marca: 'Hino', modelo: '500 2021', capacidad_kg: 8000, km_odometro: 98000, rendimiento_km_l: 5.1, estatus: 'operativo', utilizacion_pct: 0, asignado_a: null, ...this._meta() },
      { id: 'VEH-004', placa: 'JKL-34-56', tipo: 'Van Última Milla', marca: 'Nissan', modelo: 'Urvan 2024', capacidad_kg: 1200, km_odometro: 15000, rendimiento_km_l: 9.2, estatus: 'operativo', utilizacion_pct: 0, asignado_a: null, ...this._meta() },
      { id: 'VEH-005', placa: 'MNO-78-90', tipo: 'Motocicleta Reparto', marca: 'Italika', modelo: 'DM 2023', capacidad_kg: 80, km_odometro: 8500, rendimiento_km_l: 35, estatus: 'operativo', utilizacion_pct: 0, asignado_a: null, ...this._meta() },
      { id: 'VEH-006', placa: 'PQR-11-22', tipo: 'Tractocamión', marca: 'Kenworth', modelo: 'T680 2020', capacidad_kg: 28000, km_odometro: 320000, rendimiento_km_l: 3.9, estatus: 'mantenimiento', utilizacion_pct: 0, asignado_a: null, ...this._meta({ estatus: 'mantenimiento' }) },
      { id: 'VEH-007', placa: 'STU-33-44', tipo: 'Autobús Personal', marca: 'Mercedes', modelo: 'Sprinter 2023', capacidad_kg: 0, pasajeros: 20, km_odometro: 28000, rendimiento_km_l: 7.5, estatus: 'operativo', utilizacion_pct: 0, asignado_a: null, ...this._meta() },
      { id: 'VEH-008', placa: 'VWX-55-66', tipo: 'Plataforma', marca: 'International', modelo: 'HX 2021', capacidad_kg: 22000, km_odometro: 145000, rendimiento_km_l: 4.0, estatus: 'operativo', utilizacion_pct: 0, asignado_a: null, ...this._meta() }
    ];

    const conductores = [
      { id: 'CON-001', nombre: 'Juan Pérez García', licencia: 'Federal A', vigencia: '2027-03-15', certificaciones: 'HAZMAT, Defensiva', calificacion: 4.8, viajes_mes: 0, incidencias: 0, disponible: true, ...this._meta() },
      { id: 'CON-002', nombre: 'Miguel Ángel Soto', licencia: 'Federal B', vigencia: '2026-11-20', certificaciones: 'Refrigerados', calificacion: 4.5, viajes_mes: 0, incidencias: 1, disponible: true, ...this._meta() },
      { id: 'CON-003', nombre: 'Carlos Hernández', licencia: 'Estatal C', vigencia: '2026-08-10', certificaciones: 'Última Milla', calificacion: 4.2, viajes_mes: 0, incidencias: 2, disponible: false, ...this._meta() },
      { id: 'CON-004', nombre: 'Roberto Díaz', licencia: 'Federal A', vigencia: '2027-01-05', certificaciones: 'Internacional', calificacion: 4.9, viajes_mes: 0, incidencias: 0, disponible: true, ...this._meta() },
      { id: 'CON-005', nombre: 'Laura Martínez', licencia: 'Federal B', vigencia: '2026-06-28', certificaciones: 'Personal, Defensiva', calificacion: 4.7, viajes_mes: 0, incidencias: 0, disponible: true, ...this._meta() }
    ];

    const ciudades = [
      { origen: 'Culiacán', destino: 'Mazatlán', km: 220, tipo: 'Regional' },
      { origen: 'Culiacán', destino: 'Los Mochis', km: 195, tipo: 'Regional' },
      { origen: 'Culiacán', destino: 'Monterrey', km: 1150, tipo: 'Nacional' },
      { origen: 'Culiacán', destino: 'CDMX', km: 1280, tipo: 'Nacional' },
      { origen: 'Culiacán', destino: 'Guadalajara', km: 780, tipo: 'Nacional' },
      { origen: 'Laredo', destino: 'Culiacán', km: 1050, tipo: 'Internacional' },
      { origen: 'Culiacán', destino: 'Hermosillo', km: 480, tipo: 'Nacional' },
      { origen: 'Culiacán', destino: 'Tijuana', km: 1680, tipo: 'Nacional' }
    ];

    const rutas = [];
    const solicitudes = [];
    const viajes = [];
    const ordenes_carga = [];
    const entregas = [];
    const recolecciones = [];
    const tracking_gps = [];
    const cargas_combustible = [];
    const costos_transporte = [];
    const facturas = [];
    let rutN = 1, solN = 1, viaN = 1, ordN = 1, entN = 1, recN = 1, gpsN = 1, fuelN = 1;

    months.forEach((m, mi) => {
      ciudades.forEach((c, ci) => {
        if (ci > 3 && mi % 2 !== 0) return;
        const rutId = `RUT-TR-${String(rutN++).padStart(4, '0')}`;
        const estRut = mi < 10 ? 'completada' : (mi === 10 ? 'activa' : 'programada');
        rutas.push({
          id: rutId, codigo: rutId, fecha: m + '-05', periodo: m, origen: c.origen, destino: c.destino,
          distancia_km: c.km, tipo: c.tipo, puntos_entrega: 2 + (ci % 4), tiempo_est_hrs: Math.round(c.km / 65),
          optimizada: true, estatus: estRut, ...this._meta({ estatus: estRut })
        });

        const solId = `SOL-${String(solN++).padStart(4, '0')}`;
        solicitudes.push({
          id: solId, folio: solId, fecha: m + '-03', periodo: m, tipo: ci % 3 === 0 ? 'Personal' : 'Carga',
          origen: c.origen, destino: c.destino, solicitante: 'Almacén / Logística V16', prioridad: ci % 4 === 0 ? 'alta' : 'normal',
          estatus: mi < 9 ? 'atendida' : 'pendiente', ...this._meta({ estatus: mi < 9 ? 'atendida' : 'pendiente' })
        });

        const viaId = `VIA-${String(viaN++).padStart(4, '0')}`;
        const estVia = mi < 8 ? 'finalizado' : (mi === 8 ? 'activo' : (mi === 9 ? 'programado' : (mi === 10 ? 'activo' : 'programado')));
        const veh = flota[ci % 5];
        const con = conductores[ci % 4];
        const costoViaje = Math.round(c.km * 32 + Math.random() * 4000);
        viajes.push({
          id: viaId, folio: viaId, solicitud_id: solId, ruta_id: rutId, fecha: m + '-06', periodo: m,
          origen: c.origen, destino: c.destino, vehiculo_id: veh.id, conductor_id: con.id,
          distancia_km: c.km, peso_kg: Math.round(500 + Math.random() * 3500), pasajeros: ci % 3 === 0 ? 8 + (ci % 5) : 0,
          costo_estimado: costoViaje, estatus: estVia, proyecto_id: ci % 2 === 0 ? 'PRY-EVT-2026' : null,
          ...this._meta({ estatus: estVia })
        });

        const ordId = `ORD-${String(ordN++).padStart(4, '0')}`;
        ordenes_carga.push({
          id: ordId, viaje_id: viaId, folio: ordId, fecha: m + '-06', periodo: m,
          mercancia: ['Filete de Res', 'Cerveza Nacional', 'Kit Evento', 'Insumos Cocina', 'Mobiliario'][ci % 5],
          unidad_carga: ci % 2 ? 'Pallet' : 'Bulto', peso_kg: Math.round(400 + Math.random() * 2000),
          volumen_m3: Math.round((2 + Math.random() * 8) * 10) / 10, consolidado: ci % 3 === 0,
          manifiesto: 'MAN-' + ordId, estatus: estVia === 'finalizado' ? 'entregado' : estVia, ...this._meta({ estatus: estVia === 'finalizado' ? 'entregado' : estVia })
        });

        costos_transporte.push({
          id: 'COS-TR-' + viaId, viaje_id: viaId, periodo: m, vehiculo_id: veh.id, conductor_id: con.id,
          combustible: Math.round(costoViaje * 0.38), casetas: Math.round(c.km * 2.8), operador: Math.round(costoViaje * 0.15),
          mantenimiento: Math.round(costoViaje * 0.05), seguro: Math.round(costoViaje * 0.04), otros: Math.round(costoViaje * 0.03),
          ingreso: Math.round(costoViaje * 1.22), total: costoViaje, rentabilidad_pct: 0, ...this._meta()
        });

        if (estVia !== 'programado' || mi >= 9) {
          cargas_combustible.push({
            id: `FUEL-${String(fuelN++).padStart(4, '0')}`, vehiculo_id: veh.id, placa: veh.placa, viaje_id: viaId,
            fecha: m + '-07', periodo: m, litros: Math.round(c.km / (veh.rendimiento_km_l || 5)),
            costo: Math.round(c.km / (veh.rendimiento_km_l || 5) * 24.8), rendimiento_km_l: veh.rendimiento_km_l,
            tarjeta: 'TC-FLT-00' + ((ci % 5) + 1), estacion: ['Pemex Culiacán', 'BP Los Mochis', 'Shell Mazatlán'][ci % 3],
            estatus: 'registrada', ...this._meta()
          });
        }

        if (['activo', 'finalizado'].includes(estVia)) {
          const entId = `ENT-TR-${String(entN++).padStart(4, '0')}`;
          const onTime = mi < 7 || Math.random() > 0.12;
          entregas.push({
            id: entId, viaje_id: viaId, orden_id: ordId, fecha: m + '-08', periodo: m,
            destino: c.destino, cliente: 'Sucursal / Cliente ' + c.destino, tipo: c.tipo === 'Internacional' ? 'Internacional' : 'Nacional',
            pod: onTime ? 'Firma digital + foto' : 'Pendiente', geo_lat: 24.8 + ci * 0.1, geo_lng: -107.4 - ci * 0.2,
            on_time: onTime, parcial: false, estatus: estVia === 'finalizado' ? 'completada' : 'en_ruta',
            ...this._meta({ estatus: estVia === 'finalizado' ? 'completada' : 'en_ruta' })
          });
        }

        if (mi % 2 === 0) {
          const recId = `REC-${String(recN++).padStart(4, '0')}`;
          recolecciones.push({
            id: recId, folio: recId, fecha: m + '-10', periodo: m, origen: c.destino, destino: 'CD-CUL',
            tipo: 'Proveedor', evidencia: mi < 9 ? 'Foto + acta' : 'Pendiente',
            estatus: mi < 8 ? 'completada' : (mi === 8 ? 'activa' : 'programada'), ...this._meta({ estatus: mi < 8 ? 'completada' : (mi === 8 ? 'activa' : 'programada') })
          });
        }

        if (estVia === 'activo' || (estVia === 'finalizado' && mi >= 7)) {
          tracking_gps.push({
            id: `GPS-TR-${String(gpsN++).padStart(4, '0')}`, viaje_id: viaId, vehiculo_id: veh.id,
            fecha: m + '-08T10:30:00', lat: 24.8 + (ci * 0.25) + (mi * 0.015), lng: -107.4 - (ci * 0.4),
            velocidad_kmh: 68 + (ci % 25), combustible_pct: 72 - (ci % 20), geocerca: 'Ruta ' + c.destino,
            detencion_min: ci % 5 === 0 ? 15 : 0, desviacion: false, alerta: false, ...this._meta()
          });
        }

        if (estVia === 'finalizado' && mi % 2 === 0) {
          const facId = `FAC-TR-${viaId}`;
          facturas.push({
            id: facId, folio: facId, viaje_id: viaId, fecha: m + '-12', periodo: m, cliente: 'Cliente ' + c.destino,
            subtotal: Math.round(costoViaje * 1.15), iva: Math.round(costoViaje * 1.15 * 0.16), total: Math.round(costoViaje * 1.15 * 1.16),
            cfdi: 'CFDI-4.0-' + viaId, estatus: mi < 7 ? 'cobrada' : (mi < 9 ? 'emitida' : 'pendiente'),
            ...this._meta({ estatus: mi < 7 ? 'cobrada' : (mi < 9 ? 'emitida' : 'pendiente') })
          });
        }
      });
    });

    const transporte_personal = [
      { id: 'TP-001', ruta: 'Culiacán Centro — Planta', vehiculo_id: 'VEH-007', conductor_id: 'CON-005', horario: '06:00 / 14:00 / 22:00', empleados: 18, asistencia_pct: 94, paradas: 5, incidencias: 0, estatus: 'activa', ...this._meta() },
      { id: 'TP-002', ruta: 'Culiacán — Eventos Sucursales', vehiculo_id: 'VEH-004', conductor_id: 'CON-003', horario: '08:00 — 18:00', empleados: 6, asistencia_pct: 88, paradas: 8, incidencias: 1, estatus: 'activa', ...this._meta() },
      { id: 'TP-003', ruta: 'Turno Nocturno — Bodega', vehiculo_id: 'VEH-002', conductor_id: 'CON-002', horario: '22:00 — 06:00', empleados: 4, asistencia_pct: 96, paradas: 3, incidencias: 0, estatus: 'activa', ...this._meta() }
    ];

    const mantenimiento = [
      { id: 'MNT-TR-001', vehiculo_id: 'VEH-006', tipo: 'Preventivo', taller: 'Taller Kenworth Culiacán', fecha: '2026-05-10', km: 320000, costo: 38500, refacciones: 'Filtros, aceite, frenos', garantia: true, estatus: 'en_proceso', ...this._meta({ estatus: 'en_proceso' }) },
      { id: 'MNT-TR-002', vehiculo_id: 'VEH-001', tipo: 'Correctivo', taller: 'Diesel Service Pacífico', fecha: '2026-03-22', km: 182000, costo: 22400, refacciones: 'Turbo, sensores', garantia: false, estatus: 'completado', ...this._meta() },
      { id: 'MNT-TR-003', vehiculo_id: 'VEH-003', tipo: 'Preventivo', taller: 'Hino Refrigerados MX', fecha: '2026-01-15', km: 95000, costo: 15800, refacciones: 'Compresor, correas', garantia: true, estatus: 'completado', ...this._meta() }
    ];

    const neumaticos = [
      { id: 'LL-001', serie: 'MCH-884521', marca: 'Michelin', medida: '295/80R22.5', vehiculo_id: 'VEH-001', posicion: 'Eje 1 Izq', desgaste_pct: 35, instalacion: '2025-08-10', estatus: 'instalada', ...this._meta() },
      { id: 'LL-002', serie: 'BRI-772340', marca: 'Bridgestone', medida: '11R22.5', vehiculo_id: 'VEH-006', posicion: 'Eje 2 Der', desgaste_pct: 78, instalacion: '2024-11-05', estatus: 'reemplazo_pendiente', ...this._meta({ estatus: 'reemplazo_pendiente' }) },
      { id: 'LL-003', serie: 'GOO-991203', marca: 'Goodyear', medida: '215/75R16', vehiculo_id: 'VEH-004', posicion: 'Trasera', desgaste_pct: 22, instalacion: '2025-12-01', estatus: 'instalada', ...this._meta() },
      { id: 'LL-004', serie: 'INV-LL-042', marca: 'Continental', medida: '295/80R22.5', vehiculo_id: null, posicion: 'Almacén', desgaste_pct: 0, instalacion: null, estatus: 'inventario', ...this._meta({ estatus: 'inventario' }) }
    ];

    const documental = [
      { id: 'DOC-001', vehiculo_id: 'VEH-001', tipo: 'Tarjeta Circulación', folio: 'TC-2024-8834', vigencia: '2026-12-31', dias_vencimiento: 0, estatus: 'vigente', ...this._meta() },
      { id: 'DOC-002', vehiculo_id: 'VEH-002', tipo: 'Seguro', folio: 'POL-GNP-44521', vigencia: '2026-07-15', dias_vencimiento: 0, estatus: 'vigente', ...this._meta() },
      { id: 'DOC-003', vehiculo_id: 'VEH-003', tipo: 'Verificación', folio: 'VER-SIN-2025', vigencia: '2026-06-30', dias_vencimiento: 0, estatus: 'vigente', ...this._meta() },
      { id: 'DOC-004', conductor_id: 'CON-003', tipo: 'Licencia', folio: 'LIC-CH-8821', vigencia: '2026-08-10', dias_vencimiento: 0, estatus: 'vigente', ...this._meta() },
      { id: 'DOC-005', vehiculo_id: 'VEH-005', tipo: 'Permiso SCT', folio: 'SCT-2025-991', vigencia: '2026-05-25', dias_vencimiento: 0, estatus: 'por_vencer', ...this._meta({ estatus: 'por_vencer' }) },
      { id: 'DOC-006', vehiculo_id: 'VEH-008', tipo: 'Certificado HAZMAT', folio: 'HAZ-2024-112', vigencia: '2026-04-01', dias_vencimiento: 0, estatus: 'vencido', ...this._meta({ estatus: 'vencido' }) }
    ];

    const seguridad = [
      { id: 'SEG-001', fecha: '2025-09-12', tipo: 'Incidente', vehiculo_id: 'VEH-002', conductor_id: 'CON-002', descripcion: 'Rayón menor en estacionamiento cliente', severidad: 'baja', riesgo: 'Bajo', accion_correctiva: 'Capacitación estacionamiento', estatus: 'cerrado', ...this._meta() },
      { id: 'SEG-002', fecha: '2026-02-18', tipo: 'Accidente', vehiculo_id: 'VEH-001', conductor_id: 'CON-001', descripcion: 'Colisión menor en caseta — sin lesionados', severidad: 'media', riesgo: 'Medio', accion_correctiva: 'Revisión protocolo casetas', estatus: 'en_seguimiento', ...this._meta({ estatus: 'en_seguimiento' }) },
      { id: 'SEG-003', fecha: '2026-05-08', tipo: 'Reporte Seguridad', vehiculo_id: 'VEH-004', conductor_id: 'CON-003', descripcion: 'Exceso velocidad zona urbana — alerta GPS', severidad: 'media', riesgo: 'Medio', accion_correctiva: 'Amonestación + curso', estatus: 'abierto', ...this._meta({ estatus: 'abierto' }) }
    ];

    const transporte_proyecto = [
      { id: 'TPR-001', proyecto_id: 'PRY-EVT-2026', nombre: 'Expansión Sucursales 2026', vehiculos: 3, conductores: 2, entregas: 24, costo_total: 485000, ingreso: 612000, rentabilidad_pct: 0, estatus: 'activo', ...this._meta() },
      { id: 'TPR-002', proyecto_id: 'PRY-CAT-2025', nombre: 'Catering Eventos Corporativos', vehiculos: 2, conductores: 2, entregas: 18, costo_total: 198000, ingreso: 245000, rentabilidad_pct: 0, estatus: 'activo', ...this._meta() },
      { id: 'TPR-003', proyecto_id: 'PRY-INT-2026', nombre: 'Importación Equipamiento USA', vehiculos: 1, conductores: 1, entregas: 6, costo_total: 320000, ingreso: 385000, rentabilidad_pct: 0, estatus: 'activo', ...this._meta() }
    ];

    const internacional = [
      { id: 'INT-TR-001', tipo: 'Importación', pais: 'USA', frontera: 'Laredo-Nuevo Laredo', pedimento: 'PED-2026-TR-001', incoterm: 'FOB', permiso: 'SCT Internacional', aduana: 'Aduana Nuevo Laredo', estatus: 'en_transito', ...this._meta({ estatus: 'en_transito' }) },
      { id: 'INT-TR-002', tipo: 'Exportación', pais: 'USA', frontera: 'Tijuana-San Diego', pedimento: 'PED-2026-TR-002', incoterm: 'CIF', permiso: 'Carta Porte Internacional', aduana: 'Aduana Tijuana', estatus: 'liberado', ...this._meta() },
      { id: 'INT-TR-003', tipo: 'Importación', pais: 'USA', frontera: 'Nogales', pedimento: 'PED-2026-TR-003', incoterm: 'DDP', permiso: 'Permiso USDA', aduana: 'Aduana Nogales', estatus: 'en_aduana', ...this._meta({ estatus: 'en_aduana' }) }
    ];

    const evaluaciones_conductor = conductores.map((c, i) => ({
      id: 'EVC-' + c.id, conductor_id: c.id, fecha: '2026-04-15', tipo: 'Evaluación Trimestral',
      puntaje: c.calificacion * 20, capacitacion: ['Manejo Defensivo', 'HAZMAT', 'GPS y Telemetría'][i % 3],
      estatus: 'completada', ...this._meta()
    }));

    const autorizaciones = [
      { id: 'AUT-TR-001', tipo: 'Viaje Especial', referencia: 'VIA-0048', solicitante: 'Ing. Patricia Morales', monto: 52000, nivel: 2, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-TR-002', tipo: 'Mantenimiento Mayor', referencia: 'MNT-TR-001', solicitante: 'Operador Flota', monto: 38500, nivel: 1, estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'AUT-TR-003', tipo: 'Gasto Combustible', referencia: 'FUEL-0120', solicitante: 'Supervisor Transporte', monto: 8500, nivel: 1, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    ];

    const geocercas = [
      { id: 'GEO-001', nombre: 'CD Culiacán', tipo: 'Centro Distribución', radio_km: 5, activa: true, ...this._meta() },
      { id: 'GEO-002', nombre: 'Ruta Mazatlán', tipo: 'Corredor', radio_km: 15, activa: true, ...this._meta() },
      { id: 'GEO-003', nombre: 'Zona Restringida Urbana', tipo: 'Velocidad Máx 60', radio_km: 3, activa: true, ...this._meta() }
    ];

    const tarifarios = [
      { id: 'TAR-001', concepto: 'Flete Regional', unidad: 'por km', tarifa: 32, vigente: true, ...this._meta() },
      { id: 'TAR-002', concepto: 'Última Milla', unidad: 'por entrega', tarifa: 450, vigente: true, ...this._meta() },
      { id: 'TAR-003', concepto: 'Refrigerado', unidad: 'por km', tarifa: 42, vigente: true, ...this._meta() },
      { id: 'TAR-004', concepto: 'Internacional', unidad: 'por viaje', tarifa: 85000, vigente: true, ...this._meta() }
    ];

    const alertas = [];
    const configuracion = {
      id: 'CFG-TR-001', moneda_base: 'MXN', tarifario_km: 32, rendimiento_min_km_l: 3.5,
      limite_autorizacion_nivel1: 15000, limite_autorizacion_nivel2: 50000,
      geocercas_activas: 12, velocidad_max_urbana: 60, velocidad_max_carretera: 90,
      tipos_vehiculo: ['Tractocamión', 'Camión 3.5T', 'Camión Refrigerado', 'Van Última Milla', 'Motocicleta', 'Autobús Personal', 'Plataforma'],
      tipos_carga: ['Refrigerada', 'Seca', 'HAZMAT', 'Personal', 'Consolidada'],
      combustibles: ['Diesel UBA', 'Magna', 'Premium'],
      integraciones: { logistica: true, almacenes: true, inventarios: true, compras: true, proyectos: true, facturacion: true, gps: true, bi: true },
      ...this._meta()
    };

    return {
      flota, conductores, rutas, solicitudes, viajes, transporte_personal, ordenes_carga,
      entregas, recolecciones, tracking_gps, cargas_combustible, mantenimiento, neumaticos,
      documental, seguridad, costos_transporte, facturas, transporte_proyecto, internacional,
      evaluaciones_conductor, autorizaciones, geocercas, tarifarios, alertas, configuracion,
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'transporte', registro_id: '—', accion: 'inicializar', detalle: 'Seed V17 Fleet & TM — 12 meses' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Transporte', accion: 'inicializar', entidad: 'sistema', detalle: 'Flota nacional e internacional generada' }],
      meta: { months, empresa: 'Restaurante El Sabor Norteño', version: 'V17' }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    const activos = d.viajes.filter(v => v.estatus === 'activo');
    const prog = d.viajes.filter(v => v.estatus === 'programado');

    d.flota.forEach(v => {
      const viajesV = d.viajes.filter(x => x.vehiculo_id === v.id && x.estatus !== 'cancelado');
      v.utilizacion_pct = Math.min(98, viajesV.length * 6 + (v.estatus === 'operativo' ? Math.random() * 12 : 0));
      const viajeAct = activos.find(x => x.vehiculo_id === v.id);
      v.asignado_a = viajeAct?.folio || null;
      if (v.estatus === 'mantenimiento') v.utilizacion_pct = 0;
    });

    d.conductores.forEach(c => {
      c.viajes_mes = d.viajes.filter(v => v.conductor_id === c.id && v.periodo === '2026-05').length;
      const viajeAct = activos.find(v => v.conductor_id === c.id);
      c.disponible = !viajeAct && c.estatus !== 'inactivo';
      c.incidencias = d.seguridad.filter(s => s.conductor_id === c.id && s.estatus !== 'cerrado').length;
    });

    d.costos_transporte.forEach(c => {
      c.rentabilidad_pct = c.ingreso ? ((c.ingreso - c.total) / c.ingreso * 100) : 0;
    });

    d.transporte_proyecto.forEach(p => {
      const costos = d.costos_transporte.filter(c => {
        const via = d.viajes.find(v => v.id === c.viaje_id);
        return via?.proyecto_id === p.proyecto_id;
      });
      if (costos.length) {
        p.costo_total = costos.reduce((s, c) => s + c.total, 0);
        p.ingreso = costos.reduce((s, c) => s + c.ingreso, 0);
      }
      p.rentabilidad_pct = p.ingreso ? ((p.ingreso - p.costo_total) / p.ingreso * 100) : 0;
      p.entregas = d.entregas.filter(e => {
        const via = d.viajes.find(v => v.id === e.viaje_id);
        return via?.proyecto_id === p.proyecto_id;
      }).length;
    });

    const hoy = new Date('2026-06-19');
    d.documental.forEach(doc => {
      const vig = new Date(doc.vigencia);
      const dias = Math.ceil((vig - hoy) / 86400000);
      doc.dias_vencimiento = dias;
      if (dias < 0) doc.estatus = 'vencido';
      else if (dias <= 30) doc.estatus = 'por_vencer';
      else doc.estatus = 'vigente';
    });

    d.viajes.forEach(v => {
      const ent = d.entregas.find(e => e.viaje_id === v.id);
      v.on_time = ent?.on_time ?? null;
      v.retraso = v.estatus === 'activo' && Math.random() > 0.75;
    });

    d.tracking_gps.forEach(g => {
      const via = d.viajes.find(v => v.id === g.viaje_id);
      g.alerta = via?.retraso || g.velocidad_kmh > 95 || g.desviacion;
      g.desviacion = g.velocidad_kmh > 100 && Math.random() > 0.85;
    });

    d.cargas_combustible.forEach(f => {
      const veh = d.flota.find(v => v.id === f.vehiculo_id);
      if (veh && f.rendimiento_km_l < veh.rendimiento_km_l * 0.75) f.alerta_rendimiento = true;
    });

    d.alertas = [];
    d.viajes.filter(v => v.estatus === 'activo' && v.retraso).forEach(v => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Retraso', referencia: v.folio, mensaje: `${v.folio} ${v.origen}→${v.destino} con retraso`, severidad: 'media', ...this._meta() });
    });
    d.documental.filter(doc => doc.estatus === 'vencido' || doc.estatus === 'por_vencer').forEach(doc => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Documental', referencia: doc.folio, mensaje: `${doc.tipo} ${doc.estatus} — ${doc.dias_vencimiento} días`, severidad: doc.estatus === 'vencido' ? 'alta' : 'media', ...this._meta() });
    });
    d.tracking_gps.filter(g => g.alerta).forEach(g => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'GPS', referencia: g.viaje_id, mensaje: `Alerta tracking ${g.velocidad_kmh} km/h — ${g.geocerca}`, severidad: g.velocidad_kmh > 100 ? 'alta' : 'media', ...this._meta() });
    });
    d.flota.filter(v => v.estatus === 'mantenimiento').forEach(v => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Flota', referencia: v.placa, mensaje: `${v.placa} en mantenimiento — no disponible`, severidad: 'media', ...this._meta() });
    });
    d.cargas_combustible.filter(f => f.alerta_rendimiento).forEach(f => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Combustible', referencia: f.id, mensaje: `Rendimiento bajo ${f.placa} — ${f.rendimiento_km_l} km/l`, severidad: 'media', ...this._meta() });
    });
    d.seguridad.filter(s => s.estatus === 'abierto' || s.estatus === 'en_seguimiento').forEach(s => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Seguridad', referencia: s.id, mensaje: `${s.tipo}: ${s.descripcion}`, severidad: s.severidad === 'alta' ? 'alta' : 'media', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const costoTotal = d.costos_transporte.reduce((s, c) => s + c.total, 0);
    const ingresoTotal = d.costos_transporte.reduce((s, c) => s + c.ingreso, 0);
    const entregas = d.entregas;
    const cumplimiento = entregas.length ? (entregas.filter(e => e.on_time).length / entregas.length * 100) : 0;
    const kmTotal = d.viajes.reduce((s, v) => s + (v.distancia_km || 0), 0);
    const utilFlotilla = d.flota.filter(v => v.estatus === 'operativo').reduce((s, v) => s + v.utilizacion_pct, 0) / Math.max(1, d.flota.filter(v => v.estatus === 'operativo').length);
    const dispFlotilla = d.flota.filter(v => v.estatus === 'operativo' && !v.asignado_a).length / Math.max(1, d.flota.filter(v => v.estatus === 'operativo').length) * 100;
    const combustibleTotal = d.cargas_combustible.reduce((s, c) => s + c.litros, 0);
    const accidentes = d.seguridad.filter(s => s.tipo === 'Accidente').length;
    const viajesActivos = d.viajes.filter(v => v.estatus === 'activo').length;
    const rentabilidad = ingresoTotal ? ((ingresoTotal - costoTotal) / ingresoTotal * 100) : 0;

    return {
      utilizacion_flota: utilFlotilla, cumplimiento_entregas: cumplimiento, costo_por_km: costoTotal / Math.max(1, kmTotal),
      consumo_combustible: combustibleTotal, disponibilidad_flota: dispFlotilla, accidentabilidad: accidentes,
      rentabilidad, costo_total: costoTotal, ingreso_total: ingresoTotal, viajes_activos: viajesActivos,
      entregas_mes: entregas.filter(e => e.periodo === '2026-05').length, alertas_activas: d.alertas.length,
      vehiculos_operativos: d.flota.filter(v => v.estatus === 'operativo').length,
      conductores_disponibles: d.conductores.filter(c => c.disponible).length
    };
  },

  getTendenciaCostos() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      costo: this.data.costos_transporte.filter(c => c.periodo === m).reduce((s, c) => s + c.total, 0) || Math.round(72000 + Math.random() * 28000),
      ingreso: this.data.costos_transporte.filter(c => c.periodo === m).reduce((s, c) => s + c.ingreso, 0) || Math.round(88000 + Math.random() * 32000)
    }));
  },

  getViajesPorEstatus() {
    const map = {};
    this.data.viajes.forEach(v => { map[v.estatus] = (map[v.estatus] || 0) + 1; });
    return Object.entries(map).map(([estatus, cantidad]) => ({ estatus, cantidad }));
  },

  getConsumoCombustible() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      litros: this.data.cargas_combustible.filter(c => c.periodo === m).reduce((s, c) => s + c.litros, 0) || Math.round(1200 + Math.random() * 800)
    }));
  },

  _vehiculoDisponible(id) {
    const v = this.data.flota.find(x => x.id === id);
    return v && v.estatus === 'operativo' && !this.data.viajes.some(x => x.vehiculo_id === id && x.estatus === 'activo');
  },

  _conductorDisponible(id) {
    const c = this.data.conductores.find(x => x.id === id);
    return c && c.disponible && !this.data.viajes.some(x => x.conductor_id === id && x.estatus === 'activo');
  },

  asignarViaje(obj) {
    if (!this.can('asignar') && !this.can('programar')) return { error: 'Sin permiso' };
    if (!this._vehiculoDisponible(obj.vehiculo_id)) return { error: 'Vehículo no disponible' };
    if (!this._conductorDisponible(obj.conductor_id)) return { error: 'Conductor no disponible' };
    const id = this._uid('VIA');
    const r = {
      id, folio: id, fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7),
      estatus: 'programado', costo_estimado: obj.costo_estimado || 0, distancia_km: obj.distancia_km || 0,
      ...obj, ...this._meta({ estatus: 'programado' })
    };
    this.data.viajes.unshift(r);
    this.log('viajes', id, 'asignar', `${obj.origen} → ${obj.destino}`);
    this._recalcAll();
    return { ok: true, id };
  },

  iniciarViaje(viajeId) {
    const v = this.data.viajes.find(x => x.id === viajeId);
    if (!v) return { error: 'Viaje no encontrado' };
    if (!this._vehiculoDisponible(v.vehiculo_id)) return { error: 'Vehículo no disponible' };
    v.estatus = 'activo'; v.updated_at = this._ts();
    this.log('viajes', viajeId, 'iniciar', v.folio);
    this._recalcAll();
    return { ok: true };
  },

  finalizarViaje(viajeId) {
    const v = this.data.viajes.find(x => x.id === viajeId);
    if (!v) return { error: 'Viaje no encontrado' };
    v.estatus = 'finalizado'; v.updated_at = this._ts();
    const entId = this._uid('ENT-TR');
    this.data.entregas.unshift({
      id: entId, viaje_id: viajeId, fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7),
      destino: v.destino, cliente: 'Cliente confirmado', tipo: 'Nacional', pod: 'POD Digital + Geo',
      on_time: true, parcial: false, estatus: 'completada', geo_lat: 24.8, geo_lng: -107.4, ...this._meta()
    });
    this.log('entregas', entId, 'completar', v.folio);
    this._recalcAll();
    return { ok: true };
  },

  registrarCombustible(obj) {
    if (!this.can('programar')) return { error: 'Sin permiso' };
    const veh = this.data.flota.find(v => v.id === obj.vehiculo_id);
    if (!veh) return { error: 'Vehículo no encontrado' };
    const id = this._uid('FUEL');
    const litros = obj.litros || 0;
    const rend = obj.rendimiento_km_l || veh.rendimiento_km_l;
    this.data.cargas_combustible.unshift({
      id, vehiculo_id: obj.vehiculo_id, placa: veh.placa, fecha: new Date().toISOString().slice(0, 10),
      periodo: new Date().toISOString().slice(0, 7), litros, costo: litros * 24.8, rendimiento_km_l: rend,
      tarjeta: obj.tarjeta || 'TC-FLT-001', estacion: obj.estacion || 'Pemex', viaje_id: obj.viaje_id || null,
      estatus: 'registrada', ...this._meta()
    });
    this.log('combustible', id, 'cargar', `${litros}L — ${veh.placa}`);
    this._recalcAll();
    return { ok: true, id };
  },

  simularGPS(viajeId) {
    const via = this.data.viajes.find(v => v.id === viajeId);
    if (!via) return { error: 'Viaje no encontrado' };
    const g = this.data.tracking_gps.find(t => t.viaje_id === viajeId) || {};
    const lat = (g.lat || 24.8) + (Math.random() - 0.5) * 0.06;
    const lng = (g.lng || -107.4) + (Math.random() - 0.5) * 0.06;
    const vel = 55 + Math.random() * 40;
    this.data.tracking_gps.unshift({
      id: this._uid('GPS-TR'), viaje_id: viajeId, vehiculo_id: via.vehiculo_id, fecha: this._ts(),
      lat, lng, velocidad_kmh: Math.round(vel), combustible_pct: 40 + Math.random() * 45,
      geocerca: 'En ruta ' + via.destino, detencion_min: vel < 5 ? Math.round(Math.random() * 20) : 0,
      desviacion: vel > 100, alerta: vel > 95, ...this._meta()
    });
    if (via.estatus === 'programado') via.estatus = 'activo';
    this.log('tracking_gps', viajeId, 'gps_update', `lat ${lat.toFixed(4)} lng ${lng.toFixed(4)}`);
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
  },

  registrarIncidenciaSeguridad(obj) {
    const id = this._uid('SEG');
    this.data.seguridad.unshift({
      id, fecha: new Date().toISOString().slice(0, 10), estatus: 'abierto', severidad: 'media', riesgo: 'Medio',
      ...obj, ...this._meta({ estatus: 'abierto' })
    });
    this.log('seguridad', id, 'registrar', obj.descripcion);
    this._recalcAll();
    return { ok: true, id };
  }
};

window.TransporteData = TransporteData;