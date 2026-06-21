/**
 * COMPLIANCE MODULE V20 — ERP Eben Ezer Aviation
 * Cumplimiento Regulatorio México · 27 menús · SAT · LFPDPPP · NOM · Ética · GrcSync
 */
const ComplianceModule = {
  route: 'compliance', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', marco: 'Todos', area: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {},

  _subId(r) { return r === 'compliance' ? 'dashboard' : r.replace('compliance-', ''); },
  isComplianceRoute(r) { return r === 'compliance' || (r && r.startsWith('compliance-')); },

  render(route) {
    ComplianceData.init();
    this.route = route || 'compliance';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="compliance-module">
      <aside class="compliance-sidebar">${this._nav()}</aside>
      <div class="compliance-main" id="compliance-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    ComplianceData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="compliance-sidebar-header"><h2>🛡️ Compliance México</h2><p>${ComplianceData.data?.meta?.empresa || 'El Sabor Norteño'} · V20</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="compliance-nav-group"><div class="compliance-nav-title">${gr}</div>
        ${items.map(s => `<a href="#compliance${s.id === 'dashboard' ? '' : '-' + s.id}" class="compliance-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = ComplianceData.CURRENT_USER;
    return `<div class="cp-role-bar"><span>Rol:</span><select id="cp-rol">${Object.entries(ComplianceData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--cp-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="cp-header"><div><h1>${t}</h1><p>${d}</p></div><div class="cp-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="cp-kpi-grid">${c.map(k => `<div class="cp-kpi ${k.cls || ''}"><div class="cp-kpi-label">${k.label}</div><div class="cp-kpi-value">${k.value}</div>${k.sub ? `<div class="cp-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },

  _badge(s) {
    const m = {
      vigente: 'green', cumplida: 'green', cumplido: 'green', cerrada: 'green', cerrado: 'green', al_dia: 'green', aprobado: 'green', aprobada: 'green', publicado: 'green', activo: 'green', normal: 'green',
      pendiente: 'yellow', revision: 'yellow', en_proceso: 'blue', programada: 'blue', programado: 'blue', investigacion: 'blue', monitoreo: 'blue', alerta: 'yellow', atencion: 'yellow',
      abierta: 'red', abierto: 'red', vencida: 'red', critico: 'red', alta: 'red', cancelado: 'gray', borrador: 'gray', por_vencer: 'yellow'
    };
    return `<span class="cp-badge cp-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },

  _prog(pct) { const cls = pct >= 90 ? 'ok' : pct >= 75 ? 'warn' : 'alert'; return `<div class="cp-progress"><div class="cp-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _heatmap() {
    const areas = ComplianceData.getHeatmapPorArea();
    return `<div class="cp-card"><div class="cp-card-head"><span>Heatmap de Cumplimiento por Área</span><span style="font-size:12px;color:var(--cp-muted)">SAT · LFPDPPP · NOM · Ética · Procesos</span></div>
      <div class="cp-card-body"><div class="cp-heatmap-grid">
        ${areas.map(a => `<div class="cp-heatmap-cell ${a.nivel}" title="${a.obligaciones} obligaciones · ${a.riesgos} riesgos · ${a.ncs} NC abiertas">
          <div class="cp-heatmap-area">${a.area}</div>
          <div class="cp-heatmap-score">${a.score}%</div>
          <div class="cp-heatmap-meta">${a.cumplidas}/${a.obligaciones} obl. · ${a.riesgos} riesgos</div>
        </div>`).join('')}
      </div></div></div>`;
  },

  _filters(ex = '') {
    const f = this.filters, months = ComplianceData.data.meta.months;
    const marcos = ['Todos', ...ComplianceData.MARCOS_MX.map(m => m.id)];
    const areas = ['Todos', ...ComplianceData.COMPLIANCE_AREAS];
    return `<div class="cp-filters">
      <div class="cp-filter"><label>Buscar</label><input class="cp-fi" data-f="search" value="${f.search}"></div>
      <div class="cp-filter"><label>Periodo</label><select class="cp-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="cp-filter"><label>Marco</label><select class="cp-fi" data-f="marco">${marcos.map(s => `<option ${f.marco === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      <div class="cp-filter"><label>Área</label><select class="cp-fi" data-f="area">${areas.map(s => `<option ${f.area === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      <div class="cp-filter"><label>Estatus</label><select class="cp-fi" data-f="estatus">${['Todos','vigente','cumplida','pendiente','abierta','abierto','cerrada','cerrado','en_proceso','programada','activo','vencida','al_dia','alerta','aprobado','publicado','revision'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = ComplianceData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = ComplianceData.paginate(filtered, this.page, this.pageSize);
    return `<div class="cp-card"><div class="cp-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--cp-muted)">${total} registros</span></div>
      <div class="cp-table-wrap"><table class="cp-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.severidad === 'alta' || r.estatus === 'vencida' || r.nivel >= 12 ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = ComplianceData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = ComplianceData._pct(v);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--cp-primary);font-weight:600">${r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'evaluaciones' ? `<button class="cp-btn cp-btn-sm cp-btn-primary" data-act="evaluar" data-id="${r.marco_id}">Evaluar</button>` : ''}
        ${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="cp-btn cp-btn-sm cp-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="cp-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="cp-btn cp-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="cp-btn cp-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="cp-chart-box"><h3>${title}</h3><div class="cp-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="cp-tabs">${labels.map((l, i) => `<div class="cp-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = ComplianceData.data.alertas || [];
    return a.length ? a.slice(0, 6).map(x => `<div class="cp-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), cms: () => this._pCms(), marco: () => this._pMarco(),
      obligaciones: () => this._pObligaciones(), evaluacion: () => this._pEvaluacion(), riesgos: () => this._pRiesgos(),
      auditorias: () => this._pAuditorias(), 'no-conformidades': () => this._pNoConformidades(), capa: () => this._pCapa(),
      documental: () => this._pDocumental(), etica: () => this._pEtica(), anticorrupcion: () => this._pAnticorrupcion(),
      privacidad: () => this._pPrivacidad(), fiscal: () => this._pFiscal(), laboral: () => this._pLaboral(),
      compras: () => this._pCompras(), ventas: () => this._pVentas(), monitoreo: () => this._pMonitoreo(),
      incidentes: () => this._pIncidentes(), formacion: () => this._pFormacion(), kpis: () => this._pKpis(),
      bi: () => this._pBi(), ia: () => this._pIa(), reportes: () => this._pReportes(),
      auditoria: () => this._pAuditoria(), autorizaciones: () => this._pAutorizaciones(), config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.compliance-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'compliance' : 'compliance-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.cp-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.cp-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#cp-rol')?.addEventListener('change', e => { ComplianceData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + ComplianceData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('compliance-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración Compliance?')) { ComplianceData.reset(); this.render(this.route); } return; }
    if (act === 'nuevo-incidente') return this._modalIncidente();
    if (act === 'evaluar') { const r = ComplianceData.evaluarCumplimiento(ds.id); Notifications?.toast?.(r.error || `Evaluación ${ds.id}: ${r.puntaje}%`); this._refresh(); }
    if (act === 'aprobar-aut') { const r = ComplianceData.aprobarAutorizacion(ds.id); Notifications?.toast?.(r.error || 'Autorización aprobada'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalIncidente() {
    const marcos = ComplianceData.MARCOS_MX;
    const areas = ComplianceData.COMPLIANCE_AREAS;
    const ov = document.createElement('div'); ov.className = 'cp-modal-overlay';
    ov.innerHTML = `<div class="cp-modal"><div class="cp-modal-head"><h2>Registrar Incidente Compliance</h2><button class="cp-btn cp-btn-sm" id="cx">✕</button></div>
      <div class="cp-modal-body">
        <div class="cp-form-group"><label>Tipo</label><select id="mi-tipo"><option>Fiscal</option><option>Privacidad</option><option>Laboral</option><option>Ética</option><option>Anticorrupción</option><option>Operativo</option></select></div>
        <div class="cp-form-group"><label>Área</label><select id="mi-area">${areas.map(a => `<option>${a}</option>`).join('')}</select></div>
        <div class="cp-form-group"><label>Marco</label><select id="mi-marco">${marcos.map(m => `<option value="${m.id}">${m.label}</option>`).join('')}</select></div>
        <div class="cp-form-group"><label>Severidad</label><select id="mi-sev"><option>media</option><option>alta</option><option>baja</option></select></div>
        <div class="cp-form-group"><label>Descripción</label><textarea id="mi-desc" rows="3" placeholder="Descripción del incidente regulatorio"></textarea></div>
        <div class="cp-form-group"><label><input type="checkbox" id="mi-riesgo"> Crear riesgo en GrcSync</label></div>
        <p style="font-size:12px;color:var(--cp-muted)">Sincroniza vía GrcSync.onIncidenteCompliance()</p>
      </div><div class="cp-modal-foot"><button class="cp-btn" id="cc">Cancelar</button><button class="cp-btn cp-btn-primary" id="cs">Registrar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = ComplianceData.registrarIncidente({
        tipo: ov.querySelector('#mi-tipo').value, area: ov.querySelector('#mi-area').value,
        marco: ov.querySelector('#mi-marco').value, severidad: ov.querySelector('#mi-sev').value,
        descripcion: ov.querySelector('#mi-desc').value, riesgo: ov.querySelector('#mi-riesgo').checked
      });
      Notifications?.toast?.(r.error || `Incidente ${r.id} registrado — GrcSync activo`); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const heat = ComplianceData.getHeatmapPorArea();
    const tend = ComplianceData.getTendenciaCumplimiento();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const marcos = ComplianceData.getCumplimientoPorMarco();
    const k = ComplianceData.getKpis();
    const heatColors = heat.map(h => h.nivel === 'verde' ? '#059669' : h.nivel === 'azul' ? '#2563eb' : h.nivel === 'amarillo' ? '#d97706' : '#dc2626');
    const cfgs = {
      'cp-chart-heatmap': { type: 'bar', labels: heat.map(h => h.area), data: heat.map(h => h.score), label: 'Cumplimiento %', colors: heatColors, color: '#4f46e5' },
      'cp-chart-tendencia': { type: 'line', labels: months, datasets: [
        { label: 'Cumplimiento %', data: tend.map(c => c.cumplimiento), color: '#4f46e5' },
        { label: 'Incidentes', data: tend.map(c => c.incidentes * 10), color: '#dc2626' }
      ]},
      'cp-chart-marcos': { type: 'doughnut', labels: marcos.map(e => e.marco), data: marcos.map(e => e.valor), colors: ['#4f46e5', '#6366f1', '#818cf8', '#a5b4fc', '#3730a3', '#312e81', '#4338ca', '#6d28d9', '#7c3aed'] },
      'cp-chart-kpi': { type: 'bar', labels: ['Global', 'SAT', 'LFPDPPP', 'Laboral', 'Ética'], data: [k.cumplimiento_global, k.score_sat, k.score_lfpdppp, k.score_laboral, k.score_etica], color: '#3730a3' },
      'cp-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'Cumplimiento Real', data: tend.map(c => c.cumplimiento), color: '#4f46e5' },
        { label: 'Meta 95%', data: tend.map(() => 95), color: '#818cf8' },
        { label: 'Incidentes', data: tend.map(c => c.incidentes * 15), color: '#dc2626' }
      ]},
      'cp-chart-riesgos': { type: 'bar', labels: ComplianceData.data.riesgos_compliance.map(r => r.codigo), data: ComplianceData.data.riesgos_compliance.map(r => r.nivel), label: 'Nivel Riesgo', color: '#dc2626' }
    };
    document.querySelectorAll('.cp-chart-canvas canvas').forEach(cv => {
      const c = cfgs[cv.id]; if (!c) return;
      const ctx = cv.getContext('2d');
      if (c.type === 'doughnut') {
        this._chartInst[cv.id] = new Chart(ctx, { type: 'doughnut', data: { labels: c.labels, datasets: [{ data: c.data, backgroundColor: c.colors }] }, options: { responsive: true, maintainAspectRatio: false } });
      } else if (c.datasets) {
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type || 'line', data: { labels: c.labels, datasets: c.datasets.map(ds => ({ label: ds.label, data: ds.data, borderColor: ds.color, backgroundColor: c.type === 'bar' ? ds.color + '99' : 'transparent', fill: false, tension: 0.3 })) }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } } });
      } else {
        const bg = c.colors || (c.type === 'bar' ? c.color + '99' : 'transparent');
        const bgArr = Array.isArray(c.colors) ? c.colors : c.type === 'bar' ? c.data.map(() => c.color + '99') : bg;
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type, data: { labels: c.labels, datasets: [{ label: c.label, data: c.data, borderColor: Array.isArray(c.colors) ? c.colors : c.color, backgroundColor: bgArr, tension: 0.3 }] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: cv.id === 'cp-chart-heatmap' ? 100 : undefined } } } });
      }
    });
  },

  /* ── 27 PANELES ── */
  _pDashboard() {
    const k = ComplianceData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard Compliance', 'SAT · LFPDPPP · NOM Laboral · Código Ética — heatmap por área · GrcSync',
      `<button class="cp-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="cp-btn cp-btn-primary" data-action="nuevo-incidente">+ Incidente</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Cumplimiento Global', value: ComplianceData._pct(k.cumplimiento_global), cls: k.cumplimiento_global >= 90 ? 'ok' : 'warn' },
        { label: 'SAT Fiscal', value: ComplianceData._pct(k.score_sat), cls: k.score_sat >= 90 ? 'ok' : 'warn' },
        { label: 'LFPDPPP', value: ComplianceData._pct(k.score_lfpdppp), cls: k.score_lfpdppp >= 85 ? 'ok' : 'alert' },
        { label: 'Laboral NOM', value: ComplianceData._pct(k.score_laboral), cls: 'ok' },
        { label: 'Código Ética', value: ComplianceData._pct(k.score_etica) },
        { label: 'Obligaciones Pend.', value: k.obligaciones_pendientes, cls: k.obligaciones_pendientes ? 'warn' : 'ok' },
        { label: 'NC Abiertas', value: k.nc_abiertas, cls: k.nc_abiertas ? 'alert' : 'ok' },
        { label: 'Incidentes Abiertos', value: k.incidentes_abiertos, cls: k.incidentes_abiertos ? 'warn' : 'ok' },
        { label: 'Riesgos Altos', value: k.riesgos_altos, cls: k.riesgos_altos ? 'alert' : 'ok' },
        { label: 'Alertas', value: k.alertas_activas, cls: k.alertas_activas ? 'warn' : 'ok' }
      ])}
      ${this._heatmap()}
      <div class="cp-chart-grid">
        ${this._chart('cp-chart-heatmap', 'Cumplimiento por Área (Barras)')}
        ${this._chart('cp-chart-tendencia', 'Tendencia Cumplimiento vs Incidentes')}
        ${this._chart('cp-chart-marcos', 'Cumplimiento por Marco Regulatorio')}
      </div>`;
  },

  _pCms() {
    return `${this._roleBar()}${this._header('CMS Normativo', 'Políticas · avisos · guías · procedimientos compliance')}
      ${this._filters()}${this._table('Contenido Normativo', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Título', f: 'titulo' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Marco', f: 'marco', badge: true }, { l: 'Versión', f: 'version' }, { l: 'Publicación', f: 'fecha_publicacion' },
        { l: 'Vistas', f: 'vistas', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.cms_contenidos, 'cms_contenidos', false)}`;
  },

  _pMarco() {
    const marcos = ComplianceData.data.marco_regulatorio;
    return `${this._roleBar()}${this._header('Marco Regulatorio', 'SAT · LFPDPPP · NOM-STPS · LFT · Código Ética · Anticorrupción')}
      ${this._kpis(marcos.slice(0, 4).map(m => ({ label: m.codigo, value: ComplianceData._pct(m.cumplimiento_pct), cls: m.cumplimiento_pct >= 90 ? 'ok' : 'warn' })))}
      <div class="cp-card"><div class="cp-card-body">
        ${marcos.map(m => `<div class="cp-marco-card ${m.criticidad === 'alta' ? 'alta' : ''}"><h4>${m.nombre} (${m.codigo})</h4>
          <p>${m.norma} · ${m.autoridad} · Área: ${m.area}</p>
          <div style="margin-top:8px">${this._prog(m.cumplimiento_pct)} ${m.obligaciones_cumplidas}/${m.obligaciones_total} obligaciones</div></div>`).join('')}
      </div></div>
      ${this._table('Marcos Regulatorios', [
        { l: 'ID', f: 'id' }, { l: 'Código', f: 'codigo', badge: true }, { l: 'Nombre', f: 'nombre' },
        { l: 'Área', f: 'area', badge: true }, { l: 'Autoridad', f: 'autoridad' }, { l: 'Criticidad', f: 'criticidad', badge: true },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true, num: true }, { l: 'Vigencia', f: 'vigencia' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], marcos, 'marco_regulatorio', false)}`;
  },

  _pObligaciones() {
    const tabs = ['Todas', 'Cumplidas', 'Pendientes'];
    const estMap = ['', 'cumplida', 'pendiente'];
    const rows = estMap[this.tabIdx] ? ComplianceData.data.obligaciones.filter(o => o.estatus === estMap[this.tabIdx]) : ComplianceData.data.obligaciones;
    return `${this._roleBar()}${this._header('Obligaciones de Cumplimiento', 'Calendario regulatorio · responsables · fechas límite')}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('Obligaciones Regulatorias', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Marco', f: 'marco', badge: true }, { l: 'Área', f: 'area' },
        { l: 'Descripción', f: 'descripcion' }, { l: 'Periodicidad', f: 'periodicidad' }, { l: 'Responsable', f: 'responsable' },
        { l: 'Límite', f: 'fecha_limite' }, { l: 'Cumplimiento', f: 'fecha_cumplimiento' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'obligaciones', false)}`;
  },

  _pEvaluacion() {
    return `${this._roleBar()}${this._header('Evaluación de Cumplimiento', 'evaluarCumplimiento() · puntaje · hallazgos por marco')}
      ${this._filters()}${this._table('Evaluaciones', [
        { l: 'ID', f: 'id' }, { l: 'Marco', f: 'marco', badge: true }, { l: 'Área', f: 'area' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Evaluador', f: 'evaluador' }, { l: 'Puntaje', f: 'puntaje', pct: true, num: true },
        { l: 'Hallazgos', f: 'hallazgos', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.evaluaciones, 'evaluaciones')}`;
  },

  _pRiesgos() {
    return `${this._roleBar()}${this._header('Riesgos Compliance', 'RSK-CMP-* · sync GrcSync.onRiesgo · Legal/Regulatorio')}
      ${this._alerts()}${this._filters()}
      ${this._table('Riesgos de Cumplimiento', [
        { l: 'Código', f: 'codigo', drill: true }, { l: 'Nombre', f: 'nombre' }, { l: 'Categoría', f: 'categoria', badge: true },
        { l: 'Área', f: 'area' }, { l: 'Marco', f: 'marco', badge: true }, { l: 'Prob.', f: 'probabilidad', num: true },
        { l: 'Impacto', f: 'impacto', num: true }, { l: 'Nivel', f: 'nivel', num: true }, { l: 'Tratamiento', f: 'tratamiento' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.riesgos_compliance, 'riesgos_compliance', false)}
      <div class="cp-chart-grid">${this._chart('cp-chart-riesgos', 'Mapa de Riesgos por Nivel')}</div>`;
  },

  _pAuditorias() {
    const tabs = ['Todas', 'Cerradas', 'Programadas'];
    const estMap = ['', 'cerrada', 'programada'];
    const rows = estMap[this.tabIdx] ? ComplianceData.data.auditorias.filter(a => a.estatus === estMap[this.tabIdx]) : ComplianceData.data.auditorias;
    return `${this._roleBar()}${this._header('Auditorías Compliance', 'Internas · externas · seguimiento regulatorio')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Auditorías', [
        { l: 'Folio', f: 'folio', drill: true }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Marco', f: 'marco' },
        { l: 'Área', f: 'area' }, { l: 'Inicio', f: 'fecha_inicio' }, { l: 'Fin', f: 'fecha_fin' },
        { l: 'Auditor', f: 'auditor' }, { l: 'Hallazgos', f: 'hallazgos', num: true }, { l: 'NC', f: 'nc_generadas', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'auditorias', false)}`;
  },

  _pNoConformidades() {
    const tabs = ['Todas', 'Abiertas', 'En Proceso', 'Cerradas'];
    const estMap = ['', 'abierta', 'en_proceso', 'cerrada'];
    const rows = estMap[this.tabIdx] ? ComplianceData.data.no_conformidades_reg.filter(n => n.estatus === estMap[this.tabIdx]) : ComplianceData.data.no_conformidades_reg;
    return `${this._roleBar()}${this._header('No Conformidades Regulatorias', 'NC-CMP-* · sync GrcSync.onNoConformidad · SAT · LFPDPPP · NOM')}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('No Conformidades', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Marco', f: 'marco', badge: true }, { l: 'Área', f: 'area' },
        { l: 'Severidad', f: 'severidad', badge: true }, { l: 'Descripción', f: 'descripcion' }, { l: 'Origen', f: 'origen' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Responsable', f: 'responsable' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'no_conformidades_reg', false)}`;
  },

  _pCapa() {
    return `${this._roleBar()}${this._header('CAPA Compliance', 'Acciones correctivas/preventivas · sync GrcSync.onCapa')}
      ${this._alerts()}${this._filters()}
      ${this._table('Plan de Acción CAPA', [
        { l: 'ID', f: 'id', drill: true }, { l: 'NC', f: 'nc_id' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Descripción', f: 'descripcion' }, { l: 'Responsable', f: 'responsable' }, { l: 'Compromiso', f: 'fecha_compromiso' },
        { l: 'Avance', f: 'avance_pct', prog: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.capa_compliance, 'capa_compliance', false)}`;
  },

  _pDocumental() {
    return `${this._roleBar()}${this._header('Control Documental', 'Políticas · avisos · constancias · retención documental')}
      ${this._alerts()}${this._filters()}
      ${this._table('Documentos Compliance', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Folio', f: 'folio', drill: true },
        { l: 'Marco', f: 'marco', badge: true }, { l: 'Área', f: 'area' }, { l: 'Vigencia', f: 'vigencia' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.documental, 'documental', false)}`;
  },

  _pEtica() {
    return `${this._roleBar()}${this._header('Código de Ética', 'Principios corporativos EEA · línea ética · firmas de adhesión')}
      ${this._table('Principios del Código de Ética', [
        { l: 'ID', f: 'id' }, { l: 'Principio', f: 'principio', badge: true }, { l: 'Descripción', f: 'descripcion' },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true, num: true }, { l: 'Firmas', f: 'firmas_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.codigo_etica, null, false)}
      ${this._table('Reportes Línea Ética', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Reportante', f: 'reportante' },
        { l: 'Descripción', f: 'descripcion' }, { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.etica_reportes, 'etica_reportes', false)}`;
  },

  _pAnticorrupcion() {
    return `${this._roleBar()}${this._header('Anticorrupción', 'Ley General Responsabilidades Administrativas · due diligence · regalos')}
      ${this._table('Controles Anticorrupción', [
        { l: 'ID', f: 'id' }, { l: 'Control', f: 'control', badge: true }, { l: 'Descripción', f: 'descripcion' },
        { l: 'Frecuencia', f: 'frecuencia' }, { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.anticorrupcion, null, false)}`;
  },

  _pPrivacidad() {
    return `${this._roleBar()}${this._header('Privacidad LFPDPPP', 'INAI · ARCO · avisos · transferencias · inventario datos')}
      ${this._alerts()}${this._filters('<div class="cp-filter"><label>Marco</label><input disabled value="LFPDPPP" style="opacity:0.7"></div>')}
      ${this._table('Registro de Privacidad', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Título', f: 'titulo' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Titular', f: 'titular' }, { l: 'Base Legal', f: 'base_legal' }, { l: 'Riesgo', f: 'riesgo', badge: true },
        { l: 'Registros', f: 'registros', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.privacidad, 'privacidad', false)}`;
  },

  _pFiscal() {
    return `${this._roleBar()}${this._header('Fiscal SAT', 'CFDI 4.0 · IVA · DIOT · Contabilidad Electrónica · Lista 69-B')}
      ${this._kpis([
        { label: 'Cumplimiento SAT', value: ComplianceData._pct(ComplianceData.getKpis().score_sat), cls: 'ok' },
        { label: 'CFDI Mes', value: ComplianceData.data.fiscal_sat[0]?.cfdi_mes || '—' },
        { label: 'Alertas Fiscales', value: ComplianceData.data.fiscal_sat.filter(f => f.estatus === 'alerta').length, cls: 'warn' }
      ])}
      ${this._table('Obligaciones Fiscales SAT', [
        { l: 'ID', f: 'id' }, { l: 'Obligación', f: 'obligacion' }, { l: 'Periodicidad', f: 'periodicidad', badge: true },
        { l: 'Último Cumpl.', f: 'ultimo_cumplimiento' }, { l: 'Próximo Venc.', f: 'proximo_vencimiento' },
        { l: 'CFDI/mes', f: 'cfdi_mes', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.fiscal_sat, 'fiscal_sat', false)}`;
  },

  _pLaboral() {
    return `${this._roleBar()}${this._header('Laboral NOM', 'NOM-035 · NOM-030 · LFT · IMSS · STPS')}
      ${this._table('Cumplimiento Laboral', [
        { l: 'ID', f: 'id' }, { l: 'Norma', f: 'norma', badge: true }, { l: 'Requisito', f: 'requisito' },
        { l: 'Empleados Eval.', f: 'empleados_evaluados', num: true }, { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.laboral_nom, 'laboral_nom', false)}`;
  },

  _pCompras() {
    return `${this._roleBar()}${this._header('Compliance Compras', 'LAASSP · lista 69-B · tres cotizaciones · cláusula anticorrupción')}
      ${this._table('Controles Compras', [
        { l: 'ID', f: 'id' }, { l: 'Proceso', f: 'proceso', badge: true }, { l: 'Control', f: 'control' },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true, num: true }, { l: 'Incidencias', f: 'incidencias', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.compras_compliance, null, false)}`;
  },

  _pVentas() {
    return `${this._roleBar()}${this._header('Compliance Ventas', 'CFDI · PROFECO · políticas devolución · publicidad')}
      ${this._table('Controles Ventas', [
        { l: 'ID', f: 'id' }, { l: 'Proceso', f: 'proceso', badge: true }, { l: 'Control', f: 'control' },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true, num: true }, { l: 'Incidencias', f: 'incidencias', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.ventas_compliance, null, false)}`;
  },

  _pMonitoreo() {
    return `${this._roleBar()}${this._header('Monitoreo Continuo', 'Indicadores en tiempo real · umbrales · alertas automáticas')}
      ${this._chart('cp-chart-tendencia', 'Tendencia Monitoreo')}
      ${this._table('Indicadores de Monitoreo', [
        { l: 'ID', f: 'id' }, { l: 'Periodo', f: 'periodo' }, { l: 'Indicador', f: 'indicador', badge: true },
        { l: 'Valor', f: 'valor', num: true }, { l: 'Umbral', f: 'umbral', num: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.monitoreo, 'monitoreo', false)}`;
  },

  _pIncidentes() {
    const tabs = ['Todos', 'Abiertos', 'Cerrados'];
    const estMap = ['', 'abierto', 'cerrado'];
    const rows = estMap[this.tabIdx] ? ComplianceData.data.incidentes_compliance.filter(i => i.estatus === estMap[this.tabIdx]) : ComplianceData.data.incidentes_compliance;
    return `${this._roleBar()}${this._header('Incidentes Compliance', 'registrarIncidente() · GrcSync.onIncidenteCompliance · riesgo automático')}
      ${this._tabs(tabs)}${this._alerts()}
      <button class="cp-btn cp-btn-primary" data-action="nuevo-incidente" style="margin-bottom:14px">+ Registrar Incidente</button>
      ${this._filters()}
      ${this._table('Incidentes Regulatorios', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Área', f: 'area' },
        { l: 'Marco', f: 'marco', badge: true }, { l: 'Severidad', f: 'severidad', badge: true }, { l: 'Descripción', f: 'descripcion' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Responsable', f: 'responsable' }, { l: 'Riesgo Sync', f: 'riesgo', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'incidentes_compliance', false)}`;
  },

  _pFormacion() {
    return `${this._roleBar()}${this._header('Formación Compliance', 'Código ética · LFPDPPP · PLD · NOM-035 · capacitación obligatoria')}
      ${this._table('Programa de Capacitación', [
        { l: 'ID', f: 'id' }, { l: 'Curso', f: 'curso' }, { l: 'Marco', f: 'marco', badge: true },
        { l: 'Modalidad', f: 'modalidad', badge: true }, { l: 'Horas', f: 'duracion_hrs', num: true },
        { l: 'Participantes', f: 'participantes', num: true }, { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.formacion, 'formacion', false)}`;
  },

  _pKpis() {
    const k = ComplianceData.getKpis();
    return `${this._roleBar()}${this._header('KPI e Indicadores', 'Cumplimiento global · marcos MX · obligaciones · incidentes · CAPA')}
      ${this._kpis([
        { label: 'Cumplimiento Global', value: ComplianceData._pct(k.cumplimiento_global), cls: 'ok' },
        { label: 'Marcos Cumplidos', value: `${k.marcos_cumplidos}/${k.marcos_vigentes}` },
        { label: 'Obligaciones', value: `${k.obligaciones_cumplidas}/${k.obligaciones_total}` },
        { label: 'Formación', value: ComplianceData._pct(k.formacion_pct) },
        { label: 'NC Abiertas', value: k.nc_abiertas, cls: k.nc_abiertas ? 'warn' : 'ok' },
        { label: 'CAPA Abiertas', value: k.capa_abiertas },
        { label: 'CAPA Vencidas', value: k.capa_vencidas, cls: k.capa_vencidas ? 'alert' : 'ok' },
        { label: 'Riesgos Activos', value: k.riesgos_activos },
        { label: 'Incidentes Mes', value: k.incidentes_mes },
        { label: 'Auditorías Prog.', value: k.auditorias_programadas }
      ])}
      <div class="cp-chart-grid">
        ${this._chart('cp-chart-kpi', 'KPI por Marco México')}
        ${this._chart('cp-chart-heatmap', 'Heatmap por Área')}
        ${this._chart('cp-chart-tendencia', 'Tendencia 12 Meses')}
        ${this._chart('cp-chart-marcos', 'Distribución Marcos')}
      </div>`;
  },

  _pBi() {
    const marcos = ComplianceData.getCumplimientoPorMarco();
    return `${this._roleBar()}${this._header('Business Intelligence', 'Análisis cumplimiento · forecast · riesgos regulatorios')}
      <div class="cp-chart-grid">
        ${this._chart('cp-chart-bi', 'Forecast Cumplimiento vs Meta 95%')}
        ${this._chart('cp-chart-heatmap', 'Heatmap Áreas')}
        ${this._chart('cp-chart-marcos', 'Cumplimiento por Marco')}
        ${this._chart('cp-chart-riesgos', 'Riesgos por Nivel')}
      </div>
      ${this._table('Resumen por Marco', [
        { l: 'Marco', f: 'label', badge: true }, { l: 'Área', f: 'area' }, { l: 'Cumplimiento', f: 'valor', pct: true, num: true }
      ], marcos, null, false)}`;
  },

  _pIa() {
    const insights = ComplianceData.data.ia_insights;
    return `${this._roleBar()}${this._header('IA Compliance', 'Predicciones regulatorias · riesgo SAT/INAI · CAPA vencidas')}
      ${insights.map(i => `<div class="cp-ia-card"><strong>${i.tipo}</strong> — ${i.referencia}<br>${i.mensaje}
        <div class="cp-ia-conf">Confianza: ${(i.confianza * 100).toFixed(0)}%</div></div>`).join('')}
      ${this._table('Insights IA', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Mensaje', f: 'mensaje' }, { l: 'Confianza', f: 'confianza', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], insights, null, false)}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'Cumplimiento · SAT · LFPDPPP · NOM · ética · ejecutivo compliance')}
      <div class="cp-card"><div class="cp-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Cumplimiento Global', 'Heatmap por Área', 'Obligaciones SAT', 'LFPDPPP ARCO', 'NOM Laboral', 'Código Ética', 'Incidentes', 'CAPA', 'Ejecutivo Compliance'].map(r =>
          `<button class="cp-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="cp-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Bitácora · trazabilidad · compliance regulatorio')}
      ${this._filters()}
      ${this._table('Bitácora de Cambios', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], ComplianceData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], ComplianceData.data.auditoria, 'auditoria', false)}`;
  },

  _pAutorizaciones() {
    return `${this._roleBar()}${this._header('Autorizaciones', 'Excepciones políticas · transferencias datos · regalos corporativos')}
      ${this._filters()}${this._table('Solicitudes de Autorización', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Nivel', f: 'nivel', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComplianceData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pConfig() {
    const c = ComplianceData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Marcos MX · metas · integraciones GrcSync · Calidad · ISO · Riesgos')}
      <div class="cp-card"><div class="cp-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'marcos_activos'].includes(k)).map(([k, v]) =>
          `<div class="cp-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--cp-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--cp-primary)">Marcos Regulatorios Activos</h4>
        <p style="font-size:13px">${(c.marcos_activos || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--cp-primary)">Integraciones ERP / GRC</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="cp-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="cp-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.ComplianceModule = ComplianceModule;