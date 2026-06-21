/**
 * COMPLIANCE DATA V20 — ERP Eben Ezer Aviation
 * Cumplimiento Regulatorio México · SAT · LFPDPPP · NOM Laboral · Código Ética · GrcSync
 */
const ComplianceData = {
  STORAGE_KEY: 'eea-compliance-v20',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-CMP-001', nombre: 'Lic. Ana Morales', rol: 'oficial', ip: '192.168.1.62', sesion: 'SES-CMP-' + Date.now() },

  ROLES: {
    analista: { label: 'Analista Compliance', permisos: ['ver', 'exportar', 'registrar', 'documentar'] },
    oficial: { label: 'Oficial de Cumplimiento', permisos: ['ver', 'exportar', 'registrar', 'evaluar', 'incidente', 'capa', 'aprobar'] },
    auditor: { label: 'Auditor Interno', permisos: ['ver', 'exportar', 'auditar', 'evaluar'] },
    director: { label: 'Director Legal', permisos: ['ver', 'exportar', 'registrar', 'evaluar', 'incidente', 'capa', 'aprobar', 'autorizar', 'configurar'] },
    dpo: { label: 'DPO / Privacidad', permisos: ['ver', 'exportar', 'registrar', 'evaluar', 'privacidad', 'incidente'] }
  },

  MARCOS_MX: [
    { id: 'SAT', label: 'SAT / Fiscal', norma: 'CFF · CFDI 4.0 · Contabilidad Electrónica', area: 'Fiscal' },
    { id: 'LFPDPPP', label: 'LFPDPPP', norma: 'Ley Federal Protección Datos Personales', area: 'Privacidad' },
    { id: 'NOM-035', label: 'NOM-035-STPS', norma: 'Factores de riesgo psicosocial', area: 'Laboral' },
    { id: 'NOM-030', label: 'NOM-030-STPS', norma: 'Servicios preventivos de seguridad', area: 'Laboral' },
    { id: 'LFT', label: 'LFT / IMSS', norma: 'Ley Federal del Trabajo · Cuotas obrero-patronales', area: 'Laboral' },
    { id: 'ETICA', label: 'Código de Ética', norma: 'Código Corporativo EEA · Conducta empresarial', area: 'Ética' },
    { id: 'ANTICORR', label: 'Anticorrupción', norma: 'Ley General Responsabilidades Administrativas', area: 'Anticorrupción' },
    { id: 'COMPRAS', label: 'Compliance Compras', norma: 'LAASSP · Proveedores · Conflictos de interés', area: 'Compras' },
    { id: 'VENTAS', label: 'Compliance Ventas', norma: 'PROFECO · Facturación · Publicidad', area: 'Ventas' }
  ],

  COMPLIANCE_AREAS: ['Fiscal', 'Privacidad', 'Laboral', 'Ética', 'Anticorrupción', 'Compras', 'Ventas', 'Operaciones', 'Documental'],

  MENUS: [
    { id: 'dashboard', label: 'Dashboard Compliance', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'cms', label: 'CMS Normativo', icon: 'book-open', group: 'Marco' },
    { id: 'marco', label: 'Marco Regulatorio', icon: 'scale', group: 'Marco' },
    { id: 'obligaciones', label: 'Obligaciones', icon: 'list-checks', group: 'Marco' },
    { id: 'evaluacion', label: 'Evaluación de Cumplimiento', icon: 'clipboard-check', group: 'Evaluación' },
    { id: 'riesgos', label: 'Riesgos Compliance', icon: 'alert-triangle', group: 'Evaluación' },
    { id: 'auditorias', label: 'Auditorías', icon: 'search', group: 'Evaluación' },
    { id: 'no-conformidades', label: 'No Conformidades', icon: 'x-octagon', group: 'Acciones' },
    { id: 'capa', label: 'CAPA Compliance', icon: 'wrench', group: 'Acciones' },
    { id: 'documental', label: 'Control Documental', icon: 'folder-lock', group: 'Acciones' },
    { id: 'etica', label: 'Código de Ética', icon: 'heart-handshake', group: 'Ética' },
    { id: 'anticorrupcion', label: 'Anticorrupción', icon: 'ban', group: 'Ética' },
    { id: 'privacidad', label: 'Privacidad LFPDPPP', icon: 'shield', group: 'Regulatorio MX' },
    { id: 'fiscal', label: 'Fiscal SAT', icon: 'landmark', group: 'Regulatorio MX' },
    { id: 'laboral', label: 'Laboral NOM', icon: 'hard-hat', group: 'Regulatorio MX' },
    { id: 'compras', label: 'Compliance Compras', icon: 'shopping-cart', group: 'Procesos' },
    { id: 'ventas', label: 'Compliance Ventas', icon: 'store', group: 'Procesos' },
    { id: 'monitoreo', label: 'Monitoreo Continuo', icon: 'radar', group: 'Procesos' },
    { id: 'incidentes', label: 'Incidentes', icon: 'siren', group: 'Procesos' },
    { id: 'formacion', label: 'Formación Compliance', icon: 'graduation-cap', group: 'Capacitación' },
    { id: 'kpis', label: 'KPI e Indicadores', icon: 'gauge', group: 'BI' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'ia', label: 'IA Compliance', icon: 'sparkles', group: 'BI' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'autorizaciones', label: 'Autorizaciones', icon: 'shield-check', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.compliance || this._generateSeed();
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Compliance', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.marco && f.marco !== 'Todos' && r.marco !== f.marco && r.marco_id !== f.marco) return false;
      if (f.area && f.area !== 'Todos' && r.area !== f.area) return false;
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
    const responsables = ['Lic. Ana Morales', 'C.P. Luis Herrera', 'Ing. Patricia Ruiz', 'Lic. Jorge Campos'];

    const marco_regulatorio = this.MARCOS_MX.map((m, i) => ({
      id: `MAR-${String(i + 1).padStart(3, '0')}`, codigo: m.id, nombre: m.label, norma: m.norma, area: m.area,
      vigencia: '2026-12-31', autoridad: m.id === 'SAT' ? 'SAT' : m.id === 'LFPDPPP' ? 'INAI' : m.id.startsWith('NOM') || m.id === 'LFT' ? 'STPS' : 'Interno',
      criticidad: ['SAT', 'LFPDPPP', 'ANTICORR'].includes(m.id) ? 'alta' : 'media',
      cumplimiento_pct: 0, obligaciones_total: 0, obligaciones_cumplidas: 0, estatus: 'vigente', ...this._meta()
    }));

    const cms_contenidos = [
      { id: 'CMS-001', titulo: 'Manual Código de Ética EEA', tipo: 'Política', marco: 'ETICA', version: '3.1', fecha_publicacion: '2025-01-15', vistas: 0, estatus: 'publicado', ...this._meta() },
      { id: 'CMS-002', titulo: 'Aviso de Privacidad Integral', tipo: 'Aviso', marco: 'LFPDPPP', version: '2.0', fecha_publicacion: '2025-06-01', vistas: 0, estatus: 'publicado', ...this._meta() },
      { id: 'CMS-003', titulo: 'Política Anticorrupción y Soborno', tipo: 'Política', marco: 'ANTICORR', version: '1.4', fecha_publicacion: '2024-11-20', vistas: 0, estatus: 'publicado', ...this._meta() },
      { id: 'CMS-004', titulo: 'Guía CFDI 4.0 Restaurante', tipo: 'Guía', marco: 'SAT', version: '4.0', fecha_publicacion: '2025-03-10', vistas: 0, estatus: 'publicado', ...this._meta() },
      { id: 'CMS-005', titulo: 'Protocolo NOM-035 Evaluación', tipo: 'Procedimiento', marco: 'NOM-035', version: '1.0', fecha_publicacion: '2025-08-01', vistas: 0, estatus: 'revision', ...this._meta({ estatus: 'revision' }) }
    ];

    const obligaciones = [];
    let oblN = 1;
    marco_regulatorio.forEach(m => {
      const n = m.codigo === 'SAT' ? 8 : m.codigo === 'LFPDPPP' ? 6 : 4;
      for (let i = 0; i < n; i++) {
        const cumplida = i < n - 1 || m.codigo !== 'LFPDPPP';
        obligaciones.push({
          id: `OBL-${String(oblN++).padStart(4, '0')}`, marco_id: m.codigo, marco: m.nombre, area: m.area,
          descripcion: ['Declaración mensual', 'Aviso privacidad actualizado', 'Evaluación NOM-035', 'Código conducta firmado', 'Lista negra proveedores', 'Retención documental 5 años', 'Capacitación anual', 'Reporte incidentes'][i % 8],
          periodicidad: ['Mensual', 'Anual', 'Semestral', 'Trimestral'][i % 4], responsable: responsables[i % 4],
          fecha_limite: '2026-06-30', fecha_cumplimiento: cumplida ? '2026-05-15' : null,
          estatus: cumplida ? 'cumplida' : 'pendiente', periodo: '2026-05', ...this._meta({ estatus: cumplida ? 'cumplida' : 'pendiente' })
        });
      }
    });

    const evaluaciones = marco_regulatorio.map((m, i) => ({
      id: `EVL-${String(i + 1).padStart(3, '0')}`, marco_id: m.codigo, marco: m.nombre, area: m.area,
      fecha: '2026-05-20', evaluador: 'Lic. Ana Morales', puntaje: 0, hallazgos: 0,
      estatus: i < 6 ? 'cerrada' : 'en_proceso', ...this._meta({ estatus: i < 6 ? 'cerrada' : 'en_proceso' })
    }));

    const riesgos_compliance = [
      { id: 'RSK-CMP-001', codigo: 'RSK-CMP-001', nombre: 'Incumplimiento timbrado CFDI', categoria: 'Fiscal', area: 'Fiscal', marco: 'SAT', probabilidad: 2, impacto: 5, nivel: 10, tratamiento: 'reducir', estatus: 'activo', fecha: '2026-04-10', ...this._meta() },
      { id: 'RSK-CMP-002', codigo: 'RSK-CMP-002', nombre: 'Fuga datos clientes CRM', categoria: 'Privacidad', area: 'Privacidad', marco: 'LFPDPPP', probabilidad: 3, impacto: 5, nivel: 15, tratamiento: 'reducir', estatus: 'activo', fecha: '2026-03-15', ...this._meta() },
      { id: 'RSK-CMP-003', codigo: 'RSK-CMP-003', nombre: 'Incumplimiento NOM-035', categoria: 'Laboral', area: 'Laboral', marco: 'NOM-035', probabilidad: 3, impacto: 4, nivel: 12, tratamiento: 'mitigar', estatus: 'activo', fecha: '2026-02-01', ...this._meta() },
      { id: 'RSK-CMP-004', codigo: 'RSK-CMP-004', nombre: 'Conflicto interés proveedor', categoria: 'Anticorrupción', area: 'Compras', marco: 'COMPRAS', probabilidad: 2, impacto: 4, nivel: 8, tratamiento: 'evitar', estatus: 'monitoreo', fecha: '2026-01-20', ...this._meta({ estatus: 'monitoreo' }) }
    ];

    const auditorias = months.filter((_, i) => i % 2 === 0).map((m, i) => ({
      id: `AUD-CMP-${String(i + 1).padStart(3, '0')}`, folio: `AC-${m.replace('-', '')}`,
      tipo: ['Interna', 'Externa', 'Seguimiento'][i % 3], marco: this.MARCOS_MX[i % this.MARCOS_MX.length].label,
      area: this.MARCOS_MX[i % this.MARCOS_MX.length].area, fecha_inicio: m + '-05', fecha_fin: m + '-12',
      auditor: responsables[i % 4], hallazgos: 0, nc_generadas: 0, estatus: i < 5 ? 'cerrada' : 'programada',
      periodo: m, ...this._meta({ estatus: i < 5 ? 'cerrada' : 'programada' })
    }));

    const no_conformidades_reg = [
      { id: 'NC-CMP-001', marco: 'SAT', area: 'Fiscal', severidad: 'media', descripcion: 'Retención incompleta de XML CFDI en almacén digital', origen: 'Auditoría Interna', fecha: '2026-04-18', responsable: 'C.P. Luis Herrera', estatus: 'abierta', ...this._meta({ estatus: 'abierta' }) },
      { id: 'NC-CMP-002', marco: 'LFPDPPP', area: 'Privacidad', severidad: 'alta', descripcion: 'Base de datos marketing sin consentimiento expreso ARCO', origen: 'Monitoreo', fecha: '2026-05-02', responsable: 'Lic. Ana Morales', estatus: 'en_proceso', ...this._meta({ estatus: 'en_proceso' }) },
      { id: 'NC-CMP-003', marco: 'NOM-035', area: 'Laboral', severidad: 'media', descripcion: 'Evaluación psicosocial pendiente en turno nocturno', origen: 'STPS', fecha: '2026-03-28', responsable: 'Ing. Patricia Ruiz', estatus: 'cerrada', ...this._meta({ estatus: 'cerrada' }) }
    ];

    const capa_compliance = [
      { id: 'CAPA-CMP-001', nc_id: 'NC-CMP-001', tipo: 'correctiva', descripcion: 'Migrar XML a repositorio documental con retención 5 años', responsable: 'C.P. Luis Herrera', fecha_compromiso: '2026-07-15', avance_pct: 45, estatus: 'en_proceso', ...this._meta({ estatus: 'en_proceso' }) },
      { id: 'CAPA-CMP-002', nc_id: 'NC-CMP-002', tipo: 'correctiva', descripcion: 'Implementar doble opt-in y registro consentimientos ARCO', responsable: 'Lic. Ana Morales', fecha_compromiso: '2026-06-30', avance_pct: 70, estatus: 'en_proceso', ...this._meta({ estatus: 'en_proceso' }) },
      { id: 'CAPA-CMP-003', nc_id: 'NC-CMP-003', tipo: 'preventiva', descripcion: 'Calendario anual evaluaciones NOM-035 por área', responsable: 'Ing. Patricia Ruiz', fecha_compromiso: '2026-06-01', avance_pct: 100, estatus: 'cerrada', ...this._meta({ estatus: 'cerrada' }) }
    ];

    const documental = [
      { id: 'DOC-CMP-001', tipo: 'Política', folio: 'POL-ETICA-2025', marco: 'ETICA', area: 'Ética', vigencia: '2027-12-31', estatus: 'vigente', ...this._meta() },
      { id: 'DOC-CMP-002', tipo: 'Aviso Privacidad', folio: 'AVP-2025-V2', marco: 'LFPDPPP', area: 'Privacidad', vigencia: '2026-12-31', estatus: 'vigente', ...this._meta() },
      { id: 'DOC-CMP-003', tipo: 'Constancia SAT', folio: 'CSF-EEA-2026', marco: 'SAT', area: 'Fiscal', vigencia: '2026-12-31', estatus: 'vigente', ...this._meta() },
      { id: 'DOC-CMP-004', tipo: 'Evaluación NOM', folio: 'NOM035-2026-Q1', marco: 'NOM-035', area: 'Laboral', vigencia: '2026-09-30', estatus: 'por_vencer', ...this._meta({ estatus: 'por_vencer' }) }
    ];

    const codigo_etica = [
      { id: 'ETC-001', principio: 'Integridad', descripcion: 'Actuar con honestidad en todas las operaciones', cumplimiento_pct: 0, firmas_pct: 0, estatus: 'vigente', ...this._meta() },
      { id: 'ETC-002', principio: 'Confidencialidad', descripcion: 'Proteger información sensible de clientes y empleados', cumplimiento_pct: 0, firmas_pct: 0, estatus: 'vigente', ...this._meta() },
      { id: 'ETC-003', principio: 'Respeto', descripcion: 'Ambiente libre de discriminación y acoso', cumplimiento_pct: 0, firmas_pct: 0, estatus: 'vigente', ...this._meta() },
      { id: 'ETC-004', principio: 'Cumplimiento Legal', descripcion: 'Observar leyes fiscales, laborales y de protección de datos', cumplimiento_pct: 0, firmas_pct: 0, estatus: 'vigente', ...this._meta() }
    ];

    const etica_reportes = [
      { id: 'ETH-R-001', tipo: 'Línea ética', reportante: 'Anónimo', descripcion: 'Posible favoritismo en selección proveedor catering', fecha: '2026-05-10', estatus: 'investigacion', ...this._meta({ estatus: 'investigacion' }) },
      { id: 'ETH-R-002', tipo: 'Denuncia', reportante: 'Empleado #142', descripcion: 'Uso indebido de tarjeta corporativa en gastos personales', fecha: '2026-04-22', estatus: 'cerrada', ...this._meta({ estatus: 'cerrada' }) }
    ];

    const anticorrupcion = [
      { id: 'AC-001', control: 'Due diligence proveedores', descripcion: 'Verificación listas negras y conflictos de interés', frecuencia: 'Por alta', cumplimiento_pct: 0, estatus: 'activo', ...this._meta() },
      { id: 'AC-002', control: 'Límite regalos y hospitalidad', descripcion: 'Tope $2,500 MXN por evento corporativo', frecuencia: 'Continuo', cumplimiento_pct: 0, estatus: 'activo', ...this._meta() },
      { id: 'AC-003', control: 'Capacitación anticorrupción', descripcion: 'Curso anual obligatorio mandos medios+', frecuencia: 'Anual', cumplimiento_pct: 0, estatus: 'activo', ...this._meta() }
    ];

    const privacidad = [
      { id: 'PRV-001', titulo: 'Inventario de datos personales', tipo: 'ARCO', titular: 'Clientes CRM', base_legal: 'Consentimiento', riesgo: 'medio', estatus: 'vigente', ...this._meta() },
      { id: 'PRV-002', titulo: 'Transferencias a terceros', tipo: 'Transferencia', titular: 'Proveedores SaaS', base_legal: 'Contrato', riesgo: 'alto', estatus: 'revision', ...this._meta({ estatus: 'revision' }) },
      { id: 'PRV-003', titulo: 'Derechos ARCO', tipo: 'Procedimiento', titular: 'Todos', base_legal: 'LFPDPPP Art. 29', riesgo: 'bajo', estatus: 'vigente', ...this._meta() },
      { id: 'PRV-004', titulo: 'Brecha de seguridad — protocolo', tipo: 'Incidente', titular: 'Empleados', base_legal: 'LFPDPPP Art. 19', riesgo: 'alto', estatus: 'vigente', ...this._meta() }
    ];

    const fiscal_sat = [
      { id: 'FIS-001', obligacion: 'Declaración IVA mensual', periodicidad: 'Mensual', ultimo_cumplimiento: '2026-05-17', proximo_vencimiento: '2026-06-17', estatus: 'al_dia', ...this._meta() },
      { id: 'FIS-002', obligacion: 'DIOT proveedores', periodicidad: 'Mensual', ultimo_cumplimiento: '2026-05-20', proximo_vencimiento: '2026-06-20', estatus: 'al_dia', ...this._meta() },
      { id: 'FIS-003', obligacion: 'Contabilidad electrónica', periodicidad: 'Mensual', ultimo_cumplimiento: '2026-05-25', proximo_vencimiento: '2026-06-25', estatus: 'al_dia', ...this._meta() },
      { id: 'FIS-004', obligacion: 'CFDI cancelación en plazo', periodicidad: 'Continuo', ultimo_cumplimiento: '2026-05-28', proximo_vencimiento: '—', estatus: 'alerta', ...this._meta({ estatus: 'alerta' }) }
    ];

    const laboral_nom = [
      { id: 'LAB-001', norma: 'NOM-035-STPS', requisito: 'Identificación factores riesgo psicosocial', cumplimiento_pct: 0, empleados_evaluados: 0, estatus: 'en_proceso', ...this._meta({ estatus: 'en_proceso' }) },
      { id: 'LAB-002', norma: 'NOM-030-STPS', requisito: 'Servicios preventivos medicina trabajo', cumplimiento_pct: 0, empleados_evaluados: 0, estatus: 'cumplido', ...this._meta({ estatus: 'cumplido' }) },
      { id: 'LAB-003', norma: 'LFT Art. 132', requisito: 'Contratos colectivos e individuales vigentes', cumplimiento_pct: 0, empleados_evaluados: 0, estatus: 'cumplido', ...this._meta() },
      { id: 'LAB-004', norma: 'IMSS', requisito: 'Cuotas obrero-patronales al corriente', cumplimiento_pct: 0, empleados_evaluados: 0, estatus: 'cumplido', ...this._meta() }
    ];

    const compras_compliance = [
      { id: 'CCP-001', proceso: 'Alta proveedor', control: 'Validación RFC lista 69-B SAT', cumplimiento_pct: 0, incidencias: 0, estatus: 'activo', ...this._meta() },
      { id: 'CCP-002', proceso: 'Licitación', control: 'Tres cotizaciones mínimo >$50K', cumplimiento_pct: 0, incidencias: 0, estatus: 'activo', ...this._meta() },
      { id: 'CCP-003', proceso: 'Contratos', control: 'Cláusula anticorrupción obligatoria', cumplimiento_pct: 0, incidencias: 0, estatus: 'activo', ...this._meta() }
    ];

    const ventas_compliance = [
      { id: 'VC-001', proceso: 'Facturación', control: 'CFDI 4.0 datos fiscales validados', cumplimiento_pct: 0, incidencias: 0, estatus: 'activo', ...this._meta() },
      { id: 'VC-002', proceso: 'Promociones', control: 'Términos PROFECO en material publicitario', cumplimiento_pct: 0, incidencias: 0, estatus: 'activo', ...this._meta() },
      { id: 'VC-003', proceso: 'Devoluciones', control: 'Política 30 días documentada y visible', cumplimiento_pct: 0, incidencias: 0, estatus: 'activo', ...this._meta() }
    ];

    const monitoreo = months.map((m, i) => ({
      id: `MON-${String(i + 1).padStart(3, '0')}`, periodo: m, fecha: m + '-28',
      indicador: ['Cumplimiento global', 'Obligaciones vencidas', 'Incidentes abiertos', 'CAPA vencidas'][i % 4],
      valor: 0, umbral: 90, estatus: 'normal', ...this._meta()
    }));

    const incidentes_compliance = [
      { id: 'INC-CMP-001', tipo: 'Fiscal', area: 'Fiscal', marco: 'SAT', severidad: 'media', descripcion: 'Factura con RFC receptor incorrecto detectada en conciliación', fecha: '2026-05-12', responsable: 'C.P. Luis Herrera', riesgo: false, estatus: 'cerrado', ...this._meta({ estatus: 'cerrado' }) },
      { id: 'INC-CMP-002', tipo: 'Privacidad', area: 'Privacidad', marco: 'LFPDPPP', severidad: 'alta', descripcion: 'Envío masivo email sin opt-out — posible violación ARCO', fecha: '2026-05-18', responsable: 'Lic. Ana Morales', riesgo: true, estatus: 'abierto', ...this._meta({ estatus: 'abierto' }) }
    ];

    const formacion = [
      { id: 'FOR-001', curso: 'Código de Ética Corporativo', marco: 'ETICA', modalidad: 'E-learning', duracion_hrs: 2, participantes: 0, cumplimiento_pct: 0, estatus: 'activo', ...this._meta() },
      { id: 'FOR-002', curso: 'LFPDPPP para mandos medios', marco: 'LFPDPPP', modalidad: 'Presencial', duracion_hrs: 4, participantes: 0, cumplimiento_pct: 0, estatus: 'activo', ...this._meta() },
      { id: 'FOR-003', curso: 'Prevención de lavado de dinero', marco: 'SAT', modalidad: 'Webinar', duracion_hrs: 3, participantes: 0, cumplimiento_pct: 0, estatus: 'programado', ...this._meta({ estatus: 'programado' }) },
      { id: 'FOR-004', curso: 'NOM-035 factores psicosociales', marco: 'NOM-035', modalidad: 'Híbrido', duracion_hrs: 6, participantes: 0, cumplimiento_pct: 0, estatus: 'activo', ...this._meta() }
    ];

    const ia_insights = [
      { id: 'IA-CMP-001', tipo: 'Riesgo Regulatorio', referencia: 'LFPDPPP', mensaje: 'Probabilidad 72% de observación INAI por consentimientos incompletos en base CRM', confianza: 0.72, estatus: 'activo', ...this._meta() },
      { id: 'IA-CMP-002', tipo: 'Predicción SAT', referencia: 'FIS-004', mensaje: 'Patrón de cancelaciones CFDI fuera de plazo — riesgo multa en 45 días', confianza: 0.68, estatus: 'activo', ...this._meta() },
      { id: 'IA-CMP-003', tipo: 'CAPA Vencida', referencia: 'CAPA-CMP-001', mensaje: 'CAPA fiscal con avance estancado — escalar a Director Legal', confianza: 0.85, estatus: 'activo', ...this._meta() }
    ];

    const autorizaciones = [
      { id: 'AUT-CMP-001', tipo: 'Excepción política regalos', referencia: 'AC-002', solicitante: 'KAM Roberto Sánchez', monto: 4800, nivel: 2, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-CMP-002', tipo: 'Transferencia datos internacional', referencia: 'PRV-002', solicitante: 'Lic. Ana Morales', monto: 0, nivel: 3, estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) }
    ];

    const configuracion = {
      id: 'CFG-CMP-001', meta_cumplimiento_pct: 95, meta_capacitacion_pct: 90, dias_alerta_obligacion: 15,
      marcos_activos: this.MARCOS_MX.map(m => m.id),
      integraciones: { grc_sync: true, calidad: true, iso: true, riesgos: true, finanzas: true, rrhh: true, crm: true },
      ...this._meta()
    };

    return {
      marco_regulatorio, cms_contenidos, obligaciones, evaluaciones, riesgos_compliance, auditorias,
      no_conformidades_reg, capa_compliance, documental, codigo_etica, etica_reportes, anticorrupcion,
      privacidad, fiscal_sat, laboral_nom, compras_compliance, ventas_compliance, monitoreo,
      incidentes_compliance, formacion, ia_insights, autorizaciones, configuracion, alertas: [],
      heatmap_areas: [],
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'compliance', registro_id: '—', accion: 'inicializar', detalle: 'Seed V20 Compliance — SAT · LFPDPPP · NOM · Ética · GrcSync' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Compliance', accion: 'inicializar', entidad: 'sistema', detalle: 'Marco regulatorio México · 27 menús · heatmap por área' }],
      meta: { months, empresa: 'Restaurante El Sabor Norteño', version: 'V20', marcos: this.MARCOS_MX, areas: this.COMPLIANCE_AREAS }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    d.marco_regulatorio.forEach(m => {
      const obls = d.obligaciones.filter(o => o.marco_id === m.codigo);
      m.obligaciones_total = obls.length;
      m.obligaciones_cumplidas = obls.filter(o => o.estatus === 'cumplida').length;
      const evl = d.evaluaciones.find(e => e.marco_id === m.codigo);
      m.cumplimiento_pct = evl?.puntaje ?? (obls.length ? (m.obligaciones_cumplidas / obls.length * 100) : 0);
    });

    d.evaluaciones.forEach(e => {
      const obls = d.obligaciones.filter(o => o.marco_id === e.marco_id);
      const cumplidas = obls.filter(o => o.estatus === 'cumplida').length;
      e.puntaje = obls.length ? Math.round(cumplidas / obls.length * 100) : 0;
      e.hallazgos = d.no_conformidades_reg.filter(n => n.marco === e.marco_id || n.area === e.area).length;
    });

    d.riesgos_compliance.forEach(r => { r.nivel = (r.probabilidad || 1) * (r.impacto || 1); });

    d.auditorias.forEach(a => {
      a.hallazgos = Math.round(1 + Math.random() * 3);
      a.nc_generadas = d.no_conformidades_reg.filter(n => n.origen?.includes('Auditoría')).length;
    });

    d.capa_compliance.forEach(c => {
      if (c.estatus !== 'cerrada') {
        const dias = Math.ceil((new Date(c.fecha_compromiso) - new Date('2026-06-19')) / 86400000);
        c.dias_restantes = dias;
        if (dias < 0 && c.avance_pct < 100) c.estatus = 'vencida';
      }
    });

    d.codigo_etica.forEach(e => {
      e.cumplimiento_pct = 88 + Math.round(Math.random() * 10);
      e.firmas_pct = 92 + Math.round(Math.random() * 6);
    });

    d.anticorrupcion.forEach(a => { a.cumplimiento_pct = 85 + Math.round(Math.random() * 12); });
    d.privacidad.forEach(p => { p.registros = Math.round(1200 + Math.random() * 800); });
    d.fiscal_sat.forEach(f => { f.cfdi_mes = Math.round(850 + Math.random() * 200); });
    d.laboral_nom.forEach(l => {
      l.empleados_evaluados = l.norma === 'NOM-035-STPS' ? 68 : 142;
      l.cumplimiento_pct = l.estatus === 'cumplido' ? 100 : l.estatus === 'en_proceso' ? 72 : 95;
    });
    d.compras_compliance.forEach(c => { c.cumplimiento_pct = 90 + Math.round(Math.random() * 8); c.incidencias = Math.round(Math.random() * 2); });
    d.ventas_compliance.forEach(v => { v.cumplimiento_pct = 93 + Math.round(Math.random() * 6); v.incidencias = Math.round(Math.random() * 2); });
    d.cms_contenidos.forEach(c => { c.vistas = Math.round(50 + Math.random() * 400); });
    d.formacion.forEach(f => {
      f.participantes = Math.round(25 + Math.random() * 80);
      f.cumplimiento_pct = f.estatus === 'programado' ? 0 : 75 + Math.round(Math.random() * 20);
    });
    d.monitoreo.forEach(m => {
      const k = this.getKpis();
      m.valor = [k.cumplimiento_global, k.obligaciones_pendientes, k.incidentes_abiertos, k.capa_vencidas][['Cumplimiento global', 'Obligaciones vencidas', 'Incidentes abiertos', 'CAPA vencidas'].indexOf(m.indicador)] || k.cumplimiento_global;
      m.estatus = m.valor >= m.umbral ? 'normal' : m.valor >= m.umbral * 0.85 ? 'atencion' : 'critico';
    });

    d.heatmap_areas = this.COMPLIANCE_AREAS.map(area => {
      const marcos = d.marco_regulatorio.filter(m => m.area === area);
      const obls = d.obligaciones.filter(o => o.area === area);
      const cumplidas = obls.filter(o => o.estatus === 'cumplida').length;
      const score = marcos.length ? Math.round(marcos.reduce((s, m) => s + m.cumplimiento_pct, 0) / marcos.length) : (obls.length ? Math.round(cumplidas / obls.length * 100) : 85);
      const riesgos = d.riesgos_compliance.filter(r => r.area === area && r.estatus === 'activo').length;
      const ncs = d.no_conformidades_reg.filter(n => n.area === area && n.estatus !== 'cerrada').length;
      let nivel = 'verde';
      if (score < 75 || ncs > 1) nivel = 'rojo';
      else if (score < 85 || riesgos > 1) nivel = 'amarillo';
      else if (score < 92) nivel = 'azul';
      return { area, score, obligaciones: obls.length, cumplidas, riesgos, ncs, nivel };
    });

    d.alertas = [];
    d.obligaciones.filter(o => o.estatus === 'pendiente').forEach(o => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Obligación', referencia: o.id, mensaje: `Pendiente: ${o.descripcion} (${o.marco})`, severidad: 'media', ...this._meta() });
    });
    d.no_conformidades_reg.filter(n => n.estatus === 'abierta').forEach(n => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'NC Regulatoria', referencia: n.id, mensaje: `${n.marco}: ${n.descripcion}`, severidad: n.severidad, ...this._meta() });
    });
    d.incidentes_compliance.filter(i => i.estatus === 'abierto').forEach(i => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Incidente', referencia: i.id, mensaje: i.descripcion, severidad: i.severidad === 'alta' ? 'alta' : 'media', ...this._meta() });
    });
    d.capa_compliance.filter(c => c.estatus === 'vencida').forEach(c => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'CAPA', referencia: c.id, mensaje: `CAPA vencida: ${c.descripcion}`, severidad: 'alta', ...this._meta() });
    });
    d.documental.filter(doc => doc.estatus === 'por_vencer').forEach(doc => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Documental', referencia: doc.folio, mensaje: `${doc.tipo} por vencer`, severidad: 'media', ...this._meta() });
    });
    d.ia_insights.filter(i => i.confianza >= 0.75).forEach(i => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'IA', referencia: i.referencia, mensaje: i.mensaje, severidad: 'baja', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const obls = d.obligaciones;
    const cumplidas = obls.filter(o => o.estatus === 'cumplida').length;
    const cumplimientoGlobal = obls.length ? (cumplidas / obls.length * 100) : 0;
    const marcos = d.marco_regulatorio;
    const riesgosAltos = d.riesgos_compliance.filter(r => r.nivel >= 12 && r.estatus === 'activo').length;
    const ncAbiertas = d.no_conformidades_reg.filter(n => n.estatus !== 'cerrada').length;
    const capaAbiertas = d.capa_compliance.filter(c => c.estatus !== 'cerrada').length;
    const capaVencidas = d.capa_compliance.filter(c => c.estatus === 'vencida').length;
    const incidentesAbiertos = d.incidentes_compliance.filter(i => i.estatus === 'abierto').length;
    const formacionPct = d.formacion.filter(f => f.estatus !== 'programado').reduce((s, f) => s + f.cumplimiento_pct, 0) / Math.max(d.formacion.filter(f => f.estatus !== 'programado').length, 1);

    return {
      cumplimiento_global: cumplimientoGlobal,
      marcos_vigentes: marcos.length,
      marcos_cumplidos: marcos.filter(m => m.cumplimiento_pct >= 90).length,
      obligaciones_total: obls.length,
      obligaciones_cumplidas: cumplidas,
      obligaciones_pendientes: obls.filter(o => o.estatus === 'pendiente').length,
      riesgos_activos: d.riesgos_compliance.filter(r => r.estatus === 'activo').length,
      riesgos_altos: riesgosAltos,
      nc_abiertas: ncAbiertas,
      capa_abiertas: capaAbiertas,
      capa_vencidas: capaVencidas,
      incidentes_abiertos: incidentesAbiertos,
      incidentes_mes: d.incidentes_compliance.filter(i => i.fecha?.startsWith('2026-05')).length,
      auditorias_programadas: d.auditorias.filter(a => a.estatus === 'programada').length,
      formacion_pct: formacionPct,
      alertas_activas: d.alertas.length,
      score_sat: marcos.find(m => m.codigo === 'SAT')?.cumplimiento_pct || 0,
      score_lfpdppp: marcos.find(m => m.codigo === 'LFPDPPP')?.cumplimiento_pct || 0,
      score_laboral: Math.round((marcos.filter(m => m.area === 'Laboral').reduce((s, m) => s + m.cumplimiento_pct, 0)) / Math.max(marcos.filter(m => m.area === 'Laboral').length, 1)),
      score_etica: marcos.find(m => m.codigo === 'ETICA')?.cumplimiento_pct || 0
    };
  },

  getHeatmapPorArea() { return this.data.heatmap_areas || []; },

  getTendenciaCumplimiento() {
    return this.data.meta.months.map(m => {
      const obls = this.data.obligaciones.filter(o => o.periodo === m || o.fecha?.startsWith(m));
      const cumplidas = obls.filter(o => o.estatus === 'cumplida').length;
      const pct = obls.length ? (cumplidas / obls.length * 100) : 88 + Math.random() * 8;
      return { periodo: m, cumplimiento: Math.round(pct), incidentes: this.data.incidentes_compliance.filter(i => i.fecha?.startsWith(m)).length };
    });
  },

  getCumplimientoPorMarco() {
    return this.data.marco_regulatorio.map(m => ({ marco: m.codigo, label: m.nombre, valor: m.cumplimiento_pct, area: m.area }));
  },

  evaluarCumplimiento(marcoId) {
    if (!this.can('evaluar') && !this.can('auditar')) return { error: 'Sin permiso para evaluar cumplimiento' };
    const marco = this.data.marco_regulatorio.find(m => m.codigo === marcoId || m.id === marcoId);
    if (!marco) return { error: 'Marco regulatorio no encontrado' };

    const obls = this.data.obligaciones.filter(o => o.marco_id === marco.codigo);
    const cumplidas = obls.filter(o => o.estatus === 'cumplida').length;
    const puntaje = obls.length ? Math.round(cumplidas / obls.length * 100) : 0;
    const hallazgos = this.data.no_conformidades_reg.filter(n => n.marco === marco.codigo || n.area === marco.area).length;

    let evl = this.data.evaluaciones.find(e => e.marco_id === marco.codigo);
    if (!evl) {
      evl = { id: this._uid('EVL'), marco_id: marco.codigo, marco: marco.nombre, area: marco.area, fecha: new Date().toISOString().slice(0, 10), evaluador: this.CURRENT_USER.nombre, estatus: 'cerrada', ...this._meta({ estatus: 'cerrada' }) };
      this.data.evaluaciones.unshift(evl);
    }
    evl.puntaje = puntaje;
    evl.hallazgos = hallazgos;
    evl.fecha = new Date().toISOString().slice(0, 10);
    evl.evaluador = this.CURRENT_USER.nombre;
    evl.estatus = 'cerrada';
    evl.updated_at = this._ts();

    marco.cumplimiento_pct = puntaje;
    marco.updated_at = this._ts();

    this.log('evaluaciones', evl.id, 'evaluar', `${marco.codigo}: ${puntaje}% — ${hallazgos} hallazgos`);
    this._recalcAll();
    return { ok: true, id: evl.id, puntaje, hallazgos };
  },

  registrarIncidente(obj) {
    if (!this.can('incidente') && !this.can('registrar')) return { error: 'Sin permiso para registrar incidentes' };
    const payload = {
      tipo: obj.tipo || 'Regulatorio', area: obj.area || 'Operaciones', marco: obj.marco || '—',
      severidad: obj.severidad || 'media', descripcion: obj.descripcion || 'Incidente compliance',
      responsable: obj.responsable || this.CURRENT_USER.nombre, riesgo: obj.riesgo ?? (obj.severidad === 'alta')
    };

    let id;
    if (window.GrcSync) {
      id = GrcSync.onIncidenteCompliance(payload);
    } else {
      id = this._uid('INC-CMP');
      this.data.incidentes_compliance.unshift({ id, ...payload, fecha: new Date().toISOString().slice(0, 10), estatus: 'abierto', ...this._meta({ estatus: 'abierto' }) });
      this.log('incidentes', id, 'registrar', payload.descripcion);
      this._recalcAll();
    }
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

window.ComplianceData = ComplianceData;