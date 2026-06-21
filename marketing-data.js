/**
 * MARKETING DATA V18 — ERP Eben Ezer Aviation
 * Marketing & Growth · El Sabor Norteño · Jun 2025 – May 2026
 */
const MarketingData = {
  STORAGE_KEY: 'eea-marketing-v18',
  EMPRESA_ID: 'EMP-001',
  SUCURSAL_ID: 'SUC-CUL-01',

  CURRENT_USER: { id: 'USR-MK-001', nombre: 'Lic. Valeria Rojas Silva', rol: 'marketing_specialist', ip: '192.168.1.91', sesion: 'SES-MK-' + Date.now() },

  ROLES: {
    vendedor: { label: 'Vendedor', permisos: ['ver', 'exportar', 'generar_lead'] },
    gerente: { label: 'Gerente de Marketing', permisos: ['crear', 'editar', 'lanzar', 'aprobar', 'ver', 'exportar', 'generar_lead'] },
    marketing_specialist: { label: 'Especialista Marketing', permisos: ['crear', 'editar', 'lanzar', 'ver', 'exportar', 'generar_lead', 'contenido'] },
    kam: { label: 'Key Account Manager', permisos: ['ver', 'exportar', 'generar_lead', 'eventos'] },
    director: { label: 'Director Comercial', permisos: ['crear', 'editar', 'lanzar', 'aprobar', 'autorizar', 'configurar', 'ver', 'exportar'] },
    auditor: { label: 'Auditor', permisos: ['ver', 'exportar', 'auditar'] }
  },

  MENUS: [
    { id: 'dashboard', label: 'Dashboard de Marketing', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'planeacion', label: 'Planeación Estratégica', icon: 'calendar-range', group: 'Estrategia' },
    { id: 'campanas', label: 'Campañas Integrales', icon: 'megaphone', group: 'Campañas' },
    { id: 'digital', label: 'Marketing Digital', icon: 'mouse-pointer-click', group: 'Canales' },
    { id: 'email', label: 'Email Marketing', icon: 'mail', group: 'Canales' },
    { id: 'whatsapp', label: 'WhatsApp Marketing', icon: 'message-circle', group: 'Canales' },
    { id: 'sms', label: 'SMS Marketing', icon: 'smartphone', group: 'Canales' },
    { id: 'redes', label: 'Redes Sociales', icon: 'share-2', group: 'Canales' },
    { id: 'contenido', label: 'Gestión de Contenido', icon: 'file-text', group: 'Contenido' },
    { id: 'landing', label: 'Landing Pages', icon: 'layout-template', group: 'Contenido' },
    { id: 'lead-gen', label: 'Generación de Leads', icon: 'user-plus', group: 'Leads' },
    { id: 'automatizacion', label: 'Automatización', icon: 'workflow', group: 'Automatización' },
    { id: 'eventos', label: 'Eventos y Activaciones', icon: 'party-popper', group: 'Experiencias' },
    { id: 'rrpp', label: 'Relaciones Públicas', icon: 'newspaper', group: 'Experiencias' },
    { id: 'branding', label: 'Branding e Identidad', icon: 'palette', group: 'Marca' },
    { id: 'audiencias', label: 'Audiencias y Segmentos', icon: 'users', group: 'Audiencias' },
    { id: 'presupuesto', label: 'Presupuesto Marketing', icon: 'wallet', group: 'Finanzas' },
    { id: 'proveedores', label: 'Proveedores y Agencias', icon: 'building-2', group: 'Finanzas' },
    { id: 'ecommerce', label: 'E-Commerce Marketing', icon: 'shopping-cart', group: 'Digital' },
    { id: 'journey', label: 'Customer Journey', icon: 'route', group: 'CX' },
    { id: 'encuestas', label: 'Encuestas y NPS', icon: 'clipboard-list', group: 'CX' },
    { id: 'competencia', label: 'Inteligencia Competitiva', icon: 'binoculars', group: 'Análisis' },
    { id: 'kpis', label: 'KPI e Indicadores', icon: 'gauge', group: 'BI' },
    { id: 'bi', label: 'Business Intelligence', icon: 'bar-chart-3', group: 'BI' },
    { id: 'ia', label: 'IA y Optimización', icon: 'sparkles', group: 'BI' },
    { id: 'autorizaciones', label: 'Autorizaciones', icon: 'shield-check', group: 'Control' },
    { id: 'reportes', label: 'Reportes', icon: 'file-output', group: 'Sistema' },
    { id: 'auditoria', label: 'Auditoría', icon: 'scroll-text', group: 'Sistema' },
    { id: 'config', label: 'Configuración', icon: 'settings', group: 'Sistema' }
  ],

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.marketing || this._generateSeed();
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
    this.data.auditoria.unshift({ id: this._uid('AUD'), ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip, modulo: 'Marketing', accion, entidad, detalle });
    this._save();
  },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.estatus && f.estatus !== 'Todos' && r.estatus !== f.estatus) return false;
      if (f.periodo && f.periodo !== 'Todos' && r.periodo !== f.periodo && r.fecha?.slice(0, 7) !== f.periodo) return false;
      if (f.canal && f.canal !== 'Todos' && r.canal !== f.canal) return false;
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
    const tipos = ['Promoción', 'Lanzamiento', 'Fidelización', 'Evento', 'Branding', 'Lead Gen', 'E-commerce', 'Temporada'];
    const canales = ['Digital', 'Email', 'WhatsApp', 'SMS', 'Redes', 'Mixto'];
    const nombres = ['María González', 'Carlos Ruiz', 'Ana López', 'Jorge Mendoza', 'Patricia Vega', 'Luis Herrera', 'Sofía Campos', 'Diego Torres'];
    const emails = ['maria@email.mx', 'carlos@email.mx', 'ana@email.mx', 'jorge@email.mx', 'patricia@email.mx', 'luis@email.mx', 'sofia@email.mx', 'diego@email.mx'];

    const campanas = [];
    const campanas_email = [];
    const campanas_whatsapp = [];
    const campanas_sms = [];
    const campanas_digital = [];
    const leads = [];
    const planeacion = [];
    const contenido = [];
    const landing_pages = [];
    const audiencias = [];
    const presupuesto = [];
    const proveedores = [];
    const eventos = [];
    const rrpp = [];
    const branding = [];
    const automatizaciones = [];
    const redes_sociales = [];
    const ecommerce = [];
    const encuestas = [];
    const competencia = [];
    const autorizaciones = [];
    let leadN = 1;

    const audienciasBase = [
      { id: 'AUD-001', nombre: 'Familias Culiacán', segmento: 'B2C', tamano: 12500, criterios: 'Edad 28-45 · Familias · Radio 15km', estatus: 'activa', ...this._meta() },
      { id: 'AUD-002', nombre: 'Corporativos Eventos', segmento: 'B2B', tamano: 820, criterios: 'Empresas 50+ empleados · Catering', estatus: 'activa', ...this._meta() },
      { id: 'AUD-003', nombre: 'Delivery Frecuente', segmento: 'B2C', tamano: 3400, criterios: '3+ pedidos/mes · App delivery', estatus: 'activa', ...this._meta() },
      { id: 'AUD-004', nombre: 'Turistas Mazatlán', segmento: 'B2C', tamano: 2100, criterios: 'Visitantes · Temporada alta', estatus: 'activa', ...this._meta() }
    ];
    audiencias.push(...audienciasBase);

    months.forEach((m, mi) => {
      const campId = `CAMP-${String(mi + 1).padStart(4, '0')}`;
      const tipo = tipos[mi % tipos.length];
      const canal = canales[mi % canales.length];
      const presup = Math.round(18000 + Math.random() * 42000);
      const gasto = Math.round(presup * (0.55 + Math.random() * 0.4));
      const estCamp = mi < 9 ? 'finalizada' : (mi === 9 ? 'activa' : (mi === 10 ? 'programada' : 'borrador'));
      const leadsGen = Math.round(8 + Math.random() * 45);
      const conv = Math.round(leadsGen * (0.12 + Math.random() * 0.18));
      const ingresos = Math.round(conv * (850 + Math.random() * 2200));

      campanas.push({
        id: campId, folio: campId, nombre: `${tipo} — ${m}`, fecha_inicio: m + '-01', fecha_fin: m + '-28',
        periodo: m, tipo, canal, audiencia_id: audienciasBase[mi % 4].id, presupuesto: presup, gasto,
        impresiones: Math.round(12000 + Math.random() * 85000), clics: Math.round(400 + Math.random() * 3200),
        leads_generados: leadsGen, conversiones: conv, ingresos, cpl: 0, roi_pct: 0, roas: 0,
        ctr_pct: 0, responsable: 'Lic. Valeria Rojas Silva', estatus: estCamp, ...this._meta({ estatus: estCamp })
      });

      planeacion.push({
        id: `PLN-MK-${String(mi + 1).padStart(3, '0')}`, campana_id: campId, periodo: m, objetivo: ['Awareness', 'Leads', 'Ventas', 'Retención'][mi % 4],
        meta_leads: leadsGen + 5, meta_roi: 120 + (mi % 3) * 15, presupuesto_asignado: presup, canal_principal: canal,
        estatus: mi < 10 ? 'aprobado' : 'pendiente', ...this._meta({ estatus: mi < 10 ? 'aprobado' : 'pendiente' })
      });

      presupuesto.push({
        id: `PRE-MK-${m}`, periodo: m, asignado: presup + Math.round(Math.random() * 8000),
        ejecutado: gasto, comprometido: Math.round(gasto * 0.15), variacion_pct: 0,
        partida: ['Publicidad', 'Contenido', 'Eventos', 'Agencias'][mi % 4], estatus: 'activo', ...this._meta()
      });

      const emailId = `EML-${String(mi + 1).padStart(4, '0')}`;
      campanas_email.push({
        id: emailId, campana_id: campId, folio: emailId, nombre: `Newsletter ${m}`, fecha: m + '-05', periodo: m,
        asunto: `El Sabor Norteño — ${tipo} ${m}`, destinatarios: Math.round(2500 + Math.random() * 6000),
        enviados: Math.round(2400 + Math.random() * 5800), aperturas: 0, clics: 0, rebotes: 0,
        tasa_apertura_pct: 0, tasa_clic_pct: 0, estatus: estCamp === 'borrador' ? 'borrador' : (estCamp === 'programada' ? 'programado' : 'enviado'),
        ...this._meta({ estatus: estCamp === 'borrador' ? 'borrador' : (estCamp === 'programada' ? 'programado' : 'enviado') })
      });

      const waId = `WSP-${String(mi + 1).padStart(4, '0')}`;
      campanas_whatsapp.push({
        id: waId, campana_id: campId, folio: waId, nombre: `WA Promo ${m}`, fecha: m + '-08', periodo: m,
        plantilla: 'promo_menu_semanal', contactos: Math.round(800 + Math.random() * 2200),
        enviados: Math.round(750 + Math.random() * 2100), entregados: 0, leidos: 0, respuestas: 0,
        tasa_entrega_pct: 0, tasa_respuesta_pct: 0, estatus: estCamp === 'activa' ? 'activa' : (estCamp === 'programada' ? 'programada' : 'completada'),
        ...this._meta({ estatus: estCamp === 'activa' ? 'activa' : (estCamp === 'programada' ? 'programada' : 'completada') })
      });

      const smsId = `SMS-${String(mi + 1).padStart(4, '0')}`;
      campanas_sms.push({
        id: smsId, campana_id: campId, folio: smsId, nombre: `SMS Flash ${m}`, fecha: m + '-12', periodo: m,
        mensaje: `¡${tipo}! Visítanos en El Sabor Norteño. Cupón: SABOR${mi + 1}`,
        contactos: Math.round(500 + Math.random() * 1500), enviados: Math.round(480 + Math.random() * 1400),
        entregados: 0, conversiones: 0, costo: Math.round(800 + Math.random() * 2400),
        tasa_entrega_pct: 0, estatus: estCamp === 'programada' ? 'programado' : 'enviado',
        ...this._meta({ estatus: estCamp === 'programada' ? 'programado' : 'enviado' })
      });

      const digId = `DIG-${String(mi + 1).padStart(4, '0')}`;
      campanas_digital.push({
        id: digId, campana_id: campId, folio: digId, plataforma: ['Google Ads', 'Meta Ads', 'TikTok Ads', 'YouTube'][mi % 4],
        fecha: m + '-03', periodo: m, presupuesto: Math.round(gasto * 0.6), gasto: Math.round(gasto * 0.55),
        impresiones: Math.round(8000 + Math.random() * 60000), clics: Math.round(200 + Math.random() * 2800),
        conversiones: conv, cpc: 0, cpm: 0, ctr_pct: 0, roas: 0, estatus: estCamp,
        ...this._meta({ estatus: estCamp })
      });

      for (let li = 0; li < Math.min(leadsGen, 6); li++) {
        const leadId = `LEAD-MK-${String(leadN++).padStart(4, '0')}`;
        const ni = (mi + li) % nombres.length;
        const estLead = mi < 7 ? (li % 3 === 0 ? 'convertido' : (li % 3 === 1 ? 'calificado' : 'nuevo')) : (mi < 9 ? 'calificado' : 'nuevo');
        leads.push({
          id: leadId, nombre: nombres[ni], email: emails[ni], telefono: '667' + String(1000000 + leadN).slice(-7),
          campana_id: campId, origen: canal, canal, valor_estimado: Math.round(15000 + Math.random() * 65000),
          fecha: m + '-' + String(5 + li * 3).padStart(2, '0'), periodo: m, score: Math.round(40 + Math.random() * 55),
          estatus: estLead, ...this._meta({ estatus: estLead })
        });
      }

      if (mi % 2 === 0) {
        contenido.push({
          id: `CNT-${String(mi + 1).padStart(4, '0')}`, campana_id: campId, titulo: `Post ${tipo} ${m}`,
          tipo: ['Imagen', 'Video', 'Reel', 'Blog', 'Infografía'][mi % 5], canal: ['Instagram', 'Facebook', 'TikTok', 'Web'][mi % 4],
          fecha: m + '-06', periodo: m, autor: 'Lic. Valeria Rojas Silva', engagement: Math.round(120 + Math.random() * 2800),
          estatus: mi < 10 ? 'publicado' : 'borrador', ...this._meta({ estatus: mi < 10 ? 'publicado' : 'borrador' })
        });
      }

      if (mi % 3 === 0) {
        landing_pages.push({
          id: `LP-${String(mi + 1).padStart(4, '0')}`, campana_id: campId, slug: `promo-${m}`, titulo: `Landing ${tipo}`,
          visitas: Math.round(400 + Math.random() * 4500), conversiones: Math.round(15 + Math.random() * 120),
          tasa_conversion_pct: 0, estatus: 'activa', ...this._meta()
        });
      }

      redes_sociales.push({
        id: `RED-${m}`, periodo: m, red: ['Instagram', 'Facebook', 'TikTok', 'LinkedIn'][mi % 4],
        seguidores: Math.round(8200 + mi * 180 + Math.random() * 400), publicaciones: 8 + (mi % 5),
        alcance: Math.round(15000 + Math.random() * 45000), engagement_pct: 0, clics: Math.round(200 + Math.random() * 1800),
        estatus: 'activo', ...this._meta()
      });

      if (mi % 2 === 1) {
        eventos.push({
          id: `EVT-MK-${String(mi + 1).padStart(3, '0')}`, campana_id: campId, nombre: `Activación ${tipo} ${m}`,
          fecha: m + '-18', periodo: m, ubicacion: ['Culiacán Centro', 'Plaza Forum', 'Mazatlán Malecón', 'Los Mochis'][mi % 4],
          asistentes_meta: 80 + (mi % 4) * 20, asistentes_real: Math.round(45 + Math.random() * 95),
          costo: Math.round(12000 + Math.random() * 28000), leads_evento: Math.round(5 + Math.random() * 25),
          estatus: mi < 9 ? 'realizado' : (mi === 9 ? 'en_curso' : 'programado'),
          ...this._meta({ estatus: mi < 9 ? 'realizado' : (mi === 9 ? 'en_curso' : 'programado') })
        });
      }

      ecommerce.push({
        id: `ECO-${m}`, periodo: m, canal: ['App propia', 'Rappi', 'Uber Eats', 'Web'][mi % 4],
        visitas: Math.round(2000 + Math.random() * 8000), pedidos: Math.round(80 + Math.random() * 320),
        ticket_promedio: Math.round(280 + Math.random() * 180), ingresos: Math.round(25000 + Math.random() * 85000),
        tasa_conversion_pct: 0, estatus: 'activo', ...this._meta()
      });
    });

    const proveedoresList = [
      { id: 'PRV-MK-001', nombre: 'Agencia Digital Pacífico', servicio: 'Performance Ads', contacto: 'contacto@adp.mx', calificacion: 4.6, contratos: 3, monto_anual: 285000, estatus: 'activo', ...this._meta() },
      { id: 'PRV-MK-002', nombre: 'Studio Creativo Norte', servicio: 'Branding y Contenido', contacto: 'hola@scn.mx', calificacion: 4.8, contratos: 2, monto_anual: 168000, estatus: 'activo', ...this._meta() },
      { id: 'PRV-MK-003', nombre: 'SMS México Pro', servicio: 'Mensajería masiva', contacto: 'ventas@smspro.mx', calificacion: 4.2, contratos: 1, monto_anual: 42000, estatus: 'activo', ...this._meta() },
      { id: 'PRV-MK-004', nombre: 'Eventos & PR Culiacán', servicio: 'Eventos y RRPP', contacto: 'info@epr.mx', calificacion: 4.5, contratos: 2, monto_anual: 195000, estatus: 'activo', ...this._meta() }
    ];
    proveedores.push(...proveedoresList);

    rrpp.push(
      { id: 'RRPP-001', fecha: '2025-09-20', medio: 'El Debate', tipo: 'Nota de prensa', titulo: 'El Sabor Norteño expande sucursales', alcance: 45000, sentimiento: 'positivo', estatus: 'publicado', ...this._meta() },
      { id: 'RRPP-002', fecha: '2026-01-15', medio: 'Instagram Influencers', tipo: 'Colaboración', titulo: 'Campaña foodies Sinaloa', alcance: 82000, sentimiento: 'positivo', estatus: 'publicado', ...this._meta() },
      { id: 'RRPP-003', fecha: '2026-04-08', medio: 'Radio Fórmula', tipo: 'Entrevista', titulo: 'Tradición culichi en la mesa', alcance: 28000, sentimiento: 'neutral', estatus: 'programado', ...this._meta({ estatus: 'programado' }) }
    );

    branding.push(
      { id: 'BRD-001', elemento: 'Logo Principal', version: 'v3.2', colores: '#e11d48 · #0f172a · #fff1f2', tipografia: 'Inter / Playfair', vigente: true, estatus: 'aprobado', ...this._meta() },
      { id: 'BRD-002', elemento: 'Manual de Marca', version: '2026', colores: 'Pantone 1935C', tipografia: 'Guía completa', vigente: true, estatus: 'aprobado', ...this._meta() },
      { id: 'BRD-003', elemento: 'Packaging Delivery', version: 'v2', colores: 'Rose + Kraft', tipografia: 'Inter Bold', vigente: true, estatus: 'revision', ...this._meta({ estatus: 'revision' }) }
    );

    automatizaciones.push(
      { id: 'AUTO-001', nombre: 'Bienvenida Lead Web', trigger: 'Formulario landing', acciones: 'Email + CRM + WhatsApp', ejecuciones: 0, tasa_exito_pct: 0, estatus: 'activa', ...this._meta() },
      { id: 'AUTO-002', nombre: 'Carrito Abandonado E-commerce', trigger: 'Sin compra 2h', acciones: 'Email recordatorio + SMS', ejecuciones: 0, tasa_exito_pct: 0, estatus: 'activa', ...this._meta() },
      { id: 'AUTO-003', nombre: 'NPS Post-Evento', trigger: '48h post evento', acciones: 'Encuesta + segmentación', ejecuciones: 0, tasa_exito_pct: 0, estatus: 'activa', ...this._meta() },
      { id: 'AUTO-004', nombre: 'Reactivación Inactivos', trigger: '90 días sin compra', acciones: 'Email + cupón WhatsApp', ejecuciones: 0, tasa_exito_pct: 0, estatus: 'pausada', ...this._meta({ estatus: 'pausada' }) }
    );

    encuestas.push(
      { id: 'ENC-001', nombre: 'NPS Trimestral Q3', tipo: 'NPS', fecha: '2025-09-30', respuestas: 186, nps: 0, csat: 4.3, estatus: 'cerrada', ...this._meta() },
      { id: 'ENC-002', nombre: 'Satisfacción Evento Corporativo', tipo: 'CSAT', fecha: '2026-02-15', respuestas: 42, nps: 0, csat: 4.6, estatus: 'cerrada', ...this._meta() },
      { id: 'ENC-003', nombre: 'NPS Q1 2026', tipo: 'NPS', fecha: '2026-03-31', respuestas: 0, nps: 0, csat: 0, estatus: 'activa', ...this._meta({ estatus: 'activa' }) }
    );

    competencia.push(
      { id: 'COMP-001', competidor: 'Restaurante La Casona', fortaleza: 'Ubicación premium', debilidad: 'Precio alto', share_pct: 18, precio_promedio: 420, estatus: 'monitoreo', ...this._meta() },
      { id: 'COMP-002', competidor: 'Cadena Regional Norte', fortaleza: 'Delivery rápido', debilidad: 'Marca genérica', share_pct: 22, precio_promedio: 310, estatus: 'monitoreo', ...this._meta() },
      { id: 'COMP-003', competidor: 'Food Truck Gourmet MX', fortaleza: 'Redes sociales', debilidad: 'Capacidad limitada', share_pct: 8, precio_promedio: 280, estatus: 'monitoreo', ...this._meta() }
    );

    autorizaciones.push(
      { id: 'AUT-MK-001', tipo: 'Campaña Digital', referencia: 'CAMP-0010', solicitante: 'Lic. Valeria Rojas Silva', monto: 48500, nivel: 2, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) },
      { id: 'AUT-MK-002', tipo: 'Evento Activación', referencia: 'EVT-MK-009', solicitante: 'KAM Corporativo', monto: 32000, nivel: 1, estatus: 'aprobado', ...this._meta({ estatus: 'aprobado' }) },
      { id: 'AUT-MK-003', tipo: 'Agencia Creativa', referencia: 'PRV-MK-002', solicitante: 'Gerente Marketing', monto: 85000, nivel: 2, estatus: 'pendiente', ...this._meta({ estatus: 'pendiente' }) }
    );

    const journey = {
      id: 'JRN-001', nombre: 'Customer Journey — El Sabor Norteño',
      etapas: [
        { id: 'awareness', label: 'Awareness', icon: 'eye', descripcion: 'Descubrimiento de marca', contactos: 0, conversion_pct: 0, tiempo_promedio_dias: 0 },
        { id: 'interest', label: 'Interest', icon: 'heart', descripcion: 'Interés en promociones', contactos: 0, conversion_pct: 0, tiempo_promedio_dias: 0 },
        { id: 'consideration', label: 'Consideration', icon: 'search', descripcion: 'Comparación y reseñas', contactos: 0, conversion_pct: 0, tiempo_promedio_dias: 0 },
        { id: 'intent', label: 'Intent', icon: 'shopping-bag', descripcion: 'Visita web o reserva', contactos: 0, conversion_pct: 0, tiempo_promedio_dias: 0 },
        { id: 'purchase', label: 'Purchase', icon: 'credit-card', descripcion: 'Primera compra', contactos: 0, conversion_pct: 0, tiempo_promedio_dias: 0 },
        { id: 'loyalty', label: 'Loyalty', icon: 'repeat', descripcion: 'Cliente recurrente', contactos: 0, conversion_pct: 0, tiempo_promedio_dias: 0 },
        { id: 'advocacy', label: 'Advocacy', icon: 'star', descripcion: 'Recomendación y NPS+', contactos: 0, conversion_pct: 0, tiempo_promedio_dias: 0 }
      ],
      ...this._meta()
    };

    const sugerencias_ia = [
      { id: 'IA-001', tipo: 'Optimización', titulo: 'Incrementar presupuesto Meta Ads CAMP-0010', impacto: 'alto', confianza_pct: 87, ahorro_estimado: 0, roi_proyectado: 145, estatus: 'pendiente', ...this._meta() },
      { id: 'IA-002', tipo: 'Segmentación', titulo: 'Audiencia lookalike Delivery Frecuente', impacto: 'medio', confianza_pct: 72, ahorro_estimado: 4200, roi_proyectado: 118, estatus: 'aplicada', ...this._meta({ estatus: 'aplicada' }) },
      { id: 'IA-003', tipo: 'Contenido', titulo: 'Publicar Reels martes 7pm — mayor engagement', impacto: 'medio', confianza_pct: 81, ahorro_estimado: 0, roi_proyectado: 0, estatus: 'pendiente', ...this._meta() }
    ];

    const configuracion = {
      id: 'CFG-MK-001', moneda_base: 'MXN', presupuesto_anual: 720000, limite_autorizacion_nivel1: 25000,
      limite_autorizacion_nivel2: 75000, cpl_objetivo: 450, roi_objetivo_pct: 120, roas_objetivo: 3.5,
      canales: ['Digital', 'Email', 'WhatsApp', 'SMS', 'Redes', 'Eventos', 'E-commerce'],
      integraciones: { crm: true, ventas: true, comercial_sync: true, analytics: true, meta_ads: true, google_ads: true, mailchimp: true, whatsapp_business: true },
      ...this._meta()
    };

    return {
      campanas, campanas_email, campanas_whatsapp, campanas_sms, campanas_digital,
      leads, planeacion, contenido, landing_pages, audiencias, presupuesto, proveedores,
      eventos, rrpp, branding, automatizaciones, redes_sociales, ecommerce, journey,
      encuestas, competencia, autorizaciones, sugerencias_ia, alertas: [],
      configuracion,
      bitacora: [{ id: 'BIT-INIT', ...this._meta(), usuario: 'Sistema', rol: 'admin', ip: '127.0.0.1', entidad: 'marketing', registro_id: '—', accion: 'inicializar', detalle: 'Seed V18 Marketing — 12 meses CAMP-*' }],
      auditoria: [{ id: 'AUD-INIT', ...this._meta(), usuario: 'Sistema', ip: '127.0.0.1', modulo: 'Marketing', accion: 'inicializar', entidad: 'sistema', detalle: 'Campañas multicanal y leads CRM generados' }],
      meta: { months, empresa: 'Restaurante El Sabor Norteño', version: 'V18' }
    };
  },

  _recalcAll() {
    const d = this.data;
    if (!d) return;

    d.campanas.forEach(c => {
      const leadsCamp = d.leads.filter(l => l.campana_id === c.id);
      c.leads_generados = leadsCamp.length || c.leads_generados;
      c.conversiones = leadsCamp.filter(l => l.estatus === 'convertido').length || c.conversiones;
      c.cpl = c.leads_generados ? (c.gasto / c.leads_generados) : 0;
      c.roi_pct = c.gasto ? ((c.ingresos - c.gasto) / c.gasto * 100) : 0;
      c.roas = c.gasto ? (c.ingresos / c.gasto) : 0;
      c.ctr_pct = c.impresiones ? (c.clics / c.impresiones * 100) : 0;
    });

    d.campanas_email.forEach(e => {
      e.aperturas = Math.round(e.enviados * (0.18 + Math.random() * 0.14));
      e.clics = Math.round(e.aperturas * (0.08 + Math.random() * 0.12));
      e.rebotes = Math.round(e.enviados * 0.02);
      e.tasa_apertura_pct = e.enviados ? (e.aperturas / e.enviados * 100) : 0;
      e.tasa_clic_pct = e.aperturas ? (e.clics / e.aperturas * 100) : 0;
    });

    d.campanas_whatsapp.forEach(w => {
      w.entregados = Math.round(w.enviados * (0.92 + Math.random() * 0.06));
      w.leidos = Math.round(w.entregados * (0.65 + Math.random() * 0.2));
      w.respuestas = Math.round(w.leidos * (0.05 + Math.random() * 0.1));
      w.tasa_entrega_pct = w.enviados ? (w.entregados / w.enviados * 100) : 0;
      w.tasa_respuesta_pct = w.leidos ? (w.respuestas / w.leidos * 100) : 0;
    });

    d.campanas_sms.forEach(s => {
      s.entregados = Math.round(s.enviados * (0.95 + Math.random() * 0.04));
      s.conversiones = Math.round(s.entregados * (0.02 + Math.random() * 0.05));
      s.tasa_entrega_pct = s.enviados ? (s.entregados / s.enviados * 100) : 0;
    });

    d.campanas_digital.forEach(dig => {
      dig.ctr_pct = dig.impresiones ? (dig.clics / dig.impresiones * 100) : 0;
      dig.cpc = dig.clics ? (dig.gasto / dig.clics) : 0;
      dig.cpm = dig.impresiones ? (dig.gasto / dig.impresiones * 1000) : 0;
      dig.roas = dig.gasto ? ((dig.conversiones * 1200) / dig.gasto) : 0;
    });

    d.landing_pages.forEach(lp => {
      lp.tasa_conversion_pct = lp.visitas ? (lp.conversiones / lp.visitas * 100) : 0;
    });

    d.presupuesto.forEach(p => {
      p.variacion_pct = p.asignado ? ((p.ejecutado - p.asignado) / p.asignado * 100) : 0;
    });

    d.redes_sociales.forEach(r => {
      r.engagement_pct = r.alcance ? ((r.publicaciones * 45 + r.clics) / r.alcance * 100) : 0;
    });

    d.ecommerce.forEach(e => {
      e.tasa_conversion_pct = e.visitas ? (e.pedidos / e.visitas * 100) : 0;
    });

    d.automatizaciones.forEach(a => {
      a.ejecuciones = d.leads.filter(l => l.origen && a.nombre.toLowerCase().includes('lead')).length + Math.round(Math.random() * 40);
      a.tasa_exito_pct = 72 + Math.random() * 18;
    });

    d.encuestas.forEach(e => {
      if (e.respuestas > 0 && e.tipo === 'NPS') e.nps = Math.round(35 + Math.random() * 40);
    });

    const totalLeads = d.leads.length;
    const totalConv = d.leads.filter(l => l.estatus === 'convertido').length;
    const etapas = d.journey?.etapas || [];
    if (etapas.length) {
      const base = totalLeads || 100;
      etapas[0].contactos = Math.round(base * 4.2);
      etapas[1].contactos = Math.round(base * 2.8);
      etapas[2].contactos = Math.round(base * 1.6);
      etapas[3].contactos = Math.round(base * 1.1);
      etapas[4].contactos = totalConv || Math.round(base * 0.35);
      etapas[5].contactos = Math.round((totalConv || 20) * 0.65);
      etapas[6].contactos = Math.round((totalConv || 20) * 0.28);
      for (let i = 0; i < etapas.length - 1; i++) {
        etapas[i].conversion_pct = etapas[i].contactos ? (etapas[i + 1].contactos / etapas[i].contactos * 100) : 0;
        etapas[i].tiempo_promedio_dias = [2, 4, 6, 3, 1, 14, 21][i];
      }
      etapas[etapas.length - 1].conversion_pct = 100;
      etapas[etapas.length - 1].tiempo_promedio_dias = 30;
    }

    d.alertas = [];
    d.campanas.filter(c => c.estatus === 'activa' && c.roi_pct < 50).forEach(c => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'ROI Bajo', referencia: c.folio, mensaje: `${c.nombre} ROI ${this._pct(c.roi_pct)} — revisar`, severidad: 'media', ...this._meta() });
    });
    d.campanas.filter(c => c.cpl > 600).forEach(c => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'CPL Alto', referencia: c.folio, mensaje: `CPL ${this._fmt(c.cpl)} supera objetivo`, severidad: 'alta', ...this._meta() });
    });
    d.presupuesto.filter(p => p.variacion_pct > 8).forEach(p => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Presupuesto', referencia: p.periodo, mensaje: `Sobregasto ${this._pct(p.variacion_pct)} en ${p.periodo}`, severidad: 'media', ...this._meta() });
    });
    d.autorizaciones.filter(a => a.estatus === 'pendiente').forEach(a => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Autorización', referencia: a.id, mensaje: `${a.tipo} ${a.referencia} pendiente`, severidad: 'media', ...this._meta() });
    });
    d.automatizaciones.filter(a => a.estatus === 'pausada').forEach(a => {
      d.alertas.push({ id: this._uid('ALR'), tipo: 'Automatización', referencia: a.id, mensaje: `${a.nombre} pausada`, severidad: 'baja', ...this._meta() });
    });

    this._save();
  },

  getKpis() {
    const d = this.data;
    const gastoTotal = d.campanas.reduce((s, c) => s + c.gasto, 0);
    const ingresoTotal = d.campanas.reduce((s, c) => s + c.ingresos, 0);
    const leadsTotal = d.leads.length;
    const convTotal = d.leads.filter(l => l.estatus === 'convertido').length;
    const campActivas = d.campanas.filter(c => c.estatus === 'activa').length;
    const cplGlobal = leadsTotal ? (gastoTotal / leadsTotal) : 0;
    const roiGlobal = gastoTotal ? ((ingresoTotal - gastoTotal) / gastoTotal * 100) : 0;
    const roasGlobal = gastoTotal ? (ingresoTotal / gastoTotal) : 0;
    const tasaConv = leadsTotal ? (convTotal / leadsTotal * 100) : 0;
    const emailOpen = d.campanas_email.length ? (d.campanas_email.reduce((s, e) => s + e.tasa_apertura_pct, 0) / d.campanas_email.length) : 0;
    const npsProm = d.encuestas.filter(e => e.nps > 0).reduce((s, e, _, arr) => s + e.nps / arr.length, 0);

    return {
      gasto_total: gastoTotal, ingreso_total: ingresoTotal, leads_total: leadsTotal, conversiones: convTotal,
      tasa_conversion: tasaConv, cpl: cplGlobal, roi: roiGlobal, roas: roasGlobal,
      campanas_activas: campActivas, email_apertura: emailOpen, nps: npsProm || 42,
      alertas_activas: d.alertas.length, presupuesto_ejecutado_pct: d.presupuesto.reduce((s, p) => s + p.ejecutado, 0) / Math.max(1, d.presupuesto.reduce((s, p) => s + p.asignado, 0)) * 100
    };
  },

  getTendenciaCampanas() {
    return this.data.meta.months.map(m => ({
      periodo: m,
      gasto: this.data.campanas.filter(c => c.periodo === m).reduce((s, c) => s + c.gasto, 0) || Math.round(15000 + Math.random() * 25000),
      ingresos: this.data.campanas.filter(c => c.periodo === m).reduce((s, c) => s + c.ingresos, 0) || Math.round(22000 + Math.random() * 45000),
      leads: this.data.leads.filter(l => l.periodo === m).length || Math.round(5 + Math.random() * 20)
    }));
  },

  getCampanasPorCanal() {
    const map = {};
    this.data.campanas.forEach(c => { map[c.canal] = (map[c.canal] || 0) + 1; });
    return Object.entries(map).map(([canal, cantidad]) => ({ canal, cantidad }));
  },

  getLeadsPorEstatus() {
    const map = {};
    this.data.leads.forEach(l => { map[l.estatus] = (map[l.estatus] || 0) + 1; });
    return Object.entries(map).map(([estatus, cantidad]) => ({ estatus, cantidad }));
  },

  lanzarCampana(campanaId) {
    if (!this.can('lanzar') && !this.can('aprobar')) return { error: 'Sin permiso para lanzar campañas' };
    const c = this.data.campanas.find(x => x.id === campanaId);
    if (!c) return { error: 'Campaña no encontrada' };
    if (c.estatus === 'activa') return { error: 'La campaña ya está activa' };
    if (c.estatus === 'finalizada') return { error: 'No se puede relanzar una campaña finalizada' };
    c.estatus = 'activa';
    c.fecha_inicio = new Date().toISOString().slice(0, 10);
    c.updated_at = this._ts();
    this.data.campanas_email.filter(e => e.campana_id === campanaId && e.estatus === 'programado').forEach(e => { e.estatus = 'enviado'; });
    this.data.campanas_whatsapp.filter(w => w.campana_id === campanaId && w.estatus === 'programada').forEach(w => { w.estatus = 'activa'; });
    this.data.campanas_sms.filter(s => s.campana_id === campanaId && s.estatus === 'programado').forEach(s => { s.estatus = 'enviado'; });
    this.data.campanas_digital.filter(d => d.campana_id === campanaId).forEach(d => { d.estatus = 'activa'; });
    this.log('campanas', campanaId, 'lanzar', c.nombre);
    this._recalcAll();
    return { ok: true, id: campanaId };
  },

  generarLead(campanaId, nombre, email) {
    if (!this.can('generar_lead') && !this.can('crear')) return { error: 'Sin permiso para generar leads' };
    const camp = this.data.campanas.find(c => c.id === campanaId);
    if (!camp) return { error: 'Campaña no encontrada' };
    const leadId = 'LEAD-MK-' + Date.now().toString(36).toUpperCase().slice(-6);
    const lead = {
      id: leadId, nombre: nombre || 'Prospecto Web', email: email || 'prospecto@email.mx',
      telefono: '667' + String(Math.floor(Math.random() * 9000000) + 1000000),
      campana_id: campanaId, origen: 'Marketing', canal: camp.canal,
      valor_estimado: Math.round(20000 + Math.random() * 50000),
      fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7),
      score: Math.round(50 + Math.random() * 40), estatus: 'nuevo', ...this._meta({ estatus: 'nuevo' })
    };
    this.data.leads.unshift(lead);
    this.log('leads', leadId, 'generar', `Lead desde ${campanaId} — ${nombre}`);
    if (window.ComercialSync?.onCampanaLead) {
      ComercialSync.onCampanaLead(campanaId, nombre || lead.nombre, email || lead.email);
    } else {
      camp.leads_generados = (camp.leads_generados || 0) + 1;
    }
    this._recalcAll();
    return { ok: true, id: leadId };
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

  crearCampana(obj) {
    if (!this.can('crear')) return { error: 'Sin permiso' };
    const id = this._uid('CAMP');
    const periodo = obj.periodo || new Date().toISOString().slice(0, 7);
    const r = {
      id, folio: id, nombre: obj.nombre || 'Nueva Campaña', fecha_inicio: obj.fecha_inicio || new Date().toISOString().slice(0, 10),
      fecha_fin: obj.fecha_fin || periodo + '-28', periodo, tipo: obj.tipo || 'Promoción', canal: obj.canal || 'Digital',
      audiencia_id: obj.audiencia_id || 'AUD-001', presupuesto: obj.presupuesto || 25000, gasto: 0,
      impresiones: 0, clics: 0, leads_generados: 0, conversiones: 0, ingresos: 0,
      cpl: 0, roi_pct: 0, roas: 0, ctr_pct: 0, responsable: this.CURRENT_USER.nombre,
      estatus: 'borrador', ...this._meta({ estatus: 'borrador' })
    };
    this.data.campanas.unshift(r);
    this.log('campanas', id, 'crear', r.nombre);
    this._recalcAll();
    return { ok: true, id };
  }
};

window.MarketingData = MarketingData;