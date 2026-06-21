/**
 * AUDITORÍA DATA V25 — Checklists por 20 Áreas Empresariales
 * El Sabor Norteño · Jun 2025 – May 2026
 */
const AuditoriaData = {
  STORAGE_KEY: 'eea-auditoria-v25',
  EMPRESA_ID: 'EMP-001',

  CURRENT_USER: { id: 'USR-AUD-001', nombre: 'Lic. Ana Ruiz', rol: 'auditor_lider', ip: '192.168.1.20', sesion: 'SES-AUD-' + Date.now() },

  ROLES: {
    auditor_lider: { label: 'Auditor Líder', permisos: ['ver', 'editar', 'crear', 'aprobar', 'exportar', 'clonar', 'plan_accion', 'cerrar'] },
    auditor: { label: 'Auditor Interno', permisos: ['ver', 'editar', 'crear', 'exportar', 'plan_accion'] },
    responsable: { label: 'Responsable de Área', permisos: ['ver', 'editar_item', 'evidencia'] },
    consulta: { label: 'Consulta Ejecutiva', permisos: ['ver', 'exportar'] }
  },

  ITEM_ESTADOS: ['pendiente', 'en_proceso', 'cumplido', 'no_cumplido', 'no_aplica'],
  SEVERIDADES: ['baja', 'media', 'alta', 'critica'],

  AREAS: [
    { id: 'financiera', label: 'Auditoría Financiera', icon: 'landmark', modulo: 'finanzas' },
    { id: 'contable', label: 'Auditoría Contable', icon: 'book-open', modulo: 'contabilidad' },
    { id: 'tesoreria', label: 'Auditoría de Tesorería', icon: 'wallet', modulo: 'tesoreria' },
    { id: 'compras', label: 'Auditoría de Compras', icon: 'shopping-cart', modulo: 'compras' },
    { id: 'inventarios', label: 'Auditoría de Inventarios', icon: 'package', modulo: 'inventarios' },
    { id: 'logistica', label: 'Auditoría Transporte y Logística', icon: 'truck', modulo: 'logistica' },
    { id: 'ventas', label: 'Auditoría de Ventas', icon: 'trending-up', modulo: 'ventas' },
    { id: 'crm', label: 'Auditoría CRM', icon: 'users', modulo: 'crm' },
    { id: 'marketing', label: 'Auditoría de Marketing', icon: 'megaphone', modulo: 'marketing' },
    { id: 'produccion', label: 'Auditoría de Producción', icon: 'factory', modulo: 'produccion' },
    { id: 'manufactura', label: 'Auditoría de Manufactura', icon: 'cog', modulo: 'manufactura' },
    { id: 'mantenimiento', label: 'Auditoría de Mantenimiento', icon: 'wrench', modulo: 'mantenimiento' },
    { id: 'rrhh', label: 'Auditoría de Recursos Humanos', icon: 'user-check', modulo: 'rrhh' },
    { id: 'riesgos', label: 'Auditoría de Riesgos', icon: 'alert-triangle', modulo: 'riesgos' },
    { id: 'compliance', label: 'Auditoría de Compliance', icon: 'shield-check', modulo: 'compliance' },
    { id: 'calidad', label: 'Auditoría de Calidad', icon: 'badge-check', modulo: 'calidad' },
    { id: 'iso', label: 'Auditoría ISO', icon: 'award', modulo: 'iso' },
    { id: 'bi', label: 'Auditoría de BI', icon: 'bar-chart-2', modulo: 'bi' },
    { id: 'analytics', label: 'Auditoría de Analytics', icon: 'line-chart', modulo: 'analytics' },
    { id: 'okrs', label: 'Auditoría de OKRs', icon: 'target', modulo: 'okrs' }
  ],

  CHECKLIST_TEMPLATES: {
    financiera: [
      'Estados financieros mensuales elaborados y revisados',
      'Conciliación bancaria al día (≤ 5 días hábiles)',
      'Flujo de caja proyectado vs real documentado',
      'Política de crédito y cobranza vigente',
      'Indicadores DSO y rotación de cartera monitoreados',
      'Provisiones y estimaciones contables justificadas',
      'Cumplimiento de covenants financieros',
      'Reportes a dirección dentro del SLA acordado'
    ],
    contable: [
      'Catálogo de cuentas actualizado y homologado',
      'Pólizas con soporte documental completo',
      'Cierre contable mensual en tiempo (≤ día 5)',
      'Conciliación de cuentas de balance',
      'Depreciación de activos calculada correctamente',
      'Impuestos provisionados conforme a normativa',
      'Bitácora de ajustes de cierre documentada',
      'Segregación de funciones en registro contable'
    ],
    tesoreria: [
      'Posición de tesorería diaria actualizada',
      'Límites de exposición cambiaria respetados',
      'Autorizaciones de pagos según matriz vigente',
      'Conciliación de caja chica y fondos fijos',
      'Inversiones temporales con política aprobada',
      'Flujo de pagos a proveedores dentro de términos',
      'Control de cheques y transferencias',
      'Reporte de liquidez semanal a Finanzas'
    ],
    compras: [
      'Órdenes de compra con tres cotizaciones cuando aplica',
      'Evaluación de proveedores al día',
      'Contratos marco vigentes y renovados',
      'Recepción vs factura conciliada',
      'Política de compras urgentes documentada',
      'Ahorros por negociación reportados',
      'Cumplimiento de SLA de entrega proveedores',
      'Trazabilidad de materias primas críticas'
    ],
    inventarios: [
      'Conteo cíclico ABC ejecutado según calendario',
      'Variaciones de inventario investigadas',
      'Rotación y obsolescencia monitoreadas',
      'Temperatura cadena de frío registrada',
      'FIFO/FEFO aplicado en almacén',
      'Accesos y seguridad física del almacén',
      'Sistema ERP sincronizado con físico (≤ 2%)',
      'Mermas dentro del umbral aprobado'
    ],
    logistica: [
      'OTIF entregas monitoreado mensualmente',
      'Rutas optimizadas y costo por km controlado',
      'Documentación de embarque completa',
      'Seguro de carga vigente',
      'Trazabilidad GPS en flota refrigerada',
      'Cumplimiento NOM transporte alimentos',
      'Indicadores de daño y rechazo en destino',
      'Acuerdos 3PL auditados semestralmente'
    ],
    ventas: [
      'Pipeline comercial actualizado semanalmente',
      'Descuentos dentro de política autorizada',
      'Facturación electrónica CFDI sin rechazos',
      'Metas vs real por vendedor documentadas',
      'Contratos comerciales firmados y archivados',
      'Devoluciones con causa raíz registrada',
      'Precios lista homologados en canales',
      'Comisiones calculadas y aprobadas'
    ],
    crm: [
      'Base de datos clientes con datos completos (≥ 90%)',
      'Segmentación RFM actualizada trimestral',
      'SLA de atención tickets cumplido',
      'NPS medido y plan de mejora activo',
      'Oportunidades sin actividad > 30 días revisadas',
      'Integración CRM-ERP sin duplicados',
      'Privacidad y consentimiento LFPDPPP',
      'Retención de clientes clave monitoreada'
    ],
    marketing: [
      'ROI campañas digitales reportado',
      'Presupuesto marketing vs real controlado',
      'Marca y mensajes alineados a manual',
      'Cumplimiento publicidad alimentos COFEPRIS',
      'Leads calificados con origen trazable',
      'Redes sociales con calendario editorial',
      'A/B tests documentados con conclusiones',
      'Automatización nurturing sin errores críticos'
    ],
    produccion: [
      'OEE por línea registrado diariamente',
      'Cumplimiento plan maestro de producción',
      'HACCP puntos críticos verificados',
      'Scrap y mermas dentro de umbral',
      'Capacitación BPM operadores vigente',
      'Paros no programados con análisis causa',
      'Limpieza y sanitización según SSOP',
      'Trazabilidad lote materia prima → producto'
    ],
    manufactura: [
      'BOM multinivel validada vs producción real',
      'Órdenes de fabricación con OEE ≥ meta',
      'ECO workflow documentado y aprobado',
      'SCADA alarmas críticas atendidas < 1h',
      'Cuellos de botella identificados y planeados',
      'Costos estándar vs real analizados',
      'Robots/cobots con mantenimiento preventivo',
      'Trazabilidad GS1 en empaque'
    ],
    mantenimiento: [
      'Plan preventivo PM cumplimiento ≥ 85%',
      'MTBF/MTTR registrados por activo crítico',
      'Órdenes de trabajo cerradas con evidencia',
      'Refacciones críticas con stock mínimo',
      'Sensores IoT calibrados y en línea',
      'Análisis causa raíz en fallas repetitivas',
      'Seguridad lockout/tagout aplicada',
      'Integración CMMS con producción'
    ],
    rrhh: [
      'Expedientes completos y actualizados',
      'Nómina timbrada sin incidencias SAT',
      'Capacitación obligatoria al día',
      'Evaluaciones de desempeño semestrales',
      'Rotación de personal monitoreada',
      'Cumplimiento LFT y IMSS',
      'Onboarding con checklist completado',
      'Clima laboral medido anualmente'
    ],
    riesgos: [
      'Matriz de riesgos actualizada trimestral',
      'Riesgos críticos con plan de mitigación',
      'KRI en semáforo verde o con acción',
      'Comité de riesgos sesiona mensualmente',
      'Mapa de calor revisado por dirección',
      'Continuidad de negocio probada anual',
      'Seguros y coberturas vigentes',
      'Incidentes registrados en 24h'
    ],
    compliance: [
      'Matriz legal y regulatoria actualizada',
      'Permisos COFEPRIS/SENASICA vigentes',
      'LFPDPPP aviso privacidad publicado',
      'Código de ética firmado 100% personal',
      'Conflictos de interés declarados',
      'Auditorías externas sin hallazgos críticos',
      'Capacitación compliance anual',
      'Canal de denuncias operativo'
    ],
    calidad: [
      'No conformidades cerradas en SLA',
      'SPC puntos fuera de control investigados',
      'Proveedores calificados al día',
      'Quejas de cliente con CAPA',
      'Inspección recepción materias primas',
      'Lotes retenidos con disposición documentada',
      'Certificaciones HACCP vigentes',
      'Auditorías internas SGC programadas'
    ],
    iso: [
      'Documentos SGC versión controlada',
      'Auditorías internas ISO 9001 ejecutadas',
      'CAPA eficacia verificada',
      'Objetivos de calidad medidos',
      'Satisfacción del cliente monitoreada',
      'No conformidades mayores en cero',
      'Revisión por la dirección documentada',
      'Indicadores de proceso en meta'
    ],
    bi: [
      'Catálogo de datos gobernado',
      'Dashboards ejecutivos con fuente única',
      'ETL sin fallas críticas en 30 días',
      'SLA actualización datos cumplido',
      'Accesos BI por rol documentados',
      'Calidad de datos score ≥ umbral',
      'Data lineage documentado',
      'KPIs financieros reconciliados con ERP'
    ],
    analytics: [
      'Modelos predictivos con drift monitoreado',
      'Experimentos A/B con hipótesis documentada',
      'Data mining con ética y privacidad',
      'Alertas analíticas atendidas en SLA',
      'Fuentes de datos certificadas',
      'Reproducibilidad de análisis garantizada',
      'Visualizaciones accesibles y claras',
      'Integración Analytics → OKRs/KPIs'
    ],
    okrs: [
      'OKRs corporativos alineados a estrategia',
      'Check-ins semanales realizados',
      'Key Results con métricas verificables',
      'Cascada corporativo → área → equipo',
      'OKRs en riesgo con plan de recuperación',
      'Evaluación trimestral documentada',
      'Transparencia de avance en dashboard',
      'Vinculación OKR con incentivos revisada'
    ]
  },

  MENUS: [
    { id: 'dashboard', label: 'Dashboard Consolidado', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'mapa_calor', label: 'Mapa de Calor', icon: 'grid-3x3', group: 'Resumen' },
    { id: 'financiera', label: 'Financiera', icon: 'landmark', group: 'Áreas' },
    { id: 'contable', label: 'Contable', icon: 'book-open', group: 'Áreas' },
    { id: 'tesoreria', label: 'Tesorería', icon: 'wallet', group: 'Áreas' },
    { id: 'compras', label: 'Compras', icon: 'shopping-cart', group: 'Áreas' },
    { id: 'inventarios', label: 'Inventarios', icon: 'package', group: 'Áreas' },
    { id: 'logistica', label: 'Logística', icon: 'truck', group: 'Áreas' },
    { id: 'ventas', label: 'Ventas', icon: 'trending-up', group: 'Áreas' },
    { id: 'crm', label: 'CRM', icon: 'users', group: 'Áreas' },
    { id: 'marketing', label: 'Marketing', icon: 'megaphone', group: 'Áreas' },
    { id: 'produccion', label: 'Producción', icon: 'factory', group: 'Áreas' },
    { id: 'manufactura', label: 'Manufactura', icon: 'cog', group: 'Áreas' },
    { id: 'mantenimiento', label: 'Mantenimiento', icon: 'wrench', group: 'Áreas' },
    { id: 'rrhh', label: 'RRHH', icon: 'user-check', group: 'Áreas' },
    { id: 'riesgos', label: 'Riesgos', icon: 'alert-triangle', group: 'Áreas' },
    { id: 'compliance', label: 'Compliance', icon: 'shield-check', group: 'Áreas' },
    { id: 'calidad', label: 'Calidad', icon: 'badge-check', group: 'Áreas' },
    { id: 'iso', label: 'ISO', icon: 'award', group: 'Áreas' },
    { id: 'bi', label: 'BI', icon: 'bar-chart-2', group: 'Áreas' },
    { id: 'analytics', label: 'Analytics', icon: 'line-chart', group: 'Áreas' },
    { id: 'okrs', label: 'OKRs', icon: 'target', group: 'Áreas' },
    { id: 'planes', label: 'Planes de Acción', icon: 'list-checks', group: 'Seguimiento' },
    { id: 'historial', label: 'Historial', icon: 'history', group: 'Seguimiento' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'filtros', label: 'Filtros Avanzados', icon: 'filter', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.auditoria || this._generateSeed();
    if (!saved) this._save();
    this._recalcAll();
  },

  _load() { try { const r = localStorage.getItem(this.STORAGE_KEY); return r ? JSON.parse(r) : null; } catch { return null; } },
  _save() { try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data)); } catch {} },
  _ts() { return new Date().toISOString(); },
  _uid(p) { return p + '-' + Date.now().toString(36).toUpperCase().slice(-5); },
  _pct(n) { return (n || 0).toFixed(1) + '%'; },
  can(a) { return (this.ROLES[this.CURRENT_USER.rol]?.permisos || []).includes(a); },

  _months() {
    const m = []; for (let y = 2025, mo = 6; m.length < 12; mo++) { if (mo > 12) { mo = 1; y++; } m.push(`${y}-${String(mo).padStart(2, '0')}`); }
    return m;
  },

  _meta(extra = {}) {
    const u = this.CURRENT_USER, t = this._ts();
    return { empresa_id: this.EMPRESA_ID, created_at: t, updated_at: t, created_by: u.nombre, updated_by: u.nombre, ...extra };
  },

  _buildItems(areaId) {
    const tpl = this.CHECKLIST_TEMPLATES[areaId] || [];
    const estados = ['cumplido', 'cumplido', 'en_proceso', 'pendiente', 'no_cumplido', 'cumplido', 'en_proceso', 'pendiente'];
    const sevs = ['baja', 'media', 'alta', 'critica'];
    return tpl.map((desc, i) => {
      const est = estados[i % estados.length];
      const hallazgo = est === 'no_cumplido' ? `Hallazgo detectado en ítem ${i + 1}: requiere acción correctiva` : '';
      return {
        id: `ITM-${areaId.toUpperCase().slice(0, 3)}-${String(i + 1).padStart(2, '0')}`,
        area_id: areaId, orden: i + 1, descripcion: desc,
        estatus: est, observaciones: hallazgo,
        evidencia: est === 'cumplido' ? `evidencia/${areaId}/item-${i + 1}.pdf` : '',
        responsable: ['Lic. Ana Ruiz', 'C.P. Marco Delgado', 'Ing. Patricia Solís', 'Sup. Luis Herrera'][i % 4],
        fecha_revision: est !== 'pendiente' ? '2026-05-' + String(10 + i).padStart(2, '0') : null,
        severidad: est === 'no_cumplido' ? sevs[i % 4] : 'baja',
        historial: [{ fecha: this._ts(), estatus: est, usuario: 'Sistema', nota: 'Seed inicial' }]
      };
    });
  },

  _generateSeed() {
    const months = this._months();
    const auditoriaActiva = {
      id: 'AUD-2026-Q2', titulo: 'Auditoría Interna Q2 2026 — El Sabor Norteño',
      periodo: '2026-Q2', fecha_inicio: '2026-04-01', fecha_fin: '2026-06-30',
      estatus: 'en_progreso', auditor_lider: 'Lic. Ana Ruiz', alcance: '20 áreas empresariales',
      ...this._meta({ estatus: 'en_progreso' })
    };

    const items = {};
    this.AREAS.forEach(a => { items[a.id] = this._buildItems(a.id); });

    const planes = [
      { id: 'PA-001', auditoria_id: 'AUD-2026-Q2', area_id: 'inventarios', item_id: 'ITM-INV-05',
        titulo: 'Reducir variación inventario ERP vs físico', responsable: 'Jefe Almacén', fecha_limite: '2026-06-15',
        estatus: 'en_progreso', severidad: 'alta', avance_pct: 45, ...this._meta() },
      { id: 'PA-002', auditoria_id: 'AUD-2026-Q2', area_id: 'produccion', item_id: 'ITM-PRO-04',
        titulo: 'Plan reducción scrap línea IQF', responsable: 'Sup. Producción', fecha_limite: '2026-06-20',
        estatus: 'abierto', severidad: 'critica', avance_pct: 20, ...this._meta() }
    ];

    const historial = [
      { id: 'AUD-2025-Q4', titulo: 'Auditoría Interna Q4 2025', periodo: '2025-Q4', cumplimiento_pct: 82.5, hallazgos_criticos: 3, estatus: 'cerrada', fecha_cierre: '2025-12-20' },
      { id: 'AUD-2026-Q1', titulo: 'Auditoría Interna Q1 2026', periodo: '2026-Q1', cumplimiento_pct: 87.2, hallazgos_criticos: 1, estatus: 'cerrada', fecha_cierre: '2026-03-28' }
    ];

    return {
      auditoria_activa: auditoriaActiva,
      auditorias: [auditoriaActiva, ...historial.map(h => ({ ...h, ...this._meta({ estatus: h.estatus }) }))],
      items,
      planes_accion: planes,
      bitacora: [{ id: 'BIT-AUD-INIT', ...this._meta(), usuario: 'Sistema', accion: 'inicializar', detalle: 'Seed V25 Auditoría — 20 áreas × 8 ítems' }],
      resumen_areas: [],
      kpis_globales: {},
      meta: { months, empresa: 'Restaurante El Sabor Norteño', version: 'V25', areas: 20 }
    };
  },

  getArea(areaId) { return this.AREAS.find(a => a.id === areaId); },

  getItems(areaId) { return this.data.items[areaId] || []; },

  getAreaKpis(areaId) {
    const items = this.getItems(areaId);
    const total = items.length || 1;
    const cumplidos = items.filter(i => i.estatus === 'cumplido' || i.estatus === 'no_aplica').length;
    const criticos = items.filter(i => i.estatus === 'no_cumplido' && (i.severidad === 'critica' || i.severidad === 'alta')).length;
    const porSev = { baja: 0, media: 0, alta: 0, critica: 0 };
    items.filter(i => i.estatus === 'no_cumplido').forEach(i => { porSev[i.severidad] = (porSev[i.severidad] || 0) + 1; });
    return {
      cumplimiento_pct: Math.round((cumplidos / total) * 1000) / 10,
      items_total: total,
      items_abiertos: items.filter(i => ['pendiente', 'en_proceso', 'no_cumplido'].includes(i.estatus)).length,
      criticos_abiertos: criticos,
      hallazgos_severidad: porSev,
      avance: Math.round(items.filter(i => i.estatus !== 'pendiente').length / total * 1000) / 10
    };
  },

  updateItem(areaId, itemId, patch) {
    if (!this.can('editar') && !this.can('editar_item')) return { error: 'Sin permiso' };
    const items = this.data.items[areaId];
    const item = items?.find(i => i.id === itemId);
    if (!item) return { error: 'Ítem no encontrado' };
    const prev = item.estatus;
    Object.assign(item, patch, { updated_at: this._ts(), updated_by: this.CURRENT_USER.nombre });
    if (patch.estatus && patch.estatus !== prev) {
      item.historial = item.historial || [];
      item.historial.unshift({ fecha: this._ts(), estatus: patch.estatus, usuario: this.CURRENT_USER.nombre, nota: patch.observaciones || '' });
      this.log('item', itemId, 'cambio_estatus', `${areaId}: ${prev} → ${patch.estatus}`);
    }
    this._save();
    this._recalcAll();
    return { ok: true };
  },

  crearPlanAccion(areaId, itemId, datos) {
    if (!this.can('plan_accion')) return { error: 'Sin permiso' };
    const item = this.getItems(areaId).find(i => i.id === itemId);
    if (!item) return { error: 'Ítem no encontrado' };
    const plan = {
      id: this._uid('PA'), auditoria_id: this.data.auditoria_activa.id, area_id: areaId, item_id: itemId,
      titulo: datos.titulo || `Plan de acción: ${item.descripcion.slice(0, 50)}`,
      responsable: datos.responsable || item.responsable, fecha_limite: datos.fecha_limite || '2026-06-30',
      estatus: 'abierto', severidad: item.severidad, avance_pct: 0, ...this._meta()
    };
    this.data.planes_accion.unshift(plan);
    this.log('plan_accion', plan.id, 'crear', plan.titulo);
    this._save();
    this._recalcAll();
    return { ok: true, id: plan.id };
  },

  clonarAuditoria(origenId) {
    if (!this.can('clonar')) return { error: 'Sin permiso' };
    const origen = this.data.auditorias.find(a => a.id === origenId);
    if (!origen) return { error: 'Auditoría no encontrada' };
    const nueva = {
      id: this._uid('AUD'), titulo: origen.titulo + ' (Clon)', periodo: '2026-Q3',
      fecha_inicio: new Date().toISOString().slice(0, 10), fecha_fin: null,
      estatus: 'borrador', auditor_lider: this.CURRENT_USER.nombre, alcance: origen.alcance,
      ...this._meta({ estatus: 'borrador' })
    };
    this.data.auditorias.unshift(nueva);
    this.data.auditoria_activa = nueva;
    this.AREAS.forEach(a => {
      this.data.items[a.id] = this._buildItems(a.id).map(it => ({ ...it, estatus: 'pendiente', observaciones: '', evidencia: '', fecha_revision: null }));
    });
    this.log('auditoria', nueva.id, 'clonar', `Desde ${origenId}`);
    this._save();
    this._recalcAll();
    return { ok: true, id: nueva.id };
  },

  log(entidad, registro_id, accion, detalle) {
    this.data.bitacora.unshift({
      id: this._uid('BIT'), entidad, registro_id, accion, detalle,
      ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip
    });
    if (this.data.bitacora.length > 500) this.data.bitacora.length = 500;
  },

  _recalcAll() {
    const resumen = this.AREAS.map(a => {
      const k = this.getAreaKpis(a.id);
      return { area_id: a.id, label: a.label, ...k, riesgo: k.criticos_abiertos >= 2 ? 'alto' : k.criticos_abiertos >= 1 ? 'medio' : 'bajo' };
    });
    this.data.resumen_areas = resumen;

    const prom = resumen.length ? resumen.reduce((s, r) => s + r.cumplimiento_pct, 0) / resumen.length : 0;
    const criticos = resumen.reduce((s, r) => s + r.criticos_abiertos, 0);
    const activas = this.data.auditorias.filter(a => a.estatus === 'en_progreso').length;
    const mayorRiesgo = [...resumen].sort((a, b) => b.criticos_abiertos - a.criticos_abiertos || a.cumplimiento_pct - b.cumplimiento_pct)[0];

    this.data.kpis_globales = {
      auditorias_activas: activas,
      cumplimiento_promedio: Math.round(prom * 10) / 10,
      hallazgos_criticos_abiertos: criticos,
      area_mayor_riesgo: mayorRiesgo?.label || '—',
      planes_abiertos: this.data.planes_accion.filter(p => p.estatus !== 'cerrado').length,
      areas_total: 20,
      items_total: resumen.reduce((s, r) => s + r.items_total, 0)
    };
    this._save();
  },

  getKpis() { return this.data.kpis_globales || {}; },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.search && !JSON.stringify(r).toLowerCase().includes(f.search.toLowerCase())) return false;
      if (f.area && f.area !== 'Todos' && r.area_id !== f.area) return false;
      if (f.severidad && f.severidad !== 'Todos' && r.severidad !== f.severidad) return false;
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      return true;
    });
  },

  paginate(rows, page, size) {
    const total = rows.length, pages = Math.max(1, Math.ceil(total / size));
    const p = Math.min(Math.max(1, page), pages);
    return { rows: rows.slice((p - 1) * size, p * size), page: p, pages, total };
  },

  exportData(tipo) {
    return { ok: true, tipo, data: tipo === 'consolidado' ? this.data.resumen_areas : this.data, exported_at: this._ts() };
  }
};

window.AuditoriaData = AuditoriaData;