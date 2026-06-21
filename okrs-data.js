/**
 * OKRS DATA V22 — ERP Eben Ezer Aviation
 * OKRs Corporativos · El Sabor Norteño México · IntelligenceSync · Jun 2025 – May 2026
 */
const OkrsData = {
  STORAGE_KEY: 'eea-okrs-v22',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-OKR-001', nombre: 'Lic. Patricia Hernández', rol: 'ceo', ip: '192.168.1.10', sesion: 'SES-OKR-' + Date.now() },

  ROLES: {
    ceo: { label: 'CEO / Dirección General', permisos: ['crear', 'editar', 'aprobar', 'autorizar', 'configurar', 'ver', 'exportar', 'evaluar', 'alinear'] },
    gerente_area: { label: 'Gerente de Área', permisos: ['crear', 'editar', 'ver', 'exportar', 'checkin', 'alinear', 'evaluar_area'] },
    analista_bi: { label: 'Analista BI', permisos: ['ver', 'exportar', 'analizar', 'reportar'] },
    data_scientist: { label: 'Data Scientist', permisos: ['ver', 'exportar', 'modelar', 'ia'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar', 'auditar'] }
  },

  NIVELES: ['corporativo', 'area', 'equipo', 'individual'],
  AREAS: ['Dirección', 'Finanzas', 'Ventas', 'Marketing', 'Producción', 'Logística', 'Calidad', 'RRHH', 'TI', 'Innovación'],
  EQUIPOS: ['Línea Norte', 'Empaque A', 'Refrigeración', 'Distribución CDMX', 'Cocina Central', 'Data Squad', 'Comercial B2B'],
  TIPOS_METRICA: ['porcentaje', 'numerico', 'monetario', 'booleano', 'indice'],
  SEMAFOROS: ['verde', 'amarillo', 'rojo'],
  CONFIANZA: ['alta', 'media', 'baja'],

  OKR_ESTADOS: [
    { id: 'borrador', label: 'Borrador' },
    { id: 'alineado', label: 'Alineado' },
    { id: 'en_progreso', label: 'En Progreso' },
    { id: 'en_riesgo', label: 'En Riesgo' },
    { id: 'completado', label: 'Completado' }
  ],

  MENUS: [
    { id: 'dashboard', label: 'Dashboard OKRs', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'estructura', label: 'Estructura OKR', icon: 'network', group: 'Marco' },
    { id: 'definicion', label: 'Definición', icon: 'file-text', group: 'Marco' },
    { id: 'corporativos', label: 'OKRs Corporativos', icon: 'building-2', group: 'Niveles' },
    { id: 'areas', label: 'OKRs por Área', icon: 'layers', group: 'Niveles' },
    { id: 'equipos', label: 'OKRs de Equipos', icon: 'users', group: 'Niveles' },
    { id: 'individuales', label: 'OKRs Individuales', icon: 'user', group: 'Niveles' },
    { id: 'ciclos', label: 'Ciclos OKR', icon: 'calendar-range', group: 'Ciclo' },
    { id: 'seguimiento', label: 'Seguimiento', icon: 'activity', group: 'Ciclo' },
    { id: 'metricas', label: 'Métricas KR', icon: 'gauge', group: 'Métricas' },
    { id: 'alineacion', label: 'Mapa de Alineación', icon: 'git-merge', group: 'Métricas' },
    { id: 'evaluacion', label: 'Evaluación', icon: 'clipboard-check', group: 'Métricas' },
    { id: 'iniciativas', label: 'Iniciativas', icon: 'rocket', group: 'Ejecución' },
    { id: 'riesgos', label: 'Riesgos OKR', icon: 'alert-triangle', group: 'Ejecución' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'ia', label: 'IA Predictiva', icon: 'sparkles', group: 'BI' },
    { id: 'feedback', label: 'Feedback 360', icon: 'message-square', group: 'Ejecución' },
    { id: 'kanban', label: 'Kanban OKRs', icon: 'columns-3', group: 'Ciclo' },
    { id: 'checkins', label: 'Check-ins', icon: 'calendar-check', group: 'Ciclo' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'plantillas', label: 'Plantillas', icon: 'copy', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.okrs || this._generateSeed();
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

  _nextOkrEstado(est) {
    const idx = this.OKR_ESTADOS.findIndex(s => s.id === est);
    return idx >= 0 && idx < this.OKR_ESTADOS.length - 1 ? this.OKR_ESTADOS[idx + 1].id : est;
  },

  _semaforo(pct, confianza) {
    if (pct >= 70 || confianza === 'alta') return 'verde';
    if (pct >= 45 || confianza === 'media') return 'amarillo';
    return 'rojo';
  },

  can(a) { return (this.ROLES[this.CURRENT_USER.rol]?.permisos || []).includes(a); },

  log(entidad, regId, accion, detalle) {
    this.data.bitacora.unshift({ id: this._uid('BIT'), ...this._meta(), usuario: this.CURRENT_USER.nombre, rol: this.CURRENT_USER.rol, ip: this.CURRENT_USER.ip, entidad, registro_id: regId, accion, detalle });
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'OKRs', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.nivel && f.nivel !== 'Todos' && r.nivel !== f.nivel) return false;
      if (f.area && f.area !== 'Todos' && r.area !== f.area) return false;
      if (f.periodo && f.periodo !== 'Todos' && r.periodo !== f.periodo && r.fecha?.slice(0, 7) !== f.periodo && r.ciclo_id?.includes(f.periodo)) return false;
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
    const objetivos = [];
    const key_results = [];
    const iniciativas = [];
    const ciclos = [];
    const checkins = [];
    const alineacion_map = [];
    const evaluaciones = [];
    const riesgos_okr = [];
    const feedback = [];
    const autorizaciones = [];
    const plantillas = [];
    const ia_insights = [];
    let objN = 1, krN = 1, iniN = 1, chkN = 1, evN = 1, rskN = 1, fbN = 1;

    const cicloActivo = {
      id: 'CIC-2025-H2', nombre: 'H2 2025 — Expansión Nacional', inicio: '2025-07-01', fin: '2025-12-31',
      tipo: 'trimestral', estatus: 'activo', ...this._meta({ estatus: 'activo' })
    };
    const cicloQ1 = {
      id: 'CIC-2026-Q1', nombre: 'Q1 2026 — Eficiencia Operativa', inicio: '2026-01-01', fin: '2026-03-31',
      tipo: 'trimestral', estatus: 'activo', ...this._meta({ estatus: 'activo' })
    };
    ciclos.push(cicloActivo, cicloQ1, {
      id: 'CIC-2025-H1', nombre: 'H1 2025 — Consolidación', inicio: '2025-01-01', fin: '2025-06-30',
      tipo: 'semestral', estatus: 'cerrado', ...this._meta({ estatus: 'cerrado' })
    });

    const seedCorp = [
      { titulo: 'Duplicar ingresos retail y foodservice a $480M MXN', area: 'Dirección', owner: 'Lic. Patricia Hernández' },
      { titulo: 'Alcanzar NPS 72 en canales B2C y B2B', area: 'Ventas', owner: 'Ing. Roberto Silva' },
      { titulo: 'Reducir costo unitario de producción 12%', area: 'Producción', owner: 'Ing. Miguel Torres' },
      { titulo: 'Implementar cultura data-driven en 8 áreas', area: 'TI', owner: 'Mtra. Valeria Rojas' }
    ];
    const corpIds = [];
    seedCorp.forEach((sc, i) => {
      const id = `OBJ-CORP-${String(objN++).padStart(3, '0')}`;
      corpIds.push(id);
      objetivos.push({
        id, codigo: id, titulo: sc.titulo, descripcion: `Objetivo corporativo H2 2025 — ${sc.titulo}`,
        nivel: 'corporativo', area: sc.area, equipo: null, owner: sc.owner, ciclo_id: cicloActivo.id,
        avance_pct: 0, semaforo: 'amarillo', estatus: i === 0 ? 'en_progreso' : 'alineado',
        periodo: months[Math.min(i + 2, 11)], ...this._meta({ estatus: 'en_progreso' })
      });
      alineacion_map.push({
        id: `ALN-${id}`, parent_id: null, child_id: id, nivel: 'corporativo', area: sc.area,
        peso_alineacion: 100, estatus: 'activo', ...this._meta()
      });
      ['Aumentar ventas', 'Mejorar margen', 'Expandir cobertura'].forEach((krTit, ki) => {
        const krId = `KR-${String(krN++).padStart(4, '0')}`;
        const meta = [100, 85, 120, 95][(i + ki) % 4];
        const actual = Math.round(meta * (0.45 + (i * 0.08) + (ki * 0.05)));
        key_results.push({
          id: krId, objetivo_id: id, titulo: `${krTit} — ${sc.area}`,
          tipo_metrica: ki === 2 ? 'monetario' : 'porcentaje',
          meta_valor: meta, actual_valor: actual, unidad: ki === 2 ? 'MXN M' : '%',
          avance_pct: 0, semaforo: 'amarillo', confianza: ['alta', 'media', 'baja'][ki % 3],
          owner: sc.owner, estatus: 'activo', ...this._meta()
        });
      });
    });

    this.AREAS.forEach((area, ai) => {
      const parentCorp = corpIds[ai % corpIds.length];
      const id = `OBJ-AREA-${String(objN++).padStart(3, '0')}`;
      objetivos.push({
        id, codigo: id, titulo: `Impulsar resultados clave en ${area} 2025-26`,
        descripcion: `OKR de área alineado a corporativo — ${area}`,
        nivel: 'area', area, equipo: null, owner: ['Lic. Patricia Hernández', 'C.P. Laura Méndez', 'Ing. Roberto Silva', 'Mtra. Valeria Rojas', 'Ing. Miguel Torres', 'Lic. Jorge Herrera', 'Dra. Ana Sánchez', 'Lic. Carmen Vega', 'Ing. Carlos Mendoza', 'Lic. Sofía Ruiz'][ai],
        ciclo_id: cicloActivo.id, parent_id: parentCorp, avance_pct: 0, semaforo: 'amarillo',
        estatus: ['en_progreso', 'alineado', 'en_riesgo', 'en_progreso'][ai % 4],
        periodo: months[ai % 12], ...this._meta()
      });
      alineacion_map.push({
        id: `ALN-${id}`, parent_id: parentCorp, child_id: id, nivel: 'area', area,
        peso_alineacion: 75 + (ai % 20), estatus: 'activo', ...this._meta()
      });
      key_results.push({
        id: `KR-${String(krN++).padStart(4, '0')}`, objetivo_id: id,
        titulo: `Cumplimiento plan operativo ${area}`,
        tipo_metrica: 'porcentaje', meta_valor: 90, actual_valor: 62 + (ai * 3) % 28,
        unidad: '%', avance_pct: 0, semaforo: 'amarillo', confianza: 'media',
        owner: objetivos[objetivos.length - 1].owner, estatus: 'activo', ...this._meta()
      });
    });

    this.EQUIPOS.forEach((equipo, ei) => {
      const area = this.AREAS[ei % this.AREAS.length];
      const parentArea = objetivos.find(o => o.nivel === 'area' && o.area === area)?.id || corpIds[0];
      const id = `OBJ-EQP-${String(objN++).padStart(3, '0')}`;
      objetivos.push({
        id, codigo: id, titulo: `Ejecutar plan táctico ${equipo}`,
        descripcion: `OKR de equipo — ${equipo} · ${area}`,
        nivel: 'equipo', area, equipo, owner: ['Francisco López', 'Pedro Gutiérrez', 'Luis Ramírez', 'Ricardo Vega', 'Jorge Herrera', 'Miguel Ángel Torres', 'Valeria Rojas'][ei],
        ciclo_id: cicloActivo.id, parent_id: parentArea, avance_pct: 0, semaforo: 'amarillo',
        estatus: this.OKR_ESTADOS[ei % 5].id, periodo: months[(ei + 3) % 12], ...this._meta()
      });
      alineacion_map.push({
        id: `ALN-${id}`, parent_id: parentArea, child_id: id, nivel: 'equipo', area,
        peso_alineacion: 60 + (ei % 30), estatus: 'activo', ...this._meta()
      });
    });

    for (let i = 0; i < 14; i++) {
      const area = this.AREAS[i % this.AREAS.length];
      const equipo = this.EQUIPOS[i % this.EQUIPOS.length];
      const parentEq = objetivos.find(o => o.nivel === 'equipo' && o.equipo === equipo)?.id;
      const id = `OBJ-IND-${String(objN++).padStart(3, '0')}`;
      objetivos.push({
        id, codigo: id, titulo: `Desarrollo individual — meta ${i + 1} ciclo activo`,
        descripcion: `OKR individual alineado a ${equipo}`,
        nivel: 'individual', area, equipo, owner: `Colaborador ${String(i + 1).padStart(2, '0')}`,
        ciclo_id: cicloActivo.id, parent_id: parentEq || corpIds[0], avance_pct: 0, semaforo: 'amarillo',
        estatus: ['en_progreso', 'alineado', 'borrador', 'completado'][i % 4],
        periodo: months[i % 12], ...this._meta()
      });
      if (parentEq) {
        alineacion_map.push({
          id: `ALN-${id}`, parent_id: parentEq, child_id: id, nivel: 'individual', area,
          peso_alineacion: 50 + (i % 40), estatus: 'activo', ...this._meta()
        });
      }
    }

    months.forEach((m, mi) => {
      objetivos.slice(0, 4 + (mi % 3)).forEach((obj, oi) => {
        const krs = key_results.filter(k => k.objetivo_id === obj.id);
        krs.slice(0, 1).forEach(kr => {
          checkins.push({
            id: `CHK-${String(chkN++).padStart(4, '0')}`, objetivo_id: obj.id, key_result_id: kr.id,
            periodo: m, fecha: m + '-' + String(8 + oi).padStart(2, '0'),
            avance_reportado: Math.min(100, Math.round((kr.actual_valor / kr.meta_valor) * 100) + (mi % 5)),
            confianza: this.CONFIANZA[(mi + oi) % 3], bloqueadores: oi % 3 === 0 ? 'Retraso proveedor insumos' : 'Sin bloqueadores',
            proximos_pasos: 'Continuar ejecución plan semanal', participantes: obj.owner,
            estatus: mi < 11 ? 'realizado' : 'programado', ...this._meta({ estatus: mi < 11 ? 'realizado' : 'programado' })
          });
        });
      });

      if (mi % 2 === 0) {
        iniciativas.push({
          id: `INI-${String(iniN++).padStart(4, '0')}`,
          objetivo_id: objetivos[mi % objetivos.length].id,
          titulo: ['Lanzamiento SKU regional', 'Automatización empaque', 'Programa fidelización B2B', 'Capacitación lean', 'Dashboard ejecutivo BI'][mi % 5],
          responsable: this.CURRENT_USER.nombre, area: this.AREAS[mi % this.AREAS.length],
          presupuesto: Math.round(85000 + Math.random() * 220000), avance_pct: 30 + (mi * 5) % 60,
          fecha_inicio: m + '-01', fecha_fin: months[Math.min(mi + 2, 11)] + '-28',
          periodo: m, estatus: mi < 10 ? 'en_curso' : 'planificada', ...this._meta()
        });
      }

      if (mi % 4 === 0) {
        riesgos_okr.push({
          id: `RSK-OKR-${String(rskN++).padStart(3, '0')}`,
          objetivo_id: objetivos[(mi + 2) % objetivos.length].id,
          descripcion: ['Volatilidad precio insumos', 'Rotación personal clave', 'Retraso ERP BI', 'Competencia precios CDMX'][rskN % 4],
          impacto: ['alto', 'medio', 'alto', 'medio'][rskN % 4], probabilidad: ['media', 'alta', 'baja', 'media'][rskN % 4],
          mitigacion: 'Plan de contingencia activo con comité semanal',
          owner: 'Risk OKR Committee', periodo: m, estatus: 'activo', ...this._meta()
        });
      }

      feedback.push({
        id: `FB-${String(fbN++).padStart(4, '0')}`,
        objetivo_id: objetivos[fbN % objetivos.length].id,
        de: 'Gerente ' + this.AREAS[fbN % this.AREAS.length],
        para: objetivos[fbN % objetivos.length].owner,
        tipo: ['reconocimiento', 'coaching', 'ajuste_meta', 'bloqueador'][fbN % 4],
        mensaje: 'Feedback ciclo OKR — alineación y ejecución en curso',
        periodo: m, estatus: 'registrado', ...this._meta()
      });
    });

    objetivos.slice(0, 12).forEach((obj, i) => {
      evaluaciones.push({
        id: `EVL-${String(evN++).padStart(3, '0')}`, objetivo_id: obj.id, ciclo_id: obj.ciclo_id,
        calificacion: 3 + (i % 3), comentario: 'Evaluación intermedia — cumplimiento parcial con plan de recuperación',
        evaluador: 'Comité OKR', fecha: months[Math.min(i + 4, 11)] + '-25',
        estatus: i < 8 ? 'completada' : 'pendiente', ...this._meta({ estatus: i < 8 ? 'completada' : 'pendiente' })
      });
    });

    autorizaciones.push(
      { id: 'AUT-OKR-001', tipo: 'Ajuste meta KR crítico', referencia: 'KR-0003', solicitante: 'Ing. Miguel Torres', monto: 0, justificacion: 'Rebasar meta costo unitario por inflación insumos', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-OKR-002', tipo: 'Presupuesto iniciativa', referencia: 'INI-0004', solicitante: 'Mtra. Valeria Rojas', monto: 185000, justificacion: 'Dashboard BI ejecutivo Q1 2026', estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'AUT-OKR-003', tipo: 'Cierre ciclo anticipado', referencia: 'CIC-2025-H2', solicitante: 'Lic. Patricia Hernández', monto: 0, justificacion: 'Revisión estratégica fin de año', estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    );

    plantillas.push(
      { id: 'PLT-001', nombre: 'Corporativo — Crecimiento ingresos', nivel: 'corporativo', krs_sugeridos: 3, estatus: 'activo', ...this._meta() },
      { id: 'PLT-002', nombre: 'Área Producción — OEE y scrap', nivel: 'area', krs_sugeridos: 4, estatus: 'activo', ...this._meta() },
      { id: 'PLT-003', nombre: 'Equipo Comercial — Pipeline B2B', nivel: 'equipo', krs_sugeridos: 3, estatus: 'activo', ...this._meta() },
      { id: 'PLT-004', nombre: 'Individual — Desarrollo competencias', nivel: 'individual', krs_sugeridos: 2, estatus: 'activo', ...this._meta() }
    );

    ia_insights.push(
      { id: 'IA-OKR-001', tipo: 'Predicción', referencia: 'OBJ-CORP-001', mensaje: 'Avance ingresos — riesgo de no alcanzar meta Q4 sin push comercial CDMX', confianza: 0.86, estatus: 'activo', ...this._meta() },
      { id: 'IA-OKR-002', tipo: 'Correlación', referencia: 'KR-0012', mensaje: 'KR costo unitario correlacionado con scrap Producción — priorizar iniciativa INI-0002', confianza: 0.81, estatus: 'activo', ...this._meta() },
      { id: 'IA-OKR-003', tipo: 'Recomendación', referencia: 'OBJ-AREA-005', mensaje: 'Reasignar 2 KRs Logística a equipo Distribución CDMX — mejora alineación 18%', confianza: 0.89, estatus: 'activo', ...this._meta() },
      { id: 'IA-OKR-004', tipo: 'Anomalía', referencia: 'CHK-0028', mensaje: 'Check-in sin actualización KR en 21 días — activar recordatorio', confianza: 0.77, estatus: 'activo', ...this._meta() }
    );

    const configuracion = {
      id: 'CFG-OKR-001', empresa: 'El Sabor Norteño México — Corporativo',
      ciclo_default: cicloActivo.id, meta_avance_global: 75, frecuencia_checkin: 'semanal',
      integraciones: { intelligence_sync: true, kpi_module: true, planeacion: true, riesgos: true, bi: true },
      ...this._meta()
    };

    return {
      objetivos, key_results, iniciativas, ciclos, checkins, alineacion_map, evaluaciones,
      riesgos_okr, feedback, autorizaciones, plantillas, ia_insights, configuracion,
      alertas: [], kpis: {}, cumplimiento_area: [],
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'okrs', registro_id: '—', accion: 'inicializar', detalle: 'Seed V22 OKRs — El Sabor Norteño México · IntelligenceSync' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'OKRs', accion: 'inicializar', entidad: 'sistema', detalle: '23 menús · 12 meses Jun 2025–May 2026 · Mapa alineación' }],
      meta: { months, empresa: 'El Sabor Norteño México', version: 'V22' }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    d.key_results.forEach(kr => {
      const pct = kr.meta_valor ? Math.min(100, Math.round((kr.actual_valor / kr.meta_valor) * 1000) / 10) : 0;
      kr.avance_pct = pct;
      kr.semaforo = this._semaforo(pct, kr.confianza);
      kr.updated_at = this._ts();
    });

    d.objetivos.forEach(obj => {
      const krs = d.key_results.filter(k => k.objetivo_id === obj.id);
      const pct = krs.length ? Math.round(krs.reduce((s, k) => s + (k.avance_pct || 0), 0) / krs.length * 10) / 10 : 0;
      obj.avance_pct = pct;
      const conf = krs.length ? krs.filter(k => k.confianza === 'baja').length > krs.length / 2 ? 'baja' : 'media' : 'media';
      obj.semaforo = this._semaforo(pct, conf);
      if (pct >= 100) obj.estatus = 'completado';
      else if (pct < 45 && obj.estatus !== 'borrador') obj.estatus = 'en_riesgo';
      else if (obj.estatus === 'borrador' || obj.estatus === 'alineado') obj.estatus = pct > 0 ? 'en_progreso' : obj.estatus;
      obj.krs_count = krs.length;
      obj.krs_completados = krs.filter(k => k.avance_pct >= 100).length;
    });

    const activos = d.objetivos.filter(o => !['completado', 'borrador'].includes(o.estatus));
    const avanceGlobal = activos.length ? Math.round(activos.reduce((s, o) => s + (o.avance_pct || 0), 0) / activos.length * 10) / 10 : 0;
    const semaforos = { verde: 0, amarillo: 0, rojo: 0 };
    d.objetivos.forEach(o => { if (semaforos[o.semaforo] !== undefined) semaforos[o.semaforo]++; });

    d.cumplimiento_area = this.AREAS.map(area => {
      const objs = d.objetivos.filter(o => o.area === area);
      const prom = objs.length ? Math.round(objs.reduce((s, o) => s + (o.avance_pct || 0), 0) / objs.length * 10) / 10 : 0;
      return { area, objetivos: objs.length, avance_pct: prom, semaforo: this._semaforo(prom, 'media') };
    });

    const chkPend = d.checkins.filter(c => c.estatus === 'programado').length;
    const chkReal = d.checkins.filter(c => c.estatus === 'realizado').length;
    const riesgosAltos = d.riesgos_okr.filter(r => r.impacto === 'alto' && r.estatus === 'activo').length;

    d.kpis = {
      avance_global_pct: avanceGlobal,
      objetivos_total: d.objetivos.length,
      objetivos_activos: activos.length,
      objetivos_completados: d.objetivos.filter(o => o.estatus === 'completado').length,
      objetivos_en_riesgo: d.objetivos.filter(o => o.estatus === 'en_riesgo').length,
      key_results_total: d.key_results.length,
      krs_en_meta: d.key_results.filter(k => k.avance_pct >= 70).length,
      semaforo_verde: semaforos.verde,
      semaforo_amarillo: semaforos.amarillo,
      semaforo_rojo: semaforos.rojo,
      checkins_realizados: chkReal,
      checkins_pendientes: chkPend,
      iniciativas_activas: d.iniciativas.filter(i => i.estatus === 'en_curso').length,
      riesgos_okr_activos: d.riesgos_okr.filter(r => r.estatus === 'activo').length,
      riesgos_okr_altos: riesgosAltos,
      alineacion_links: d.alineacion_map.length,
      evaluaciones_pendientes: d.evaluaciones.filter(e => e.estatus === 'pendiente').length
    };

    d.alertas = [];
    d.objetivos.filter(o => o.semaforo === 'rojo' || o.estatus === 'en_riesgo').slice(0, 4).forEach(o => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'OKR en Riesgo', referencia: o.id, mensaje: `${o.titulo.slice(0, 55)} — ${o.avance_pct}%`, severidad: 'alta', ...this._meta() });
    });
    d.checkins.filter(c => c.estatus === 'programado').slice(0, 3).forEach(c => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Check-in Pendiente', referencia: c.id, mensaje: `Check-in ${c.periodo} — ${c.participantes}`, severidad: 'media', ...this._meta() });
    });
    d.ia_insights.filter(i => i.confianza >= 0.85).forEach(i => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'IA OKR', referencia: i.referencia, mensaje: i.mensaje, severidad: 'baja', ...this._meta() });
    });

    if (window.IntelligenceSync && !IntelligenceSync._inRecalc) {
      IntelligenceSync.propagateOkrsKpis(d.kpis);
    }
    this._save();
  },

  getKpis() { return this.data.kpis || {}; },

  getObjetivoById(id) { return this.data.objetivos.find(o => o.id === id); },
  getKrById(id) { return this.data.key_results.find(k => k.id === id); },

  getTendenciaAvance() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      checkins: this.data.checkins.filter(c => c.periodo === m).length,
      avance_prom: Math.round(this.data.checkins.filter(c => c.periodo === m).reduce((s, c) => s + (c.avance_reportado || 0), 0) / Math.max(1, this.data.checkins.filter(c => c.periodo === m).length) * 10) / 10,
      iniciativas: this.data.iniciativas.filter(i => i.periodo === m).length
    }));
  },

  getObjetivosPorNivel() {
    return this.NIVELES.map(n => ({ nivel: n, cantidad: this.data.objetivos.filter(o => o.nivel === n).length }));
  },

  getObjetivosPorEstado() {
    return this.OKR_ESTADOS.map(s => ({
      estado: s.id, label: s.label,
      cantidad: this.data.objetivos.filter(o => o.estatus === s.id).length
    }));
  },

  getAlineacionTree() {
    const roots = this.data.objetivos.filter(o => o.nivel === 'corporativo');
    const build = parentId => {
      const children = this.data.alineacion_map
        .filter(a => a.parent_id === parentId)
        .map(a => this.getObjetivoById(a.child_id))
        .filter(Boolean);
      return children.map(ch => ({ ...ch, children: build(ch.id) }));
    };
    return roots.map(r => ({ ...r, children: build(r.id) }));
  },

  getCumplimientoArea() { return this.data.cumplimiento_area || []; },

  crearObjetivo(obj) {
    if (!this.can('crear') && !this.can('editar')) return { error: 'Sin permiso para crear objetivos' };
    if (!obj?.titulo) return { error: 'Título requerido' };
    const row = {
      titulo: obj.titulo, descripcion: obj.descripcion || obj.titulo,
      nivel: obj.nivel || 'area', area: obj.area || this.AREAS[0], equipo: obj.equipo || null,
      owner: obj.owner || this.CURRENT_USER.nombre, ciclo_id: obj.ciclo_id || this.data.ciclos.find(c => c.estatus === 'activo')?.id,
      parent_id: obj.parent_id || null, estatus: 'borrador'
    };
    let id;
    if (window.IntelligenceSync?.onOkrUpdate) {
      id = IntelligenceSync.onOkrUpdate(row);
    } else {
      id = this._uid('OBJ');
      this.data.objetivos.unshift({
        id, codigo: id, ...row, avance_pct: 0, semaforo: 'amarillo', periodo: new Date().toISOString().slice(0, 7),
        ...this._meta({ estatus: 'borrador' })
      });
      if (row.parent_id) {
        this.data.alineacion_map.push({
          id: this._uid('ALN'), parent_id: row.parent_id, child_id: id, nivel: row.nivel, area: row.area,
          peso_alineacion: 70, estatus: 'activo', ...this._meta()
        });
      }
      this.log('objetivos', id, 'crear', row.titulo);
      this._recalcAll();
    }
    return { ok: true, id };
  },

  actualizarKrProgress(krId, actual, confianza) {
    if (!this.can('editar') && !this.can('checkin')) return { error: 'Sin permiso' };
    const kr = this.getKrById(krId);
    if (!kr) return { error: 'KR no encontrado' };
    const payload = { id: krId, actual_valor: actual, confianza: confianza || kr.confianza };
    if (window.IntelligenceSync?.onKrProgress) {
      IntelligenceSync.onKrProgress(payload);
    } else {
      kr.actual_valor = actual;
      if (confianza) kr.confianza = confianza;
      kr.updated_at = this._ts();
      this.log('key_results', krId, 'actualizar', `Progreso → ${actual}`);
      this._recalcAll();
    }
    return { ok: true, avance_pct: kr.avance_pct };
  },

  registrarCheckin(obj) {
    if (!this.can('checkin') && !this.can('editar') && !this.can('crear')) return { error: 'Sin permiso para check-in' };
    if (!obj?.objetivo_id) return { error: 'Objetivo requerido' };
    const objOkr = this.getObjetivoById(obj.objetivo_id);
    if (!objOkr) return { error: 'Objetivo no encontrado' };
    const id = this._uid('CHK');
    const row = {
      id, objetivo_id: obj.objetivo_id, key_result_id: obj.key_result_id || null,
      periodo: obj.periodo || new Date().toISOString().slice(0, 7),
      fecha: new Date().toISOString().slice(0, 10),
      avance_reportado: obj.avance_reportado || objOkr.avance_pct,
      confianza: obj.confianza || 'media', bloqueadores: obj.bloqueadores || 'Ninguno',
      proximos_pasos: obj.proximos_pasos || 'Continuar plan', participantes: obj.participantes || objOkr.owner,
      estatus: 'realizado', ...this._meta({ estatus: 'realizado' })
    };
    this.data.checkins.unshift(row);
    if (obj.key_result_id && obj.actual_valor != null) this.actualizarKrProgress(obj.key_result_id, obj.actual_valor, obj.confianza);
    this.log('checkins', id, 'checkin', `Check-in ${objOkr.codigo}`);
    this._recalcAll();
    return { ok: true, id };
  },

  avanzarOkr(id) {
    if (!this.can('editar') && !this.can('alinear')) return { error: 'Sin permiso' };
    const o = this.getObjetivoById(id);
    if (!o) return { error: 'Objetivo no encontrado' };
    o.estatus = this._nextOkrEstado(o.estatus);
    o.updated_at = this._ts();
    if (window.IntelligenceSync?.onOkrUpdate) IntelligenceSync.onOkrUpdate({ id, estatus: o.estatus });
    this.log('objetivos', id, 'avanzar', `Estado → ${o.estatus}`);
    this._recalcAll();
    return { ok: true, estatus: o.estatus };
  },

  crearIniciativa(obj) {
    if (!this.can('crear') && !this.can('editar')) return { error: 'Sin permiso' };
    if (!obj?.titulo || !obj?.objetivo_id) return { error: 'Título y objetivo requeridos' };
    const id = this._uid('INI');
    this.data.iniciativas.unshift({
      id, titulo: obj.titulo, objetivo_id: obj.objetivo_id,
      responsable: obj.responsable || this.CURRENT_USER.nombre,
      area: obj.area || 'Dirección', presupuesto: obj.presupuesto || 50000,
      avance_pct: 0, fecha_inicio: new Date().toISOString().slice(0, 10),
      fecha_fin: obj.fecha_fin || new Date().toISOString().slice(0, 10),
      periodo: new Date().toISOString().slice(0, 7), estatus: 'planificada',
      ...this._meta({ estatus: 'planificada' })
    });
    this.log('iniciativas', id, 'crear', obj.titulo);
    this._recalcAll();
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

window.OkrsData = OkrsData;