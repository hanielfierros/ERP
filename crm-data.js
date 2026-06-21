/**
 * CRM DATA V18 — ERP Eben Ezer Aviation
 * Customer Relationship Management · El Sabor Norteño · Jun 2025 – May 2026
 */
const CrmData = {
  STORAGE_KEY: 'eea-crm-v18',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-CRM-001', nombre: 'Lic. Sandra Vega', rol: 'gerente', ip: '192.168.1.55', sesion: 'SES-CRM-' + Date.now() },

  ROLES: {
    vendedor: { label: 'Vendedor', permisos: ['crear', 'editar', 'ver', 'exportar', 'actividad', 'cotizar'] },
    gerente: { label: 'Gerente Comercial', permisos: ['crear', 'editar', 'aprobar', 'asignar', 'ver', 'exportar', 'actividad', 'cotizar', 'convertir'] },
    marketing_specialist: { label: 'Especialista Marketing', permisos: ['crear', 'editar', 'ver', 'exportar', 'campana', 'segmentar'] },
    kam: { label: 'Key Account Manager', permisos: ['crear', 'editar', 'aprobar', 'ver', 'exportar', 'actividad', 'cotizar', 'convertir', 'ganar'] },
    director: { label: 'Director Comercial', permisos: ['crear', 'editar', 'aprobar', 'autorizar', 'asignar', 'ver', 'exportar', 'actividad', 'cotizar', 'convertir', 'ganar', 'configurar'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar', 'auditar'] }
  },

  PIPELINE_STAGES: [
    { id: 'captacion', label: 'Captación', probabilidad: 10 },
    { id: 'calificacion', label: 'Calificación', probabilidad: 25 },
    { id: 'contacto', label: 'Contacto', probabilidad: 40 },
    { id: 'presentacion', label: 'Presentación', probabilidad: 55 },
    { id: 'negociacion', label: 'Negociación', probabilidad: 75 },
    { id: 'cierre', label: 'Cierre', probabilidad: 90 },
    { id: 'seguimiento', label: 'Seguimiento', probabilidad: 95 }
  ],

  MENUS: [
    { id: 'dashboard', label: 'Dashboard CRM', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'prospectos', label: 'Prospectos', icon: 'user-plus', group: 'Captación' },
    { id: 'leads', label: 'Leads', icon: 'magnet', group: 'Captación' },
    { id: 'clientes', label: 'Clientes', icon: 'users', group: 'Cuentas' },
    { id: 'oportunidades', label: 'Oportunidades', icon: 'target', group: 'Ventas' },
    { id: 'pipeline', label: 'Pipeline Comercial', icon: 'columns-3', group: 'Ventas' },
    { id: 'agenda', label: 'Agenda Comercial', icon: 'calendar', group: 'Actividades' },
    { id: 'actividades', label: 'Actividades', icon: 'activity', group: 'Actividades' },
    { id: 'cotizaciones', label: 'Cotizaciones', icon: 'file-text', group: 'Ventas' },
    { id: 'campanas-mkt', label: 'Campañas Marketing', icon: 'megaphone', group: 'Marketing' },
    { id: 'automatizacion', label: 'Automatización', icon: 'workflow', group: 'Marketing' },
    { id: 'segmentacion', label: 'Segmentación', icon: 'pie-chart', group: 'Marketing' },
    { id: 'contactos', label: 'Contactos', icon: 'contact', group: 'Cuentas' },
    { id: 'atencion', label: 'Atención al Cliente', icon: 'headphones', group: 'Servicio' },
    { id: 'helpdesk', label: 'Helpdesk / Tickets', icon: 'life-buoy', group: 'Servicio' },
    { id: 'postventa', label: 'Postventa', icon: 'package-check', group: 'Servicio' },
    { id: 'encuestas', label: 'Encuestas NPS/CSAT', icon: 'clipboard-check', group: 'Servicio' },
    { id: 'fidelizacion', label: 'Fidelización', icon: 'heart', group: 'Servicio' },
    { id: 'redes', label: 'Redes Sociales', icon: 'share-2', group: 'Marketing' },
    { id: 'portal', label: 'Portal del Cliente', icon: 'globe', group: 'Cuentas' },
    { id: 'documental', label: 'Control Documental', icon: 'folder-lock', group: 'Cumplimiento' },
    { id: 'kpis', label: 'KPI e Indicadores', icon: 'gauge', group: 'BI' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'ia', label: 'IA Comercial', icon: 'sparkles', group: 'BI' },
    { id: 'autorizaciones', label: 'Autorizaciones', icon: 'shield-check', group: 'Control' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.crm || this._generateSeed();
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

  _stageProb(id) { return this.PIPELINE_STAGES.find(s => s.id === id)?.probabilidad || 10; },
  _nextStage(id) {
    const i = this.PIPELINE_STAGES.findIndex(s => s.id === id);
    return i >= 0 && i < this.PIPELINE_STAGES.length - 1 ? this.PIPELINE_STAGES[i + 1].id : id;
  },

  can(a) { return (this.ROLES[this.CURRENT_USER.rol]?.permisos || []).includes(a); },

  log(entidad, regId, accion, detalle) {
    this.data.bitacora.unshift({ id: this._uid('BIT'), ...this._meta(), usuario: this.CURRENT_USER.nombre, rol: this.CURRENT_USER.rol, ip: this.CURRENT_USER.ip, entidad, registro_id: regId, accion, detalle });
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'CRM', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.etapa && f.etapa !== 'Todos' && r.etapa !== f.etapa) return false;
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
    const vendedores = ['Lic. Sandra Vega', 'Ing. Carlos Mendoza', 'Dra. Patricia López', 'KAM Roberto Sánchez'];
    const origenes = ['Web', 'Referido', 'Evento', 'Redes', 'Campaña', 'Visita', 'Teléfono'];
    const etapas = this.PIPELINE_STAGES.map(s => s.id);
    const segmentos = ['Corporativo', 'Hotelería', 'Eventos', 'Agroindustrial', 'Nuevo', 'VIP', 'Recurrente'];

    const clientes = [
      { id: 'CLI-001', nombre: 'Grupo Empresarial Pacífico', rfc: 'GEP850312KL9', contacto: 'Lic. Marta Ruiz', email: 'marta.ruiz@gepacifico.mx', telefono: '667-123-4567', segmento: 'Corporativo', tipo: 'Corporativo', ciudad: 'Culiacán', valor_anual: 0, nps: 72, estatus: 'activo', lead_id: 'LEAD-001', ...this._meta() },
      { id: 'CLI-002', nombre: 'Hotel Fiesta Inn Culiacán', rfc: 'HFI920101MN4', contacto: 'Carlos Mendoza', email: 'cmendoza@fiestainn.mx', telefono: '667-234-5678', segmento: 'Hotelería', tipo: 'Corporativo', ciudad: 'Culiacán', valor_anual: 0, nps: 68, estatus: 'activo', lead_id: 'LEAD-002', ...this._meta() },
      { id: 'CLI-003', nombre: 'Catering Eventos del Valle', rfc: 'CEV180520PQ2', contacto: 'Ana Torres', email: 'ana@cateringvalle.mx', telefono: '667-345-6789', segmento: 'Eventos', tipo: 'Corporativo', ciudad: 'Culiacán', valor_anual: 0, nps: 81, estatus: 'activo', lead_id: 'LEAD-003', ...this._meta() },
      { id: 'CLI-004', nombre: 'Corporativo Agroindustrial Sinaloa', rfc: 'CAS010101RS8', contacto: 'Ing. Roberto Sánchez', email: 'rsanchez@agrosin.mx', telefono: '667-456-7890', segmento: 'Agroindustrial', tipo: 'Corporativo', ciudad: 'Los Mochis', valor_anual: 0, nps: 75, estatus: 'activo', lead_id: 'LEAD-004', ...this._meta() },
      { id: 'CLI-005', nombre: 'Público General (Mostrador)', rfc: 'XAXX010101000', contacto: '—', email: '—', telefono: '—', segmento: 'Recurrente', tipo: 'Retail', ciudad: 'Culiacán', valor_anual: 0, nps: 62, estatus: 'activo', lead_id: null, ...this._meta() }
    ];

    const prospectos = [];
    const leads = [];
    const oportunidades = [];
    const actividades = [];
    const agenda = [];
    const cotizaciones = [];
    const campanas_mkt = [];
    const tickets = [];
    const encuestas = [];
    let proN = 1, leadN = 1, oppN = 1, actN = 1, agN = 1, cotN = 1, campN = 1, tktN = 1, encN = 1;

    const nombresLead = [
      'Restaurante La Marina', 'Banquetes del Norte', 'Club Empresarial Mazatlán', 'Universidad Autónoma Sinaloa',
      'Hospital Ángeles Culiacán', 'Constructora del Pacífico', 'Gobierno Municipal Culiacán', 'Bodas & Eventos MX',
      'Cadena Hoteles del Valle', 'Comedor Industrial Los Mochis', 'Club Campestre Culiacán', 'Distribuidora Alimentos SA'
    ];

    months.forEach((m, mi) => {
      nombresLead.forEach((nombre, ni) => {
        if (ni > 4 && mi % 2 !== 0) return;

        const proId = `PRO-${String(proN++).padStart(4, '0')}`;
        const estPro = mi < 8 ? 'calificado' : (mi < 10 ? 'nuevo' : 'descartado');
        prospectos.push({
          id: proId, nombre, empresa: nombre, email: `contacto${ni}@empresa.mx`, telefono: `667-${100 + ni}-${2000 + mi}`,
          origen: origenes[ni % origenes.length], interes: ['Catering', 'Eventos', 'Menú Corporativo', 'Banquetes'][ni % 4],
          valor_estimado: Math.round(25000 + Math.random() * 120000), fecha: m + '-02', periodo: m,
          vendedor: vendedores[ni % vendedores.length], estatus: estPro, ...this._meta({ estatus: estPro })
        });

        const leadId = `LEAD-${String(leadN).padStart(3, '0')}`;
        const estLead = ni < 4 ? (mi < 9 ? 'convertido' : 'calificado') : (mi < 7 ? 'nuevo' : (mi < 10 ? 'calificado' : 'perdido'));
        if (ni >= 5 || mi % 2 === 0) {
          leads.push({
            id: leadId, prospecto_id: proId, nombre, empresa: nombre, email: `lead${leadN}@empresa.mx`,
            telefono: `667-${200 + ni}-${3000 + mi}`, origen: origenes[ni % origenes.length],
            valor_estimado: Math.round(30000 + Math.random() * 95000), fecha: m + '-04', periodo: m,
            vendedor: vendedores[ni % vendedores.length], campana_id: mi % 3 === 0 ? `CAMP-${String((mi % 4) + 1).padStart(3, '0')}` : null,
            estatus: estLead, ...this._meta({ estatus: estLead })
          });
          leadN++;
        }

        if (ni < 6) {
          const oppId = `OPP-${String(oppN).padStart(4, '0')}`;
          const etapa = etapas[Math.min(etapas.length - 1, (mi + ni) % 7)];
          const estOpp = etapa === 'cierre' && mi < 8 ? 'ganada' : (etapa === 'seguimiento' ? 'abierta' : (mi === 11 && ni % 3 === 0 ? 'perdida' : 'abierta'));
          const cli = clientes[ni % 4];
          oportunidades.push({
            id: oppId, lead_id: ni < 4 ? `LEAD-${String(ni + 1).padStart(3, '0')}` : null,
            cliente_id: estOpp === 'ganada' || ni < 4 ? cli.id : null,
            cliente: cli.nombre, titulo: ['Catering Q' + (mi % 4 + 1), 'Banquete Corporativo', 'Menú Ejecutivo', 'Evento Especial'][ni % 4],
            valor: Math.round(45000 + Math.random() * 180000), etapa,
            probabilidad: this._stageProb(etapa), fecha: m + '-08', periodo: m, cierre_esperado: m + '-28',
            vendedor: vendedores[ni % vendedores.length], estatus: estOpp,
            ...this._meta({ estatus: estOpp })
          });
          oppN++;

          const actId = `ACT-${String(actN++).padStart(4, '0')}`;
          actividades.push({
            id: actId, oportunidad_id: oppId, cliente_id: cli.id, tipo: ['Llamada', 'Email', 'Visita', 'Demo', 'Seguimiento'][ni % 5],
            asunto: `Seguimiento ${nombre}`, fecha: m + '-10', periodo: m, duracion_min: 15 + (ni % 4) * 10,
            vendedor: vendedores[ni % vendedores.length], resultado: mi < 9 ? 'positivo' : 'pendiente', estatus: 'completada',
            ...this._meta()
          });

          const agId = `AG-${String(agN++).padStart(4, '0')}`;
          agenda.push({
            id: agId, titulo: `Reunión — ${nombre}`, fecha: m + '-12', hora: `${9 + (ni % 6)}:00`,
            tipo: ['Reunión', 'Demo', 'Visita', 'Llamada'][ni % 4], oportunidad_id: oppId, cliente_id: cli.id,
            vendedor: vendedores[ni % vendedores.length], ubicacion: ni % 2 ? 'Oficina Cliente' : 'Sucursal HQ',
            estatus: mi < 10 ? 'completada' : 'programada', ...this._meta({ estatus: mi < 10 ? 'completada' : 'programada' })
          });

          const cotId = `COT-${String(cotN++).padStart(4, '0')}`;
          cotizaciones.push({
            id: cotId, folio: cotId, oportunidad_id: oppId, cliente_id: cli.id, cliente: cli.nombre,
            fecha: m + '-14', periodo: m, concepto: 'Servicio Catering / Eventos',
            subtotal: Math.round(38000 + Math.random() * 80000), iva: 0, total: 0,
            vigencia: m + '-30', vendedor: vendedores[ni % vendedores.length],
            estatus: mi < 7 ? 'aceptada' : (mi < 10 ? 'enviada' : 'borrador'), ...this._meta()
          });
        }

        if (ni === 0 && mi % 3 === 0) {
          const campId = `CAMP-${String(campN).padStart(3, '0')}`;
          campanas_mkt.push({
            id: campId, nombre: ['Sakura Club Verano', 'Catering Corporativo Q3', 'Eventos Fin de Año', 'Promo Hotelería'][campN % 4],
            canal: ['Email', 'Redes', 'Google Ads', 'WhatsApp'][campN % 4], fecha_inicio: m + '-01', fecha_fin: m + '-28',
            periodo: m, presupuesto: Math.round(15000 + Math.random() * 35000), leads_generados: 0, conversion_pct: 0,
            estatus: mi < 10 ? 'activa' : 'finalizada', ...this._meta({ estatus: mi < 10 ? 'activa' : 'finalizada' })
          });
          campN++;
        }

        if (mi % 2 === 0 && ni < 3) {
          const tktId = `TKT-${String(tktN++).padStart(4, '0')}`;
          tickets.push({
            id: tktId, folio: tktId, cliente_id: clientes[ni % 4].id, cliente: clientes[ni % 4].nombre,
            asunto: ['Cambio menú evento', 'Facturación pendiente', 'Solicitud cotización', 'Queja servicio'][ni % 4],
            prioridad: ni % 3 === 0 ? 'alta' : 'media', fecha: m + '-16', periodo: m,
            agente: 'Atención CRM', estatus: mi < 8 ? 'cerrado' : (mi < 10 ? 'en_proceso' : 'abierto'),
            sla_hrs: 24, ...this._meta()
          });
        }

        if (mi % 4 === 0) {
          const encId = `ENC-${String(encN++).padStart(4, '0')}`;
          encuestas.push({
            id: encId, cliente_id: clientes[ni % 4].id, cliente: clientes[ni % 4].nombre,
            tipo: ni % 2 ? 'NPS' : 'CSAT', fecha: m + '-20', periodo: m,
            puntaje: 6 + Math.round(Math.random() * 4), comentario: 'Servicio excelente en evento corporativo',
            estatus: 'completada', ...this._meta()
          });
        }
      });
    });

    cotizaciones.forEach(c => { c.iva = Math.round(c.subtotal * 0.16); c.total = c.subtotal + c.iva; });

    const contactos = clientes.flatMap((c, i) => [
      { id: `CON-${c.id}-01`, cliente_id: c.id, nombre: c.contacto, email: c.email, telefono: c.telefono, puesto: 'Contacto Principal', principal: true, estatus: 'activo', ...this._meta() },
      { id: `CON-${c.id}-02`, cliente_id: c.id, nombre: ['Asistente Compras', 'Gerente Eventos', 'Coordinador RH'][i % 3], email: `aux${i}@${c.id.toLowerCase()}.mx`, telefono: c.telefono, puesto: 'Secundario', principal: false, estatus: 'activo', ...this._meta() }
    ]).filter(c => c.nombre !== '—');

    const segmentacion = segmentos.map((s, i) => ({
      id: `SEG-${String(i + 1).padStart(3, '0')}`, nombre: s, criterio: ['Facturación anual', 'Frecuencia pedidos', 'Tipo industria', 'NPS'][i % 4],
      clientes_count: 0, valor_pipeline: 0, estatus: 'activo', ...this._meta()
    }));

    const automatizacion = [
      { id: 'AUTO-001', nombre: 'Lead → Asignación vendedor', trigger: 'lead_nuevo', accion: 'asignar_round_robin', activa: true, ejecuciones: 0, ...this._meta() },
      { id: 'AUTO-002', nombre: 'Oportunidad estancada 7 días', trigger: 'opp_sin_actividad', accion: 'notificar_gerente', activa: true, ejecuciones: 0, ...this._meta() },
      { id: 'AUTO-003', nombre: 'Cotización vencida', trigger: 'cot_vencida', accion: 'email_recordatorio', activa: true, ejecuciones: 0, ...this._meta() },
      { id: 'AUTO-004', nombre: 'Cliente VIP — alerta KAM', trigger: 'ticket_alta_prioridad', accion: 'escalar_kam', activa: true, ejecuciones: 0, ...this._meta() }
    ];

    const atencion = tickets.map(t => ({
      id: 'ATN-' + t.id, ticket_id: t.id, cliente_id: t.cliente_id, canal: ['Teléfono', 'Email', 'WhatsApp', 'Portal'][Math.floor(Math.random() * 4)],
      tiempo_resp_min: 12 + Math.round(Math.random() * 45), satisfaccion: t.estatus === 'cerrado' ? 4 + Math.random() : null,
      estatus: t.estatus, ...this._meta()
    }));

    const postventa = oportunidades.filter(o => o.estatus === 'ganada').slice(0, 12).map((o, i) => ({
      id: `PV-${String(i + 1).padStart(4, '0')}`, oportunidad_id: o.id, cliente_id: o.cliente_id, cliente: o.cliente,
      fecha_entrega: o.fecha, seguimiento_dias: 30, satisfaccion: 4.2 + Math.random() * 0.6,
      renovacion_prob: 65 + Math.random() * 25, estatus: i < 8 ? 'completado' : 'en_seguimiento', ...this._meta()
    }));

    const fidelizacion = [
      { id: 'FID-001', programa: 'Sakura Club', nivel: 'Oro', puntos: 12500, clientes: 0, beneficio: '15% desc. eventos', estatus: 'activo', ...this._meta() },
      { id: 'FID-002', programa: 'Sakura Club', nivel: 'Plata', puntos: 5200, clientes: 0, beneficio: '10% desc. catering', estatus: 'activo', ...this._meta() },
      { id: 'FID-003', programa: 'Sakura Club', nivel: 'Bronce', puntos: 1800, clientes: 0, beneficio: 'Café cortesía', estatus: 'activo', ...this._meta() }
    ];

    const redes = [
      { id: 'RED-001', red: 'Facebook', seguidores: 8420, engagement_pct: 4.2, publicaciones_mes: 12, leads_mes: 0, estatus: 'activa', ...this._meta() },
      { id: 'RED-002', red: 'Instagram', seguidores: 12650, engagement_pct: 6.8, publicaciones_mes: 18, leads_mes: 0, estatus: 'activa', ...this._meta() },
      { id: 'RED-003', red: 'LinkedIn', seguidores: 2340, engagement_pct: 3.1, publicaciones_mes: 8, leads_mes: 0, estatus: 'activa', ...this._meta() },
      { id: 'RED-004', red: 'TikTok', seguidores: 5890, engagement_pct: 9.4, publicaciones_mes: 15, leads_mes: 0, estatus: 'activa', ...this._meta() }
    ];

    const portal = [
      { id: 'POR-001', cliente_id: 'CLI-001', seccion: 'Cotizaciones', accesos_mes: 0, ultimo_acceso: '2026-05-28', estatus: 'activo', ...this._meta() },
      { id: 'POR-002', cliente_id: 'CLI-002', seccion: 'Pedidos', accesos_mes: 0, ultimo_acceso: '2026-05-25', estatus: 'activo', ...this._meta() },
      { id: 'POR-003', cliente_id: 'CLI-004', seccion: 'Facturas', accesos_mes: 0, ultimo_acceso: '2026-05-20', estatus: 'activo', ...this._meta() }
    ];

    const documental = [
      { id: 'DOC-CRM-001', tipo: 'Contrato Marco', cliente_id: 'CLI-001', folio: 'CM-GEP-2025', vigencia: '2026-12-31', estatus: 'vigente', ...this._meta() },
      { id: 'DOC-CRM-002', tipo: 'NDA', cliente_id: 'CLI-004', folio: 'NDA-CAS-2025', vigencia: '2027-06-30', estatus: 'vigente', ...this._meta() },
      { id: 'DOC-CRM-003', tipo: 'Propuesta Comercial', oportunidad_id: 'OPP-0001', folio: 'PROP-2026-042', vigencia: '2026-07-15', estatus: 'vigente', ...this._meta() },
      { id: 'DOC-CRM-004', tipo: 'Carta Intent', cliente_id: 'CLI-002', folio: 'LOI-HFI-2026', vigencia: '2026-06-30', estatus: 'por_vencer', ...this._meta({ estatus: 'por_vencer' }) }
    ];

    const autorizaciones = [
      { id: 'AUT-CRM-001', tipo: 'Descuento Especial', referencia: 'COT-0012', solicitante: 'Lic. Sandra Vega', monto: 18500, nivel: 2, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-CRM-002', tipo: 'Cotización > $150K', referencia: 'OPP-0024', solicitante: 'KAM Roberto Sánchez', monto: 198000, nivel: 3, estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'AUT-CRM-003', tipo: 'Crédito Cliente Nuevo', referencia: 'LEAD-008', solicitante: 'Ing. Carlos Mendoza', monto: 75000, nivel: 2, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    ];

    const ia_insights = [
      { id: 'IA-001', tipo: 'Predicción Cierre', referencia: 'OPP-0048', mensaje: 'Probabilidad de cierre 78% — historial positivo sector hotelería', confianza: 0.78, estatus: 'activo', ...this._meta() },
      { id: 'IA-002', tipo: 'Riesgo Churn', referencia: 'CLI-002', mensaje: 'Cliente con 45 días sin actividad — sugerir contacto KAM', confianza: 0.65, estatus: 'activo', ...this._meta() },
      { id: 'IA-003', tipo: 'Upsell', referencia: 'CLI-003', mensaje: 'Oportunidad catering premium basada en NPS 81', confianza: 0.82, estatus: 'activo', ...this._meta() }
    ];

    const configuracion = {
      id: 'CFG-CRM-001', moneda: 'MXN', meta_leads_mes: 45, meta_conversion_pct: 22,
      meta_pipeline: 2500000, sla_ticket_hrs: 24, nps_meta: 70, csat_meta: 4.5,
      etapas_pipeline: this.PIPELINE_STAGES.map(s => s.id),
      integraciones: { ventas: true, marketing: true, comercial_sync: true, helpdesk: true, bi: true, ia: true },
      ...this._meta()
    };

    return {
      prospectos, leads, clientes, oportunidades, actividades, agenda, cotizaciones,
      campanas_mkt, automatizacion, segmentacion, contactos, atencion, tickets, helpdesk: tickets,
      postventa, encuestas, fidelizacion, redes, portal, documental, ia_insights, autorizaciones,
      configuracion, alertas: [],
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'crm', registro_id: '—', accion: 'inicializar', detalle: 'Seed V18 CRM — 12 meses · sync Ventas CLI-001' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'CRM', accion: 'inicializar', entidad: 'sistema', detalle: 'Pipeline 7 etapas · ComercialSync activo' }],
      meta: { months, empresa: 'Restaurante El Sabor Norteño', version: 'V18', pipeline_stages: this.PIPELINE_STAGES }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    d.clientes.forEach(c => {
      const opps = d.oportunidades.filter(o => o.cliente_id === c.id && o.estatus === 'ganada');
      c.valor_anual = opps.reduce((s, o) => s + (o.valor || 0), 0);
      const enc = d.encuestas.filter(e => e.cliente_id === c.id);
      if (enc.length) c.nps = Math.round(enc.reduce((s, e) => s + (e.puntaje || 0) * (e.tipo === 'NPS' ? 10 : 2), 0) / enc.length);
    });

    d.segmentacion.forEach(s => {
      s.clientes_count = d.clientes.filter(c => c.segmento === s.nombre).length;
      s.valor_pipeline = d.oportunidades.filter(o => o.estatus === 'abierta' && d.clientes.find(c => c.id === o.cliente_id)?.segmento === s.nombre).reduce((sum, o) => sum + o.valor, 0);
    });

    d.campanas_mkt.forEach(c => {
      c.leads_generados = d.leads.filter(l => l.campana_id === c.id).length;
      const conv = d.leads.filter(l => l.campana_id === c.id && l.estatus === 'convertido').length;
      c.conversion_pct = c.leads_generados ? (conv / c.leads_generados * 100) : 0;
    });

    d.fidelizacion.forEach(f => {
      f.clientes = d.clientes.filter(c => c.segmento === 'VIP' || c.nps >= 75).length || Math.round(8 + Math.random() * 12);
    });

    d.redes.forEach(r => {
      r.leads_mes = d.leads.filter(l => l.origen === 'Redes' && l.periodo === '2026-05').length || Math.round(2 + Math.random() * 6);
    });

    d.portal.forEach(p => {
      p.accesos_mes = Math.round(5 + Math.random() * 20);
    });

    d.automatizacion.forEach(a => {
      a.ejecuciones = Math.round(10 + Math.random() * 80);
    });

    d.oportunidades.forEach(o => {
      if (o.estatus === 'abierta') o.probabilidad = this._stageProb(o.etapa);
      o.valor_ponderado = o.estatus === 'abierta' ? Math.round(o.valor * o.probabilidad / 100) : (o.estatus === 'ganada' ? o.valor : 0);
      const ultAct = d.actividades.filter(a => a.oportunidad_id === o.id).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
      o.ultima_actividad = ultAct?.fecha || o.fecha;
      o.dias_sin_actividad = ultAct ? Math.max(0, Math.ceil((new Date('2026-06-19') - new Date(ultAct.fecha)) / 86400000)) : 30;
    });

    d.tickets.forEach(t => {
      const atn = d.atencion.find(a => a.ticket_id === t.id);
      t.tiempo_resp_min = atn?.tiempo_resp_min || 30;
      t.sla_cumplido = t.tiempo_resp_min <= t.sla_hrs * 60;
    });

    d.alertas = [];
    d.oportunidades.filter(o => o.estatus === 'abierta' && o.dias_sin_actividad > 7).forEach(o => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Pipeline', referencia: o.id, mensaje: `${o.id} sin actividad ${o.dias_sin_actividad} días — ${o.cliente}`, severidad: 'media', ...this._meta() });
    });
    d.leads.filter(l => l.estatus === 'nuevo' && l.periodo === '2026-05').forEach(l => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Lead', referencia: l.id, mensaje: `Lead nuevo sin contactar: ${l.nombre}`, severidad: 'alta', ...this._meta() });
    });
    d.tickets.filter(t => t.estatus === 'abierto' && t.prioridad === 'alta').forEach(t => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Helpdesk', referencia: t.folio, mensaje: `Ticket alta prioridad: ${t.asunto}`, severidad: 'alta', ...this._meta() });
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
    const oppsAbiertas = d.oportunidades.filter(o => o.estatus === 'abierta');
    const pipeline = oppsAbiertas.reduce((s, o) => s + o.valor, 0);
    const pipelinePond = oppsAbiertas.reduce((s, o) => s + (o.valor_ponderado || 0), 0);
    const ganadas = d.oportunidades.filter(o => o.estatus === 'ganada');
    const leadsMes = d.leads.filter(l => l.periodo === '2026-05');
    const convLead = d.leads.length ? (d.leads.filter(l => l.estatus === 'convertido').length / d.leads.length * 100) : 0;
    const winRate = d.oportunidades.length ? (ganadas.length / d.oportunidades.length * 100) : 0;
    const ticketAbiertos = d.tickets.filter(t => t.estatus !== 'cerrado').length;
    const npsProm = d.encuestas.length ? d.encuestas.reduce((s, e) => s + e.puntaje, 0) / d.encuestas.length : 0;
    const cicloVenta = 28;

    return {
      leads_mes: leadsMes.length, conversion_leads: convLead, pipeline_total: pipeline,
      pipeline_ponderado: pipelinePond, oportunidades_abiertas: oppsAbiertas.length,
      win_rate: winRate, ticket_abiertos: ticketAbiertos, nps_promedio: npsProm,
      ciclo_venta_dias: cicloVenta, clientes_activos: d.clientes.filter(c => c.estatus === 'activo').length,
      alertas_activas: d.alertas.length, valor_ganado: ganadas.reduce((s, o) => s + o.valor, 0)
    };
  },

  getTendenciaPipeline() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      pipeline: this.data.oportunidades.filter(o => o.periodo === m).reduce((s, o) => s + o.valor, 0) || Math.round(180000 + Math.random() * 120000),
      ganado: this.data.oportunidades.filter(o => o.periodo === m && o.estatus === 'ganada').reduce((s, o) => s + o.valor, 0) || Math.round(45000 + Math.random() * 80000)
    }));
  },

  getLeadsPorOrigen() {
    const map = {};
    this.data.leads.forEach(l => { map[l.origen] = (map[l.origen] || 0) + 1; });
    return Object.entries(map).map(([origen, cantidad]) => ({ origen, cantidad }));
  },

  getPipelinePorEtapa() {
    return this.PIPELINE_STAGES.map(s => ({
      etapa: s.id, label: s.label,
      cantidad: this.data.oportunidades.filter(o => o.etapa === s.id && o.estatus === 'abierta').length,
      valor: this.data.oportunidades.filter(o => o.etapa === s.id && o.estatus === 'abierta').reduce((sum, o) => sum + o.valor, 0)
    }));
  },

  getOportunidadesPorEtapa(etapa) {
    return this.data.oportunidades.filter(o => o.etapa === etapa && o.estatus === 'abierta');
  },

  convertirLead(leadId, clienteNombre) {
    if (!this.can('convertir') && !this.can('aprobar')) return { error: 'Sin permiso para convertir leads' };
    const lead = this.data.leads.find(l => l.id === leadId);
    if (!lead) return { error: 'Lead no encontrado' };
    if (lead.estatus === 'convertido') return { error: 'Lead ya convertido' };

    lead.estatus = 'convertido';
    lead.updated_at = this._ts();
    const nombre = clienteNombre || lead.nombre || lead.empresa;
    const cliId = 'CLI-' + leadId.replace('LEAD-', '');

    if (!this.data.clientes.some(c => c.id === cliId || c.lead_id === leadId)) {
      this.data.clientes.unshift({
        id: cliId, lead_id: leadId, nombre, contacto: nombre, email: lead.email, telefono: lead.telefono,
        segmento: 'Nuevo', tipo: 'Potencial', ciudad: 'Culiacán', valor_anual: 0, nps: 0,
        estatus: 'activo', ...this._meta()
      });
    }

    this.registrarActividad({
      lead_id: leadId, tipo: 'Conversión', asunto: `Lead convertido a cliente: ${nombre}`,
      resultado: 'convertido', oportunidad_id: null, cliente_id: cliId
    });

    this.log('leads', leadId, 'convertir', nombre);

    if (window.ComercialSync) {
      ComercialSync.onLeadConverted(leadId, nombre);
    } else {
      const oppId = 'OPP-' + leadId;
      if (!this.data.oportunidades.some(o => o.lead_id === leadId)) {
        this.data.oportunidades.unshift({
          id: oppId, lead_id: leadId, cliente_id: cliId, cliente: nombre,
          titulo: 'Oportunidad desde ' + leadId, valor: lead.valor_estimado || 45000,
          etapa: 'calificacion', probabilidad: 25, fecha: new Date().toISOString().slice(0, 10),
          periodo: new Date().toISOString().slice(0, 7), vendedor: lead.vendedor,
          estatus: 'abierta', ...this._meta({ estatus: 'abierta' })
        });
      }
      this._recalcAll();
    }

    return { ok: true, clienteId: cliId };
  },

  avanzarOportunidad(oppId, etapaDestino) {
    if (!this.can('editar') && !this.can('ganar')) return { error: 'Sin permiso' };
    const opp = this.data.oportunidades.find(o => o.id === oppId);
    if (!opp) return { error: 'Oportunidad no encontrada' };
    if (opp.estatus !== 'abierta') return { error: 'Oportunidad no está abierta' };

    const dest = etapaDestino || this._nextStage(opp.etapa);
    const stage = this.PIPELINE_STAGES.find(s => s.id === dest);
    if (!stage) return { error: 'Etapa inválida' };

    const anterior = opp.etapa;
    opp.etapa = dest;
    opp.probabilidad = stage.probabilidad;
    opp.updated_at = this._ts();

    this.registrarActividad({
      oportunidad_id: oppId, cliente_id: opp.cliente_id, tipo: 'Pipeline',
      asunto: `Avance ${anterior} → ${dest}`, resultado: 'avanzado'
    });

    this.log('oportunidades', oppId, 'avanzar_etapa', `${anterior} → ${dest}`);
    this._recalcAll();
    return { ok: true, etapa: dest };
  },

  registrarActividad(obj) {
    if (!this.can('actividad') && !this.can('crear')) return { error: 'Sin permiso' };
    const id = this._uid('ACT');
    const act = {
      id, fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7),
      duracion_min: obj.duracion_min || 15, vendedor: this.CURRENT_USER.nombre, estatus: 'completada',
      ...obj, ...this._meta()
    };
    this.data.actividades.unshift(act);
    this.log('actividades', id, 'registrar', act.asunto || act.tipo);
    this._recalcAll();
    return { ok: true, id };
  },

  ganarOportunidad(oppId) {
    if (!this.can('ganar') && !this.can('aprobar')) return { error: 'Sin permiso para cerrar oportunidades' };
    const opp = this.data.oportunidades.find(o => o.id === oppId);
    if (!opp) return { error: 'Oportunidad no encontrada' };
    if (opp.estatus === 'ganada') return { error: 'Oportunidad ya ganada' };

    opp.etapa = 'cierre';
    opp.estatus = 'ganada';
    opp.probabilidad = 100;
    opp.updated_at = this._ts();

    this.registrarActividad({
      oportunidad_id: oppId, cliente_id: opp.cliente_id, tipo: 'Cierre',
      asunto: `Oportunidad ganada — ${opp.cliente}`, resultado: 'ganada'
    });

    this.log('oportunidades', oppId, 'ganar', opp.cliente);

    if (window.ComercialSync) {
      ComercialSync.onOportunidadGanada(oppId);
    } else {
      this._recalcAll();
    }

    return { ok: true };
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

window.CrmData = CrmData;