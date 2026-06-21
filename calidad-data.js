/**
 * CALIDAD DATA V20 — ERP Eben Ezer Aviation
 * Sistema de Gestión de Calidad · El Sabor Norteño · Jun 2025 – May 2026
 */
const CalidadData = {
  STORAGE_KEY: 'eea-calidad-v20',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-CAL-001', nombre: 'Ing. Laura Morales', rol: 'gerente_calidad', ip: '192.168.1.72', sesion: 'SES-CAL-' + Date.now() },

  ROLES: {
    auditor_calidad: { label: 'Auditor de Calidad', permisos: ['ver', 'exportar', 'auditar', 'inspeccionar', 'registrar'] },
    risk_manager: { label: 'Gestor de Riesgos', permisos: ['ver', 'exportar', 'crear', 'editar', 'riesgo'] },
    compliance_officer: { label: 'Oficial de Cumplimiento', permisos: ['ver', 'exportar', 'auditar', 'aprobar', 'configurar'] },
    gerente_calidad: { label: 'Gerente de Calidad', permisos: ['crear', 'editar', 'aprobar', 'asignar', 'ver', 'exportar', 'registrar', 'capa', 'configurar', 'autorizar'] },
    director_ops: { label: 'Director de Operaciones', permisos: ['ver', 'exportar', 'aprobar', 'autorizar', 'configurar'] },
    auditor_interno: { label: 'Auditor Interno', permisos: ['ver', 'exportar', 'auditar', 'inspeccionar'] }
  },

  AREAS: ['Cocina Caliente', 'Cocina Fría', 'Repostería', 'Almacén', 'Recepción Mercancía', 'Catering Eventos', 'Banquetes', 'Servicio en Sala', 'Cadena de Frío', 'Limpieza y Sanitización'],
  CLASIFICACIONES: ['Proceso', 'Producto', 'Servicio', 'Proveedor', 'Documental', 'Higiene', 'Alérgenos', 'Temperatura'],
  SEVERIDADES: ['baja', 'media', 'alta', 'critica'],

  MENUS: [
    { id: 'dashboard', label: 'Dashboard Calidad', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'sgc', label: 'Sistema SGC', icon: 'shield', group: 'SGC' },
    { id: 'documental', label: 'Control Documental', icon: 'folder-lock', group: 'SGC' },
    { id: 'procesos', label: 'Mapa de Procesos', icon: 'workflow', group: 'SGC' },
    { id: 'control', label: 'Puntos de Control', icon: 'crosshair', group: 'Operación' },
    { id: 'proveedores', label: 'Calidad Proveedores', icon: 'truck', group: 'Operación' },
    { id: 'clientes', label: 'Calidad Clientes', icon: 'users', group: 'Operación' },
    { id: 'inspecciones', label: 'Inspecciones', icon: 'clipboard-check', group: 'Operación' },
    { id: 'no-conformidades', label: 'No Conformidades', icon: 'alert-triangle', group: 'NC y CAPA' },
    { id: 'correctivas', label: 'Acciones Correctivas', icon: 'wrench', group: 'NC y CAPA' },
    { id: 'preventivas', label: 'Acciones Preventivas', icon: 'shield-plus', group: 'NC y CAPA' },
    { id: 'riesgos', label: 'Riesgos de Calidad', icon: 'alert-octagon', group: 'Riesgo' },
    { id: 'auditorias', label: 'Auditorías', icon: 'search', group: 'Auditoría' },
    { id: 'certificaciones', label: 'Certificaciones', icon: 'award', group: 'Auditoría' },
    { id: 'cambios', label: 'Gestión de Cambios', icon: 'git-branch', group: 'Mejora' },
    { id: 'spc', label: 'SPC / Control Estadístico', icon: 'line-chart', group: 'Análisis' },
    { id: 'indicadores', label: 'Indicadores', icon: 'gauge', group: 'Análisis' },
    { id: 'satisfaccion', label: 'Satisfacción Cliente', icon: 'smile', group: 'Cliente' },
    { id: 'mejora', label: 'Mejora Continua', icon: 'trending-up', group: 'Mejora' },
    { id: 'produccion', label: 'Calidad Producción', icon: 'chef-hat', group: 'Operación' },
    { id: 'servicios', label: 'Calidad Servicios', icon: 'concierge-bell', group: 'Operación' },
    { id: 'capacitacion', label: 'Capacitación', icon: 'graduation-cap', group: 'Recursos' },
    { id: 'kpis', label: 'KPI Calidad', icon: 'bar-chart-2', group: 'BI' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'autorizaciones', label: 'Autorizaciones', icon: 'shield-check', group: 'Control' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.calidad || this._generateSeed();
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Calidad', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.area && f.area !== 'Todos' && r.area !== f.area) return false;
      if (f.severidad && f.severidad !== 'Todos' && r.severidad !== f.severidad) return false;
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
    const responsables = ['Ing. Laura Morales', 'Chef Kenji Yamamoto', 'Dra. Ana Ruiz', 'Lic. Marco Delgado', 'Téc. Sofía Herrera'];
    const areas = this.AREAS;
    const clasif = this.CLASIFICACIONES;
    const severidades = this.SEVERIDADES;

    const no_conformidades = [];
    const acciones_correctivas = [];
    const acciones_preventivas = [];
    const inspecciones = [];
    const auditorias = [];
    const riesgos_calidad = [];
    const spc_mediciones = [];
    let ncN = 1, capaN = 1, prevN = 1, insN = 1, audN = 1, rskN = 1, spcN = 1;

    const ncDesc = [
      'Temperatura de cámara fría fuera de rango (+6°C)',
      'Etiquetado incompleto en lote de camarón',
      'Registro HACCP sin firma del responsable',
      'Presencia de alérgenos no declarados en menú catering',
      'Limpieza insuficiente en zona de preparación',
      'Proveedor entregó producto con caducidad próxima',
      'Porcionado inconsistente en banquete corporativo',
      'Falta control de temperatura en transporte catering',
      'Documento de receta desactualizado',
      'Queja cliente por presentación de platillo'
    ];

    months.forEach((m, mi) => {
      areas.forEach((area, ai) => {
        if (ai > 3 && mi % 2 !== 0) return;
        if (mi % 3 === 0 && ai % 2 === 1) return;

        const ncId = `NC-${String(ncN++).padStart(4, '0')}`;
        const sev = severidades[(mi + ai) % 4];
        const estNc = mi < 9 ? (sev === 'critica' && mi < 7 ? 'cerrada' : (mi < 8 ? 'en_tratamiento' : 'abierta')) : (mi === 11 && ai % 3 === 0 ? 'abierta' : 'cerrada');
        no_conformidades.push({
          id: ncId, fecha: m + '-' + String(5 + (ai % 20)).padStart(2, '0'), periodo: m,
          area, clasificacion: clasif[ai % clasif.length], severidad: sev,
          descripcion: ncDesc[(mi + ai) % ncDesc.length], origen: ['Inspección', 'Auditoría', 'Cliente', 'Proveedor', 'Proceso'][ai % 5],
          responsable: responsables[ai % responsables.length], dias_abierta: 0,
          costo_estimado: Math.round(1500 + Math.random() * 12000),
          estatus: estNc, ...this._meta({ estatus: estNc })
        });

        if (estNc !== 'cerrada' || mi % 2 === 0) {
          const capaId = `CAPA-${String(capaN++).padStart(4, '0')}`;
          const estCapa = mi < 8 ? 'cerrada' : (mi < 10 ? 'en_proceso' : 'abierta');
          acciones_correctivas.push({
            id: capaId, nc_id: ncId, tipo: 'correctiva',
            descripcion: `Corrección ${ncDesc[(mi + ai) % ncDesc.length].slice(0, 40)}`,
            responsable: responsables[(ai + 1) % responsables.length],
            fecha_compromiso: m + '-28', fecha_cierre: estCapa === 'cerrada' ? m + '-25' : null,
            efectividad_pct: estCapa === 'cerrada' ? 85 + Math.round(Math.random() * 14) : 0,
            estatus: estCapa, ...this._meta({ estatus: estCapa })
          });
        }

        if (mi % 4 === 0) {
          const prevId = `PREV-${String(prevN++).padStart(4, '0')}`;
          acciones_preventivas.push({
            id: prevId, nc_id: null, tipo: 'preventiva',
            descripcion: `Prevención ${area} — capacitación y checklist reforzado`,
            responsable: responsables[ai % responsables.length],
            fecha_compromiso: m + '-20', fecha_cierre: mi < 9 ? m + '-18' : null,
            efectividad_pct: mi < 9 ? 90 + Math.round(Math.random() * 9) : 0,
            estatus: mi < 9 ? 'cerrada' : 'abierta', ...this._meta({ estatus: mi < 9 ? 'cerrada' : 'abierta' })
          });
        }

        const insId = `INS-${String(insN++).padStart(4, '0')}`;
        const cumpl = 88 + Math.round(Math.random() * 11);
        inspecciones.push({
          id: insId, fecha: m + '-' + String(8 + (ai % 15)).padStart(2, '0'), periodo: m,
          area, tipo: ['Recepción', 'Proceso', 'Liberación', 'Sanitaria', 'Catering'][ai % 5],
          inspector: responsables[ai % responsables.length], puntos_revisados: 12 + (ai % 8),
          no_conformidades: estNc === 'abierta' ? 1 : 0, cumplimiento_pct: cumpl,
          estatus: cumpl >= 95 ? 'aprobada' : (cumpl >= 85 ? 'con_observaciones' : 'rechazada'),
          ...this._meta()
        });

        if (ai < 2 && mi % 2 === 0) {
          const spcId = `SPC-${String(spcN++).padStart(4, '0')}`;
          const valor = 3.5 + Math.random() * 1.2;
          spc_mediciones.push({
            id: spcId, fecha: m + '-15', periodo: m, proceso: area,
            parametro: ['Temperatura °C', 'pH', 'Peso porción g', 'Tiempo cocción min'][ai % 4],
            valor: Math.round(valor * 100) / 100, lcl: 3.0, ucl: 5.0, objetivo: 4.0,
            fuera_control: valor < 3.0 || valor > 5.0, estatus: 'registrado', ...this._meta()
          });
        }
      });

      if (mi % 3 === 0) {
        const audId = `AUD-${String(audN++).padStart(3, '0')}`;
        auditorias.push({
          id: audId, fecha: m + '-10', periodo: m,
          tipo: ['Interna', 'Externa', 'Seguimiento', 'COFEPRIS'][mi % 4],
          alcance: ['Cocina y Almacén', 'Catering Eventos', 'SGC Documental', 'HACCP Cadena Frío'][mi % 4],
          auditor: responsables[mi % responsables.length], hallazgos: mi % 2 === 0 ? 2 : 0,
          nc_generadas: mi % 2 === 0 ? 1 : 0, cumplimiento_pct: 92 + Math.round(Math.random() * 7),
          estatus: mi < 10 ? 'cerrada' : 'programada', ...this._meta()
        });
      }

      if (mi % 2 === 0) {
        const rskId = `RSK-${String(rskN++).padStart(3, '0')}`;
        const prob = 2 + (mi % 3), imp = 2 + (ai => ai)(mi % 3);
        riesgos_calidad.push({
          id: rskId, codigo: rskId, nombre: ['Contaminación cruzada', 'Falla cadena frío', 'Alérgeno no controlado', 'Incumplimiento NOM-251', 'Queja masiva evento'][mi % 5],
          categoria: ['Operativo', 'Sanitario', 'Proveedor', 'Legal', 'Reputacional'][mi % 5],
          area: areas[mi % areas.length], probabilidad: prob, impacto: imp, nivel: prob * imp,
          tratamiento: 'reducir', responsable: responsables[mi % responsables.length],
          fecha: m + '-05', estatus: mi < 9 ? 'activo' : 'mitigado', ...this._meta({ estatus: mi < 9 ? 'activo' : 'mitigado' })
        });
      }
    });

    const proveedores_calidad = [
      { id: 'PROV-CAL-001', proveedor: 'Mariscos del Pacífico SA', categoria: 'Mariscos', calificacion: 4.6, auditorias_ok: 3, nc_recibidas: 2, certificados: 'HACCP, COFEPRIS', estatus: 'aprobado', ...this._meta() },
      { id: 'PROV-CAL-002', proveedor: 'Carnes Premium Sinaloa', categoria: 'Proteínas', calificacion: 4.8, auditorias_ok: 4, nc_recibidas: 0, certificados: 'ISO 22000', estatus: 'aprobado', ...this._meta() },
      { id: 'PROV-CAL-003', proveedor: 'Verduras Orgánicas del Valle', categoria: 'Vegetales', calificacion: 4.2, auditorias_ok: 2, nc_recibidas: 3, certificados: 'Orgánico SAGARPA', estatus: 'condicionado', ...this._meta({ estatus: 'condicionado' }) },
      { id: 'PROV-CAL-004', proveedor: 'Lácteos La Costa', categoria: 'Lácteos', calificacion: 4.5, auditorias_ok: 3, nc_recibidas: 1, certificados: 'NOM-243', estatus: 'aprobado', ...this._meta() },
      { id: 'PROV-CAL-005', proveedor: 'Distribuidora Sushi MX', categoria: 'Insumos Japoneses', calificacion: 3.9, auditorias_ok: 1, nc_recibidas: 4, certificados: 'BRC Food', estatus: 'en_evaluacion', ...this._meta({ estatus: 'en_evaluacion' }) }
    ];

    const clientes_calidad = [
      { id: 'CLI-CAL-001', cliente: 'Grupo Empresarial Pacífico', tipo: 'Catering Corporativo', eventos: 8, quejas: 1, satisfaccion: 4.5, cumplimiento_entrega: 98, estatus: 'activo', ...this._meta() },
      { id: 'CLI-CAL-002', cliente: 'Hotel Fiesta Inn Culiacán', tipo: 'Hotelería', eventos: 12, quejas: 0, satisfaccion: 4.7, cumplimiento_entrega: 99, estatus: 'activo', ...this._meta() },
      { id: 'CLI-CAL-003', cliente: 'Catering Eventos del Valle', tipo: 'Banquetes', eventos: 15, quejas: 2, satisfaccion: 4.2, cumplimiento_entrega: 95, estatus: 'activo', ...this._meta() },
      { id: 'CLI-CAL-004', cliente: 'Corporativo Agroindustrial Sinaloa', tipo: 'Comedor Industrial', eventos: 6, quejas: 0, satisfaccion: 4.6, cumplimiento_entrega: 97, estatus: 'activo', ...this._meta() },
      { id: 'CLI-CAL-005', cliente: 'Público General (Sucursal)', tipo: 'Restaurante', eventos: 0, quejas: 5, satisfaccion: 4.0, cumplimiento_entrega: 96, estatus: 'activo', ...this._meta() }
    ];

    const documentos_sgc = [
      { id: 'DOC-SGC-001', codigo: 'MQ-001', titulo: 'Manual de Calidad', version: '3.2', tipo: 'Manual', area: 'SGC', vigencia: '2026-12-31', estatus: 'vigente', ...this._meta() },
      { id: 'DOC-SGC-002', codigo: 'PO-COC-012', titulo: 'Procedimiento Cocina Caliente', version: '2.1', tipo: 'Procedimiento', area: 'Cocina Caliente', vigencia: '2026-09-30', estatus: 'vigente', ...this._meta() },
      { id: 'DOC-SGC-003', codigo: 'IT-ALM-005', titulo: 'Instrucción Recepción Mercancía', version: '1.8', tipo: 'Instrucción', area: 'Almacén', vigencia: '2026-06-30', estatus: 'por_revisar', ...this._meta({ estatus: 'por_revisar' }) },
      { id: 'DOC-SGC-004', codigo: 'FO-HACCP-003', titulo: 'Registro PCC Temperatura', version: '4.0', tipo: 'Formato', area: 'Cadena de Frío', vigencia: '2027-03-31', estatus: 'vigente', ...this._meta() },
      { id: 'DOC-SGC-005', codigo: 'PO-CAT-008', titulo: 'Procedimiento Catering Eventos', version: '2.0', tipo: 'Procedimiento', area: 'Catering Eventos', vigencia: '2026-08-15', estatus: 'vigente', ...this._meta() },
      { id: 'DOC-SGC-006', codigo: 'POL-ALR-001', titulo: 'Política de Alérgenos', version: '1.5', tipo: 'Política', area: 'SGC', vigencia: '2026-05-31', estatus: 'por_vencer', ...this._meta({ estatus: 'por_vencer' }) }
    ];

    const certificaciones = [
      { id: 'CERT-001', norma: 'NOM-251-SSA1-2009', organismo: 'COFEPRIS', alcance: 'Restaurante y Catering', vigencia_inicio: '2024-06-01', vigencia_fin: '2026-06-30', estatus: 'vigente', ...this._meta() },
      { id: 'CERT-002', norma: 'ISO 9001:2015', organismo: 'Bureau Veritas', alcance: 'SGC Restaurante', vigencia_inicio: '2025-01-15', vigencia_fin: '2028-01-14', estatus: 'vigente', ...this._meta() },
      { id: 'CERT-003', norma: 'HACCP', organismo: 'SGS', alcance: 'Procesos Cocina y Almacén', vigencia_inicio: '2025-03-01', vigencia_fin: '2027-02-28', estatus: 'vigente', ...this._meta() },
      { id: 'CERT-004', norma: 'BRC Food Safety', organismo: 'Intertek', alcance: 'Catering B2B', vigencia_inicio: '2024-11-01', vigencia_fin: '2026-05-31', estatus: 'por_renovar', ...this._meta({ estatus: 'por_renovar' }) }
    ];

    const procesos_sgc = [
      { id: 'PROC-001', nombre: 'Planificación Estratégica', tipo: 'Estratégico', responsable: 'Director Ops', entradas: 'Política calidad', salidas: 'Objetivos anuales', estatus: 'activo', ...this._meta() },
      { id: 'PROC-002', nombre: 'Diseño de Menú y Recetas', tipo: 'Operativo', responsable: 'Chef Kenji Yamamoto', entradas: 'Demanda cliente', salidas: 'Fichas técnicas', estatus: 'activo', ...this._meta() },
      { id: 'PROC-003', nombre: 'Compras y Recepción', tipo: 'Soporte', responsable: 'Jefe Almacén', entradas: 'Requisición', salidas: 'Insumos liberados', estatus: 'activo', ...this._meta() },
      { id: 'PROC-004', nombre: 'Producción Cocina', tipo: 'Operativo', responsable: 'Chef Kenji Yamamoto', entradas: 'Orden producción', salidas: 'Platillos liberados', estatus: 'activo', ...this._meta() },
      { id: 'PROC-005', nombre: 'Catering y Banquetes', tipo: 'Operativo', responsable: 'Coord. Eventos', entradas: 'Pedido evento', salidas: 'Servicio entregado', estatus: 'activo', ...this._meta() },
      { id: 'PROC-006', nombre: 'Control de Calidad', tipo: 'Control', responsable: 'Ing. Laura Morales', entradas: 'Inspecciones', salidas: 'NC/CAPA', estatus: 'activo', ...this._meta() }
    ];

    const puntos_control = [
      { id: 'PCC-001', nombre: 'Recepción temperatura', proceso: 'Compras', parametro: '°C producto', limite: '0–4°C', frecuencia: 'Cada recepción', estatus: 'activo', ...this._meta() },
      { id: 'PCC-002', nombre: 'Cocción proteínas', proceso: 'Cocina Caliente', parametro: 'Temp. interna', limite: '≥74°C', frecuencia: 'Cada lote', estatus: 'activo', ...this._meta() },
      { id: 'PCC-003', nombre: 'Cámara fría', proceso: 'Almacén', parametro: 'Temperatura', limite: '0–4°C', frecuencia: 'Cada 4 hrs', estatus: 'activo', ...this._meta() },
      { id: 'PCC-004', nombre: 'Transporte catering', proceso: 'Catering', parametro: 'Temp. transporte', limite: '≥60°C caliente', frecuencia: 'Cada entrega', estatus: 'activo', ...this._meta() },
      { id: 'PCC-005', nombre: 'Liberación lote', proceso: 'Control Calidad', parametro: 'Checklist 12 pts', limite: '100%', frecuencia: 'Por lote', estatus: 'activo', ...this._meta() }
    ];

    const cambios_sgc = [
      { id: 'CHG-001', titulo: 'Actualización política alérgenos', tipo: 'Documental', solicitante: 'Dra. Ana Ruiz', fecha: '2026-03-15', impacto: 'medio', estatus: 'implementado', ...this._meta() },
      { id: 'CHG-002', titulo: 'Nuevo proveedor arroz premium', tipo: 'Proveedor', solicitante: 'Jefe Compras', fecha: '2026-04-02', impacto: 'bajo', estatus: 'aprobado', ...this._meta() },
      { id: 'CHG-003', titulo: 'Cambio flujo banquetes >200 pax', tipo: 'Proceso', solicitante: 'Coord. Eventos', fecha: '2026-05-10', impacto: 'alto', estatus: 'en_evaluacion', ...this._meta({ estatus: 'en_evaluacion' }) }
    ];

    const encuestas_satisfaccion = [];
    let encN = 1;
    months.forEach((m, mi) => {
      clientes_calidad.slice(0, 4).forEach((c, ci) => {
        if (ci > 2 && mi % 2 !== 0) return;
        encuestas_satisfaccion.push({
          id: `ENC-CAL-${String(encN++).padStart(4, '0')}`, cliente_id: c.id, cliente: c.cliente,
          fecha: m + '-22', periodo: m, tipo: ci % 2 ? 'CSAT' : 'Encuesta Evento',
          puntaje: 3.5 + Math.random() * 1.4, comentario: 'Calidad de alimentos y servicio en evento',
          estatus: 'completada', ...this._meta()
        });
      });
    });

    const proyectos_mejora = [
      { id: 'MEJ-001', titulo: 'Digitalización checklists HACCP', area: 'Cadena de Frío', responsable: 'Ing. Laura Morales', avance_pct: 75, ahorro_estimado: 45000, estatus: 'en_proceso', ...this._meta() },
      { id: 'MEJ-002', titulo: 'Reducción mermas cocina caliente', area: 'Cocina Caliente', responsable: 'Chef Kenji Yamamoto', avance_pct: 60, ahorro_estimado: 82000, estatus: 'en_proceso', ...this._meta() },
      { id: 'MEJ-003', titulo: 'Programa 5S almacén', area: 'Almacén', responsable: 'Jefe Almacén', avance_pct: 100, ahorro_estimado: 28000, estatus: 'cerrado', ...this._meta({ estatus: 'cerrado' }) }
    ];

    const controles_produccion = [
      { id: 'CP-001', lote: 'LOT-2026-0520-A', producto: 'Sashimi Mix Premium', area: 'Cocina Fría', inspeccion: 'INS-0042', fpy_pct: 98.5, retrabajo: 0, estatus: 'liberado', ...this._meta() },
      { id: 'CP-002', lote: 'LOT-2026-0518-B', producto: 'Banquete Corporativo 150 pax', area: 'Catering Eventos', inspeccion: 'INS-0038', fpy_pct: 96.2, retrabajo: 1, estatus: 'liberado', ...this._meta() },
      { id: 'CP-003', lote: 'LOT-2026-0515-C', producto: 'Ramen Especial', area: 'Cocina Caliente', inspeccion: 'INS-0035', fpy_pct: 99.1, retrabajo: 0, estatus: 'liberado', ...this._meta() }
    ];

    const controles_servicio = [
      { id: 'CS-001', servicio: 'Catering GEP Q2', cliente: 'Grupo Empresarial Pacífico', puntualidad_pct: 100, presentacion: 4.8, temperatura_ok: true, estatus: 'conforme', ...this._meta() },
      { id: 'CS-002', servicio: 'Banquete Hotel Fiesta', cliente: 'Hotel Fiesta Inn Culiacán', puntualidad_pct: 98, presentacion: 4.6, temperatura_ok: true, estatus: 'conforme', ...this._meta() },
      { id: 'CS-003', servicio: 'Evento Valle 200 pax', cliente: 'Catering Eventos del Valle', puntualidad_pct: 92, presentacion: 4.1, temperatura_ok: false, estatus: 'con_observaciones', ...this._meta({ estatus: 'con_observaciones' }) }
    ];

    const capacitacion = [
      { id: 'CAP-001', curso: 'HACCP Nivel Básico', participantes: 18, horas: 8, fecha: '2025-09-15', instructor: 'Dra. Ana Ruiz', cumplimiento_pct: 100, estatus: 'completada', ...this._meta() },
      { id: 'CAP-002', curso: 'Manejo de Alérgenos', participantes: 22, horas: 4, fecha: '2026-01-20', instructor: 'Ing. Laura Morales', cumplimiento_pct: 95, estatus: 'completada', ...this._meta() },
      { id: 'CAP-003', curso: 'Auditor Interno ISO 9001', participantes: 6, horas: 16, fecha: '2026-04-10', instructor: 'Lic. Marco Delgado', cumplimiento_pct: 83, estatus: 'en_curso', ...this._meta({ estatus: 'en_curso' }) },
      { id: 'CAP-004', curso: 'Buenas Prácticas de Manufactura', participantes: 25, horas: 6, fecha: '2026-05-28', instructor: 'COFEPRIS Externo', cumplimiento_pct: 0, estatus: 'programada', ...this._meta({ estatus: 'programada' }) }
    ];

    const metas_calidad = [
      { id: 'META-001', indicador: 'FPY Producción', meta: 97, actual: 0, unidad: '%', periodo: '2026-05', estatus: 'activa', ...this._meta() },
      { id: 'META-002', indicador: 'NC Abiertas', meta: 3, actual: 0, unidad: 'qty', periodo: '2026-05', estatus: 'activa', ...this._meta() },
      { id: 'META-003', indicador: 'Cumplimiento Auditorías', meta: 95, actual: 0, unidad: '%', periodo: '2026-05', estatus: 'activa', ...this._meta() },
      { id: 'META-004', indicador: 'Satisfacción Cliente', meta: 4.5, actual: 0, unidad: 'score', periodo: '2026-05', estatus: 'activa', ...this._meta() },
      { id: 'META-005', indicador: 'CAPA a Tiempo', meta: 90, actual: 0, unidad: '%', periodo: '2026-05', estatus: 'activa', ...this._meta() },
      { id: 'META-006', indicador: 'Calificación Proveedores', meta: 4.5, actual: 0, unidad: 'score', periodo: '2026-05', estatus: 'activa', ...this._meta() }
    ];

    const autorizaciones = [
      { id: 'AUT-CAL-001', tipo: 'Liberación lote condicional', referencia: 'LOT-2026-0510-X', solicitante: 'Chef Kenji Yamamoto', area: 'Cocina Fría', nivel: 2, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-CAL-002', tipo: 'Desviación procedimiento', referencia: 'PO-COC-012', solicitante: 'Téc. Sofía Herrera', area: 'Cocina Caliente', nivel: 1, estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'AUT-CAL-003', tipo: 'Proveedor condicionado', referencia: 'PROV-CAL-003', solicitante: 'Ing. Laura Morales', area: 'Compras', nivel: 3, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    ];

    const sgc_politicas = [
      { id: 'POL-001', titulo: 'Política de Calidad', contenido: 'Compromiso con inocuidad alimentaria y satisfacción del cliente en restaurante y catering.', vigencia: '2026-12-31', estatus: 'vigente', ...this._meta() },
      { id: 'POL-002', titulo: 'Política de Inocuidad', contenido: 'Cumplimiento NOM-251, HACCP y cadena de frío en todos los procesos.', vigencia: '2026-12-31', estatus: 'vigente', ...this._meta() },
      { id: 'POL-003', titulo: 'Política de Mejora Continua', contenido: 'Revisión sistemática de indicadores, NC y oportunidades de mejora.', vigencia: '2026-12-31', estatus: 'vigente', ...this._meta() }
    ];

    const configuracion = {
      id: 'CFG-CAL-001', empresa: 'Restaurante El Sabor Norteño', sucursal: 'Culiacán, Sinaloa',
      norma_principal: 'ISO 9001:2015', norma_sanitaria: 'NOM-251-SSA1-2009',
      meta_fpy: 97, meta_nc_abiertas: 3, meta_capa_tiempo: 90, meta_satisfaccion: 4.5,
      sla_capa_dias: 15, frecuencia_auditoria_interna: 'Trimestral',
      integraciones: { grc_sync: true, iso: true, riesgos: true, compliance: true, inventarios: true, compras: true },
      areas_criticas: this.AREAS.slice(0, 6),
      ...this._meta()
    };

    return {
      no_conformidades, acciones_correctivas, acciones_preventivas, auditorias, inspecciones,
      certificaciones, riesgos_calidad, proveedores_calidad, documentos_sgc, spc_mediciones,
      metas_calidad, alertas: [],
      clientes_calidad, procesos_sgc, puntos_control, cambios_sgc, encuestas_satisfaccion,
      proyectos_mejora, controles_produccion, controles_servicio, capacitacion, autorizaciones, sgc_politicas,
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'calidad', registro_id: '—', accion: 'inicializar', detalle: 'Seed V20 Calidad — 12 meses · GrcSync activo' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Calidad', accion: 'inicializar', entidad: 'sistema', detalle: 'SGC ISO 9001 + NOM-251 · El Sabor Norteño' }],
      configuracion,
      meta: { months, empresa: 'Restaurante El Sabor Norteño', sucursal: 'Culiacán', version: 'V20', areas: this.AREAS }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    d.no_conformidades.forEach(nc => {
      const dias = Math.max(0, Math.ceil((new Date('2026-06-19') - new Date(nc.fecha)) / 86400000));
      nc.dias_abierta = nc.estatus !== 'cerrada' ? dias : 0;
      nc.tiene_capa = d.acciones_correctivas.some(c => c.nc_id === nc.id) || d.acciones_preventivas.some(c => c.nc_id === nc.id);
    });

    d.acciones_correctivas.forEach(c => {
      if (c.estatus === 'cerrada' && !c.efectividad_pct) c.efectividad_pct = 85 + Math.round(Math.random() * 14);
      c.dias_vencido = c.estatus !== 'cerrada' && c.fecha_compromiso < '2026-06-19' ? Math.ceil((new Date('2026-06-19') - new Date(c.fecha_compromiso)) / 86400000) : 0;
    });

    d.acciones_preventivas.forEach(c => {
      c.dias_vencido = c.estatus !== 'cerrada' && c.fecha_compromiso < '2026-06-19' ? Math.ceil((new Date('2026-06-19') - new Date(c.fecha_compromiso)) / 86400000) : 0;
    });

    d.riesgos_calidad.forEach(r => { r.nivel = r.probabilidad * r.impacto; });

    d.proveedores_calidad.forEach(p => {
      p.nc_recibidas = d.no_conformidades.filter(n => n.origen === 'Proveedor' && n.descripcion?.toLowerCase().includes(p.proveedor.split(' ')[0].toLowerCase())).length || p.nc_recibidas;
    });

    d.clientes_calidad.forEach(c => {
      const enc = d.encuestas_satisfaccion.filter(e => e.cliente_id === c.id);
      if (enc.length) c.satisfaccion = Math.round(enc.reduce((s, e) => s + e.puntaje, 0) / enc.length * 10) / 10;
      c.quejas = d.no_conformidades.filter(n => n.origen === 'Cliente' && n.descripcion?.toLowerCase().includes(c.cliente.split(' ')[0].toLowerCase())).length || c.quejas;
    });

    const k = this.getKpis();
    d.metas_calidad.forEach(m => {
      if (m.indicador === 'FPY Producción') m.actual = k.fpy;
      if (m.indicador === 'NC Abiertas') m.actual = k.nc_abiertas;
      if (m.indicador === 'Cumplimiento Auditorías') m.actual = k.cumplimiento_auditorias;
      if (m.indicador === 'Satisfacción Cliente') m.actual = k.satisfaccion_promedio;
      if (m.indicador === 'CAPA a Tiempo') m.actual = k.capa_a_tiempo;
      if (m.indicador === 'Calificación Proveedores') m.actual = k.calificacion_proveedores;
      m.cumplimiento_pct = m.unidad === 'qty' ? (m.actual <= m.meta ? 100 : Math.max(0, 100 - (m.actual - m.meta) * 20)) : Math.min(100, (m.actual / m.meta) * 100);
    });

    d.alertas = [];
    d.no_conformidades.filter(n => n.estatus === 'abierta' && n.severidad === 'critica').forEach(n => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'NC Crítica', referencia: n.id, mensaje: `${n.id} — ${n.descripcion}`, severidad: 'alta', ...this._meta() });
    });
    d.no_conformidades.filter(n => n.estatus === 'abierta' && n.dias_abierta > 15).forEach(n => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'NC Vencida', referencia: n.id, mensaje: `${n.id} abierta ${n.dias_abierta} días — ${n.area}`, severidad: 'media', ...this._meta() });
    });
    d.acciones_correctivas.filter(c => c.estatus !== 'cerrada' && c.dias_vencido > 0).forEach(c => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'CAPA Vencida', referencia: c.id, mensaje: `${c.id} vencida ${c.dias_vencido} días`, severidad: 'alta', ...this._meta() });
    });
    d.documentos_sgc.filter(doc => doc.estatus === 'por_vencer').forEach(doc => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Documento', referencia: doc.codigo, mensaje: `${doc.codigo} por vencer`, severidad: 'media', ...this._meta() });
    });
    d.certificaciones.filter(c => c.estatus === 'por_renovar').forEach(c => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Certificación', referencia: c.id, mensaje: `${c.norma} por renovar`, severidad: 'alta', ...this._meta() });
    });
    d.riesgos_calidad.filter(r => r.nivel >= 12 && r.estatus === 'activo').forEach(r => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Riesgo', referencia: r.id, mensaje: `${r.nombre} — nivel ${r.nivel}`, severidad: 'alta', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const ncAbiertas = d.no_conformidades.filter(n => n.estatus === 'abierta' || n.estatus === 'en_tratamiento').length;
    const ncMes = d.no_conformidades.filter(n => n.periodo === '2026-05').length;
    const capasAbiertas = d.acciones_correctivas.filter(c => c.estatus !== 'cerrada').length + d.acciones_preventivas.filter(c => c.estatus !== 'cerrada').length;
    const capasCerradas = d.acciones_correctivas.filter(c => c.estatus === 'cerrada').length;
    const capasTotal = d.acciones_correctivas.length;
    const capaATiempo = capasTotal ? (d.acciones_correctivas.filter(c => c.estatus === 'cerrada' && !c.dias_vencido).length / capasTotal * 100) : 100;
    const fpy = d.controles_produccion.length ? d.controles_produccion.reduce((s, c) => s + c.fpy_pct, 0) / d.controles_produccion.length : 97.2;
    const cumplAud = d.auditorias.length ? d.auditorias.reduce((s, a) => s + a.cumplimiento_pct, 0) / d.auditorias.length : 96;
    const satProm = d.encuestas_satisfaccion.length ? d.encuestas_satisfaccion.reduce((s, e) => s + e.puntaje, 0) / d.encuestas_satisfaccion.length : 4.3;
    const calProv = d.proveedores_calidad.length ? d.proveedores_calidad.reduce((s, p) => s + p.calificacion, 0) / d.proveedores_calidad.length : 4.5;
    const inspeccionesMes = d.inspecciones.filter(i => i.periodo === '2026-05').length;
    const riesgosAltos = d.riesgos_calidad.filter(r => r.nivel >= 12 && r.estatus === 'activo').length;

    return {
      fpy, nc_abiertas: ncAbiertas, nc_mes: ncMes, capas_abiertas: capasAbiertas,
      capas_cerradas: capasCerradas, capa_a_tiempo: capaATiempo, efectividad_capa: capasCerradas ? d.acciones_correctivas.filter(c => c.estatus === 'cerrada').reduce((s, c) => s + c.efectividad_pct, 0) / capasCerradas : 0,
      cumplimiento_auditorias: cumplAud, satisfaccion_promedio: satProm, calificacion_proveedores: calProv,
      inspecciones_mes: inspeccionesMes, auditorias_anio: d.auditorias.length, riesgos_altos: riesgosAltos,
      alertas_activas: d.alertas.length, documentos_vigentes: d.documentos_sgc.filter(doc => doc.estatus === 'vigente').length
    };
  },

  getTendenciaNC() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      total: this.data.no_conformidades.filter(n => n.periodo === m).length,
      abiertas: this.data.no_conformidades.filter(n => n.periodo === m && n.estatus !== 'cerrada').length,
      cerradas: this.data.no_conformidades.filter(n => n.periodo === m && n.estatus === 'cerrada').length,
      criticas: this.data.no_conformidades.filter(n => n.periodo === m && n.severidad === 'critica').length
    }));
  },

  getNcPorArea() {
    const map = {};
    this.data.no_conformidades.forEach(n => { map[n.area] = (map[n.area] || 0) + 1; });
    return Object.entries(map).map(([area, cantidad]) => ({ area, cantidad })).sort((a, b) => b.cantidad - a.cantidad);
  },

  getCapaPorEstatus() {
    const corr = this.data.acciones_correctivas;
    return [
      { estatus: 'abierta', cantidad: corr.filter(c => c.estatus === 'abierta').length },
      { estatus: 'en_proceso', cantidad: corr.filter(c => c.estatus === 'en_proceso').length },
      { estatus: 'cerrada', cantidad: corr.filter(c => c.estatus === 'cerrada').length }
    ];
  },

  getHeatmapData() {
    const months = this.data.meta.months;
    const areas = this.AREAS.slice(0, 7);
    const result = [];
    areas.forEach(area => {
      months.forEach(m => {
        result.push({
          area, periodo: m,
          valor: this.data.no_conformidades.filter(n => n.area === area && n.periodo === m).length
        });
      });
    });
    return result;
  },

  getSpcTendencia() {
    return this.data.spc_mediciones.slice(-24).map(s => ({
      fecha: s.fecha.slice(5), valor: s.valor, ucl: s.ucl, lcl: s.lcl, objetivo: s.objetivo
    }));
  },

  registrarNC(obj) {
    if (!this.can('registrar') && !this.can('crear')) return { error: 'Sin permiso para registrar NC' };
    const id = obj.id || this._uid('NC');
    const fecha = obj.fecha || new Date().toISOString().slice(0, 10);
    const nc = {
      id, fecha, periodo: fecha.slice(0, 7),
      area: obj.area || 'Cocina Caliente', clasificacion: obj.clasificacion || 'Proceso',
      severidad: obj.severidad || 'media', descripcion: obj.descripcion || 'No conformidad registrada',
      origen: obj.origen || 'Inspección', responsable: obj.responsable || this.CURRENT_USER.nombre,
      dias_abierta: 0, costo_estimado: obj.costo_estimado || 0, tiene_capa: false,
      estatus: 'abierta', ...this._meta({ estatus: 'abierta' })
    };
    this.data.no_conformidades.unshift(nc);
    this.log('no_conformidades', id, 'registrar', nc.descripcion);
    if (window.GrcSync) GrcSync.onNoConformidad(nc);
    else this._recalcAll();
    return { ok: true, id };
  },

  crearCapa(obj) {
    if (!this.can('capa') && !this.can('crear')) return { error: 'Sin permiso para crear CAPA' };
    const id = obj.id || this._uid('CAPA');
    const tipo = obj.tipo || 'correctiva';
    const arr = tipo === 'preventiva' ? this.data.acciones_preventivas : this.data.acciones_correctivas;
    const capa = {
      id, nc_id: obj.nc_id || null, tipo,
      descripcion: obj.descripcion || 'Acción CAPA registrada',
      responsable: obj.responsable || this.CURRENT_USER.nombre,
      fecha_compromiso: obj.fecha_compromiso || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      fecha_cierre: null, efectividad_pct: 0, dias_vencido: 0,
      estatus: 'abierta', ...this._meta({ estatus: 'abierta' })
    };
    arr.unshift(capa);
    if (capa.nc_id) {
      const nc = this.data.no_conformidades.find(n => n.id === capa.nc_id);
      if (nc) { nc.estatus = 'en_tratamiento'; nc.tiene_capa = true; }
    }
    this.log('capa', id, 'crear', capa.descripcion);
    if (window.GrcSync) GrcSync.onCapa({ ...capa, tipo });
    else this._recalcAll();
    return { ok: true, id };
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

window.CalidadData = CalidadData;