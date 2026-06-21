/**
 * ISO DATA V20 — ERP Eben Ezer Aviation
 * Sistema de Gestión Integrado · Normas ISO · Jun 2025 – May 2026 · GrcSync
 */
const IsoData = {
  STORAGE_KEY: 'eea-iso-v20',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-ISO-001', nombre: 'Ing. Laura Méndez', rol: 'coordinador_sgc', ip: '192.168.1.82', sesion: 'SES-ISO-' + Date.now() },

  ROLES: {
    operador: { label: 'Operador de Proceso', permisos: ['ver', 'exportar', 'registrar'] },
    responsable: { label: 'Responsable de Proceso', permisos: ['crear', 'editar', 'ver', 'exportar', 'registrar', 'capa'] },
    coordinador_sgc: { label: 'Coordinador SGC', permisos: ['crear', 'editar', 'aprobar', 'asignar', 'ver', 'exportar', 'registrar', 'capa', 'auditar_interno'] },
    auditor_interno: { label: 'Auditor Interno', permisos: ['ver', 'exportar', 'auditar', 'auditar_interno', 'hallazgo'] },
    gerente: { label: 'Gerente de Calidad', permisos: ['crear', 'editar', 'aprobar', 'autorizar', 'asignar', 'ver', 'exportar', 'registrar', 'capa', 'configurar'] },
    director: { label: 'Director GRC', permisos: ['crear', 'editar', 'aprobar', 'autorizar', 'asignar', 'ver', 'exportar', 'registrar', 'capa', 'auditar', 'configurar'] },
    auditor: { label: 'Auditor Externo', permisos: ['ver', 'exportar', 'auditar'] }
  },

  NORMAS: [
    { id: 'ISO-9001', codigo: 'ISO 9001:2015', nombre: 'Sistemas de Gestión de la Calidad', ambito: 'Cocina, servicio y administración', certificadora: 'Bureau Veritas', vigencia: '2026-12-31', cumplimiento: 0, estatus: 'certificado' },
    { id: 'ISO-14001', codigo: 'ISO 14001:2015', nombre: 'Sistemas de Gestión Ambiental', ambito: 'Residuos, agua, energía', certificadora: 'SGS', vigencia: '2026-09-30', cumplimiento: 0, estatus: 'certificado' },
    { id: 'ISO-45001', codigo: 'ISO 45001:2018', nombre: 'Seguridad y Salud en el Trabajo', ambito: 'Cocina, almacén, comedor', certificadora: 'DNV', vigencia: '2026-11-15', cumplimiento: 0, estatus: 'certificado' },
    { id: 'ISO-27001', codigo: 'ISO/IEC 27001:2022', nombre: 'Seguridad de la Información', ambito: 'ERP, POS, datos clientes', certificadora: 'Intertek', vigencia: '2027-03-31', cumplimiento: 0, estatus: 'en_proceso' },
    { id: 'AS9100', codigo: 'AS9100 Rev D', nombre: 'Calidad Aeroespacial', ambito: 'Servicios catering aeronáutico EEA', certificadora: 'PRI Registrar', vigencia: '2026-06-30', cumplimiento: 0, estatus: 'certificado' },
    { id: 'HACCP', codigo: 'HACCP / NOM-251', nombre: 'Inocuidad Alimentaria', ambito: 'Producción y servicio de alimentos', certificadora: 'Cofepris / Tercero', vigencia: '2026-08-31', cumplimiento: 0, estatus: 'certificado' }
  ],

  MENUS: [
    { id: 'dashboard', label: 'Dashboard ISO', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'sgi', label: 'SGI Integrado', icon: 'layers', group: 'Sistema' },
    { id: 'normas', label: 'Normas y Estándares', icon: 'award', group: 'Sistema' },
    { id: 'documental', label: 'Control Documental', icon: 'folder-lock', group: 'Sistema' },
    { id: 'auditorias', label: 'Auditorías', icon: 'clipboard-check', group: 'Cumplimiento' },
    { id: 'no-conformidades', label: 'No Conformidades', icon: 'alert-triangle', group: 'Cumplimiento' },
    { id: 'capa', label: 'Acciones CAPA', icon: 'wrench', group: 'Cumplimiento' },
    { id: 'riesgos', label: 'Riesgos ISO', icon: 'shield-alert', group: 'Cumplimiento' },
    { id: 'kpi', label: 'KPI e Indicadores', icon: 'gauge', group: 'Medición' },
    { id: 'cambios', label: 'Gestión de Cambios', icon: 'git-branch', group: 'Operación' },
    { id: 'capacitacion', label: 'Capacitación SGC', icon: 'graduation-cap', group: 'Operación' },
    { id: 'legal', label: 'Requisitos Legales', icon: 'scale', group: 'Cumplimiento' },
    { id: 'mejora', label: 'Mejora Continua', icon: 'trending-up', group: 'Operación' },
    { id: 'proveedores', label: 'Proveedores Calificados', icon: 'truck', group: 'Cadena' },
    { id: 'partes', label: 'Partes Interesadas', icon: 'users', group: 'Cadena' },
    { id: 'control-op', label: 'Control Operacional', icon: 'settings-2', group: 'Operación' },
    { id: 'incidentes', label: 'Incidentes', icon: 'flame', group: 'Cumplimiento' },
    { id: 'certificaciones', label: 'Certificaciones', icon: 'badge-check', group: 'Sistema' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'ia', label: 'IA de Cumplimiento', icon: 'sparkles', group: 'BI' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'autorizaciones', label: 'Autorizaciones', icon: 'shield-check', group: 'Control' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.iso || this._generateSeed();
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'ISO', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.norma && f.norma !== 'Todos' && r.norma !== f.norma) return false;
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

  sync() {
    if (window.GrcSync) GrcSync.recalcAll();
    else this._recalcAll();
    return { ok: true };
  },

  _generateSeed() {
    const months = this._months();
    const responsables = ['Ing. Laura Méndez', 'Lic. Roberto Sánchez', 'Dra. Patricia López', 'Ing. Carlos Herrera', 'Lic. Sandra Vega'];
    const procesos = ['Cocina Caliente', 'Cocina Fría', 'Almacén', 'Servicio', 'Limpieza', 'Mantenimiento', 'Administración', 'Logística'];
    const normas = this.NORMAS.map(n => n.codigo);

    const sgi = {
      id: 'SGI-001', version: '3.2', politica_calidad: 'Compromiso con inocuidad, servicio excepcional y mejora continua',
      politica_ambiental: 'Minimizar impacto ambiental y uso eficiente de recursos',
      politica_sst: 'Cero accidentes — prevención y participación de todo el personal',
      alcance: 'Restaurante El Sabor Norteño · Catering aeronáutico EEA · Culiacán HQ',
      objetivos_count: 12, procesos_mapeados: 18, revision_direccion: '2026-04-15',
      ...this._meta()
    };

    const normas_data = this.NORMAS.map((n, i) => ({
      ...n, id: 'NRM-' + String(i + 1).padStart(3, '0'), norma_id: n.id,
      clausulas: 24 + i * 3, requisitos: 45 + i * 8, no_conformidades: 0, cumplimiento: 0,
      ultima_auditoria: months[8 + (i % 3)] + '-15', proxima_auditoria: '2026-08-01',
      ...this._meta({ estatus: n.estatus })
    }));

    const documental = [];
    const auditorias = [];
    const no_conformidades_iso = [];
    const capa = [];
    const riesgos_iso = [];
    const indicadores_kpi = [];
    const cambios = [];
    const capacitacion = [];
    const requisitos_legales = [];
    const mejora_continua = [];
    const proveedores_calificados = [];
    const partes_interesadas = [];
    const control_operacional = [];
    const incidentes = [];
    const certificaciones = [];
    const autorizaciones = [];
    const ia_insights = [];

    let docN = 1, audN = 1, ncN = 1, capN = 1, rskN = 1, kpiN = 1, camN = 1, capaCapN = 1;
    let legN = 1, mejN = 1, provN = 1, parN = 1, ctrlN = 1, incN = 1, certN = 1, autN = 1, iaN = 1;

    const tiposDoc = ['Procedimiento', 'Instrucción', 'Formato', 'Política', 'Manual', 'Plan HACCP', 'Matriz de Riesgos'];
    const tiposAud = ['Interna', 'Externa', 'Seguimiento', 'Certificación', 'Surveillance'];
    const severidades = ['baja', 'media', 'alta'];

    months.forEach((m, mi) => {
      procesos.forEach((proc, pi) => {
        if (pi > 3 && mi % 2 !== 0) return;

        const docId = `DOC-${String(docN++).padStart(4, '0')}`;
        const estDoc = mi < 10 ? 'vigente' : (mi === 10 ? 'por_vencer' : 'vigente');
        documental.push({
          id: docId, folio: docId, tipo: tiposDoc[pi % tiposDoc.length], titulo: `${tiposDoc[pi % tiposDoc.length]} — ${proc}`,
          proceso: proc, norma: normas[pi % normas.length], version: 'V' + (1 + mi % 4) + '.0',
          responsable: responsables[pi % responsables.length], fecha: m + '-03', periodo: m,
          vigencia: '2026-12-31', revision: m + '-01', estatus: estDoc, ...this._meta({ estatus: estDoc })
        });

        if (pi < 4) {
          const audId = `AUD-${String(audN++).padStart(4, '0')}`;
          const hallazgos = mi < 7 ? (pi % 3) : (pi % 2);
          const estAud = mi < 9 ? 'cerrada' : 'programada';
          auditorias.push({
            id: audId, tipo: tiposAud[pi % tiposAud.length], norma: normas[pi % normas.length],
            alcance: proc, auditor: responsables[(pi + 1) % responsables.length],
            fecha_inicio: m + '-10', fecha_fin: m + '-12', periodo: m, hallazgos, nc_generadas: hallazgos > 0 ? 1 : 0,
            calificacion: Math.round(82 + Math.random() * 16), estatus: estAud, ...this._meta({ estatus: estAud })
          });
        }

        if (pi < 3 && mi % 2 === 0) {
          const ncId = `NC-ISO-${String(ncN++).padStart(4, '0')}`;
          const estNc = mi < 8 ? (mi < 5 ? 'cerrada' : 'en_proceso') : 'abierta';
          no_conformidades_iso.push({
            id: ncId, norma: normas[pi % normas.length], proceso: proc, origen: mi % 3 === 0 ? 'Auditoría' : 'Operación',
            severidad: severidades[pi % 3], descripcion: `Desviación en ${proc} — control documentado`,
            responsable: responsables[pi % responsables.length], fecha: m + '-14', periodo: m,
            dias_abierta: estNc === 'abierta' ? 15 + mi : 0, estatus: estNc, ...this._meta({ estatus: estNc })
          });

          if (estNc !== 'cerrada') {
            const capId = `CAPA-${String(capN++).padStart(4, '0')}`;
            capa.push({
              id: capId, nc_id: ncId, tipo: pi % 2 === 0 ? 'correctiva' : 'preventiva',
              descripcion: `CAPA por ${ncId} — ${proc}`, responsable: responsables[pi % responsables.length],
              fecha_compromiso: m + '-28', fecha_cierre: estNc === 'cerrada' ? m + '-25' : null,
              efectividad: estNc === 'cerrada' ? 95 : null, estatus: estNc === 'cerrada' ? 'cerrada' : 'abierta',
              ...this._meta({ estatus: estNc === 'cerrada' ? 'cerrada' : 'abierta' })
            });
          }
        }

        if (pi < 5) {
          const rskId = `RSK-ISO-${String(rskN++).padStart(4, '0')}`;
          const prob = 2 + (pi % 4), imp = 2 + (mi % 4);
          riesgos_iso.push({
            id: rskId, codigo: rskId, nombre: `Riesgo ${proc}`, categoria: ['Operativo', 'Legal', 'Ambiental', 'Inocuidad', 'SST'][pi % 5],
            proceso: proc, norma: normas[pi % normas.length], probabilidad: prob, impacto: imp, nivel: prob * imp,
            tratamiento: ['reducir', 'aceptar', 'transferir', 'evitar'][pi % 4], responsable: responsables[pi % responsables.length],
            fecha: m + '-05', periodo: m, estatus: prob * imp >= 15 ? 'critico' : 'activo',
            ...this._meta({ estatus: prob * imp >= 15 ? 'critico' : 'activo' })
          });
        }
      });

      const kpiId = `KPI-ISO-${String(kpiN++).padStart(3, '0')}`;
      const meta = 90 + (mi % 5);
      const real = meta - 3 + Math.random() * 8;
      indicadores_kpi.push({
        id: kpiId, nombre: ['Cumplimiento documental', 'NC cerradas a tiempo', 'Eficacia CAPA', 'Satisfacción cliente SGC', 'Horas capacitación SGC', 'Cumplimiento legal'][mi % 6],
        norma: normas[mi % normas.length], proceso: procesos[mi % procesos.length], unidad: mi % 2 === 0 ? '%' : 'días',
        meta, real: Math.round(real * 10) / 10, periodo: m, frecuencia: 'Mensual', tendencia: real >= meta ? 'asc' : 'desc',
        estatus: real >= meta ? 'en_meta' : 'fuera_meta', ...this._meta()
      });

      if (mi % 2 === 0) {
        cambios.push({
          id: `CHG-${String(camN++).padStart(4, '0')}`, titulo: `Cambio proceso ${procesos[mi % procesos.length]}`,
          tipo: ['Proceso', 'Documento', 'Organización', 'Tecnología'][mi % 4], solicitante: responsables[mi % responsables.length],
          norma: normas[mi % normas.length], impacto: ['bajo', 'medio', 'alto'][mi % 3],
          fecha: m + '-08', periodo: m, estatus: mi < 8 ? 'implementado' : 'en_evaluacion',
          ...this._meta({ estatus: mi < 8 ? 'implementado' : 'en_evaluacion' })
        });
      }

      capacitacion.push({
        id: `CAP-SGC-${String(capaCapN++).padStart(3, '0')}`, curso: ['ISO 9001 Fundamentos', 'HACCP Avanzado', 'Auditor Interno', 'ISO 14001', 'SST ISO 45001', 'AS9100 Requisitos'][mi % 6],
        norma: normas[mi % normas.length], instructor: responsables[(mi + 2) % responsables.length],
        fecha: m + '-18', periodo: m, participantes: 8 + mi % 6, horas: 4 + mi % 4, evaluacion_prom: Math.round(78 + Math.random() * 18),
        estatus: mi < 11 ? 'completada' : 'programada', ...this._meta({ estatus: mi < 11 ? 'completada' : 'programada' })
      });

      if (mi % 3 === 0) {
        requisitos_legales.push({
          id: `LEG-${String(legN++).padStart(3, '0')}`, norma_legal: ['NOM-251', 'NOM-092', 'LFPA', 'LGEEPA', 'LFT', 'Cofepris'][mi % 6],
          descripcion: 'Cumplimiento regulatorio aplicable a operación restaurantera',
          autoridad: ['Cofepris', 'STPS', 'SEMARNAT', 'PROFEPA', 'SAT'][mi % 5],
          evaluacion: m + '-20', proxima: '2026-09-01', cumplimiento: Math.round(88 + Math.random() * 10),
          estatus: mi < 10 ? 'cumple' : 'en_seguimiento', ...this._meta()
        });
      }

      mejora_continua.push({
        id: `MEJ-${String(mejN++).padStart(3, '0')}`, iniciativa: ['Reducción mermas', 'Optimización HACCP', 'Digitalización checklists', 'Mejora tiempos servicio', 'Eficiencia energética'][mi % 5],
        origen: ['Auditoría', 'Sugerencia', 'KPI', 'NC', 'Cliente'][mi % 5], ahorro_estimado: Math.round(5000 + Math.random() * 25000),
        responsable: responsables[mi % responsables.length], fecha: m + '-22', periodo: m,
        avance: Math.min(100, 20 + mi * 7), estatus: mi < 9 ? 'en_progreso' : (mi === 11 ? 'completada' : 'planificada'),
        ...this._meta()
      });
    });

    const proveedoresNombres = ['Distribuidora Pacífico SA', 'Frigoríficos del Norte', 'Empaques Premium MX', 'Limpieza Industrial Sinaloa', 'Tecnología POS Culiacán'];
    proveedoresNombres.forEach((nombre, i) => {
      proveedores_calificados.push({
        id: `PRV-ISO-${String(provN++).padStart(3, '0')}`, nombre, categoria: ['Alimentos', 'Empaque', 'Limpieza', 'Tecnología', 'Servicios'][i],
        norma: normas[i % normas.length], calificacion: Math.round(75 + Math.random() * 22),
        ultima_eval: months[9] + '-05', proxima_eval: '2026-07-01', nc_historicas: i % 3,
        estatus: i < 4 ? 'aprobado' : 'condicionado', ...this._meta({ estatus: i < 4 ? 'aprobado' : 'condicionado' })
      });
    });

    const partes = [
      { nombre: 'Clientes corporativos', tipo: 'Cliente', expectativa: 'Inocuidad y servicio premium', satisfaccion: 88 },
      { nombre: 'Colaboradores', tipo: 'Interno', expectativa: 'Condiciones seguras y capacitación', satisfaccion: 82 },
      { nombre: 'Cofepris / Autoridades', tipo: 'Regulador', expectativa: 'Cumplimiento NOM-251 y permisos', satisfaccion: 94 },
      { nombre: 'Proveedores críticos', tipo: 'Proveedor', expectativa: 'Especificaciones y trazabilidad', satisfaccion: 79 },
      { nombre: 'Comunidad local', tipo: 'Sociedad', expectativa: 'Impacto ambiental controlado', satisfaccion: 85 },
      { nombre: 'EBEN EZER Aviation', tipo: 'Matriz', expectativa: 'AS9100 y estándares aeronáuticos', satisfaccion: 91 }
    ];
    partes.forEach((p, i) => {
      partes_interesadas.push({
        id: `PI-${String(parN++).padStart(3, '0')}`, ...p, comunicacion: 'Trimestral', ultimo_contacto: months[10] + '-01',
        estatus: 'activo', ...this._meta()
      });
    });

    procesos.forEach((proc, i) => {
      control_operacional.push({
        id: `CTRL-${String(ctrlN++).padStart(3, '0')}`, proceso: proc, control: ['Temperatura', 'Checklist HACCP', 'Inspección recepción', 'Limpieza', 'Calibración', 'PPE', 'Acceso ERP', 'Desperdicios'][i],
        norma: normas[i % normas.length], frecuencia: ['Diario', 'Semanal', 'Mensual', 'Por lote'][i % 4],
        ultimo_registro: months[11] + '-01', cumplimiento: Math.round(85 + Math.random() * 14),
        responsable: responsables[i % responsables.length], estatus: i === 7 ? 'atencion' : 'conforme',
        ...this._meta()
      });
    });

    months.forEach((m, mi) => {
      if (mi % 4 === 0) {
        incidentes.push({
          id: `INC-ISO-${String(incN++).padStart(3, '0')}`, tipo: ['Inocuidad', 'SST', 'Ambiental', 'Seguridad información'][mi % 4],
          descripcion: `Incidente menor en ${procesos[mi % procesos.length]}`, severidad: severidades[mi % 3],
          norma: normas[mi % normas.length], fecha: m + '-16', periodo: m,
          investigacion: mi < 8 ? 'completada' : 'en_curso', estatus: mi < 8 ? 'cerrado' : 'abierto',
          ...this._meta({ estatus: mi < 8 ? 'cerrado' : 'abierto' })
        });
      }
    });

    normas_data.forEach((n, i) => {
      certificaciones.push({
        id: `CERT-${String(certN++).padStart(3, '0')}`, norma: n.codigo, certificadora: n.certificadora,
        numero: 'CERT-' + (2020 + i) + '-' + String(1000 + i), emision: '2023-06-01', vigencia: n.vigencia,
        alcance: n.ambito, auditorias_surv: 2 + i, estatus: n.estatus, ...this._meta({ estatus: n.estatus })
      });
    });

    autorizaciones.push(
      { id: 'AUT-ISO-001', tipo: 'Excepción documental', referencia: 'DOC-0008', solicitante: 'Lic. Roberto Sánchez', monto: 0, nivel: 1, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-ISO-002', tipo: 'Extensión CAPA', referencia: 'CAPA-0003', solicitante: 'Ing. Carlos Herrera', monto: 0, nivel: 2, estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'AUT-ISO-003', tipo: 'Cambio mayor SGI', referencia: 'CHG-0006', solicitante: 'Ing. Laura Méndez', monto: 45000, nivel: 3, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    );

    ia_insights.push(
      { id: 'IA-ISO-001', tipo: 'Riesgo', referencia: 'RSK-ISO-0003', mensaje: 'Probabilidad de NC en Cocina Fría aumentó 18% — revisar puntos CCP', confianza: 0.87, estatus: 'activo', ...this._meta() },
      { id: 'IA-ISO-002', tipo: 'Cumplimiento', referencia: 'ISO 27001', mensaje: 'Brecha detectada en controles de acceso ERP — alinear con Anexo A', confianza: 0.79, estatus: 'activo', ...this._meta() },
      { id: 'IA-ISO-003', tipo: 'CAPA', referencia: 'CAPA-0005', mensaje: 'CAPA recurrente sugiere causa raíz no tratada en Almacén', confianza: 0.91, estatus: 'activo', ...this._meta() },
      { id: 'IA-ISO-004', tipo: 'Auditoría', referencia: 'AUD-0012', mensaje: 'Preparar evidencias AS9100 — surveillance en 45 días', confianza: 0.84, estatus: 'activo', ...this._meta() }
    );

    const configuracion = {
      id: 'CFG-ISO-001', empresa: 'Restaurante El Sabor Norteño · EEA Aviation',
      version_sgi: '3.2', ciclo_auditoria_meses: 12, meta_cumplimiento: 95, meta_capa_dias: 30,
      normas_activas: normas, integraciones: { CalidadData: true, GrcSync: true, ComplianceData: true, RiesgosData: true },
      responsable_sgc: 'Ing. Laura Méndez', email_alertas: 'sgc@ebenezer.mx',
      ...this._meta()
    };

    return {
      meta: { empresa: 'El Sabor Norteño · EEA Aviation', version: 'V20', months, normas: normas_data.map(n => n.codigo) },
      sgi, normas: normas_data, documental, auditorias, no_conformidades_iso, capa, riesgos_iso,
      indicadores_kpi, cambios, capacitacion, requisitos_legales, mejora_continua,
      proveedores_calificados, partes_interesadas, control_operacional, incidentes,
      certificaciones, autorizaciones, ia_insights, alertas: [], bitacora: [], auditoria: [], configuracion
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    d.normas.forEach(n => {
      const ncs = d.no_conformidades_iso.filter(nc => nc.norma === n.codigo || nc.norma === n.norma_id);
      n.no_conformidades = ncs.length;
      const cerradas = ncs.filter(nc => nc.estatus === 'cerrada').length;
      n.cumplimiento = ncs.length ? Math.round((1 - ncs.filter(nc => nc.estatus === 'abierta').length / Math.max(ncs.length, 1)) * 100) : Math.round(90 + Math.random() * 8);
      if (!ncs.length) n.cumplimiento = Math.round(92 + Math.random() * 6);
    });

    d.riesgos_iso.forEach(r => { r.nivel = (r.probabilidad || 1) * (r.impacto || 1); });

    d.indicadores_kpi.forEach(k => {
      k.gap = Math.round((k.meta - k.real) * 10) / 10;
      k.estatus = k.real >= k.meta ? 'en_meta' : 'fuera_meta';
    });

    d.alertas = [];
    d.no_conformidades_iso.filter(nc => nc.estatus === 'abierta').forEach(nc => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'NC', referencia: nc.id, mensaje: `NC abierta ${nc.proceso}: ${nc.descripcion?.slice(0, 60)}`, severidad: nc.severidad === 'alta' ? 'alta' : 'media', ...this._meta() });
    });
    d.capa.filter(c => c.estatus === 'abierta' && c.fecha_compromiso < '2026-05-01').forEach(c => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'CAPA', referencia: c.id, mensaje: `CAPA vencida o por vencer: ${c.id}`, severidad: 'alta', ...this._meta() });
    });
    d.riesgos_iso.filter(r => r.nivel >= 15).forEach(r => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Riesgo', referencia: r.id, mensaje: `Riesgo crítico ISO: ${r.nombre} (nivel ${r.nivel})`, severidad: 'alta', ...this._meta() });
    });
    d.documental.filter(doc => doc.estatus === 'por_vencer').forEach(doc => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Documental', referencia: doc.folio, mensaje: `${doc.tipo} por vencer: ${doc.titulo}`, severidad: 'media', ...this._meta() });
    });
    d.certificaciones.filter(c => c.estatus === 'en_proceso').forEach(c => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Certificación', referencia: c.norma, mensaje: `Certificación en proceso: ${c.norma}`, severidad: 'media', ...this._meta() });
    });
    d.ia_insights.filter(i => i.confianza >= 0.85).forEach(i => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'IA', referencia: i.referencia, mensaje: i.mensaje, severidad: 'baja', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const ncAbiertas = d.no_conformidades_iso.filter(n => n.estatus === 'abierta').length;
    const capaAbiertas = d.capa.filter(c => c.estatus === 'abierta').length;
    const capaCerradas = d.capa.filter(c => c.estatus === 'cerrada').length;
    const eficaciaCapa = capaCerradas ? d.capa.filter(c => c.estatus === 'cerrada' && (c.efectividad || 0) >= 90).length / capaCerradas * 100 : 100;
    const riesgosCriticos = d.riesgos_iso.filter(r => r.nivel >= 15 || r.estatus === 'critico').length;
    const cumplimientoProm = d.normas.length ? d.normas.reduce((s, n) => s + (n.cumplimiento || 0), 0) / d.normas.length : 0;
    const docsVigentes = d.documental.filter(doc => doc.estatus === 'vigente').length;
    const auditoriasAnio = d.auditorias.filter(a => a.periodo?.startsWith('2026') || a.periodo?.startsWith('2025')).length;
    const incidentesAbiertos = d.incidentes.filter(i => i.estatus === 'abierto').length;
    const kpisEnMeta = d.indicadores_kpi.filter(k => k.estatus === 'en_meta').length;
    const kpisTotal = d.indicadores_kpi.length || 1;
    const certificacionesActivas = d.certificaciones.filter(c => c.estatus === 'certificado').length;

    return {
      cumplimiento_promedio: cumplimientoProm, nc_abiertas: ncAbiertas, capa_abiertas: capaAbiertas,
      eficacia_capa: eficaciaCapa, riesgos_criticos: riesgosCriticos, documentos_vigentes: docsVigentes,
      auditorias_periodo: auditoriasAnio, incidentes_abiertos: incidentesAbiertos,
      kpis_en_meta_pct: kpisEnMeta / kpisTotal * 100, certificaciones_activas: certificacionesActivas,
      alertas_activas: d.alertas.length, normas_certificadas: d.normas.filter(n => n.estatus === 'certificado').length,
      proveedores_aprobados: d.proveedores_calificados.filter(p => p.estatus === 'aprobado').length
    };
  },

  getTendenciaCumplimiento() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      cumplimiento: Math.round(88 + Math.random() * 10),
      nc: this.data.no_conformidades_iso.filter(n => n.periodo === m).length,
      capa: this.data.capa.filter(c => c.fecha?.slice(0, 7) === m || c.fecha_compromiso?.slice(0, 7) === m).length
    }));
  },

  getNcPorNorma() {
    const map = {};
    this.data.no_conformidades_iso.forEach(n => { map[n.norma] = (map[n.norma] || 0) + 1; });
    return Object.entries(map).map(([norma, cantidad]) => ({ norma, cantidad }));
  },

  getRiesgosPorCategoria() {
    const map = {};
    this.data.riesgos_iso.forEach(r => { map[r.categoria] = (map[r.categoria] || 0) + 1; });
    return Object.entries(map).map(([categoria, cantidad]) => ({ categoria, cantidad }));
  },

  getCumplimientoPorNorma() {
    return this.data.normas.map(n => ({ norma: n.codigo, cumplimiento: n.cumplimiento || 0, estatus: n.estatus }));
  },

  registrarNc(obj) {
    if (!this.can('registrar') && !this.can('crear')) return { error: 'Sin permiso' };
    const id = obj.id || this._uid('NC-ISO');
    const row = {
      id, norma: obj.norma || 'ISO 9001:2015', proceso: obj.proceso || 'General', origen: obj.origen || 'Operación',
      severidad: obj.severidad || 'media', descripcion: obj.descripcion, responsable: obj.responsable || this.CURRENT_USER.nombre,
      fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7), dias_abierta: 0,
      estatus: 'abierta', ...this._meta({ estatus: 'abierta' })
    };
    this.data.no_conformidades_iso.unshift(row);
    this.log('no_conformidades_iso', id, 'registrar', obj.descripcion);
    if (window.GrcSync) GrcSync.onNoConformidad({ ...obj, id, norma: row.norma });
    else this._recalcAll();
    return { ok: true, id };
  },

  registrarCapa(obj) {
    if (!this.can('capa') && !this.can('crear')) return { error: 'Sin permiso' };
    const id = obj.id || this._uid('CAPA');
    const row = {
      id, nc_id: obj.nc_id, tipo: obj.tipo || 'correctiva', descripcion: obj.descripcion,
      responsable: obj.responsable || this.CURRENT_USER.nombre,
      fecha_compromiso: obj.fecha_compromiso || new Date().toISOString().slice(0, 10),
      estatus: 'abierta', ...this._meta({ estatus: 'abierta' })
    };
    this.data.capa.unshift(row);
    this.log('capa', id, 'crear', obj.descripcion);
    if (window.GrcSync) GrcSync.onCapa({ ...obj, id });
    else this._recalcAll();
    return { ok: true, id };
  },

  cerrarCapa(id) {
    if (!this.can('aprobar') && !this.can('capa')) return { error: 'Sin permiso' };
    const c = this.data.capa.find(x => x.id === id);
    if (!c) return { error: 'CAPA no encontrada' };
    c.estatus = 'cerrada'; c.efectividad = 95; c.fecha_cierre = new Date().toISOString().slice(0, 10); c.updated_at = this._ts();
    const nc = this.data.no_conformidades_iso.find(n => n.id === c.nc_id);
    if (nc) { nc.estatus = 'cerrada'; nc.updated_at = this._ts(); }
    this.log('capa', id, 'cerrar', c.descripcion);
    this.sync();
    return { ok: true };
  },

  registrarRiesgo(obj) {
    if (!this.can('crear') && !this.can('registrar')) return { error: 'Sin permiso' };
    const id = obj.id || this._uid('RSK-ISO');
    const row = {
      id, codigo: id, nombre: obj.nombre, categoria: obj.categoria || 'Operativo',
      proceso: obj.proceso || 'General', norma: obj.norma || 'ISO 9001:2015',
      probabilidad: obj.probabilidad || 3, impacto: obj.impacto || 3, nivel: 0,
      tratamiento: obj.tratamiento || 'reducir', responsable: this.CURRENT_USER.nombre,
      fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7),
      estatus: 'activo', ...this._meta({ estatus: 'activo' })
    };
    row.nivel = row.probabilidad * row.impacto;
    if (row.nivel >= 15) row.estatus = 'critico';
    this.data.riesgos_iso.unshift(row);
    this.log('riesgos_iso', id, 'identificar', obj.nombre);
    if (window.GrcSync) GrcSync.onRiesgo({ ...obj, id });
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

window.IsoData = IsoData;