/**
 * CRM MODULE V18 — ERP Eben Ezer Aviation
 * Customer Relationship Management · 28 menús · Pipeline Kanban · ComercialSync
 */
const CrmModule = {
  route: 'crm', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', etapa: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {},

  _subId(r) { return r === 'crm' ? 'dashboard' : r.replace('crm-', ''); },
  isCrmRoute(r) { return r === 'crm' || (r && r.startsWith('crm-')); },

  render(route) {
    CrmData.init();
    this.route = route || 'crm';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="crm-module">
      <aside class="crm-sidebar">${this._nav()}</aside>
      <div class="crm-main" id="crm-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    CrmData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="crm-sidebar-header"><h2>🤝 CRM Comercial</h2><p>${CrmData.data?.meta?.empresa || 'El Sabor Norteño'} · V18</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="crm-nav-group"><div class="crm-nav-title">${gr}</div>
        ${items.map(s => `<a href="#crm${s.id === 'dashboard' ? '' : '-' + s.id}" class="crm-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = CrmData.CURRENT_USER;
    return `<div class="cr-role-bar"><span>Rol:</span><select id="cr-rol">${Object.entries(CrmData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--cr-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="cr-header"><div><h1>${t}</h1><p>${d}</p></div><div class="cr-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="cr-kpi-grid">${c.map(k => `<div class="cr-kpi ${k.cls || ''}"><div class="cr-kpi-label">${k.label}</div><div class="cr-kpi-value">${k.value}</div>${k.sub ? `<div class="cr-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },

  _badge(s) {
    const m = {
      activo: 'green', activa: 'green', vigente: 'green', aprobado: 'green', aprobada: 'green',
      convertido: 'green', ganada: 'green', ganado: 'green', completada: 'green', completado: 'green',
      cerrado: 'gray', cerrada: 'gray', finalizada: 'gray',
      nuevo: 'blue', abierta: 'blue', abierto: 'blue', enviada: 'blue', en_proceso: 'blue', programada: 'blue',
      calificado: 'violet', calificada: 'violet', borrador: 'yellow', pendiente: 'yellow',
      perdido: 'red', perdida: 'red', descartado: 'red', rechazada: 'red', alta: 'red', por_vencer: 'yellow'
    };
    return `<span class="cr-badge cr-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },

  _prog(pct) { const cls = pct >= 100 ? 'alert' : pct >= 90 ? 'warn' : 'ok'; return `<div class="cr-progress"><div class="cr-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = CrmData.data.meta.months;
    const etapas = ['Todos', ...CrmData.PIPELINE_STAGES.map(s => s.id)];
    return `<div class="cr-filters">
      <div class="cr-filter"><label>Buscar</label><input class="cr-fi" data-f="search" value="${f.search}"></div>
      <div class="cr-filter"><label>Periodo</label><select class="cr-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="cr-filter"><label>Estatus</label><select class="cr-fi" data-f="estatus">${['Todos','activo','activa','nuevo','calificado','convertido','abierta','ganada','perdida','pendiente','aprobado','cerrado','en_proceso','programada','enviada','borrador','vigente','por_vencer'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      <div class="cr-filter"><label>Etapa</label><select class="cr-fi" data-f="etapa">${etapas.map(s => `<option ${f.etapa === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = CrmData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = CrmData.paginate(filtered, this.page, this.pageSize);
    return `<div class="cr-card"><div class="cr-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--cr-muted)">${total} registros</span></div>
      <div class="cr-table-wrap"><table class="cr-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.dias_sin_actividad > 7 || r.prioridad === 'alta' ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = CrmData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = CrmData._pct(v);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--cr-primary);font-weight:600">${c.money ? CrmData._fmt(r[c.f]) : r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'leads' && r.estatus !== 'convertido' ? `<button class="cr-btn cr-btn-sm cr-btn-primary" data-act="convertir-lead" data-id="${r.id}">Convertir</button>` : ''}
        ${coll === 'oportunidades' && r.estatus === 'abierta' ? `<button class="cr-btn cr-btn-sm" data-act="avanzar-opp" data-id="${r.id}">Avanzar</button><button class="cr-btn cr-btn-sm cr-btn-primary" data-act="ganar-opp" data-id="${r.id}">Ganar</button>` : ''}
        ${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="cr-btn cr-btn-sm cr-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="cr-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="cr-btn cr-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="cr-btn cr-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="cr-chart-box"><h3>${title}</h3><div class="cr-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="cr-tabs">${labels.map((l, i) => `<div class="cr-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = CrmData.data.alertas || [];
    return a.length ? a.slice(0, 6).map(x => `<div class="cr-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _kanbanCard(o) {
    const next = CrmData._nextStage(o.etapa);
    const canAdvance = o.etapa !== next && o.estatus === 'abierta';
    return `<div class="cr-kanban-card" data-act="kanban-card" data-id="${o.id}" title="Clic para avanzar etapa">
      <div class="cr-kanban-card-title">${o.titulo || o.id}</div>
      <div class="cr-kanban-card-client">${o.cliente}</div>
      <div class="cr-kanban-card-val">${CrmData._fmt(o.valor)}</div>
      <div class="cr-kanban-card-foot">
        <span class="cr-kanban-card-prob">${o.probabilidad}% · ${o.vendedor?.split(' ').pop() || '—'}</span>
        ${canAdvance ? `<button class="cr-kanban-advance" data-act="kanban-advance" data-id="${o.id}" title="Avanzar a ${next}">→ ${next}</button>` : `<span class="cr-kanban-card-prob">Final</span>`}
      </div></div>`;
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), prospectos: () => this._pProspectos(), leads: () => this._pLeads(),
      clientes: () => this._pClientes(), oportunidades: () => this._pOportunidades(), pipeline: () => this._pPipeline(),
      agenda: () => this._pAgenda(), actividades: () => this._pActividades(), cotizaciones: () => this._pCotizaciones(),
      'campanas-mkt': () => this._pCampanas(), automatizacion: () => this._pAutomatizacion(), segmentacion: () => this._pSegmentacion(),
      contactos: () => this._pContactos(), atencion: () => this._pAtencion(), helpdesk: () => this._pHelpdesk(),
      postventa: () => this._pPostventa(), encuestas: () => this._pEncuestas(), fidelizacion: () => this._pFidelizacion(),
      redes: () => this._pRedes(), portal: () => this._pPortal(), documental: () => this._pDocumental(),
      kpis: () => this._pKpis(), bi: () => this._pBi(), ia: () => this._pIa(),
      autorizaciones: () => this._pAutorizaciones(), reportes: () => this._pReportes(), auditoria: () => this._pAuditoria(),
      config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.crm-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'crm' : 'crm-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => {
      if (['drill', 'kanban-card', 'kanban-advance'].includes(el.dataset.act)) e.preventDefault();
      if (el.dataset.act === 'kanban-advance') e.stopPropagation();
      this._action(el.dataset.act || el.dataset.action, el.dataset);
    });
    area.querySelectorAll('.cr-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.cr-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#cr-rol')?.addEventListener('change', e => { CrmData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + CrmData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('crm-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración CRM?')) { CrmData.reset(); this.render(this.route); } return; }
    if (act === 'nueva-actividad') return this._modalActividad();
    if (act === 'convertir-lead') { const r = CrmData.convertirLead(ds.id); Notifications?.toast?.(r.error || 'Lead convertido — sync Ventas/ComercialSync'); this._refresh(); }
    if (act === 'avanzar-opp' || act === 'kanban-card' || act === 'kanban-advance') {
      const r = CrmData.avanzarOportunidad(ds.id);
      Notifications?.toast?.(r.error || `Oportunidad avanzada → ${r.etapa}`);
      this._refresh();
    }
    if (act === 'ganar-opp') { const r = CrmData.ganarOportunidad(ds.id); Notifications?.toast?.(r.error || 'Oportunidad ganada — pedido sync Ventas'); this._refresh(); }
    if (act === 'aprobar-aut') { const r = CrmData.aprobarAutorizacion(ds.id); Notifications?.toast?.(r.error || 'Autorización aprobada'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalActividad() {
    const opps = CrmData.data.oportunidades.filter(o => o.estatus === 'abierta').slice(0, 15);
    const ov = document.createElement('div'); ov.className = 'cr-modal-overlay';
    ov.innerHTML = `<div class="cr-modal"><div class="cr-modal-head"><h2>Registrar Actividad</h2><button class="cr-btn cr-btn-sm" id="cx">✕</button></div>
      <div class="cr-modal-body">
        <div class="cr-form-group"><label>Tipo</label><select id="ma-tipo"><option>Llamada</option><option>Email</option><option>Visita</option><option>Demo</option><option>Seguimiento</option></select></div>
        <div class="cr-form-group"><label>Oportunidad</label><select id="ma-opp"><option value="">— Sin oportunidad —</option>${opps.map(o => `<option value="${o.id}">${o.id} — ${o.cliente}</option>`).join('')}</select></div>
        <div class="cr-form-group"><label>Asunto</label><input id="ma-asunto" placeholder="Descripción de la actividad"></div>
        <div class="cr-form-group"><label>Duración (min)</label><input type="number" id="ma-dur" value="30"></div>
      </div><div class="cr-modal-foot"><button class="cr-btn" id="cc">Cancelar</button><button class="cr-btn cr-btn-primary" id="cs">Registrar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const oppId = ov.querySelector('#ma-opp').value;
      const opp = oppId ? CrmData.data.oportunidades.find(o => o.id === oppId) : null;
      const r = CrmData.registrarActividad({
        tipo: ov.querySelector('#ma-tipo').value, oportunidad_id: oppId || null,
        cliente_id: opp?.cliente_id || null, asunto: ov.querySelector('#ma-asunto').value,
        duracion_min: parseFloat(ov.querySelector('#ma-dur').value) || 30, resultado: 'registrado'
      });
      Notifications?.toast?.(r.error || 'Actividad registrada'); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const tend = CrmData.getTendenciaPipeline();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const origen = CrmData.getLeadsPorOrigen();
    const etapas = CrmData.getPipelinePorEtapa();
    const k = CrmData.getKpis();
    const cfgs = {
      'cr-chart-pipeline': { type: 'line', labels: months, datasets: [
        { label: 'Pipeline', data: tend.map(c => c.pipeline), color: '#7c3aed' },
        { label: 'Ganado', data: tend.map(c => c.ganado), color: '#059669' }
      ]},
      'cr-chart-origen': { type: 'doughnut', labels: origen.map(e => e.origen), data: origen.map(e => e.cantidad), colors: ['#7c3aed', '#a78bfa', '#5b21b6', '#c4b5fd', '#8b5cf6', '#6d28d9', '#ddd6fe'] },
      'cr-chart-etapas': { type: 'bar', labels: etapas.map(e => e.label), data: etapas.map(e => e.valor), label: 'Valor por Etapa', color: '#7c3aed' },
      'cr-chart-kpi': { type: 'bar', labels: ['Conv.Leads', 'Win Rate', 'NPS', 'Ciclo Venta'], data: [k.conversion_leads, k.win_rate, k.nps_promedio * 10, k.ciclo_venta_dias], color: '#5b21b6' },
      'cr-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'Pipeline Real', data: tend.map(c => c.pipeline), color: '#7c3aed' },
        { label: 'Forecast', data: tend.map(c => Math.round(c.pipeline * 1.08)), color: '#a78bfa' },
        { label: 'Cerrado', data: tend.map(c => c.ganado), color: '#059669' }
      ]}
    };
    document.querySelectorAll('.cr-chart-canvas canvas').forEach(cv => {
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

  /* ── 28 PANELES ── */
  _pDashboard() {
    const k = CrmData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard CRM', 'Pipeline · leads · oportunidades · NPS — sync Ventas CLI-001+',
      `<button class="cr-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="cr-btn cr-btn-primary" data-action="nueva-actividad">+ Actividad</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Leads Mes', value: k.leads_mes, cls: 'ok' },
        { label: 'Conversión Leads', value: CrmData._pct(k.conversion_leads), cls: k.conversion_leads >= 20 ? 'ok' : 'warn' },
        { label: 'Pipeline Total', value: CrmData._fmt(k.pipeline_total) },
        { label: 'Pipeline Ponderado', value: CrmData._fmt(k.pipeline_ponderado) },
        { label: 'Oportunidades Abiertas', value: k.oportunidades_abiertas, cls: 'violet' },
        { label: 'Win Rate', value: CrmData._pct(k.win_rate), cls: k.win_rate >= 25 ? 'ok' : 'warn' },
        { label: 'Tickets Abiertos', value: k.ticket_abiertos, cls: k.ticket_abiertos ? 'warn' : 'ok' },
        { label: 'NPS Promedio', value: k.nps_promedio.toFixed(1), cls: k.nps_promedio >= 7 ? 'ok' : 'warn' },
        { label: 'Alertas', value: k.alertas_activas, cls: k.alertas_activas ? 'alert' : 'ok' }
      ])}
      <div class="cr-chart-grid">
        ${this._chart('cr-chart-pipeline', 'Tendencia Pipeline vs Ganado')}
        ${this._chart('cr-chart-origen', 'Leads por Origen')}
        ${this._chart('cr-chart-etapas', 'Valor por Etapa Pipeline')}
      </div>`;
  },

  _pProspectos() {
    return `${this._roleBar()}${this._header('Prospectos', 'Captación inicial · calificación · conversión a leads')}
      ${this._filters()}${this._table('Prospectos', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Nombre', f: 'nombre' }, { l: 'Empresa', f: 'empresa' },
        { l: 'Origen', f: 'origen', badge: true }, { l: 'Interés', f: 'interes' },
        { l: 'Valor Est.', f: 'valor_estimado', money: true, num: true }, { l: 'Vendedor', f: 'vendedor' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CrmData.data.prospectos, 'prospectos', false)}`;
  },

  _pLeads() {
    const tabs = ['Todos', 'Nuevos', 'Calificados', 'Convertidos'];
    const estMap = ['', 'nuevo', 'calificado', 'convertido'];
    const rows = estMap[this.tabIdx] ? CrmData.data.leads.filter(l => l.estatus === estMap[this.tabIdx]) : CrmData.data.leads;
    return `${this._roleBar()}${this._header('Leads', 'LEAD-* · calificación · conversión · sync ComercialSync',
      `<button class="cr-btn cr-btn-primary" data-action="nueva-actividad">+ Actividad</button>`)}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('Leads Comerciales', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Nombre', f: 'nombre' }, { l: 'Empresa', f: 'empresa' },
        { l: 'Origen', f: 'origen', badge: true }, { l: 'Valor Est.', f: 'valor_estimado', money: true, num: true },
        { l: 'Vendedor', f: 'vendedor' }, { l: 'Campaña', f: 'campana_id' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'leads')}`;
  },

  _pClientes() {
    return `${this._roleBar()}${this._header('Clientes', 'CLI-001+ · cuentas activas · valor anual · NPS — sync Ventas')}
      ${this._filters()}${this._table('Cartera de Clientes', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Nombre', f: 'nombre' }, { l: 'RFC', f: 'rfc' },
        { l: 'Contacto', f: 'contacto' }, { l: 'Segmento', f: 'segmento', badge: true },
        { l: 'Ciudad', f: 'ciudad' }, { l: 'Valor Anual', f: 'valor_anual', money: true, num: true },
        { l: 'NPS', f: 'nps', num: true }, { l: 'Lead Origen', f: 'lead_id' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CrmData.data.clientes, 'clientes', false)}`;
  },

  _pOportunidades() {
    const tabs = ['Todas', 'Abiertas', 'Ganadas', 'Perdidas'];
    const estMap = ['', 'abierta', 'ganada', 'perdida'];
    const rows = estMap[this.tabIdx] ? CrmData.data.oportunidades.filter(o => o.estatus === estMap[this.tabIdx]) : CrmData.data.oportunidades;
    return `${this._roleBar()}${this._header('Oportunidades', 'OPP-* · etapas pipeline · probabilidad · cierre esperado')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Oportunidades de Venta', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Cliente', f: 'cliente' }, { l: 'Título', f: 'titulo' },
        { l: 'Valor', f: 'valor', money: true, num: true }, { l: 'Etapa', f: 'etapa', badge: true },
        { l: 'Prob.', f: 'probabilidad', pct: true, num: true }, { l: 'Ponderado', f: 'valor_ponderado', money: true, num: true },
        { l: 'Vendedor', f: 'vendedor' }, { l: 'Cierre Esp.', f: 'cierre_esperado' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'oportunidades')}`;
  },

  _pPipeline() {
    const stages = CrmData.PIPELINE_STAGES;
    const k = CrmData.getKpis();
    const cols = stages.map(s => {
      const opps = CrmData.getOportunidadesPorEtapa(s.id);
      const valor = opps.reduce((sum, o) => sum + o.valor, 0);
      return `<div class="cr-kanban-col" data-etapa="${s.id}">
        <div class="cr-kanban-col-head">
          <h4>${s.label}</h4>
          <div class="cr-kanban-col-meta"><span>${opps.length} opps</span><span>${CrmData._fmt(valor)}</span></div>
        </div>
        <div class="cr-kanban-col-body">
          ${opps.length ? opps.map(o => this._kanbanCard(o)).join('') : '<div class="cr-kanban-empty">Sin oportunidades</div>'}
        </div></div>`;
    }).join('');

    return `${this._roleBar()}${this._header('Pipeline Comercial', 'Kanban 7 etapas — clic en tarjeta o → para avanzar etapa',
      `<button class="cr-btn cr-btn-primary" data-action="nueva-actividad">+ Actividad</button>`)}
      ${this._kpis([
        { label: 'Pipeline Total', value: CrmData._fmt(k.pipeline_total) },
        { label: 'Ponderado', value: CrmData._fmt(k.pipeline_ponderado) },
        { label: 'Abiertas', value: k.oportunidades_abiertas },
        { label: 'Win Rate', value: CrmData._pct(k.win_rate), cls: 'ok' }
      ])}
      <div class="cr-card"><div class="cr-card-head"><span>Tablero Kanban — Captación → Seguimiento</span>
        <span style="font-size:12px;color:var(--cr-muted)">Clic tarjeta = avanzar · ComercialSync al ganar</span></div>
        <div class="cr-card-body"><div class="cr-kanban">${cols}</div></div></div>
      <div class="cr-chart-grid">${this._chart('cr-chart-etapas', 'Distribución Valor por Etapa')}</div>`;
  },

  _pAgenda() {
    const tabs = ['Todas', 'Programadas', 'Completadas'];
    const estMap = ['', 'programada', 'completada'];
    const rows = estMap[this.tabIdx] ? CrmData.data.agenda.filter(a => a.estatus === estMap[this.tabIdx]) : CrmData.data.agenda;
    return `${this._roleBar()}${this._header('Agenda Comercial', 'Reuniones · demos · visitas · llamadas programadas')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Agenda', [
        { l: 'ID', f: 'id' }, { l: 'Título', f: 'titulo' }, { l: 'Fecha', f: 'fecha' }, { l: 'Hora', f: 'hora' },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Cliente', f: 'cliente_id' }, { l: 'Oportunidad', f: 'oportunidad_id' },
        { l: 'Vendedor', f: 'vendedor' }, { l: 'Ubicación', f: 'ubicacion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'agenda', false)}`;
  },

  _pActividades() {
    return `${this._roleBar()}${this._header('Actividades', 'Llamadas · emails · visitas · seguimientos — registrarActividad()',
      `<button class="cr-btn cr-btn-primary" data-action="nueva-actividad">+ Nueva Actividad</button>`)}
      ${this._filters()}${this._table('Historial de Actividades', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Asunto', f: 'asunto' },
        { l: 'Oportunidad', f: 'oportunidad_id' }, { l: 'Cliente', f: 'cliente_id' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Duración min', f: 'duracion_min', num: true },
        { l: 'Vendedor', f: 'vendedor' }, { l: 'Resultado', f: 'resultado', badge: true }
      ], CrmData.data.actividades, 'actividades', false)}`;
  },

  _pCotizaciones() {
    const tabs = ['Todas', 'Borrador', 'Enviadas', 'Aceptadas'];
    const estMap = ['', 'borrador', 'enviada', 'aceptada'];
    const rows = estMap[this.tabIdx] ? CrmData.data.cotizaciones.filter(c => c.estatus === estMap[this.tabIdx]) : CrmData.data.cotizaciones;
    return `${this._roleBar()}${this._header('Cotizaciones', 'Propuestas comerciales · vigencia · aprobaciones')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Cotizaciones', [
        { l: 'Folio', f: 'folio', drill: true }, { l: 'Cliente', f: 'cliente' }, { l: 'Oportunidad', f: 'oportunidad_id' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Subtotal', f: 'subtotal', money: true, num: true },
        { l: 'IVA', f: 'iva', money: true, num: true }, { l: 'Total', f: 'total', money: true, num: true },
        { l: 'Vigencia', f: 'vigencia' }, { l: 'Vendedor', f: 'vendedor' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'cotizaciones', false)}`;
  },

  _pCampanas() {
    return `${this._roleBar()}${this._header('Campañas Marketing', 'CAMP-* · leads generados · conversión · sync Marketing')}
      ${this._filters()}${this._table('Campañas', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Nombre', f: 'nombre' }, { l: 'Canal', f: 'canal', badge: true },
        { l: 'Inicio', f: 'fecha_inicio' }, { l: 'Fin', f: 'fecha_fin' },
        { l: 'Presupuesto', f: 'presupuesto', money: true, num: true }, { l: 'Leads', f: 'leads_generados', num: true },
        { l: 'Conv. %', f: 'conversion_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CrmData.data.campanas_mkt, 'campanas_mkt', false)}`;
  },

  _pAutomatizacion() {
    return `${this._roleBar()}${this._header('Automatización', 'Flujos automáticos · triggers · acciones comerciales')}
      ${this._table('Reglas de Automatización', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Trigger', f: 'trigger', badge: true },
        { l: 'Acción', f: 'accion' }, { l: 'Ejecuciones', f: 'ejecuciones', num: true },
        { l: 'Activa', f: 'activa', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CrmData.data.automatizacion.map(a => ({ ...a, activa: a.activa })), null, false)}`;
  },

  _pSegmentacion() {
    return `${this._roleBar()}${this._header('Segmentación', 'Corporativo · Hotelería · Eventos · VIP · análisis de cartera')}
      ${this._table('Segmentos de Clientes', [
        { l: 'ID', f: 'id' }, { l: 'Segmento', f: 'nombre', badge: true }, { l: 'Criterio', f: 'criterio' },
        { l: 'Clientes', f: 'clientes_count', num: true }, { l: 'Pipeline', f: 'valor_pipeline', money: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], CrmData.data.segmentacion, null, false)}
      <div class="cr-chart-grid">${this._chart('cr-chart-origen', 'Leads por Origen')}</div>`;
  },

  _pContactos() {
    return `${this._roleBar()}${this._header('Contactos', 'Directorio de contactos por cuenta · principal y secundarios')}
      ${this._filters()}${this._table('Contactos', [
        { l: 'ID', f: 'id' }, { l: 'Cliente', f: 'cliente_id' }, { l: 'Nombre', f: 'nombre' },
        { l: 'Email', f: 'email' }, { l: 'Teléfono', f: 'telefono' }, { l: 'Puesto', f: 'puesto' },
        { l: 'Principal', f: 'principal', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CrmData.data.contactos.map(c => ({ ...c, principal: c.principal })), 'contactos', false)}`;
  },

  _pAtencion() {
    return `${this._roleBar()}${this._header('Atención al Cliente', 'Canales · tiempos de respuesta · satisfacción')}
      ${this._alerts()}${this._filters()}
      ${this._table('Registro de Atención', [
        { l: 'ID', f: 'id' }, { l: 'Ticket', f: 'ticket_id' }, { l: 'Cliente', f: 'cliente_id' },
        { l: 'Canal', f: 'canal', badge: true }, { l: 'Resp. min', f: 'tiempo_resp_min', num: true },
        { l: 'Satisfacción', f: 'satisfaccion', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CrmData.data.atencion, 'atencion', false)}`;
  },

  _pHelpdesk() {
    const tabs = ['Todos', 'Abiertos', 'En Proceso', 'Cerrados'];
    const estMap = ['', 'abierto', 'en_proceso', 'cerrado'];
    const rows = estMap[this.tabIdx] ? CrmData.data.tickets.filter(t => t.estatus === estMap[this.tabIdx]) : CrmData.data.tickets;
    return `${this._roleBar()}${this._header('Helpdesk / Tickets', 'TKT-* · SLA · prioridades · escalamiento KAM')}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('Tickets de Soporte', [
        { l: 'Folio', f: 'folio', drill: true }, { l: 'Cliente', f: 'cliente' }, { l: 'Asunto', f: 'asunto' },
        { l: 'Prioridad', f: 'prioridad', badge: true }, { l: 'Fecha', f: 'fecha' },
        { l: 'SLA hrs', f: 'sla_hrs', num: true }, { l: 'Resp. min', f: 'tiempo_resp_min', num: true },
        { l: 'SLA OK', f: 'sla_cumplido', bool: true }, { l: 'Agente', f: 'agente' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows.map(t => ({ ...t, sla_cumplido: t.sla_cumplido })), 'tickets', false)}`;
  },

  _pPostventa() {
    return `${this._roleBar()}${this._header('Postventa', 'Seguimiento post-cierre · satisfacción · renovación')}
      ${this._filters()}${this._table('Seguimiento Postventa', [
        { l: 'ID', f: 'id' }, { l: 'Cliente', f: 'cliente' }, { l: 'Oportunidad', f: 'oportunidad_id' },
        { l: 'Entrega', f: 'fecha_entrega' }, { l: 'Seguimiento días', f: 'seguimiento_dias', num: true },
        { l: 'Satisfacción', f: 'satisfaccion', num: true }, { l: 'Renovación %', f: 'renovacion_prob', pct: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], CrmData.data.postventa, 'postventa', false)}`;
  },

  _pEncuestas() {
    const tabs = ['Todas', 'NPS', 'CSAT'];
    const tipoMap = ['', 'NPS', 'CSAT'];
    const rows = tipoMap[this.tabIdx] ? CrmData.data.encuestas.filter(e => e.tipo === tipoMap[this.tabIdx]) : CrmData.data.encuestas;
    return `${this._roleBar()}${this._header('Encuestas NPS/CSAT', 'Satisfacción del cliente · feedback · mejora continua')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Encuestas', [
        { l: 'ID', f: 'id' }, { l: 'Cliente', f: 'cliente' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Fecha', f: 'fecha' }, { l: 'Puntaje', f: 'puntaje', num: true }, { l: 'Comentario', f: 'comentario' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'encuestas', false)}`;
  },

  _pFidelizacion() {
    return `${this._roleBar()}${this._header('Fidelización', 'Sakura Club · niveles · puntos · beneficios')}
      ${this._table('Programa Sakura Club', [
        { l: 'ID', f: 'id' }, { l: 'Programa', f: 'programa' }, { l: 'Nivel', f: 'nivel', badge: true },
        { l: 'Puntos', f: 'puntos', num: true }, { l: 'Clientes', f: 'clientes', num: true },
        { l: 'Beneficio', f: 'beneficio' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CrmData.data.fidelizacion, null, false)}`;
  },

  _pRedes() {
    return `${this._roleBar()}${this._header('Redes Sociales', 'Facebook · Instagram · LinkedIn · TikTok — leads y engagement')}
      ${this._table('Presencia Digital', [
        { l: 'ID', f: 'id' }, { l: 'Red', f: 'red', badge: true }, { l: 'Seguidores', f: 'seguidores', num: true },
        { l: 'Engagement %', f: 'engagement_pct', pct: true, num: true }, { l: 'Publicaciones/mes', f: 'publicaciones_mes', num: true },
        { l: 'Leads/mes', f: 'leads_mes', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CrmData.data.redes, null, false)}`;
  },

  _pPortal() {
    return `${this._roleBar()}${this._header('Portal del Cliente', 'Autoservicio · cotizaciones · pedidos · facturas')}
      ${this._table('Accesos Portal', [
        { l: 'ID', f: 'id' }, { l: 'Cliente', f: 'cliente_id' }, { l: 'Sección', f: 'seccion', badge: true },
        { l: 'Accesos/mes', f: 'accesos_mes', num: true }, { l: 'Último acceso', f: 'ultimo_acceso' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], CrmData.data.portal, null, false)}`;
  },

  _pDocumental() {
    return `${this._roleBar()}${this._header('Control Documental', 'Contratos · NDA · propuestas · cartas intent')}
      ${this._alerts()}${this._filters()}
      ${this._table('Documentos CRM', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Folio', f: 'folio' },
        { l: 'Cliente', f: 'cliente_id' }, { l: 'Oportunidad', f: 'oportunidad_id' },
        { l: 'Vigencia', f: 'vigencia' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CrmData.data.documental, 'documental', false)}`;
  },

  _pKpis() {
    const k = CrmData.getKpis();
    return `${this._roleBar()}${this._header('KPI e Indicadores', 'Conversión · pipeline · win rate · NPS · ciclo de venta')}
      ${this._kpis([
        { label: 'Leads Mes', value: k.leads_mes }, { label: 'Conversión', value: CrmData._pct(k.conversion_leads), cls: 'ok' },
        { label: 'Pipeline', value: CrmData._fmt(k.pipeline_total) }, { label: 'Ponderado', value: CrmData._fmt(k.pipeline_ponderado) },
        { label: 'Win Rate', value: CrmData._pct(k.win_rate) }, { label: 'Valor Ganado', value: CrmData._fmt(k.valor_ganado), cls: 'ok' },
        { label: 'NPS', value: k.nps_promedio.toFixed(1) }, { label: 'Ciclo Venta', value: k.ciclo_venta_dias + ' días' },
        { label: 'Clientes Activos', value: k.clientes_activos }, { label: 'Tickets', value: k.ticket_abiertos, cls: k.ticket_abiertos ? 'warn' : 'ok' }
      ])}
      <div class="cr-chart-grid">
        ${this._chart('cr-chart-kpi', 'Dashboard KPI CRM')}
        ${this._chart('cr-chart-pipeline', 'Tendencia Pipeline')}
        ${this._chart('cr-chart-etapas', 'Valor por Etapa')}
        ${this._chart('cr-chart-origen', 'Leads por Origen')}
      </div>`;
  },

  _pBi() {
    const etapas = CrmData.getPipelinePorEtapa();
    return `${this._roleBar()}${this._header('Business Intelligence', 'Forecast comercial · análisis pipeline · tendencias')}
      <div class="cr-chart-grid">
        ${this._chart('cr-chart-bi', 'Forecast Pipeline y Cierre')}
        ${this._chart('cr-chart-etapas', 'Distribución por Etapa')}
        ${this._chart('cr-chart-origen', 'Origen de Leads')}
        ${this._chart('cr-chart-pipeline', 'Tendencia 12 Meses')}
      </div>
      ${this._table('Resumen Pipeline por Etapa', [
        { l: 'Etapa', f: 'label', badge: true }, { l: 'Cantidad', f: 'cantidad', num: true }, { l: 'Valor', f: 'valor', money: true, num: true }
      ], etapas, null, false)}`;
  },

  _pIa() {
    const insights = CrmData.data.ia_insights;
    return `${this._roleBar()}${this._header('IA Comercial', 'Predicciones · riesgo churn · upsell · recomendaciones')}
      ${insights.map(i => `<div class="cr-ia-card"><strong>${i.tipo}</strong> — ${i.referencia}<br>${i.mensaje}
        <div class="cr-ia-conf">Confianza: ${(i.confianza * 100).toFixed(0)}%</div></div>`).join('')}
      ${this._table('Insights IA', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Mensaje', f: 'mensaje' }, { l: 'Confianza', f: 'confianza', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], insights, null, false)}`;
  },

  _pAutorizaciones() {
    return `${this._roleBar()}${this._header('Autorizaciones', 'Descuentos · cotizaciones mayores · crédito clientes nuevos')}
      ${this._filters()}${this._table('Solicitudes de Autorización', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Nivel', f: 'nivel', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CrmData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'Leads · pipeline · oportunidades · NPS · ejecutivo comercial')}
      <div class="cr-card"><div class="cr-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Pipeline Comercial', 'Leads por Periodo', 'Conversión y Win Rate', 'Cotizaciones', 'NPS/CSAT', 'Helpdesk SLA', 'Campañas MKT', 'Ejecutivo CRM', 'Forecast BI'].map(r =>
          `<button class="cr-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="cr-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Bitácora · trazabilidad · compliance comercial')}
      ${this._filters()}
      ${this._table('Bitácora de Cambios', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], CrmData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], CrmData.data.auditoria, 'auditoria', false)}`;
  },

  _pConfig() {
    const c = CrmData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Pipeline · metas · SLA · integraciones Ventas/Marketing/ComercialSync')}
      <div class="cr-card"><div class="cr-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'etapas_pipeline'].includes(k)).map(([k, v]) =>
          `<div class="cr-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--cr-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--cr-primary)">Etapas Pipeline</h4>
        <p style="font-size:13px">${(c.etapas_pipeline || []).join(' → ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--cr-primary)">Integraciones ERP</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="cr-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="cr-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.CrmModule = CrmModule;