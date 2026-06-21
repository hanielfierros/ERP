/* Marketing V18 — 29 Menús · Growth & CRM Sync · tema mk- */
const MarketingModule = {
  route: 'marketing', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', canal: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {},

  _subId(r) { return r === 'marketing' ? 'dashboard' : r.replace('marketing-', ''); },
  isMarketingRoute(r) { return r === 'marketing' || (r && r.startsWith('marketing-')); },

  render(route) {
    MarketingData.init();
    this.route = route || 'marketing';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="marketing-module">
      <aside class="marketing-sidebar">${this._nav()}</aside>
      <div class="marketing-main" id="marketing-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    MarketingData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="marketing-sidebar-header"><h2>📣 Marketing & Growth</h2><p>${MarketingData.data?.meta?.empresa || 'El Sabor Norteño'} · V18</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="marketing-nav-group"><div class="marketing-nav-title">${gr}</div>
        ${items.map(s => `<a href="#marketing${s.id === 'dashboard' ? '' : '-' + s.id}" class="marketing-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = MarketingData.CURRENT_USER;
    return `<div class="mk-role-bar"><span>Rol:</span><select id="mk-rol">${Object.entries(MarketingData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--mk-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="mk-header"><div><h1>${t}</h1><p>${d}</p></div><div class="mk-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="mk-kpi-grid">${c.map(k => `<div class="mk-kpi ${k.cls || ''}"><div class="mk-kpi-label">${k.label}</div><div class="mk-kpi-value">${k.value}</div>${k.sub ? `<div class="mk-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },
  _badge(s) {
    const m = {
      activa: 'green', activo: 'green', aprobada: 'green', aprobado: 'green', enviado: 'green', completada: 'green',
      finalizada: 'green', publicado: 'green', convertido: 'green', calificado: 'green', vigente: 'green', aplicada: 'green',
      pendiente: 'yellow', programada: 'blue', programado: 'blue', borrador: 'gray', nuevo: 'blue', en_curso: 'amber',
      revision: 'yellow', pausada: 'yellow', monitoreo: 'blue', cerrada: 'gray', neutral: 'gray',
      positivo: 'green', negativo: 'red', alta: 'red', media: 'amber', baja: 'gray'
    };
    return `<span class="mk-badge mk-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },
  _prog(pct) { const cls = pct >= 100 ? 'alert' : pct >= 90 ? 'warn' : 'ok'; return `<div class="mk-progress"><div class="mk-progress-bar ${cls}" style="width:${Math.min(Math.abs(pct), 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = MarketingData.data.meta.months;
    const canales = ['Todos', ...new Set(MarketingData.data.campanas.map(c => c.canal))];
    return `<div class="mk-filters">
      <div class="mk-filter"><label>Buscar</label><input class="mk-fi" data-f="search" value="${f.search}"></div>
      <div class="mk-filter"><label>Periodo</label><select class="mk-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="mk-filter"><label>Canal</label><select class="mk-fi" data-f="canal">${canales.map(c => `<option ${f.canal === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="mk-filter"><label>Estatus</label><select class="mk-fi" data-f="estatus">${['Todos','activa','finalizada','programada','borrador','enviado','programado','nuevo','calificado','convertido','pendiente','aprobado','publicado','pausada','activo'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = MarketingData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = MarketingData.paginate(filtered, this.page, this.pageSize);
    return `<div class="mk-card"><div class="mk-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--mk-muted)">${total} registros</span></div>
      <div class="mk-table-wrap"><table class="mk-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.roi_pct < 50 && r.estatus === 'activa' ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = MarketingData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = MarketingData._pct(v);
        if (c.numFmt) v = MarketingData._num(v, c.numFmt === true ? 2 : c.numFmt);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.roas) v = (r[c.f] || 0).toFixed(2) + 'x';
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--mk-primary);font-weight:600">${c.money ? MarketingData._fmt(r[c.f]) : r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'campanas' && ['borrador', 'programada'].includes(r.estatus) ? `<button class="mk-btn mk-btn-sm mk-btn-primary" data-act="lanzar-campana" data-id="${r.id}">Lanzar</button>` : ''}
        ${coll === 'campanas' ? `<button class="mk-btn mk-btn-sm" data-act="generar-lead" data-id="${r.id}">+ Lead</button>` : ''}
        ${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="mk-btn mk-btn-sm mk-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="mk-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="mk-btn mk-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="mk-btn mk-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="mk-chart-box"><h3>${title}</h3><div class="mk-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="mk-tabs">${labels.map((l, i) => `<div class="mk-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = MarketingData.data.alertas || [];
    return a.length ? a.slice(0, 6).map(x => `<div class="mk-alert-box ${x.severidad === 'alta' ? 'alta' : x.severidad === 'baja' ? 'baja' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _journey() {
    const etapas = MarketingData.data.journey?.etapas || [];
    if (!etapas.length) return '<p style="color:var(--mk-muted)">Sin datos de journey</p>';
    return `<div class="mk-journey">${etapas.map((e, i) => `
      <div class="mk-journey-step">
        <div class="mk-journey-icon"><i data-lucide="${e.icon || 'circle'}"></i></div>
        <div class="mk-journey-label">${e.label}</div>
        <div class="mk-journey-metric">${MarketingData._num(e.contactos, 0)}</div>
        <div class="mk-journey-sub">${e.descripcion || ''}</div>
        ${i < etapas.length - 1 ? `<div class="mk-journey-conv">↓ ${MarketingData._pct(e.conversion_pct)}</div>` : `<div class="mk-journey-sub">${e.tiempo_promedio_dias}d prom.</div>`}
      </div>`).join('')}</div>`;
  },

  _drillBanner(label) {
    return `<div class="mk-alert-box" style="display:flex;justify-content:space-between;align-items:center"><span>Drill-down: <strong>${label}</strong></span><button class="mk-btn mk-btn-sm" data-act="clear-drill">✕ Cerrar</button></div>`;
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), planeacion: () => this._pPlaneacion(), campanas: () => this._pCampanas(),
      digital: () => this._pDigital(), email: () => this._pEmail(), whatsapp: () => this._pWhatsapp(),
      sms: () => this._pSms(), redes: () => this._pRedes(), contenido: () => this._pContenido(),
      landing: () => this._pLanding(), 'lead-gen': () => this._pLeadGen(), automatizacion: () => this._pAutomatizacion(),
      eventos: () => this._pEventos(), rrpp: () => this._pRrpp(), branding: () => this._pBranding(),
      audiencias: () => this._pAudiencias(), presupuesto: () => this._pPresupuesto(), proveedores: () => this._pProveedores(),
      ecommerce: () => this._pEcommerce(), journey: () => this._pJourney(), encuestas: () => this._pEncuestas(),
      competencia: () => this._pCompetencia(), kpis: () => this._pKpis(), bi: () => this._pBi(),
      ia: () => this._pIa(), autorizaciones: () => this._pAutorizaciones(), reportes: () => this._pReportes(),
      auditoria: () => this._pAuditoria(), config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.marketing-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'marketing' : 'marketing-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.mk-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.mk-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#mk-rol')?.addEventListener('change', e => { MarketingData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + MarketingData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('marketing-main');
    if (!main) return;
    Object.values(this._chartInst).forEach(c => c.destroy?.());
    this._chartInst = {};
    main.innerHTML = this._panel();
    this._bind(document.getElementById('content-area'));
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _action(act, ds) {
    if (act === 'export') return Notifications?.toast?.(`Exportando ${ds.fmt}…`);
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración?')) { MarketingData.reset(); this.render(this.route); } return; }
    if (act === 'nueva-campana') return this._modalCampana();
    if (act === 'generar-lead') return this._modalLead(ds.id);
    if (act === 'lanzar-campana') { const r = MarketingData.lanzarCampana(ds.id); Notifications?.toast?.(r.error || 'Campaña lanzada — canales activados'); this._refresh(); }
    if (act === 'aprobar-aut') { const r = MarketingData.aprobarAutorizacion(ds.id); Notifications?.toast?.(r.error || 'Autorización aprobada'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalCampana() {
    const auds = MarketingData.data.audiencias;
    const ov = document.createElement('div'); ov.className = 'mk-modal-overlay';
    ov.innerHTML = `<div class="mk-modal"><div class="mk-modal-head"><h2>Nueva Campaña</h2><button class="mk-btn mk-btn-sm" id="cx">✕</button></div>
      <div class="mk-modal-body">
        <div class="mk-form-group"><label>Nombre</label><input id="mc-nombre" placeholder="Ej. Promo Verano 2026"></div>
        <div class="mk-form-group"><label>Tipo</label><select id="mc-tipo"><option>Promoción</option><option>Lanzamiento</option><option>Lead Gen</option><option>Fidelización</option><option>Evento</option></select></div>
        <div class="mk-form-group"><label>Canal</label><select id="mc-canal"><option>Digital</option><option>Email</option><option>WhatsApp</option><option>SMS</option><option>Redes</option><option>Mixto</option></select></div>
        <div class="mk-form-group"><label>Audiencia</label><select id="mc-aud">${auds.map(a => `<option value="${a.id}">${a.nombre}</option>`).join('')}</select></div>
        <div class="mk-form-group"><label>Presupuesto</label><input type="number" id="mc-presup" value="35000"></div>
      </div><div class="mk-modal-foot"><button class="mk-btn" id="cc">Cancelar</button><button class="mk-btn mk-btn-primary" id="cs">Crear</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = MarketingData.crearCampana({
        nombre: ov.querySelector('#mc-nombre').value,
        tipo: ov.querySelector('#mc-tipo').value,
        canal: ov.querySelector('#mc-canal').value,
        audiencia_id: ov.querySelector('#mc-aud').value,
        presupuesto: parseFloat(ov.querySelector('#mc-presup').value) || 0
      });
      Notifications?.toast?.(r.error || 'Campaña creada en borrador'); close(); this._refresh();
    };
  },

  _modalLead(campanaId) {
    const camps = MarketingData.data.campanas.filter(c => c.estatus !== 'finalizada');
    const ov = document.createElement('div'); ov.className = 'mk-modal-overlay';
    ov.innerHTML = `<div class="mk-modal"><div class="mk-modal-head"><h2>Generar Lead → CRM</h2><button class="mk-btn mk-btn-sm" id="cx">✕</button></div>
      <div class="mk-modal-body">
        <div class="mk-form-group"><label>Campaña</label><select id="ml-camp">${camps.map(c => `<option value="${c.id}" ${c.id === campanaId ? 'selected' : ''}>${c.folio} — ${c.nombre}</option>`).join('')}</select></div>
        <div class="mk-form-group"><label>Nombre</label><input id="ml-nombre" placeholder="Nombre del prospecto"></div>
        <div class="mk-form-group"><label>Email</label><input id="ml-email" type="email" placeholder="email@cliente.mx"></div>
        <p style="font-size:12px;color:var(--mk-muted)">Sincroniza con CRM vía ComercialSync.onCampanaLead</p>
      </div><div class="mk-modal-foot"><button class="mk-btn" id="cc">Cancelar</button><button class="mk-btn mk-btn-primary" id="cs">Generar Lead</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = MarketingData.generarLead(
        ov.querySelector('#ml-camp').value,
        ov.querySelector('#ml-nombre').value,
        ov.querySelector('#ml-email').value
      );
      Notifications?.toast?.(r.error || `Lead ${r.id} creado — sync CRM activo`); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const tend = MarketingData.getTendenciaCampanas();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const canal = MarketingData.getCampanasPorCanal();
    const leads = MarketingData.getLeadsPorEstatus();
    const k = MarketingData.getKpis();
    const cfgs = {
      'mk-chart-gasto': { type: 'line', labels: months, data: tend.map(c => c.gasto), label: 'Gasto Marketing', color: '#e11d48' },
      'mk-chart-ingresos': { type: 'line', labels: months, data: tend.map(c => c.ingresos), label: 'Ingresos Campaña', color: '#059669' },
      'mk-chart-leads': { type: 'bar', labels: months, data: tend.map(c => c.leads), label: 'Leads', color: '#be123c' },
      'mk-chart-canal': { type: 'doughnut', labels: canal.map(e => e.canal), data: canal.map(e => e.cantidad), colors: ['#e11d48', '#be123c', '#f43f5e', '#fb7185', '#fda4af', '#fecdd3', '#9f1239'] },
      'mk-chart-leads-est': { type: 'doughnut', labels: leads.map(e => e.estatus), data: leads.map(e => e.cantidad), colors: ['#3b82f6', '#059669', '#d97706', '#e11d48'] },
      'mk-chart-kpi': { type: 'bar', labels: ['CPL', 'ROI %', 'ROAS', 'Conv.%'], data: [k.cpl, k.roi, k.roas, k.tasa_conversion], color: '#e11d48' },
      'mk-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'Gasto Real', data: tend.map(c => c.gasto), color: '#e11d48' },
        { label: 'Forecast', data: tend.map(c => Math.round(c.gasto * 1.08)), color: '#be123c' },
        { label: 'Ingresos', data: tend.map(c => c.ingresos), color: '#059669' }
      ]}
    };
    document.querySelectorAll('.mk-chart-canvas canvas').forEach(cv => {
      const c = cfgs[cv.id]; if (!c) return;
      const ctx = cv.getContext('2d');
      if (c.type === 'doughnut') {
        this._chartInst[cv.id] = new Chart(ctx, { type: 'doughnut', data: { labels: c.labels, datasets: [{ data: c.data, backgroundColor: c.colors }] }, options: { responsive: true, maintainAspectRatio: false } });
      } else if (c.datasets) {
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type || 'line', data: { labels: c.labels, datasets: c.datasets.map(ds => ({ label: ds.label, data: ds.data, borderColor: ds.color, backgroundColor: c.type === 'bar' ? ds.color + '99' : 'transparent', fill: false, tension: 0.3 })) }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } } });
      } else {
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type, data: { labels: c.labels, datasets: [{ label: c.label, data: c.data, borderColor: c.color, backgroundColor: c.type === 'bar' ? c.color + '99' : 'transparent', tension: 0.3 }] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } } });
      }
    });
  },

  /* ── 29 PANELES ── */
  _pDashboard() {
    const k = MarketingData.getKpis();
    const activa = MarketingData.data.campanas.find(c => c.estatus === 'activa');
    return `${this._roleBar()}${this._header('Dashboard de Marketing', 'Campañas · leads · CPL · ROI · ROAS — sync CRM Comercial',
      `<button class="mk-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="mk-btn mk-btn-primary" data-action="nueva-campana">+ Campaña</button>
       <button class="mk-btn mk-btn-primary" data-action="generar-lead" data-id="${activa?.id || ''}">+ Lead</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Leads Totales', value: k.leads_total, cls: 'ok' },
        { label: 'Tasa Conversión', value: MarketingData._pct(k.tasa_conversion), cls: k.tasa_conversion >= 15 ? 'ok' : 'warn' },
        { label: 'CPL Global', value: MarketingData._fmt(k.cpl), cls: k.cpl <= 500 ? 'ok' : 'warn' },
        { label: 'ROI', value: MarketingData._pct(k.roi), cls: k.roi >= 100 ? 'ok' : 'warn' },
        { label: 'ROAS', value: k.roas.toFixed(2) + 'x', cls: k.roas >= 3 ? 'ok' : 'warn' },
        { label: 'Gasto Total', value: MarketingData._fmt(k.gasto_total) },
        { label: 'Ingresos Campañas', value: MarketingData._fmt(k.ingreso_total), cls: 'ok' },
        { label: 'Campañas Activas', value: k.campanas_activas, cls: k.campanas_activas ? 'warn' : 'ok' },
        { label: 'Email Apertura', value: MarketingData._pct(k.email_apertura) },
        { label: 'NPS', value: Math.round(k.nps), cls: k.nps >= 40 ? 'ok' : 'warn' },
        { label: 'Alertas', value: k.alertas_activas, cls: k.alertas_activas ? 'alert' : 'ok' }
      ])}
      <div class="mk-card"><div class="mk-card-head"><span>Customer Journey — embudo visual</span></div>
        <div class="mk-card-body">${this._journey()}</div></div>
      <div class="mk-chart-grid">
        ${this._chart('mk-chart-gasto', 'Gasto por Periodo')}
        ${this._chart('mk-chart-leads', 'Leads Generados')}
        ${this._chart('mk-chart-canal', 'Campañas por Canal')}
        ${this._chart('mk-chart-ingresos', 'Ingresos por Campaña')}
      </div>`;
  },

  _pPlaneacion() {
    return `${this._roleBar()}${this._header('Planeación Estratégica', 'Objetivos · metas · presupuesto · calendario editorial 12 meses')}
      ${this._filters()}
      ${this._table('Plan Marketing Mensual', [
        { l: 'ID', f: 'id' }, { l: 'Campaña', f: 'campana_id' }, { l: 'Periodo', f: 'periodo' },
        { l: 'Objetivo', f: 'objetivo', badge: true }, { l: 'Meta Leads', f: 'meta_leads', num: true },
        { l: 'Meta ROI %', f: 'meta_roi', num: true }, { l: 'Presupuesto', f: 'presupuesto_asignado', money: true, num: true },
        { l: 'Canal', f: 'canal_principal', badge: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.planeacion, 'planeacion', false)}`;
  },

  _pCampanas() {
    if (this.drillDown?.table === 'campanas') {
      const c = MarketingData.data.campanas.find(x => x.id === this.drillDown.id);
      if (c) {
        const leads = MarketingData.data.leads.filter(l => l.campana_id === c.id);
        const email = MarketingData.data.campanas_email.filter(e => e.campana_id === c.id);
        const digital = MarketingData.data.campanas_digital.filter(d => d.campana_id === c.id);
        return `${this._roleBar()}${this._drillBanner(c.nombre)}
          ${this._kpis([
            { label: 'Leads', value: leads.length }, { label: 'CPL', value: MarketingData._fmt(c.cpl) },
            { label: 'ROI', value: MarketingData._pct(c.roi_pct) }, { label: 'ROAS', value: c.roas.toFixed(2) + 'x' }
          ])}
          ${this._table('Leads de Campaña', [{ l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Email', f: 'email' }, { l: 'Score', f: 'score', num: true }, { l: 'Estatus', f: 'estatus', badge: true }], leads, null, false)}
          ${this._table('Canales Email', [{ l: 'Folio', f: 'folio' }, { l: 'Enviados', f: 'enviados', num: true }, { l: 'Apertura %', f: 'tasa_apertura_pct', pct: true, num: true }], email, null, false)}
          ${this._table('Canales Digital', [{ l: 'Plataforma', f: 'plataforma' }, { l: 'Gasto', f: 'gasto', money: true }, { l: 'ROAS', f: 'roas', roas: true, num: true }], digital, null, false)}`;
      }
    }
    const tabs = ['Todas', 'Activas', 'Programadas', 'Finalizadas'];
    const estMap = ['', 'activa', 'programada', 'finalizada'];
    const rows = estMap[this.tabIdx] ? MarketingData.data.campanas.filter(c => c.estatus === estMap[this.tabIdx]) : MarketingData.data.campanas;
    return `${this._roleBar()}${this._header('Campañas Integrales', 'CAMP-* · 12 meses · multicanal · CPL · ROI · ROAS',
      `<button class="mk-btn mk-btn-primary" data-action="nueva-campana">+ Nueva Campaña</button>`)}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('Campañas', [
        { l: 'Folio', f: 'folio', drill: true }, { l: 'Nombre', f: 'nombre' }, { l: 'Periodo', f: 'periodo' },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Canal', f: 'canal', badge: true },
        { l: 'Presupuesto', f: 'presupuesto', money: true, num: true }, { l: 'Gasto', f: 'gasto', money: true, num: true },
        { l: 'Leads', f: 'leads_generados', num: true }, { l: 'CPL', f: 'cpl', money: true, num: true },
        { l: 'ROI %', f: 'roi_pct', pct: true, num: true }, { l: 'ROAS', f: 'roas', roas: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'campanas')}`;
  },

  _pDigital() {
    return `${this._roleBar()}${this._header('Marketing Digital', 'Google Ads · Meta · TikTok · YouTube — CPC · CPM · CTR · ROAS')}
      ${this._filters()}
      ${this._table('Campañas Digitales', [
        { l: 'Folio', f: 'folio' }, { l: 'Campaña', f: 'campana_id' }, { l: 'Plataforma', f: 'plataforma', badge: true },
        { l: 'Periodo', f: 'periodo' }, { l: 'Presupuesto', f: 'presupuesto', money: true, num: true },
        { l: 'Gasto', f: 'gasto', money: true, num: true }, { l: 'Impresiones', f: 'impresiones', num: true },
        { l: 'Clics', f: 'clics', num: true }, { l: 'CTR %', f: 'ctr_pct', pct: true, num: true },
        { l: 'CPC', f: 'cpc', money: true, num: true }, { l: 'ROAS', f: 'roas', roas: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.campanas_digital, 'campanas_digital', false)}`;
  },

  _pEmail() {
    return `${this._roleBar()}${this._header('Email Marketing', 'Newsletters · automatizaciones · apertura · clics · rebotes')}
      ${this._filters()}
      ${this._table('Campañas Email', [
        { l: 'Folio', f: 'folio' }, { l: 'Campaña', f: 'campana_id' }, { l: 'Nombre', f: 'nombre' },
        { l: 'Asunto', f: 'asunto' }, { l: 'Enviados', f: 'enviados', num: true },
        { l: 'Aperturas', f: 'aperturas', num: true }, { l: 'Apertura %', f: 'tasa_apertura_pct', pct: true, num: true },
        { l: 'Clics', f: 'clics', num: true }, { l: 'CTR %', f: 'tasa_clic_pct', pct: true, num: true },
        { l: 'Rebotes', f: 'rebotes', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.campanas_email, 'campanas_email', false)}`;
  },

  _pWhatsapp() {
    return `${this._roleBar()}${this._header('WhatsApp Marketing', 'Plantillas · envíos masivos · entrega · lectura · respuestas')}
      ${this._filters()}
      ${this._table('Campañas WhatsApp', [
        { l: 'Folio', f: 'folio' }, { l: 'Campaña', f: 'campana_id' }, { l: 'Nombre', f: 'nombre' },
        { l: 'Plantilla', f: 'plantilla' }, { l: 'Enviados', f: 'enviados', num: true },
        { l: 'Entregados', f: 'entregados', num: true }, { l: 'Leídos', f: 'leidos', num: true },
        { l: 'Respuestas', f: 'respuestas', num: true }, { l: 'Entrega %', f: 'tasa_entrega_pct', pct: true, num: true },
        { l: 'Respuesta %', f: 'tasa_respuesta_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.campanas_whatsapp, 'campanas_whatsapp', false)}`;
  },

  _pSms() {
    return `${this._roleBar()}${this._header('SMS Marketing', 'Mensajes flash · cupones · entrega · conversiones')}
      ${this._filters()}
      ${this._table('Campañas SMS', [
        { l: 'Folio', f: 'folio' }, { l: 'Campaña', f: 'campana_id' }, { l: 'Mensaje', f: 'mensaje' },
        { l: 'Enviados', f: 'enviados', num: true }, { l: 'Entregados', f: 'entregados', num: true },
        { l: 'Entrega %', f: 'tasa_entrega_pct', pct: true, num: true }, { l: 'Conversiones', f: 'conversiones', num: true },
        { l: 'Costo', f: 'costo', money: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.campanas_sms, 'campanas_sms', false)}`;
  },

  _pRedes() {
    return `${this._roleBar()}${this._header('Redes Sociales', 'Instagram · Facebook · TikTok · LinkedIn — alcance · engagement')}
      ${this._filters()}
      ${this._table('Métricas por Red', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Red', f: 'red', badge: true },
        { l: 'Seguidores', f: 'seguidores', num: true }, { l: 'Publicaciones', f: 'publicaciones', num: true },
        { l: 'Alcance', f: 'alcance', num: true }, { l: 'Engagement %', f: 'engagement_pct', pct: true, num: true },
        { l: 'Clics', f: 'clics', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.redes_sociales, 'redes_sociales', false)}`;
  },

  _pContenido() {
    return `${this._roleBar()}${this._header('Gestión de Contenido', 'Posts · videos · reels · blogs · calendario editorial')}
      ${this._filters()}
      ${this._table('Biblioteca de Contenido', [
        { l: 'ID', f: 'id' }, { l: 'Título', f: 'titulo' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Canal', f: 'canal', badge: true }, { l: 'Campaña', f: 'campana_id' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Autor', f: 'autor' }, { l: 'Engagement', f: 'engagement', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.contenido, 'contenido', false)}`;
  },

  _pLanding() {
    return `${this._roleBar()}${this._header('Landing Pages', 'Páginas de captura · visitas · conversiones · A/B testing')}
      ${this._filters()}
      ${this._table('Landing Pages', [
        { l: 'ID', f: 'id' }, { l: 'Slug', f: 'slug' }, { l: 'Título', f: 'titulo' },
        { l: 'Campaña', f: 'campana_id' }, { l: 'Visitas', f: 'visitas', num: true },
        { l: 'Conversiones', f: 'conversiones', num: true }, { l: 'Tasa Conv. %', f: 'tasa_conversion_pct', pct: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.landing_pages, 'landing_pages', false)}`;
  },

  _pLeadGen() {
    const tabs = ['Todos', 'Nuevos', 'Calificados', 'Convertidos'];
    const estMap = ['', 'nuevo', 'calificado', 'convertido'];
    const rows = estMap[this.tabIdx] ? MarketingData.data.leads.filter(l => l.estatus === estMap[this.tabIdx]) : MarketingData.data.leads;
    return `${this._roleBar()}${this._header('Generación de Leads', 'Leads vinculados a campana_id — sync CRM ComercialSync',
      `<button class="mk-btn mk-btn-primary" data-action="generar-lead">+ Generar Lead</button>`)}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Leads Marketing', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Email', f: 'email' },
        { l: 'Campaña', f: 'campana_id' }, { l: 'Canal', f: 'canal', badge: true },
        { l: 'Valor Est.', f: 'valor_estimado', money: true, num: true }, { l: 'Score', f: 'score', num: true },
        { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'leads')}`;
  },

  _pAutomatizacion() {
    return `${this._roleBar()}${this._header('Automatización', 'Workflows · triggers · nurturing · carrito abandonado')}
      ${this._filters()}
      ${this._table('Flujos Automatizados', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Trigger', f: 'trigger' },
        { l: 'Acciones', f: 'acciones' }, { l: 'Ejecuciones', f: 'ejecuciones', num: true },
        { l: 'Éxito %', f: 'tasa_exito_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.automatizaciones, 'automatizaciones', false)}`;
  },

  _pEventos() {
    const tabs = ['Todos', 'En Curso', 'Realizados', 'Programados'];
    const estMap = ['', 'en_curso', 'realizado', 'programado'];
    const rows = estMap[this.tabIdx] ? MarketingData.data.eventos.filter(e => e.estatus === estMap[this.tabIdx]) : MarketingData.data.eventos;
    return `${this._roleBar()}${this._header('Eventos y Activaciones', 'Activaciones BTL · asistencia · leads evento · ROI')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Eventos', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Ubicación', f: 'ubicacion' }, { l: 'Asist. Meta', f: 'asistentes_meta', num: true },
        { l: 'Asist. Real', f: 'asistentes_real', num: true }, { l: 'Leads', f: 'leads_evento', num: true },
        { l: 'Costo', f: 'costo', money: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'eventos', false)}`;
  },

  _pRrpp() {
    return `${this._roleBar()}${this._header('Relaciones Públicas', 'Notas de prensa · influencers · medios · sentimiento')}
      ${this._filters()}
      ${this._table('Gestión RRPP', [
        { l: 'ID', f: 'id' }, { l: 'Fecha', f: 'fecha' }, { l: 'Medio', f: 'medio' },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Título', f: 'titulo' },
        { l: 'Alcance', f: 'alcance', num: true }, { l: 'Sentimiento', f: 'sentimiento', badge: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.rrpp, 'rrpp', false)}`;
  },

  _pBranding() {
    return `${this._roleBar()}${this._header('Branding e Identidad', 'Logo · manual de marca · packaging · guías visuales')}
      ${this._filters()}
      ${this._table('Elementos de Marca', [
        { l: 'ID', f: 'id' }, { l: 'Elemento', f: 'elemento' }, { l: 'Versión', f: 'version' },
        { l: 'Colores', f: 'colores' }, { l: 'Tipografía', f: 'tipografia' },
        { l: 'Vigente', f: 'vigente', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.branding.map(b => ({ ...b, vigente: b.vigente })), 'branding', false)}`;
  },

  _pAudiencias() {
    return `${this._roleBar()}${this._header('Audiencias y Segmentos', 'B2C · B2B · lookalike · criterios de segmentación')}
      ${this._filters()}
      ${this._table('Segmentos', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Segmento', f: 'segmento', badge: true },
        { l: 'Tamaño', f: 'tamano', num: true }, { l: 'Criterios', f: 'criterios' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.audiencias, 'audiencias', false)}`;
  },

  _pPresupuesto() {
    return `${this._roleBar()}${this._header('Presupuesto Marketing', 'Asignado · ejecutado · comprometido · variación por periodo')}
      ${this._alerts()}${this._filters()}
      ${this._table('Control Presupuestal', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Partida', f: 'partida', badge: true },
        { l: 'Asignado', f: 'asignado', money: true, num: true }, { l: 'Ejecutado', f: 'ejecutado', money: true, num: true },
        { l: 'Comprometido', f: 'comprometido', money: true, num: true }, { l: 'Variación %', f: 'variacion_pct', pct: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.presupuesto, 'presupuesto', false)}
      <div class="mk-chart-grid">${this._chart('mk-chart-gasto', 'Ejecución Presupuestal')}</div>`;
  },

  _pProveedores() {
    return `${this._roleBar()}${this._header('Proveedores y Agencias', 'Agencias digitales · creativos · SMS · eventos')}
      ${this._filters()}
      ${this._table('Directorio de Proveedores', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Servicio', f: 'servicio' },
        { l: 'Contacto', f: 'contacto' }, { l: 'Calificación', f: 'calificacion', num: true },
        { l: 'Contratos', f: 'contratos', num: true }, { l: 'Monto Anual', f: 'monto_anual', money: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.proveedores, 'proveedores', false)}`;
  },

  _pEcommerce() {
    return `${this._roleBar()}${this._header('E-Commerce Marketing', 'App · delivery · web — visitas · pedidos · ticket · conversión')}
      ${this._filters()}
      ${this._table('Canales E-Commerce', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Canal', f: 'canal', badge: true },
        { l: 'Visitas', f: 'visitas', num: true }, { l: 'Pedidos', f: 'pedidos', num: true },
        { l: 'Ticket Prom.', f: 'ticket_promedio', money: true, num: true }, { l: 'Ingresos', f: 'ingresos', money: true, num: true },
        { l: 'Conv. %', f: 'tasa_conversion_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.ecommerce, 'ecommerce', false)}`;
  },

  _pJourney() {
    const j = MarketingData.data.journey;
    return `${this._roleBar()}${this._header('Customer Journey', 'Embudo visual Awareness → Advocacy con métricas por etapa')}
      <div class="mk-card"><div class="mk-card-head"><span>${j?.nombre || 'Customer Journey'}</span></div>
        <div class="mk-card-body">${this._journey()}</div></div>
      ${this._table('Detalle por Etapa', [
        { l: 'Etapa', f: 'label' }, { l: 'Descripción', f: 'descripcion' },
        { l: 'Contactos', f: 'contactos', num: true }, { l: 'Conv. Sig. %', f: 'conversion_pct', pct: true, num: true },
        { l: 'Tiempo (días)', f: 'tiempo_promedio_dias', num: true }
      ], j?.etapas || [], null, false)}
      <div class="mk-chart-grid">${this._chart('mk-chart-leads-est', 'Leads por Estatus')}${this._chart('mk-chart-leads', 'Leads por Periodo')}</div>`;
  },

  _pEncuestas() {
    return `${this._roleBar()}${this._header('Encuestas y NPS', 'Net Promoter Score · CSAT · satisfacción post-evento')}
      ${this._filters()}
      ${this._table('Encuestas', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Fecha', f: 'fecha' }, { l: 'Respuestas', f: 'respuestas', num: true },
        { l: 'NPS', f: 'nps', num: true }, { l: 'CSAT', f: 'csat', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.encuestas, 'encuestas', false)}`;
  },

  _pCompetencia() {
    return `${this._roleBar()}${this._header('Inteligencia Competitiva', 'Monitoreo competidores · share · precios · fortalezas')}
      ${this._filters()}
      ${this._table('Análisis Competitivo', [
        { l: 'ID', f: 'id' }, { l: 'Competidor', f: 'competidor' }, { l: 'Fortaleza', f: 'fortaleza' },
        { l: 'Debilidad', f: 'debilidad' }, { l: 'Share %', f: 'share_pct', num: true },
        { l: 'Precio Prom.', f: 'precio_promedio', money: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.competencia, 'competencia', false)}`;
  },

  _pKpis() {
    const k = MarketingData.getKpis();
    return `${this._roleBar()}${this._header('KPI e Indicadores', 'CPL · ROI · ROAS · conversión · NPS · email apertura')}
      ${this._kpis([
        { label: 'Leads', value: k.leads_total }, { label: 'Conversiones', value: k.conversiones, cls: 'ok' },
        { label: 'Tasa Conv.', value: MarketingData._pct(k.tasa_conversion) },
        { label: 'CPL', value: MarketingData._fmt(k.cpl), cls: k.cpl <= 500 ? 'ok' : 'warn' },
        { label: 'ROI', value: MarketingData._pct(k.roi), cls: k.roi >= 100 ? 'ok' : 'warn' },
        { label: 'ROAS', value: k.roas.toFixed(2) + 'x', cls: k.roas >= 3 ? 'ok' : 'warn' },
        { label: 'Gasto', value: MarketingData._fmt(k.gasto_total) },
        { label: 'Ingresos', value: MarketingData._fmt(k.ingreso_total), cls: 'ok' },
        { label: 'Email Apertura', value: MarketingData._pct(k.email_apertura) },
        { label: 'NPS', value: Math.round(k.nps), cls: 'ok' },
        { label: 'Presup. Ejecutado', value: MarketingData._pct(k.presupuesto_ejecutado_pct) }
      ])}
      <div class="mk-chart-grid">
        ${this._chart('mk-chart-kpi', 'KPIs Principales')}
        ${this._chart('mk-chart-leads', 'Leads Mensuales')}
        ${this._chart('mk-chart-gasto', 'Gasto vs Periodo')}
        ${this._chart('mk-chart-canal', 'Distribución por Canal')}
      </div>`;
  },

  _pBi() {
    const canal = MarketingData.getCampanasPorCanal();
    return `${this._roleBar()}${this._header('Business Intelligence', 'Dashboard ejecutivo · forecast · análisis multicanal · rentabilidad')}
      <div class="mk-chart-grid">
        ${this._chart('mk-chart-bi', 'Forecast Gasto e Ingresos')}
        ${this._chart('mk-chart-canal', 'Campañas por Canal')}
        ${this._chart('mk-chart-leads', 'Tendencia Leads')}
        ${this._chart('mk-chart-ingresos', 'Ingresos Campañas')}
      </div>
      ${this._table('Resumen por Canal', [{ l: 'Canal', f: 'canal', badge: true }, { l: 'Campañas', f: 'cantidad', num: true }], canal, null, false)}`;
  },

  _pIa() {
    return `${this._roleBar()}${this._header('IA y Optimización', 'Sugerencias automáticas · segmentación · timing de contenido')}
      ${this._alerts()}
      ${this._table('Sugerencias IA', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Título', f: 'titulo' },
        { l: 'Impacto', f: 'impacto', badge: true }, { l: 'Confianza %', f: 'confianza_pct', num: true },
        { l: 'Ahorro Est.', f: 'ahorro_estimado', money: true, num: true }, { l: 'ROI Proy. %', f: 'roi_proyectado', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.sugerencias_ia, 'sugerencias_ia', false)}`;
  },

  _pAutorizaciones() {
    return `${this._roleBar()}${this._header('Autorizaciones', 'Flujos multinivel — campañas · eventos · agencias')}
      ${this._filters()}
      ${this._table('Solicitudes', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Nivel', f: 'nivel', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MarketingData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'Campañas · leads · canales · ROI · journey · ejecutivos')}
      <div class="mk-card"><div class="mk-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Campañas Integrales', 'Leads y Conversión', 'Email Marketing', 'WhatsApp / SMS', 'Redes Sociales', 'Presupuesto', 'Customer Journey', 'KPI Marketing', 'Ejecutivo Growth'].map(r =>
          `<button class="mk-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="mk-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Bitácora · historial · trazabilidad campañas y leads CRM')}
      ${this._filters()}
      ${this._table('Bitácora de Cambios', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], MarketingData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], MarketingData.data.auditoria, 'auditoria', false)}`;
  },

  _pConfig() {
    const c = MarketingData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Objetivos CPL/ROI/ROAS · canales · integraciones CRM/Ads')}
      <div class="mk-card"><div class="mk-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'canales'].includes(k)).map(([k, v]) =>
          `<div class="mk-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--mk-border)"><span>${k.replace(/_/g, ' ')}</span><span>${typeof v === 'number' && k.includes('objetivo') ? (k.includes('pct') ? v + '%' : v) : v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--mk-primary)">Canales Activos</h4>
        <p style="font-size:13px">${(c.canales || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--mk-primary)">Integraciones ERP</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="mk-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="mk-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.MarketingModule = MarketingModule;