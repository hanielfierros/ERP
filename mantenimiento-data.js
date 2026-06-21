/**
 * MANTENIMIENTO DATA V21 — ERP Eben Ezer Aviation
 * CMMS Industrial · Planta El Sabor Norteño · IndustrialSync · Jun 2025 – May 2026
 */
const MantenimientoData = {
  STORAGE_KEY: 'eea-mantenimiento-v21',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-MT-001', nombre: 'Ing. Roberto Sánchez', rol: 'supervisor', ip: '192.168.1.85', sesion: 'SES-MT-' + Date.now() },

  ROLES: {
    tecnico: { label: 'Técnico de Mantenimiento', permisos: ['ver', 'ejecutar', 'registrar_falla', 'cerrar_ot'] },
    supervisor: { label: 'Supervisor de Mantenimiento', permisos: ['crear', 'editar', 'asignar', 'aprobar_bajo', 'ver', 'exportar', 'programar'] },
    planner: { label: 'Planner CMMS', permisos: ['crear', 'editar', 'programar', 'planificar', 'ver', 'exportar', 'configurar_planes'] },
    gerente_planta: { label: 'Gerente de Planta', permisos: ['crear', 'editar', 'aprobar', 'autorizar', 'configurar', 'ver', 'exportar', 'programar'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar', 'auditar'] }
  },

  TIPOS_MANT: ['preventivo', 'correctivo', 'predictivo', 'emergencia'],
  PRIORIDADES: ['baja', 'media', 'alta', 'critica'],
  AREAS: ['Producción', 'Refrigeración', 'Empaque', 'Utilidades', 'Logística', 'Calidad', 'Seguridad', 'Infraestructura'],
  CATEGORIAS_ACTIVO: ['Producción', 'Refrigeración', 'Empaque', 'Utilidades', 'Transporte', 'Infraestructura', 'Seguridad'],

  ORDEN_ESTADOS: [
    { id: 'pendiente', label: 'Pendiente' },
    { id: 'programada', label: 'Programada' },
    { id: 'en_proceso', label: 'En Proceso' },
    { id: 'en_espera_refaccion', label: 'Espera Refacción' },
    { id: 'completada', label: 'Completada' },
    { id: 'cerrada', label: 'Cerrada' }
  ],

  MENUS: [
    { id: 'dashboard', label: 'Dashboard Mantenimiento', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'activos', label: 'Activos / Equipos', icon: 'cog', group: 'Activos' },
    { id: 'preventivo', label: 'Mantenimiento Preventivo', icon: 'calendar-check', group: 'Planes' },
    { id: 'correctivo', label: 'Mantenimiento Correctivo', icon: 'wrench', group: 'Planes' },
    { id: 'predictivo', label: 'Mantenimiento Predictivo', icon: 'brain-circuit', group: 'Planes' },
    { id: 'ordenes', label: 'Órdenes de Trabajo', icon: 'clipboard-list', group: 'Operación' },
    { id: 'tecnicos', label: 'Técnicos', icon: 'hard-hat', group: 'Recursos' },
    { id: 'refacciones', label: 'Refacciones', icon: 'package', group: 'Recursos' },
    { id: 'talleres', label: 'Talleres', icon: 'factory', group: 'Recursos' },
    { id: 'flota', label: 'Flota Vehicular', icon: 'truck', group: 'Activos' },
    { id: 'infraestructura', label: 'Infraestructura Planta', icon: 'building-2', group: 'Activos' },
    { id: 'equipos-prod', label: 'Equipos de Producción', icon: 'settings-2', group: 'Activos' },
    { id: 'costos', label: 'Costos Mantenimiento', icon: 'wallet', group: 'Finanzas' },
    { id: 'programacion', label: 'Programación', icon: 'calendar-clock', group: 'Operación' },
    { id: 'fallas', label: 'Registro de Fallas', icon: 'triangle-alert', group: 'Operación' },
    { id: 'seguridad', label: 'Seguridad Industrial', icon: 'shield-alert', group: 'Control' },
    { id: 'kpis', label: 'KPI Mantenimiento', icon: 'gauge', group: 'BI' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'ia', label: 'IA Predictiva', icon: 'sparkles', group: 'BI' },
    { id: 'autorizaciones', label: 'Autorizaciones', icon: 'shield-check', group: 'Control' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'cmms', label: 'CMMS Integrado', icon: 'database', group: 'Sistema' },
    { id: 'monitoreo', label: 'Monitoreo IoT', icon: 'radio', group: 'IoT' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.mantenimiento || this._generateSeed();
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

  _nextOrdenEstado(est) {
    const idx = this.ORDEN_ESTADOS.findIndex(s => s.id === est);
    return idx >= 0 && idx < this.ORDEN_ESTADOS.length - 1 ? this.ORDEN_ESTADOS[idx + 1].id : est;
  },

  can(a) { return (this.ROLES[this.CURRENT_USER.rol]?.permisos || []).includes(a); },

  log(entidad, regId, accion, detalle) {
    this.data.bitacora.unshift({ id: this._uid('BIT'), ...this._meta(), usuario: this.CURRENT_USER.nombre, rol: this.CURRENT_USER.rol, ip: this.CURRENT_USER.ip, entidad, registro_id: regId, accion, detalle });
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Mantenimiento', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.categoria && f.categoria !== 'Todos' && r.categoria !== f.categoria && r.area !== f.categoria) return false;
      if (f.tipo && f.tipo !== 'Todos' && r.tipo !== f.tipo && r.tipo_mantenimiento !== f.tipo) return false;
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
    const activos = [];
    const ordenes_trabajo = [];
    const planes_preventivos = [];
    const fallas = [];
    const refacciones = [];
    const tecnicos = [];
    const sensores_iot = [];
    const flota = [];
    const infraestructura = [];
    const costos = [];
    const programacion = [];
    const seguridad = [];
    const ia_insights = [];
    const autorizaciones = [];
    let actN = 1, otN = 1, ppN = 1, flN = 1, refN = 1, cosN = 1, prgN = 1, segN = 1;

    const seedActivos = [
      { nombre: 'Horno Industrial Rotativo H-01', categoria: 'Producción', area: 'Producción', criticidad: 'alta', marca: 'Bühler', horas_op: 12400 },
      { nombre: 'Línea Empaque Automática LE-02', categoria: 'Empaque', area: 'Empaque', criticidad: 'alta', marca: 'Bosch', horas_op: 9800 },
      { nombre: 'Cámara Fría CF-01 (-18°C)', categoria: 'Refrigeración', area: 'Refrigeración', criticidad: 'critica', marca: 'Carrier', horas_op: 18200 },
      { nombre: 'Compresor Ammonia C-01', categoria: 'Refrigeración', area: 'Refrigeración', criticidad: 'critica', marca: 'Grasso', horas_op: 15600 },
      { nombre: 'Montacargas Eléctrico MC-01', categoria: 'Transporte', area: 'Logística', criticidad: 'media', marca: 'Toyota', horas_op: 6200 },
      { nombre: 'Generador Diésel GD-01 (500kVA)', categoria: 'Utilidades', area: 'Utilidades', criticidad: 'alta', marca: 'Cummins', horas_op: 3400 },
      { nombre: 'Bomba Centrífuga Agua BC-01', categoria: 'Utilidades', area: 'Utilidades', criticidad: 'media', marca: 'Grundfos', horas_op: 8900 },
      { nombre: 'Transportador de Banda TB-01', categoria: 'Producción', area: 'Producción', criticidad: 'media', marca: 'Dorner', horas_op: 11200 },
      { nombre: 'Mezcladora Industrial MZ-01', categoria: 'Producción', area: 'Producción', criticidad: 'alta', marca: 'Hobart', horas_op: 7600 },
      { nombre: 'Pasteurizador PT-01', categoria: 'Producción', area: 'Producción', criticidad: 'alta', marca: 'Tetra Pak', horas_op: 5400 },
      { nombre: 'Etiquetadora Automática ET-01', categoria: 'Empaque', area: 'Empaque', criticidad: 'media', marca: 'Krones', horas_op: 8100 },
      { nombre: 'Báscula Industrial BI-01', categoria: 'Calidad', area: 'Calidad', criticidad: 'baja', marca: 'Mettler Toledo', horas_op: 4200 },
      { nombre: 'Sistema HVAC Planta HV-01', categoria: 'Infraestructura', area: 'Infraestructura', criticidad: 'media', marca: 'Trane', horas_op: 14800 },
      { nombre: 'Caldera Vapor CV-01', categoria: 'Utilidades', area: 'Utilidades', criticidad: 'alta', marca: 'Cleaver-Brooks', horas_op: 9200 },
      { nombre: 'Envasadora Vertical EV-01', categoria: 'Empaque', area: 'Empaque', criticidad: 'alta', marca: 'ULMA', horas_op: 6700 },
      { nombre: 'Detector Metales DM-01', categoria: 'Calidad', area: 'Calidad', criticidad: 'alta', marca: 'Fortress', horas_op: 5100 },
      { nombre: 'Torre Enfriamiento TE-01', categoria: 'Utilidades', area: 'Utilidades', criticidad: 'media', marca: 'Baltimore Aircoil', horas_op: 11300 },
      { nombre: 'Sistema CIP Limpieza CIP-01', categoria: 'Producción', area: 'Producción', criticidad: 'alta', marca: 'Alfa Laval', horas_op: 2800 },
      { nombre: 'Compresor Aire CA-02', categoria: 'Utilidades', area: 'Utilidades', criticidad: 'media', marca: 'Atlas Copco', horas_op: 13400 },
      { nombre: 'Selladora Inducción SI-01', categoria: 'Empaque', area: 'Empaque', criticidad: 'media', marca: 'Enercon', horas_op: 3900 },
      { nombre: 'Cámara Congelación CC-01 (-30°C)', categoria: 'Refrigeración', area: 'Refrigeración', criticidad: 'critica', marca: 'Johnson Controls', horas_op: 16800 },
      { nombre: 'Línea Paletizado LP-01', categoria: 'Logística', area: 'Logística', criticidad: 'media', marca: 'Fanuc', horas_op: 7200 },
      { nombre: 'Sistema Incendio SI-PLT', categoria: 'Seguridad', area: 'Seguridad', criticidad: 'alta', marca: 'Tyco', horas_op: 0 },
      { nombre: 'Tablero Eléctrico Principal TEP-01', categoria: 'Infraestructura', area: 'Infraestructura', criticidad: 'critica', marca: 'Schneider', horas_op: 0 },
      { nombre: 'Bomba Dosificadora BD-01', categoria: 'Producción', area: 'Producción', criticidad: 'media', marca: 'Prominent', horas_op: 4600 },
      { nombre: 'Intercambiador Calor IC-01', categoria: 'Producción', area: 'Producción', criticidad: 'alta', marca: 'APV', horas_op: 8300 },
      { nombre: 'Sistema SCADA Planta SC-01', categoria: 'Infraestructura', area: 'Infraestructura', criticidad: 'alta', marca: 'Siemens', horas_op: 0 },
      { nombre: 'Cortadora Industrial CT-01', categoria: 'Producción', area: 'Producción', criticidad: 'media', marca: 'Urschel', horas_op: 5900 },
      { nombre: 'Montacargas Diésel MC-02', categoria: 'Transporte', area: 'Logística', criticidad: 'media', marca: 'Hyster', horas_op: 4800 },
      { nombre: 'Planta Tratamiento PTAR-01', categoria: 'Infraestructura', area: 'Infraestructura', criticidad: 'media', marca: 'Veolia', horas_op: 10200 },
      { nombre: 'Sistema Extracción Humos EH-01', categoria: 'Seguridad', area: 'Seguridad', criticidad: 'alta', marca: 'Camfil', horas_op: 7100 },
      { nombre: 'Empacadora Flow Pack FP-01', categoria: 'Empaque', area: 'Empaque', criticidad: 'alta', marca: 'Ilapak', horas_op: 6400 }
    ];

    seedActivos.forEach((sa, i) => {
      const id = `ACT-${String(actN++).padStart(4, '0')}`;
      const disp = 88 + (i % 12);
      activos.push({
        id, codigo: id, nombre: sa.nombre, categoria: sa.categoria, area: sa.area,
        criticidad: sa.criticidad, marca: sa.marca, modelo: `MDL-${2020 + (i % 5)}`,
        ubicacion: `Planta Culiacán — ${sa.area}`, horas_operacion: sa.horas_op,
        disponibilidad_pct: disp, mtbf_hrs: Math.round(400 + (i * 37) % 600),
        ultimo_mantenimiento: months[Math.max(0, 10 - (i % 4))] + '-15',
        proximo_mantenimiento: months[Math.min(11, 10 + (i % 3))] + '-10',
        estatus: i % 17 === 0 ? 'en_mantenimiento' : (i % 23 === 0 ? 'fuera_servicio' : 'operativo'),
        ...this._meta({ estatus: i % 17 === 0 ? 'en_mantenimiento' : 'operativo' })
      });
      sensores_iot.push({
        id: `IOT-${String(i + 1).padStart(4, '0')}`, activo_id: id, activo: sa.nombre,
        tipo: ['vibracion', 'temperatura', 'presion', 'corriente', 'rpm'][i % 5],
        valor_actual: Math.round(20 + Math.random() * 80), unidad: ['mm/s', '°C', 'bar', 'A', 'rpm'][i % 5],
        umbral_alerta: 75, umbral_critico: 90, ultima_lectura: this._ts(),
        estatus: i % 9 === 0 ? 'alerta' : (i % 13 === 0 ? 'critico' : 'normal'),
        ...this._meta()
      });
    });

    const seedTecnicos = [
      { nombre: 'Roberto Sánchez', especialidad: 'Mecánica Industrial', cert: 'CMMS-L2' },
      { nombre: 'Miguel Ángel Torres', especialidad: 'Refrigeración Industrial', cert: 'EPA-608' },
      { nombre: 'Carlos Mendoza', especialidad: 'Electricidad / PLC', cert: 'Siemens S7' },
      { nombre: 'Jorge Herrera', especialidad: 'Hidráulica / Neumática', cert: 'FESTO' },
      { nombre: 'Luis Ramírez', especialidad: 'Soldadura / Estructuras', cert: 'AWS-D1.1' },
      { nombre: 'Pedro Gutiérrez', especialidad: 'Instrumentación', cert: 'ISA-L1' },
      { nombre: 'Francisco López', especialidad: 'Automatización', cert: 'Rockwell' },
      { nombre: 'Ricardo Vega', especialidad: 'Calderas / Vapor', cert: 'ASME' }
    ];
    seedTecnicos.forEach((t, i) => {
      tecnicos.push({
        id: `TEC-${String(i + 1).padStart(3, '0')}`, ...t,
        turno: ['Matutino', 'Vespertino', 'Nocturno'][i % 3],
        ordenes_activas: (i % 4) + 1, horas_mes: 160 + (i * 7) % 40,
        eficiencia_pct: 82 + (i * 3) % 15, estatus: 'activo', ...this._meta()
      });
    });

    const seedRef = [
      { codigo: 'REF-001', nombre: 'Rodamiento SKF 6205', stock: 24, min: 10, costo: 450 },
      { codigo: 'REF-002', nombre: 'Correa V-Belt B-68', stock: 18, min: 8, costo: 320 },
      { codigo: 'REF-003', nombre: 'Filtro Aire Compresor', stock: 12, min: 6, costo: 890 },
      { codigo: 'REF-004', nombre: 'Válvula Solenoide 1/2"', stock: 8, min: 4, costo: 1250 },
      { codigo: 'REF-005', nombre: 'Aceite Hidráulico ISO 46 (20L)', stock: 15, min: 5, costo: 2100 },
      { codigo: 'REF-006', nombre: 'Sensor Temperatura PT100', stock: 6, min: 3, costo: 1850 },
      { codigo: 'REF-007', nombre: 'Kit Sellos Bomba Centrífuga', stock: 4, min: 2, costo: 3400 },
      { codigo: 'REF-008', nombre: 'Fusible NH 400A', stock: 10, min: 4, costo: 680 },
      { codigo: 'REF-009', nombre: 'Manguera Hidráulica 3/4"', stock: 7, min: 3, costo: 1560 },
      { codigo: 'REF-010', nombre: 'Refrigerante R-404A (11kg)', stock: 3, min: 2, costo: 8900 }
    ];
    seedRef.forEach((r, i) => {
      refacciones.push({
        id: `REF-${String(refN++).padStart(4, '0')}`, ...r,
        ubicacion: 'Almacén Refacciones — Rack ' + String.fromCharCode(65 + (i % 5)),
        proveedor: ['Refacciones del Norte', 'Industrial Supply MX', 'Siemens Parts'][i % 3],
        estatus: r.stock <= r.min ? 'bajo_stock' : 'disponible',
        ...this._meta({ estatus: r.stock <= r.min ? 'bajo_stock' : 'disponible' })
      });
    });

    const talleres = [
      { id: 'TAL-001', nombre: 'Taller Mecánico Central', area: 'Producción', capacidad: 6, ocupacion: 4, responsable: 'Ing. Roberto Sánchez', estatus: 'operativo', ...this._meta() },
      { id: 'TAL-002', nombre: 'Taller Refrigeración', area: 'Refrigeración', capacidad: 4, ocupacion: 3, responsable: 'Miguel Ángel Torres', estatus: 'operativo', ...this._meta() },
      { id: 'TAL-003', nombre: 'Taller Electricidad / PLC', area: 'Utilidades', capacidad: 3, ocupacion: 2, responsable: 'Carlos Mendoza', estatus: 'operativo', ...this._meta() },
      { id: 'TAL-004', nombre: 'Taller Flota / Logística', area: 'Logística', capacidad: 2, ocupacion: 1, responsable: 'Jorge Herrera', estatus: 'operativo', ...this._meta() }
    ];

    const seedFlota = [
      { placa: 'CUL-MT-01', tipo: 'Camión Refrigerado', marca: 'Freightliner', km: 185000 },
      { placa: 'CUL-MT-02', tipo: 'Camión de Carga', marca: 'International', km: 142000 },
      { placa: 'CUL-MT-03', tipo: 'Van Distribución', marca: 'Mercedes Sprinter', km: 98000 },
      { placa: 'CUL-MT-04', tipo: 'Montacargas', marca: 'Toyota', km: 0 },
      { placa: 'CUL-MT-05', tipo: 'Tractocamión', marca: 'Kenworth', km: 320000 },
      { placa: 'CUL-MT-06', tipo: 'Camión Plataforma', marca: 'Hino', km: 76000 }
    ];
    seedFlota.forEach((v, i) => {
      flota.push({
        id: `VEH-${String(i + 1).padStart(3, '0')}`, ...v,
        odometro_km: v.km, proximo_servicio_km: v.km + 5000,
        disponibilidad_pct: 90 + (i % 8), estatus: i === 4 ? 'mantenimiento' : 'operativo',
        ...this._meta({ estatus: i === 4 ? 'mantenimiento' : 'operativo' })
      });
    });

    const seedInfra = [
      { nombre: 'Edificio Producción A', tipo: 'Nave Industrial', m2: 4500, anio: 2018 },
      { nombre: 'Cuarto de Máquinas Refrigeración', tipo: 'Instalación Especial', m2: 320, anio: 2019 },
      { nombre: 'Subestación Eléctrica 13.8kV', tipo: 'Infraestructura Eléctrica', m2: 180, anio: 2017 },
      { nombre: 'Cisterna Agua 50,000L', tipo: 'Utilidades', m2: 120, anio: 2016 },
      { nombre: 'Andén Carga / Descarga', tipo: 'Logística', m2: 800, anio: 2020 },
      { nombre: 'Oficinas Administrativas Planta', tipo: 'Edificio', m2: 650, anio: 2021 }
    ];
    seedInfra.forEach((inf, i) => {
      infraestructura.push({
        id: `INF-${String(i + 1).padStart(3, '0')}`, ...inf,
        condicion: ['excelente', 'buena', 'buena', 'regular', 'buena', 'excelente'][i],
        ultima_inspeccion: '2026-04-' + String(10 + i).padStart(2, '0'),
        estatus: 'operativo', ...this._meta()
      });
    });

    months.forEach((m, mi) => {
      activos.slice(0, 8 + (mi % 5)).forEach((act, ai) => {
        const tipo = ['preventivo', 'correctivo', 'predictivo', 'emergencia'][ai % 4];
        const estados = ['pendiente', 'programada', 'en_proceso', 'en_espera_refaccion', 'completada', 'cerrada'];
        const est = estados[(mi + ai) % estados.length];
        const id = `OT-${String(otN++).padStart(4, '0')}`;
        const hrs = Math.round(2 + Math.random() * 16);
        ordenes_trabajo.push({
          id, codigo: id, activo_id: act.id, activo: act.nombre, tipo_mantenimiento: tipo,
          descripcion: `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} — ${act.nombre}`,
          prioridad: act.criticidad === 'critica' ? 'critica' : (act.criticidad === 'alta' ? 'alta' : 'media'),
          tecnico: tecnicos[ai % tecnicos.length].nombre, taller: talleres[ai % talleres.length].nombre,
          fecha: m + '-' + String(5 + (ai % 20)).padStart(2, '0'), periodo: m,
          horas_estimadas: hrs, horas_reales: est === 'cerrada' || est === 'completada' ? hrs + Math.round(Math.random() * 4) : 0,
          costo_estimado: Math.round(3500 + Math.random() * 28000),
          costo_real: est === 'cerrada' ? Math.round(4000 + Math.random() * 32000) : 0,
          estatus: est, ...this._meta({ estatus: est })
        });

        if (tipo === 'preventivo' && ai < 4) {
          planes_preventivos.push({
            id: `PP-${String(ppN++).padStart(4, '0')}`, activo_id: act.id, activo: act.nombre,
            frecuencia: ['Semanal', 'Quincenal', 'Mensual', 'Trimestral'][ai % 4],
            tarea: ['Lubricación', 'Inspección visual', 'Cambio filtros', 'Calibración'][ai % 4],
            proxima_ejecucion: m + '-20', ultima_ejecucion: months[Math.max(0, mi - 1)] + '-20',
            cumplimiento_pct: mi < 10 ? 85 + (ai * 3) % 12 : 70 + (ai * 2) % 20,
            estatus: mi < 10 ? 'vigente' : 'vencido', ...this._meta({ estatus: mi < 10 ? 'vigente' : 'vencido' })
          });
        }

        if (tipo === 'correctivo' && ai < 2) {
          fallas.push({
            id: `FLA-${String(flN++).padStart(4, '0')}`, activo_id: act.id, activo: act.nombre,
            orden_id: id, descripcion: `Falla ${['mecánica', 'eléctrica', 'refrigeración', 'neumática'][ai % 4]} en ${act.nombre}`,
            causa_raiz: ['Desgaste componente', 'Sobrecarga', 'Falta lubricación', 'Sensor defectuoso'][ai % 4],
            severidad: act.criticidad === 'critica' ? 'critica' : 'alta',
            tiempo_parada_hrs: Math.round(1 + Math.random() * 12),
            fecha: m + '-' + String(8 + ai).padStart(2, '0'), periodo: m,
            estatus: est === 'cerrada' ? 'cerrada' : 'abierta',
            ...this._meta({ estatus: est === 'cerrada' ? 'cerrada' : 'abierta' })
          });
        }
      });

      costos.push({
        id: `COS-${String(cosN++).padStart(4, '0')}`, periodo: m,
        mano_obra: Math.round(85000 + Math.random() * 45000),
        refacciones: Math.round(35000 + Math.random() * 55000),
        servicios_externos: Math.round(12000 + Math.random() * 28000),
        total: 0, estatus: 'registrado', ...this._meta()
      });
      costos[costos.length - 1].total = costos[costos.length - 1].mano_obra + costos[costos.length - 1].refacciones + costos[costos.length - 1].servicios_externos;

      programacion.push({
        id: `PRG-${String(prgN++).padStart(3, '0')}`, periodo: m,
        ordenes_planificadas: 12 + (mi % 8), ordenes_ejecutadas: 10 + (mi % 6),
        horas_planificadas: 180 + mi * 12, horas_ejecutadas: 165 + mi * 10,
        cumplimiento_pct: 0, estatus: 'activo', ...this._meta()
      });
      programacion[programacion.length - 1].cumplimiento_pct = Math.round((programacion[programacion.length - 1].ordenes_ejecutadas / programacion[programacion.length - 1].ordenes_planificadas) * 100);

      if (mi % 3 === 0) {
        seguridad.push({
          id: `SEG-${String(segN++).padStart(3, '0')}`,
          tipo: ['LOTO', 'Permiso Trabajo Caliente', 'Espacio Confinado', 'Trabajo Altura'][segN % 4],
          area: this.AREAS[segN % this.AREAS.length],
          responsable: tecnicos[segN % tecnicos.length].nombre,
          fecha: m + '-12', vigencia_hasta: m + '-19',
          estatus: mi < 11 ? 'vigente' : 'vencido', ...this._meta({ estatus: mi < 11 ? 'vigente' : 'vencido' })
        });
      }
    });

    ia_insights.push(
      { id: 'IA-MT-001', tipo: 'Predicción', referencia: 'ACT-0003', mensaje: 'Compresor C-01 — vibración anómala +35% · falla estimada en 72h', confianza: 0.87, estatus: 'activo', ...this._meta() },
      { id: 'IA-MT-002', tipo: 'Correlación', referencia: 'ACT-0001', mensaje: 'Horno H-01 correlacionado con picos temperatura cámara CF-01 — revisar intercambiador', confianza: 0.79, estatus: 'activo', ...this._meta() },
      { id: 'IA-MT-003', tipo: 'Optimización', referencia: 'PP-0012', mensaje: 'Reagrupar PM refrigeración en ventana nocturna — ahorro 18% tiempo parada', confianza: 0.91, estatus: 'activo', ...this._meta() },
      { id: 'IA-MT-004', tipo: 'Anomalía IoT', referencia: 'IOT-0004', mensaje: 'Sensor presión C-01 fuera de rango histórico — activar OT predictiva', confianza: 0.84, estatus: 'activo', ...this._meta() }
    );

    autorizaciones.push(
      { id: 'AUT-MT-001', tipo: 'OT Emergencia > $50K', referencia: 'OT-0042', solicitante: 'Ing. Roberto Sánchez', monto: 68500, justificacion: 'Reparación compresor ammonia — parada línea', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-MT-002', tipo: 'Compra Refacciones Urgente', referencia: 'REF-0010', solicitante: 'Miguel Ángel Torres', monto: 26700, justificacion: 'Refrigerante R-404A — stock crítico', estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'AUT-MT-003', tipo: 'Paro Programado Planta', referencia: 'PRG-010', solicitante: 'Gerente Planta', monto: 0, justificacion: 'Mantenimiento mayor horno H-01 — 8h paro', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    );

    const cmms = {
      id: 'CMMS-001', sistema: 'EEA CMMS V21', proveedor: 'Eben Ezer Aviation',
      modulos: ['Activos', 'OT', 'PM', 'Refacciones', 'IoT', 'BI'],
      integraciones: { IndustrialSync: true, Inventarios: true, Compras: true, Calidad: true, Logistica: true },
      ultima_sync: this._ts(), registros_totales: 0, estatus: 'operativo', ...this._meta()
    };

    const configuracion = {
      id: 'CFG-MT-001', planta: 'El Sabor Norteño — Planta Industrial Culiacán',
      turnos: 3, meta_disponibilidad: 95, meta_mtbf_hrs: 720, meta_mttr_hrs: 4,
      meta_cumplimiento_pm: 90, integraciones: { industrial_sync: true, inventarios: true, compras: true, calidad: true, iot_gateway: true },
      ...this._meta()
    };

    return {
      activos, ordenes_trabajo, planes_preventivos, fallas, refacciones, tecnicos,
      sensores_iot, flota, infraestructura, talleres, costos, programacion, seguridad,
      ia_insights, autorizaciones, cmms, configuracion, alertas: [], kpis: {},
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'mantenimiento', registro_id: '—', accion: 'inicializar', detalle: 'Seed V21 Mantenimiento — 32 activos · CMMS · IndustrialSync' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Mantenimiento', accion: 'inicializar', entidad: 'sistema', detalle: 'Planta El Sabor Norteño Culiacán · 25 menús · IoT simulado' }],
      meta: { months, empresa: 'El Sabor Norteño — Planta Industrial Culiacán', version: 'V21' }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    const activosOp = d.activos.filter(a => a.estatus === 'operativo');
    const otsAbiertas = d.ordenes_trabajo.filter(o => !['cerrada', 'completada'].includes(o.estatus));
    const otsCerradas = d.ordenes_trabajo.filter(o => o.estatus === 'cerrada' || o.estatus === 'completada');
    const fallasAbiertas = d.fallas.filter(f => f.estatus !== 'cerrada');
    const planesVigentes = d.planes_preventivos.filter(p => p.estatus === 'vigente');

    const totalParada = d.fallas.reduce((s, f) => s + (f.tiempo_parada_hrs || 0), 0);
    const numFallas = d.fallas.length || 1;
    const mtbf = Math.round(activosOp.reduce((s, a) => s + (a.mtbf_hrs || 500), 0) / Math.max(activosOp.length, 1));
    const mttr = Math.round((totalParada / numFallas) * 10) / 10;
    const dispProm = activosOp.length ? Math.round(activosOp.reduce((s, a) => s + (a.disponibilidad_pct || 90), 0) / activosOp.length * 10) / 10 : 0;
    const costoTotal = d.costos.reduce((s, c) => s + (c.total || 0), 0);
    const cumplimientoPm = planesVigentes.length ? Math.round(planesVigentes.reduce((s, p) => s + (p.cumplimiento_pct || 0), 0) / planesVigentes.length * 10) / 10 : 0;
    const horasPlan = d.programacion.reduce((s, p) => s + (p.horas_planificadas || 0), 0);
    const horasEjec = d.programacion.reduce((s, p) => s + (p.horas_ejecutadas || 0), 0);
    const eficiencia = horasPlan ? Math.round((horasEjec / horasPlan) * 1000) / 10 : 0;

    d.kpis = {
      mtbf_hrs: mtbf, mttr_hrs: mttr, disponibilidad_pct: dispProm,
      costos_mantenimiento: costoTotal, cumplimiento_preventivo_pct: cumplimientoPm,
      eficiencia_pct: eficiencia, activos_total: d.activos.length,
      activos_operativos: activosOp.length, ordenes_abiertas: otsAbiertas.length,
      ordenes_cerradas: otsCerradas.length, fallas_abiertas: fallasAbiertas.length,
      refacciones_bajo_stock: d.refacciones.filter(r => r.estatus === 'bajo_stock').length,
      sensores_alerta: d.sensores_iot.filter(s => s.estatus === 'alerta' || s.estatus === 'critico').length
    };

    d.activos.forEach(a => {
      const otsAct = d.ordenes_trabajo.filter(o => o.activo_id === a.id && !['cerrada', 'completada'].includes(o.estatus));
      a.ordenes_abiertas = otsAct.length;
      a.fallas_count = d.fallas.filter(f => f.activo_id === a.id).length;
    });

    d.cmms.registros_totales = d.activos.length + d.ordenes_trabajo.length + d.planes_preventivos.length + d.fallas.length;

    d.alertas = [];
    fallasAbiertas.filter(f => f.severidad === 'critica').forEach(f => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Falla Crítica', referencia: f.id, mensaje: `${f.activo} — ${f.descripcion.slice(0, 50)}`, severidad: 'alta', ...this._meta() });
    });
    d.sensores_iot.filter(s => s.estatus === 'critico').forEach(s => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'IoT Crítico', referencia: s.id, mensaje: `${s.activo} — ${s.tipo}: ${s.valor_actual} ${s.unidad}`, severidad: 'alta', ...this._meta() });
    });
    d.refacciones.filter(r => r.estatus === 'bajo_stock').forEach(r => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Stock Bajo', referencia: r.id, mensaje: `${r.nombre} — ${r.stock} uds (mín ${r.min})`, severidad: 'media', ...this._meta() });
    });
    d.planes_preventivos.filter(p => p.estatus === 'vencido').forEach(p => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'PM Vencido', referencia: p.id, mensaje: `${p.activo} — ${p.tarea}`, severidad: 'media', ...this._meta() });
    });
    d.ia_insights.filter(i => i.confianza >= 0.85).forEach(i => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'IA', referencia: i.referencia, mensaje: i.mensaje, severidad: 'baja', ...this._meta() });
    });

    this._save();
  },

  getKpis() { return this.data.kpis || {}; },

  getTendenciaMantenimiento() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      ordenes: this.data.ordenes_trabajo.filter(o => o.periodo === m).length,
      preventivo: this.data.ordenes_trabajo.filter(o => o.periodo === m && o.tipo_mantenimiento === 'preventivo').length,
      correctivo: this.data.ordenes_trabajo.filter(o => o.periodo === m && o.tipo_mantenimiento === 'correctivo').length,
      costo: this.data.costos.find(c => c.periodo === m)?.total || 0
    }));
  },

  getOrdenesPorTipo() {
    const map = {};
    this.TIPOS_MANT.forEach(t => { map[t] = this.data.ordenes_trabajo.filter(o => o.tipo_mantenimiento === t).length; });
    return Object.entries(map).map(([tipo, cantidad]) => ({ tipo, cantidad }));
  },

  getOrdenesPorEstado() {
    return this.ORDEN_ESTADOS.map(s => ({
      estado: s.id, label: s.label,
      cantidad: this.data.ordenes_trabajo.filter(o => o.estatus === s.id).length
    }));
  },

  getFallasHeatmap() {
    const areas = this.AREAS;
    const months = this.data.meta.months;
    return areas.map(area => ({
      area,
      cells: months.map(m => this.data.fallas.filter(f => {
        const act = this.data.activos.find(a => a.id === f.activo_id);
        return f.periodo === m && (act?.area === area || f.activo?.includes(area));
      }).length)
    }));
  },

  getOrdenesPorEstadoKanban(estado) {
    return this.data.ordenes_trabajo.filter(o => o.estatus === estado && !['cerrada'].includes(o.estatus) || (estado === 'cerrada' && o.estatus === 'cerrada'));
  },

  getActivoById(id) { return this.data.activos.find(a => a.id === id); },

  simularIoT() {
    this.data.sensores_iot.forEach(s => {
      const delta = (Math.random() - 0.5) * 8;
      s.valor_actual = Math.max(0, Math.round((s.valor_actual + delta) * 10) / 10);
      s.ultima_lectura = this._ts();
      if (s.valor_actual >= s.umbral_critico) s.estatus = 'critico';
      else if (s.valor_actual >= s.umbral_alerta) s.estatus = 'alerta';
      else s.estatus = 'normal';
    });
    this._recalcAll();
  },

  crearOrden(obj) {
    if (!this.can('crear') && !this.can('programar')) return { error: 'Sin permiso para crear órdenes' };
    if (!obj?.activo_id && !obj?.descripcion) return { error: 'Activo o descripción requeridos' };

    const act = obj.activo_id ? this.getActivoById(obj.activo_id) : null;
    const row = {
      activo_id: obj.activo_id || null, activo: act?.nombre || obj.activo || 'General',
      tipo_mantenimiento: obj.tipo_mantenimiento || 'correctivo',
      descripcion: obj.descripcion || `OT ${obj.tipo_mantenimiento || 'correctivo'}`,
      prioridad: obj.prioridad || 'media', tecnico: obj.tecnico || this.CURRENT_USER.nombre,
      taller: obj.taller || 'Taller Mecánico Central', horas_estimadas: obj.horas_estimadas || 4,
      costo_estimado: obj.costo_estimado || 5000, estatus: 'pendiente'
    };

    let id;
    if (window.IndustrialSync) {
      id = IndustrialSync.onOrden(row);
    } else {
      id = this._uid('OT');
      this.data.ordenes_trabajo.unshift({
        id, codigo: id, ...row,
        fecha: new Date().toISOString().slice(0, 10),
        periodo: new Date().toISOString().slice(0, 7),
        horas_reales: 0, costo_real: 0,
        ...this._meta({ estatus: 'pendiente' })
      });
      this.log('ordenes_trabajo', id, 'crear', row.descripcion);
      this._recalcAll();
    }
    return { ok: true, id };
  },

  registrarFalla(obj) {
    if (!this.can('registrar_falla') && !this.can('crear')) return { error: 'Sin permiso para registrar fallas' };
    if (!obj?.activo_id) return { error: 'Activo requerido' };

    const act = this.getActivoById(obj.activo_id);
    const row = {
      activo_id: obj.activo_id, activo: act?.nombre || obj.activo,
      descripcion: obj.descripcion || 'Falla reportada',
      causa_raiz: obj.causa_raiz || 'Por determinar',
      severidad: obj.severidad || 'media', tiempo_parada_hrs: obj.tiempo_parada_hrs || 0
    };

    let id;
    if (window.IndustrialSync) {
      id = IndustrialSync.onFalla(row);
    } else {
      id = this._uid('FLA');
      this.data.fallas.unshift({
        id, ...row, orden_id: null,
        fecha: new Date().toISOString().slice(0, 10),
        periodo: new Date().toISOString().slice(0, 7),
        estatus: 'abierta', ...this._meta({ estatus: 'abierta' })
      });
      this.log('fallas', id, 'registrar', row.descripcion);
      this._recalcAll();
    }
    return { ok: true, id };
  },

  avanzarOrden(id) {
    if (!this.can('editar') && !this.can('ejecutar') && !this.can('asignar')) return { error: 'Sin permiso' };
    const o = this.data.ordenes_trabajo.find(x => x.id === id);
    if (!o) return { error: 'Orden no encontrada' };
    if (o.estatus === 'cerrada') return { error: 'Orden ya cerrada' };
    o.estatus = this._nextOrdenEstado(o.estatus);
    o.updated_at = this._ts();
    this.log('ordenes_trabajo', id, 'avanzar', `Estado → ${o.estatus}`);
    this._recalcAll();
    return { ok: true, estatus: o.estatus };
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

window.MantenimientoData = MantenimientoData;