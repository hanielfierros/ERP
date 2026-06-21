/**
 * RIESGOS DATA V20 — ERP Eben Ezer Aviation
 * Gestión de Riesgos ERM · ISO 31000 · GrcSync · Jun 2025 – May 2026
 */
const RiesgosData = {
  STORAGE_KEY: 'eea-riesgos-v20',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-RSK-001', nombre: 'Ing. Fernando Morales', rol: 'risk_manager', ip: '192.168.1.72', sesion: 'SES-RSK-' + Date.now() },

  ROLES: {
    analista: { label: 'Analista de Riesgos', permisos: ['ver', 'exportar', 'identificar'] },
    risk_manager: { label: 'Risk Manager', permisos: ['crear', 'editar', 'identificar', 'evaluar', 'tratar', 'ver', 'exportar', 'monitorear'] },
    erm_officer: { label: 'Oficial ERM', permisos: ['crear', 'editar', 'identificar', 'evaluar', 'tratar', 'aprobar', 'ver', 'exportar', 'monitorear', 'escenarios'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar', 'auditar'] },
    director: { label: 'Director', permisos: ['crear', 'editar', 'identificar', 'evaluar', 'tratar', 'aprobar', 'autorizar', 'configurar', 'ver', 'exportar', 'monitorear', 'escenarios'] }
  },

  CATEGORIAS: ['Operativo', 'Financiero', 'Tecnológico', 'Legal', 'Seguridad', 'Proveedores', 'Clientes', 'Estratégico', 'Reputacional', 'Ambiental'],

  TRATAMIENTOS: ['evitar', 'reducir', 'transferir', 'aceptar'],

  MENUS: [
    { id: 'dashboard', label: 'Dashboard Riesgos', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'erm', label: 'Marco ERM', icon: 'shield', group: 'Gobernanza' },
    { id: 'identificacion', label: 'Identificación', icon: 'search', group: 'Ciclo de Riesgo' },
    { id: 'evaluacion', label: 'Evaluación', icon: 'gauge', group: 'Ciclo de Riesgo' },
    { id: 'analisis', label: 'Análisis', icon: 'git-branch', group: 'Ciclo de Riesgo' },
    { id: 'tratamiento', label: 'Tratamiento', icon: 'shield-check', group: 'Ciclo de Riesgo' },
    { id: 'monitoreo', label: 'Monitoreo', icon: 'activity', group: 'Ciclo de Riesgo' },
    { id: 'operativos', label: 'Riesgos Operativos', icon: 'cog', group: 'Por Categoría' },
    { id: 'financieros', label: 'Riesgos Financieros', icon: 'dollar-sign', group: 'Por Categoría' },
    { id: 'tecnologicos', label: 'Riesgos Tecnológicos', icon: 'cpu', group: 'Por Categoría' },
    { id: 'legales', label: 'Riesgos Legales', icon: 'scale', group: 'Por Categoría' },
    { id: 'seguridad', label: 'Seguridad', icon: 'lock', group: 'Por Categoría' },
    { id: 'proveedores', label: 'Proveedores', icon: 'truck', group: 'Stakeholders' },
    { id: 'clientes', label: 'Clientes', icon: 'users', group: 'Stakeholders' },
    { id: 'incidentes', label: 'Incidentes', icon: 'alert-triangle', group: 'Eventos' },
    { id: 'bcp', label: 'Continuidad (BCP)', icon: 'life-buoy', group: 'Eventos' },
    { id: 'cumplimiento', label: 'Cumplimiento', icon: 'clipboard-check', group: 'Control' },
    { id: 'kri', label: 'KRI Indicadores', icon: 'trending-up', group: 'Control' },
    { id: 'matriz', label: 'Matriz de Riesgos', icon: 'grid-3x3', group: 'Análisis' },
    { id: 'escenarios', label: 'Escenarios', icon: 'layers', group: 'Análisis' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'ia', label: 'IA Predictiva', icon: 'sparkles', group: 'BI' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'autorizaciones', label: 'Autorizaciones', icon: 'shield-check', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.riesgos || this._generateSeed();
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

  _nivelLabel(n) {
    if (n >= 20) return 'Crítico';
    if (n >= 15) return 'Alto';
    if (n >= 10) return 'Medio-Alto';
    if (n >= 5) return 'Medio';
    return 'Bajo';
  },

  _nivelClass(n) {
    if (n >= 20) return 'rk-level-critico';
    if (n >= 15) return 'rk-level-alto';
    if (n >= 10) return 'rk-level-medio-alto';
    if (n >= 5) return 'rk-level-medio';
    return 'rk-level-bajo';
  },

  _nivelColor(n) {
    if (n >= 20) return '#7f1d1d';
    if (n >= 15) return '#dc2626';
    if (n >= 10) return '#ea580c';
    if (n >= 5) return '#f59e0b';
    return '#22c55e';
  },

  can(a) { return (this.ROLES[this.CURRENT_USER.rol]?.permisos || []).includes(a); },

  log(entidad, regId, accion, detalle) {
    this.data.bitacora.unshift({ id: this._uid('BIT'), ...this._meta(), usuario: this.CURRENT_USER.nombre, rol: this.CURRENT_USER.rol, ip: this.CURRENT_USER.ip, entidad, registro_id: regId, accion, detalle });
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Riesgos', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.categoria && f.categoria !== 'Todos' && r.categoria !== f.categoria) return false;
      if (f.periodo && f.periodo !== 'Todos' && r.periodo !== f.periodo && r.fecha?.slice(0, 7) !== f.periodo) return false;
      if (f.nivel && f.nivel !== 'Todos') {
        const n = r.nivel || (r.probabilidad * r.impacto);
        if (f.nivel === 'critico' && n < 20) return false;
        if (f.nivel === 'alto' && (n < 15 || n >= 20)) return false;
        if (f.nivel === 'medio' && (n < 5 || n >= 15)) return false;
        if (f.nivel === 'bajo' && n >= 5) return false;
      }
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
    const responsables = ['Ing. Fernando Morales', 'Lic. Ana Ruiz', 'C.P. Jorge Sánchez', 'Ing. Patricia Vega'];
    const riesgos = [];
    const evaluaciones = [];
    const analisis = [];
    const tratamientos = [];
    const monitoreo = [];
    const incidentes = [];
    const escenarios = [];
    let rskN = 1, evN = 1, anN = 1, trN = 1, moN = 1, incN = 1, escN = 1;

    const seedRiesgos = [
      { nombre: 'Interrupción cadena de suministro alimentos', categoria: 'Operativo', probabilidad: 3, impacto: 4, tratamiento: 'reducir' },
      { nombre: 'Contaminación alimentaria / intoxicación', categoria: 'Operativo', probabilidad: 2, impacto: 5, tratamiento: 'reducir' },
      { nombre: 'Falla sistema POS / facturación', categoria: 'Tecnológico', probabilidad: 3, impacto: 3, tratamiento: 'reducir' },
      { nombre: 'Ciberataque ransomware', categoria: 'Tecnológico', probabilidad: 2, impacto: 5, tratamiento: 'reducir' },
      { nombre: 'Incumplimiento NOM-251 SSA1', categoria: 'Legal', probabilidad: 2, impacto: 4, tratamiento: 'evitar' },
      { nombre: 'Multa SAT por facturación incorrecta', categoria: 'Legal', probabilidad: 3, impacto: 3, tratamiento: 'reducir' },
      { nombre: 'Fluctuación tipo de cambio insumos importados', categoria: 'Financiero', probabilidad: 4, impacto: 3, tratamiento: 'transferir' },
      { nombre: 'Pérdida liquidez temporada baja', categoria: 'Financiero', probabilidad: 3, impacto: 4, tratamiento: 'reducir' },
      { nombre: 'Robo en almacén / mermas', categoria: 'Seguridad', probabilidad: 3, impacto: 3, tratamiento: 'reducir' },
      { nombre: 'Incendio cocina industrial', categoria: 'Seguridad', probabilidad: 1, impacto: 5, tratamiento: 'reducir' },
      { nombre: 'Proveedor único carnes — dependencia', categoria: 'Proveedores', probabilidad: 4, impacto: 4, tratamiento: 'reducir' },
      { nombre: 'Incumplimiento SLA proveedor logístico', categoria: 'Proveedores', probabilidad: 3, impacto: 3, tratamiento: 'reducir' },
      { nombre: 'Pérdida cliente corporativo clave', categoria: 'Clientes', probabilidad: 3, impacto: 5, tratamiento: 'reducir' },
      { nombre: 'Queja masiva redes sociales', categoria: 'Clientes', probabilidad: 2, impacto: 4, tratamiento: 'reducir' },
      { nombre: 'Rotación alta personal cocina', categoria: 'Operativo', probabilidad: 4, impacto: 3, tratamiento: 'reducir' },
      { nombre: 'Falla refrigeración cadena frío', categoria: 'Operativo', probabilidad: 2, impacto: 5, tratamiento: 'reducir' },
      { nombre: 'Brecha datos clientes CRM', categoria: 'Tecnológico', probabilidad: 2, impacto: 4, tratamiento: 'reducir' },
      { nombre: 'Demanda laboral por horas extra', categoria: 'Legal', probabilidad: 3, impacto: 3, tratamiento: 'aceptar' },
      { nombre: 'Siniestro flota transporte catering', categoria: 'Operativo', probabilidad: 2, impacto: 4, tratamiento: 'transferir' },
      { nombre: 'Evento climático huracán — cierre operación', categoria: 'Estratégico', probabilidad: 2, impacto: 5, tratamiento: 'reducir' }
    ];

    months.forEach((m, mi) => {
      seedRiesgos.forEach((sr, ni) => {
        if (ni > 3 && mi % 2 !== 0) return;
        const id = `RSK-${String(rskN++).padStart(4, '0')}`;
        const nivel = sr.probabilidad * sr.impacto;
        const est = mi < 9 ? 'activo' : (mi < 11 ? 'monitoreo' : 'cerrado');
        riesgos.push({
          id, codigo: id, nombre: sr.nombre, categoria: sr.categoria,
          probabilidad: sr.probabilidad, impacto: sr.impacto, nivel,
          nivel_label: this._nivelLabel(nivel), tratamiento: sr.tratamiento,
          responsable: responsables[ni % responsables.length],
          fecha: m + '-05', periodo: m, fuente: ['Auditoría', 'Operación', 'Queja', 'Análisis', 'GrcSync'][ni % 5],
          descripcion: `Riesgo identificado en ${sr.categoria.toLowerCase()} — evaluación periódica ERM`,
          estatus: est, ...this._meta({ estatus: est })
        });

        if (ni < 8) {
          evaluaciones.push({
            id: `EVL-${String(evN++).padStart(4, '0')}`, riesgo_id: id, riesgo: sr.nombre,
            metodo: ['Cualitativo', 'Semi-cuantitativo', 'Bow-tie'][ni % 3],
            probabilidad: sr.probabilidad, impacto: sr.impacto, nivel,
            evaluador: responsables[ni % responsables.length], fecha: m + '-08', periodo: m,
            estatus: mi < 10 ? 'completada' : 'pendiente', ...this._meta({ estatus: mi < 10 ? 'completada' : 'pendiente' })
          });
        }

        if (ni < 6) {
          analisis.push({
            id: `ANL-${String(anN++).padStart(4, '0')}`, riesgo_id: id, riesgo: sr.nombre,
            tipo: ['Causa raíz', 'Correlación', 'Tendencia', 'Sensibilidad'][ni % 4],
            hallazgo: `Factor contribuyente principal en ${sr.categoria}`,
            recomendacion: 'Implementar controles adicionales y monitoreo KRI',
            analista: responsables[(ni + 1) % responsables.length], fecha: m + '-12', periodo: m,
            estatus: 'completado', ...this._meta({ estatus: 'completado' })
          });
        }

        if (nivel >= 10 && ni < 10) {
          tratamientos.push({
            id: `TRT-${String(trN++).padStart(4, '0')}`, riesgo_id: id, riesgo: sr.nombre,
            estrategia: sr.tratamiento, plan: `Plan de ${sr.tratamiento} — controles y seguimiento`,
            responsable: responsables[ni % responsables.length],
            costo_estimado: Math.round(15000 + Math.random() * 85000),
            fecha_inicio: m + '-15', fecha_fin: m + '-28', avance_pct: mi < 8 ? 75 : (mi < 10 ? 40 : 100),
            estatus: mi < 8 ? 'en_curso' : (mi < 10 ? 'pendiente' : 'completado'),
            ...this._meta({ estatus: mi < 8 ? 'en_curso' : (mi < 10 ? 'pendiente' : 'completado') })
          });
        }

        monitoreo.push({
          id: `MON-${String(moN++).padStart(4, '0')}`, riesgo_id: id, riesgo: sr.nombre,
          frecuencia: ['Semanal', 'Quincenal', 'Mensual'][ni % 3],
          ultima_revision: m + '-20', proxima_revision: m + '-27',
          indicador: nivel >= 15 ? 'Fuera de tolerancia' : 'Dentro de tolerancia',
          estatus: nivel >= 15 && mi >= 9 ? 'alerta' : 'normal',
          ...this._meta({ estatus: nivel >= 15 && mi >= 9 ? 'alerta' : 'normal' })
        });

        if (ni < 2 && mi % 3 === 0) {
          const incId = `INC-${String(incN++).padStart(4, '0')}`;
          incidentes.push({
            id: incId, riesgo_id: id, titulo: `Incidente relacionado — ${sr.nombre.slice(0, 40)}`,
            severidad: nivel >= 15 ? 'alta' : (nivel >= 10 ? 'media' : 'baja'),
            fecha: m + '-18', periodo: m, reportado_por: responsables[ni % responsables.length],
            descripcion: 'Evento materializado — activación protocolo respuesta',
            estatus: mi < 8 ? 'cerrado' : (mi < 10 ? 'investigacion' : 'abierto'),
            ...this._meta({ estatus: mi < 8 ? 'cerrado' : (mi < 10 ? 'investigacion' : 'abierto') })
          });
        }
      });

      if (mi % 4 === 0) {
        escenarios.push({
          id: `ESC-${String(escN++).padStart(3, '0')}`,
          nombre: ['Cierre 2 semanas por contingencia', 'Pérdida 30% clientes corporativos', 'Aumento 25% costo insumos', 'Falla TI 48h sin POS'][escN % 4],
          probabilidad: 2 + (escN % 3), impacto_financiero: Math.round(120000 + Math.random() * 380000),
          duracion_dias: [7, 14, 30, 60][escN % 4], fecha: m + '-01', periodo: m,
          estatus: 'activo', ...this._meta({ estatus: 'activo' })
        });
      }
    });

    const erm = {
      id: 'ERM-001', marco: 'ISO 31000:2018', politica: 'Política de Gestión de Riesgos EEA v2.1',
      apetito: 'Medio-Bajo', tolerancia: 12, comite: 'Comité ERM Corporativo',
      revision: 'Trimestral', ultima_revision: '2026-03-15', proxima_revision: '2026-06-15',
      areas: ['Operaciones', 'Finanzas', 'TI', 'Legal', 'RH', 'Comercial'],
      estatus: 'vigente', ...this._meta({ estatus: 'vigente' })
    };

    const kri = [
      { id: 'KRI-001', nombre: 'Riesgos críticos activos', umbral_verde: 0, umbral_amarillo: 2, umbral_rojo: 4, valor_actual: 0, unidad: 'conteo', frecuencia: 'Semanal', estatus: 'activo', ...this._meta() },
      { id: 'KRI-002', nombre: 'Incidentes abiertos', umbral_verde: 0, umbral_amarillo: 3, umbral_rojo: 6, valor_actual: 0, unidad: 'conteo', frecuencia: 'Diaria', estatus: 'activo', ...this._meta() },
      { id: 'KRI-003', nombre: 'Tratamientos vencidos', umbral_verde: 0, umbral_amarillo: 2, umbral_rojo: 5, valor_actual: 0, unidad: 'conteo', frecuencia: 'Semanal', estatus: 'activo', ...this._meta() },
      { id: 'KRI-004', nombre: 'Score ERM global', umbral_verde: 80, umbral_amarillo: 65, umbral_rojo: 50, valor_actual: 0, unidad: 'puntos', frecuencia: 'Mensual', estatus: 'activo', ...this._meta() },
      { id: 'KRI-005', nombre: 'Proveedores alto riesgo', umbral_verde: 0, umbral_amarillo: 2, umbral_rojo: 4, valor_actual: 0, unidad: 'conteo', frecuencia: 'Mensual', estatus: 'activo', ...this._meta() },
      { id: 'KRI-006', nombre: 'Días sin revisión matriz', umbral_verde: 7, umbral_amarillo: 15, umbral_rojo: 30, valor_actual: 5, unidad: 'días', frecuencia: 'Diaria', estatus: 'activo', ...this._meta() }
    ];

    const bcp = [
      { id: 'BCP-001', plan: 'Continuidad Operación Restaurante', rto_hrs: 4, rpo_hrs: 1, responsable: 'Ing. Fernando Morales', ultima_prueba: '2026-02-20', proxima_prueba: '2026-08-20', estatus: 'vigente', ...this._meta() },
      { id: 'BCP-002', plan: 'Recuperación TI / POS', rto_hrs: 2, rpo_hrs: 0.5, responsable: 'Ing. Patricia Vega', ultima_prueba: '2026-01-15', proxima_prueba: '2026-07-15', estatus: 'vigente', ...this._meta() },
      { id: 'BCP-003', plan: 'Cadena de Frío / Alimentos', rto_hrs: 1, rpo_hrs: 0, responsable: 'Lic. Ana Ruiz', ultima_prueba: '2026-03-10', proxima_prueba: '2026-09-10', estatus: 'vigente', ...this._meta() },
      { id: 'BCP-004', plan: 'Evento Climático Extremo', rto_hrs: 72, rpo_hrs: 24, responsable: 'Director Operaciones', ultima_prueba: '2025-11-05', proxima_prueba: '2026-11-05', estatus: 'por_probar', ...this._meta({ estatus: 'por_probar' }) }
    ];

    const cumplimiento = [
      { id: 'CMP-001', marco: 'ISO 31000', requisito: 'Identificación y evaluación de riesgos', cumplimiento_pct: 92, responsable: 'Ing. Fernando Morales', fecha_revision: '2026-05-15', estatus: 'cumple', ...this._meta() },
      { id: 'CMP-002', marco: 'NOM-251', requisito: 'Higiene manipulación alimentos', cumplimiento_pct: 88, responsable: 'Lic. Ana Ruiz', fecha_revision: '2026-05-10', estatus: 'cumple', ...this._meta() },
      { id: 'CMP-003', marco: 'LFPDPPP', requisito: 'Protección datos personales', cumplimiento_pct: 76, responsable: 'C.P. Jorge Sánchez', fecha_revision: '2026-04-28', estatus: 'parcial', ...this._meta({ estatus: 'parcial' }) },
      { id: 'CMP-004', marco: 'Código Fiscal', requisito: 'Control facturación CFDI', cumplimiento_pct: 95, responsable: 'C.P. Jorge Sánchez', fecha_revision: '2026-05-20', estatus: 'cumple', ...this._meta() }
    ];

    const proveedores_riesgo = [
      { id: 'PRV-RSK-001', proveedor: 'Cárnicos del Pacífico SA', categoria: 'Alimentos', riesgo_principal: 'Dependencia única', nivel: 16, evaluacion: '2026-04-15', estatus: 'alto', ...this._meta({ estatus: 'alto' }) },
      { id: 'PRV-RSK-002', proveedor: 'Distribuidora Verduras Norte', categoria: 'Insumos', riesgo_principal: 'Calidad inconsistente', nivel: 9, evaluacion: '2026-05-01', estatus: 'medio', ...this._meta({ estatus: 'medio' }) },
      { id: 'PRV-RSK-003', proveedor: 'Logística Express Culiacán', categoria: 'Transporte', riesgo_principal: 'SLA incumplido', nivel: 12, evaluacion: '2026-05-10', estatus: 'medio', ...this._meta({ estatus: 'medio' }) },
      { id: 'PRV-RSK-004', proveedor: 'Tecnología POS Solutions', categoria: 'TI', riesgo_principal: 'Soporte limitado', nivel: 8, evaluacion: '2026-03-20', estatus: 'bajo', ...this._meta({ estatus: 'bajo' }) }
    ];

    const clientes_riesgo = [
      { id: 'CLI-RSK-001', cliente: 'Grupo Empresarial Pacífico', segmento: 'Corporativo', riesgo: 'Concentración ingresos 28%', nivel: 12, estatus: 'monitoreo', ...this._meta({ estatus: 'monitoreo' }) },
      { id: 'CLI-RSK-002', cliente: 'Hotel Fiesta Inn Culiacán', segmento: 'Hotelería', riesgo: 'Renovación contrato Q3', nivel: 10, estatus: 'monitoreo', ...this._meta({ estatus: 'monitoreo' }) },
      { id: 'CLI-RSK-003', cliente: 'Catering Eventos del Valle', segmento: 'Eventos', riesgo: 'Estacionalidad alta', nivel: 6, estatus: 'bajo', ...this._meta({ estatus: 'bajo' }) }
    ];

    const ia_insights = [
      { id: 'IA-RSK-001', tipo: 'Predicción', referencia: 'RSK-0003', mensaje: 'Probabilidad de materialización POS +40% en temporada alta — reforzar respaldo', confianza: 0.82, estatus: 'activo', ...this._meta() },
      { id: 'IA-RSK-002', tipo: 'Correlación', referencia: 'RSK-0011', mensaje: 'Riesgo proveedor correlacionado con riesgo cadena frío — efecto cascada', confianza: 0.74, estatus: 'activo', ...this._meta() },
      { id: 'IA-RSK-003', tipo: 'Escenario', referencia: 'ESC-002', mensaje: 'Simulación: pérdida cliente clave impacta flujo $420K en 90 días', confianza: 0.88, estatus: 'activo', ...this._meta() }
    ];

    const autorizaciones = [
      { id: 'AUT-RSK-001', tipo: 'Aceptación de Riesgo', referencia: 'RSK-0018', solicitante: 'Lic. Ana Ruiz', nivel: 9, justificacion: 'Costo mitigación > beneficio', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-RSK-002', tipo: 'Plan Tratamiento > $80K', referencia: 'TRT-0004', solicitante: 'Ing. Fernando Morales', nivel: 3, justificacion: 'Controles ciberseguridad', estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'AUT-RSK-003', tipo: 'Exceder tolerancia ERM', referencia: 'RSK-0013', solicitante: 'Director Comercial', nivel: 2, justificacion: 'Riesgo residual aceptado temporalmente', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    ];

    const configuracion = {
      id: 'CFG-RSK-001', marco: 'ISO 31000:2018', escala_prob: 5, escala_impacto: 5,
      tolerancia_global: 12, apetito: 'medio_bajo', revision_matriz_dias: 30,
      integraciones: { grc_sync: true, calidad: true, iso: true, compliance: true, bi: true, ia: true },
      ...this._meta()
    };

    return {
      riesgos, evaluaciones, analisis, tratamientos, monitoreo, incidentes, escenarios,
      erm, kri, bcp, cumplimiento, proveedores_riesgo, clientes_riesgo,
      ia_insights, autorizaciones, configuracion, alertas: [],
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'riesgos', registro_id: '—', accion: 'inicializar', detalle: 'Seed V20 Riesgos — 12 meses · GrcSync activo' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Riesgos', accion: 'inicializar', entidad: 'sistema', detalle: 'ERM ISO 31000 · Matriz 5×5 · 26 menús' }],
      meta: { months, empresa: 'Restaurante El Sabor Norteño / Eben Ezer Aviation', version: 'V20' }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    d.riesgos.forEach(r => {
      r.nivel = (r.probabilidad || 1) * (r.impacto || 1);
      r.nivel_label = this._nivelLabel(r.nivel);
      r.nivel_class = this._nivelClass(r.nivel);
      const trt = d.tratamientos.filter(t => t.riesgo_id === r.id && t.estatus !== 'completado');
      r.tratamiento_activo = trt.length > 0;
      r.tratamiento_avance = trt.length ? Math.round(trt.reduce((s, t) => s + (t.avance_pct || 0), 0) / trt.length) : 0;
    });

    const activos = d.riesgos.filter(r => r.estatus === 'activo' || r.estatus === 'monitoreo');
    const criticos = activos.filter(r => r.nivel >= 20).length;
    const altos = activos.filter(r => r.nivel >= 15 && r.nivel < 20).length;
    const incidentesAbiertos = d.incidentes.filter(i => i.estatus !== 'cerrado').length;
    const tratPend = d.tratamientos.filter(t => t.estatus === 'pendiente' || t.estatus === 'en_curso').length;

    d.kri.forEach(k => {
      if (k.id === 'KRI-001') k.valor_actual = criticos;
      if (k.id === 'KRI-002') k.valor_actual = incidentesAbiertos;
      if (k.id === 'KRI-003') k.valor_actual = d.tratamientos.filter(t => t.estatus === 'pendiente').length;
      if (k.id === 'KRI-004') {
        const avgNivel = activos.length ? activos.reduce((s, r) => s + r.nivel, 0) / activos.length : 0;
        k.valor_actual = Math.round(Math.max(0, 100 - avgNivel * 3.2));
      }
      if (k.id === 'KRI-005') k.valor_actual = d.proveedores_riesgo.filter(p => p.nivel >= 12).length;
      k.estado_semaforo = k.valor_actual >= k.umbral_rojo ? 'rojo' : (k.valor_actual >= k.umbral_amarillo ? 'amarillo' : 'verde');
    });

    d.erm.riesgos_activos = activos.length;
    d.erm.riesgos_criticos = criticos;
    d.erm.score = d.kri.find(k => k.id === 'KRI-004')?.valor_actual || 0;

    d.alertas = [];
    activos.filter(r => r.nivel >= 20).forEach(r => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Crítico', referencia: r.id, mensaje: `${r.id} — ${r.nombre} (nivel ${r.nivel})`, severidad: 'alta', ...this._meta() });
    });
    d.kri.filter(k => k.estado_semaforo === 'rojo').forEach(k => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'KRI', referencia: k.id, mensaje: `${k.nombre}: ${k.valor_actual} ${k.unidad}`, severidad: 'alta', ...this._meta() });
    });
    d.incidentes.filter(i => i.estatus === 'abierto').forEach(i => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Incidente', referencia: i.id, mensaje: i.titulo, severidad: 'media', ...this._meta() });
    });
    d.tratamientos.filter(t => t.estatus === 'pendiente' && t.avance_pct < 30).forEach(t => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Tratamiento', referencia: t.id, mensaje: `Tratamiento pendiente: ${t.riesgo}`, severidad: 'media', ...this._meta() });
    });
    d.ia_insights.filter(i => i.confianza >= 0.8).forEach(i => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'IA', referencia: i.referencia, mensaje: i.mensaje, severidad: 'baja', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const activos = d.riesgos.filter(r => r.estatus === 'activo' || r.estatus === 'monitoreo');
    const criticos = activos.filter(r => r.nivel >= 20).length;
    const altos = activos.filter(r => r.nivel >= 15).length;
    const mitigados = d.tratamientos.filter(t => t.estatus === 'completado').length;
    const score = d.kri.find(k => k.id === 'KRI-004')?.valor_actual || 0;

    return {
      riesgos_activos: activos.length,
      riesgos_criticos: criticos,
      riesgos_altos: altos,
      riesgos_mitigados: mitigados,
      score_erm: score,
      incidentes_abiertos: d.incidentes.filter(i => i.estatus !== 'cerrado').length,
      kri_en_rojo: d.kri.filter(k => k.estado_semaforo === 'rojo').length,
      tratamientos_pendientes: d.tratamientos.filter(t => t.estatus === 'pendiente' || t.estatus === 'en_curso').length,
      alertas_activas: d.alertas.length,
      tolerancia: d.erm.tolerancia,
      sobre_tolerancia: activos.filter(r => r.nivel > d.erm.tolerancia).length
    };
  },

  getHeatmapData() {
    const cells = Array.from({ length: 5 }, () =>
      Array.from({ length: 5 }, () => ({ count: 0, score: 0, riesgos: [] }))
    );
    const activos = this.data.riesgos.filter(r => r.estatus === 'activo' || r.estatus === 'monitoreo');
    activos.forEach(r => {
      const p = Math.min(5, Math.max(1, r.probabilidad || 1)) - 1;
      const i = Math.min(5, Math.max(1, r.impacto || 1)) - 1;
      const cell = cells[i][p];
      cell.count++;
      cell.score = (p + 1) * (i + 1);
      cell.riesgos.push({ id: r.id, nombre: r.nombre, nivel: r.nivel });
    });
    return { cells, total: activos.length, maxScore: 25 };
  },

  getTendenciaRiesgos() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      identificados: this.data.riesgos.filter(r => r.periodo === m).length || Math.round(1 + Math.random() * 4),
      criticos: this.data.riesgos.filter(r => r.periodo === m && r.nivel >= 20).length || Math.round(Math.random() * 2),
      cerrados: this.data.riesgos.filter(r => r.periodo === m && r.estatus === 'cerrado').length || Math.round(Math.random() * 2)
    }));
  },

  getRiesgosPorCategoria() {
    const map = {};
    this.data.riesgos.filter(r => r.estatus === 'activo' || r.estatus === 'monitoreo').forEach(r => {
      map[r.categoria] = (map[r.categoria] || 0) + 1;
    });
    return Object.entries(map).map(([categoria, cantidad]) => ({ categoria, cantidad }));
  },

  getRiesgosPorNivel() {
    const bands = [
      { label: 'Bajo (1-4)', min: 1, max: 4 },
      { label: 'Medio (5-9)', min: 5, max: 9 },
      { label: 'Medio-Alto (10-14)', min: 10, max: 14 },
      { label: 'Alto (15-19)', min: 15, max: 19 },
      { label: 'Crítico (20-25)', min: 20, max: 25 }
    ];
    const activos = this.data.riesgos.filter(r => r.estatus === 'activo' || r.estatus === 'monitoreo');
    return bands.map(b => ({
      label: b.label,
      cantidad: activos.filter(r => r.nivel >= b.min && r.nivel <= b.max).length
    }));
  },

  getRiesgosByCategoria(cat) {
    return this.data.riesgos.filter(r => r.categoria === cat && (r.estatus === 'activo' || r.estatus === 'monitoreo'));
  },

  identificarRiesgo(obj) {
    if (!this.can('crear') && !this.can('identificar')) return { error: 'Sin permiso para identificar riesgos' };
    if (!obj?.nombre) return { error: 'Nombre del riesgo requerido' };

    const row = {
      nombre: obj.nombre,
      categoria: obj.categoria || 'Operativo',
      probabilidad: Math.min(5, Math.max(1, obj.probabilidad || 3)),
      impacto: Math.min(5, Math.max(1, obj.impacto || 3)),
      tratamiento: obj.tratamiento || 'reducir',
      descripcion: obj.descripcion || '',
      responsable: obj.responsable || this.CURRENT_USER.nombre,
      fuente: obj.fuente || 'Identificación manual'
    };

    let id;
    if (window.GrcSync) {
      id = GrcSync.onRiesgo(row);
    } else {
      id = this._uid('RSK');
      const nivel = row.probabilidad * row.impacto;
      this.data.riesgos.unshift({
        id, codigo: id, ...row, nivel,
        nivel_label: this._nivelLabel(nivel),
        fecha: new Date().toISOString().slice(0, 10),
        periodo: new Date().toISOString().slice(0, 7),
        estatus: 'activo', ...this._meta({ estatus: 'activo' })
      });
      this.log('riesgos', id, 'identificar', row.nombre);
      this._recalcAll();
    }

    return { ok: true, id };
  },

  actualizarRiesgo(id, updates) {
    if (!this.can('editar') && !this.can('evaluar')) return { error: 'Sin permiso para actualizar riesgos' };
    const r = this.data.riesgos.find(x => x.id === id);
    if (!r) return { error: 'Riesgo no encontrado' };

    if (updates.probabilidad != null) r.probabilidad = Math.min(5, Math.max(1, updates.probabilidad));
    if (updates.impacto != null) r.impacto = Math.min(5, Math.max(1, updates.impacto));
    if (updates.tratamiento) r.tratamiento = updates.tratamiento;
    if (updates.estatus) r.estatus = updates.estatus;
    if (updates.responsable) r.responsable = updates.responsable;
    if (updates.descripcion) r.descripcion = updates.descripcion;
    r.updated_at = this._ts();
    r.updated_by = this.CURRENT_USER.nombre;

    this.log('riesgos', id, 'actualizar', `${r.nombre} — P${r.probabilidad}×I${r.impacto}`);
    this._recalcAll();
    return { ok: true, id, nivel: r.nivel };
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

window.RiesgosData = RiesgosData;