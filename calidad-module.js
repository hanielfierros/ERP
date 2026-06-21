/**
 * CALIDAD MODULE V20 — ERP Eben Ezer Aviation
 * Sistema de Gestión de Calidad · 27 menús · Heatmap · GrcSync
 */
const CalidadModule = {
  route: 'calidad', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', area: 'Todos', severidad: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {},

  _subId(r) { return r === 'calidad' ? 'dashboard' : r.replace('calidad-', ''); },
  isCalidadRoute(r) { return r === 'calidad' || (r && r.startsWith('calidad-')); },

  render(route) {
    CalidadData.init();
    this.route = route || 'calidad';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="calidad-module">
      <aside class="calidad-sidebar">${this._nav()}</aside>
      <div class="calidad-main" id="calidad-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    CalidadData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="calidad-sidebar-header"><h2>✅ Calidad SGC</h2><p>${CalidadData.data?.meta?.empresa || 'El Sabor Norteño'} · V20</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="calidad-nav-group"><div class="calidad-nav-title">${gr}</div>
        ${items.map(s => `<a href="#calidad${s.id === 'dashboard' ? '' : '-' + s.id}" class="calidad-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = CalidadData.CURRENT_USER;
    return `<div class="cl-role-bar"><span>Rol:</span><select id="cl-rol">${Object.entries(CalidadData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--cl-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="cl-header"><div><h1>${t}</h1><p>${d}</p></div><div class="cl-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="cl-kpi-grid">${c.map(k => `<div class="cl-kpi ${k.cls || ''}"><div class="cl-kpi-label">${k.label}</div><div class="cl-kpi-value">${k.value}</div>${k.sub ? `<div class="cl-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },

  _badge(s) {
    const m = {
      activo: 'green', activa: 'green', vigente: 'green', aprobado: 'green', aprobada: 'green',
      cerrada: 'green', cerrado: 'green', completada: 'green', completado: 'green', liberado: 'green',
      conforme: 'green', implementado: 'green', mitigado: 'teal',
      abierta: 'yellow', abierto: 'yellow', pendiente: 'yellow', en_proceso: 'blue', en_tratamiento: 'blue',
      en_evaluacion: 'blue', en_curso: 'blue', programada: 'blue', condicionado: 'yellow',
      con_observaciones: 'yellow', por_revisar: 'yellow', por_vencer: 'yellow', por_renovar: 'yellow',
      rechazada: 'red', critica: 'red', alta: 'red', en_evaluacion: 'violet'
    };
    return `<span class="cl-badge cl-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },

  _prog(pct) { const cls = pct >= 100 ? 'ok' : pct >= 85 ? 'warn' : 'alert'; return `<div class="cl-progress"><div class="cl-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = CalidadData.data.meta.months;
    const areas = ['Todos', ...CalidadData.AREAS];
    const sevs = ['Todos', ...CalidadData.SEVERIDADES];
    return `<div class="cl-filters">
      <div class="cl-filter"><label>Buscar</label><input class="cl-fi" data-f="search" value="${f.search}"></div>
      <div class="cl-filter"><label>Periodo</label><select class="cl-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="cl-filter"><label>Estatus</label><select class="cl-fi" data-f="estatus">${['Todos','activo','activa','abierta','en_tratamiento','en_proceso','cerrada','pendiente','aprobado','vigente','conforme','programada','mitigado','por_vencer','por_renovar','condicionado','en_evaluacion'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      <div class="cl-filter"><label>Área</label><select class="cl-fi" data-f="area">${areas.map(s => `<option ${f.area === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      <div class="cl-filter"><label>Severidad</label><select class="cl-fi" data-f="severidad">${sevs.map(s => `<option ${f.severidad === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = CalidadData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = CalidadData.paginate(filtered, this.page, this.pageSize);
    return `<div class="cl-card"><div class="cl-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--cl-muted)">${total} registros</span></div>
      <div class="cl-table-wrap"><table class="cl-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.severidad === 'critica' || r.dias_vencido > 0 || r.estatus === 'abierta' && r.dias_abierta > 15 ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = CalidadData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = CalidadData._pct(v);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.numFmt) v = CalidadData._num(v, c.numFmt === true ? 2 : c.numFmt);
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--cl-primary);font-weight:600">${c.money ? CalidadData._fmt(r[c.f]) : r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'no_conformidades' && r.estatus !== 'cerrada' ? `<button class="cl-btn cl-btn-sm cl-btn-primary" data-act="crear-capa" data-id="${r.id}">CAPA</button>` : ''}
        ${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="cl-btn cl-btn-sm cl-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="cl-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="cl-btn cl-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="cl-btn cl-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="cl-chart-box"><h3>${title}</h3><div class="cl-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="cl-tabs">${labels.map((l, i) => `<div class="cl-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = CalidadData.data.alertas || [];
    return a.length ? a.slice(0, 6).map(x => `<div class="cl-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _drillBanner(label) {
    return `<div class="cl-alert-box" style="display:flex;justify-content:space-between;align-items:center"><span>Drill-down: <strong>${label}</strong></span><button class="cl-btn cl-btn-sm" data-act="clear-drill">✕ Cerrar</button></div>`;
  },

  _heatmap() {
    const data = CalidadData.getHeatmapData();
    const months = CalidadData.data.meta.months;
    const areas = [...new Set(data.map(d => d.area))];
    const max = Math.max(...data.map(d => d.valor), 1);
    const color = v => {
      if (v === 0) return '#e2e8f0';
      const r = v / max;
      if (r >= 0.75) return '#dc2626';
      if (r >= 0.5) return '#d97706';
      if (r >= 0.25) return '#0d9488';
      return '#5eead4';
    };
    const head = `<div class="cl-heatmap-row head"><div class="cl-heatmap-area"></div>${months.map(m => `<div class="cl-heatmap-label">${m.slice(5)}/${m.slice(2, 4)}</div>`).join('')}</div>`;
    const rows = areas.map(area => {
      const cells = months.map(m => {
        const v = data.find(d => d.area === area && d.periodo === m)?.valor || 0;
        return `<div class="cl-heatmap-cell" style="background:${color(v)}" title="${area} · ${m}: ${v} NC">${v || ''}</div>`;
      }).join('');
      return `<div class="cl-heatmap-row"><div class="cl-heatmap-area" title="${area}">${area}</div>${cells}</div>`;
    }).join('');
    return `<div class="cl-heatmap-wrap"><h3>Mapa de Calor — NC por Área y Periodo</h3>
      <div class="cl-heatmap">${head}${rows}</div>
      <div class="cl-heatmap-legend">
        <span><span class="cl-heatmap-swatch" style="background:#e2e8f0"></span>0</span>
        <span><span class="cl-heatmap-swatch" style="background:#5eead4"></span>Bajo</span>
        <span><span class="cl-heatmap-swatch" style="background:#0d9488"></span>Medio</span>
        <span><span class="cl-heatmap-swatch" style="background:#d97706"></span>Alto</span>
        <span><span class="cl-heatmap-swatch" style="background:#dc2626"></span>Crítico</span>
      </div></div>`;
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), sgc: () => this._pSgc(), documental: () => this._pDocumental(),
      procesos: () => this._pProcesos(), control: () => this._pControl(), proveedores: () => this._pProveedores(),
      clientes: () => this._pClientes(), inspecciones: () => this._pInspecciones(),
      'no-conformidades': () => this._pNoConformidades(), correctivas: () => this._pCorrectivas(),
      preventivas: () => this._pPreventivas(), riesgos: () => this._pRiesgos(), auditorias: () => this._pAuditorias(),
      certificaciones: () => this._pCertificaciones(), cambios: () => this._pCambios(), spc: () => this._pSpc(),
      indicadores: () => this._pIndicadores(), satisfaccion: () => this._pSatisfaccion(), mejora: () => this._pMejora(),
      produccion: () => this._pProduccion(), servicios: () => this._pServicios(), capacitacion: () => this._pCapacitacion(),
      kpis: () => this._pKpis(), bi: () => this._pBi(), autorizaciones: () => this._pAutorizaciones(),
      reportes: () => this._pReportes(), config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.calidad-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'calidad' : 'calidad-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.cl-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.cl-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#cl-rol')?.addEventListener('change', e => { CalidadData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + CalidadData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('calidad-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración Calidad?')) { CalidadData.reset(); this.render(this.route); } return; }
    if (act === 'registrar-nc') return this._modalNC();
    if (act === 'crear-capa') {
      if (ds.id && !ds.nc) return this._modalCapa(ds.id);
      return this._modalCapa(ds.nc || null);
    }
    if (act === 'aprobar-aut') { const r = CalidadData.aprobarAutorizacion(ds.id); Notifications?.toast?.(r.error || 'Autorización aprobada'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalNC() {
    const areas = CalidadData.AREAS;
    const ov = document.createElement('div'); ov.className = 'cl-modal-overlay';
    ov.innerHTML = `<div class="cl-modal"><div class="cl-modal-head"><h2>Registrar No Conformidad</h2><button class="cl-btn cl-btn-sm" id="cx">✕</button></div>
      <div class="cl-modal-body">
        <div class="cl-form-group"><label>Área</label><select id="mnc-area">${areas.map(a => `<option>${a}</option>`).join('')}</select></div>
        <div class="cl-form-group"><label>Clasificación</label><select id="mnc-clas">${CalidadData.CLASIFICACIONES.map(c => `<option>${c}</option>`).join('')}</select></div>
        <div class="cl-form-group"><label>Severidad</label><select id="mnc-sev">${CalidadData.SEVERIDADES.map(s => `<option>${s}</option>`).join('')}</select></div>
        <div class="cl-form-group"><label>Origen</label><select id="mnc-orig"><option>Inspección</option><option>Auditoría</option><option>Cliente</option><option>Proveedor</option><option>Proceso</option></select></div>
        <div class="cl-form-group"><label>Descripción</label><textarea id="mnc-desc" rows="3" placeholder="Descripción de la no conformidad"></textarea></div>
      </div><div class="cl-modal-foot"><button class="cl-btn" id="cc">Cancelar</button><button class="cl-btn cl-btn-primary" id="cs">Registrar NC</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = CalidadData.registrarNC({
        area: ov.querySelector('#mnc-area').value, clasificacion: ov.querySelector('#mnc-clas').value,
        severidad: ov.querySelector('#mnc-sev').value, origen: ov.querySelector('#mnc-orig').value,
        descripcion: ov.querySelector('#mnc-desc').value
      });
      Notifications?.toast?.(r.error || `NC ${r.id} registrada — GrcSync activo`); close(); this._refresh();
    };
  },

  _modalCapa(ncId) {
    const ncs = CalidadData.data.no_conformidades.filter(n => n.estatus !== 'cerrada').slice(0, 20);
    const ov = document.createElement('div'); ov.className = 'cl-modal-overlay';
    ov.innerHTML = `<div class="cl-modal"><div class="cl-modal-head"><h2>Crear Acción CAPA</h2><button class="cl-btn cl-btn-sm" id="cx">✕</button></div>
      <div class="cl-modal-body">
        <div class="cl-form-group"><label>Tipo</label><select id="mc-tipo"><option value="correctiva">Correctiva</option><option value="preventiva">Preventiva</option></select></div>
        <div class="cl-form-group"><label>NC Relacionada</label><select id="mc-nc"><option value="">— Sin NC —</option>${ncs.map(n => `<option value="${n.id}" ${n.id === ncId ? 'selected' : ''}>${n.id} — ${n.area}</option>`).join('')}</select></div>
        <div class="cl-form-group"><label>Descripción</label><textarea id="mc-desc" rows="3" placeholder="Acción correctiva o preventiva"></textarea></div>
        <div class="cl-form-group"><label>Fecha Compromiso</label><input type="date" id="mc-fecha" value="${new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)}"></div>
      </div><div class="cl-modal-foot"><button class="cl-btn" id="cc">Cancelar</button><button class="cl-btn cl-btn-primary" id="cs">Crear CAPA</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = CalidadData.crearCapa({
        tipo: ov.querySelector('#mc-tipo').value, nc_id: ov.querySelector('#mc-nc').value || null,
        descripcion: ov.querySelector('#mc-desc').value, fecha_compromiso: ov.querySelector('#mc-fecha').value
      });
      Notifications?.toast?.(r.error || `CAPA ${r.id} creada — GrcSync activo`); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const tend = CalidadData.getTendenciaNC();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const porArea = CalidadData.getNcPorArea();
    const capas = CalidadData.getCapaPorEstatus();
    const k = CalidadData.getKpis();
    const spc = CalidadData.getSpcTendencia();
    const cfgs = {
      'cl-chart-nc': { type: 'line', labels: months, datasets: [
        { label: 'Total NC', data: tend.map(c => c.total), color: '#0d9488' },
        { label: 'Abiertas', data: tend.map(c => c.abiertas), color: '#d97706' },
        { label: 'Cerradas', data: tend.map(c => c.cerradas), color: '#059669' }
      ]},
      'cl-chart-area': { type: 'bar', labels: porArea.map(e => e.area.slice(0, 12)), data: porArea.map(e => e.cantidad), label: 'NC por Área', color: '#0d9488' },
      'cl-chart-capa': { type: 'doughnut', labels: capas.map(e => e.estatus), data: capas.map(e => e.cantidad), colors: ['#d97706', '#0d9488', '#059669'] },
      'cl-chart-kpi': { type: 'bar', labels: ['FPY', 'CAPA %', 'Auditorías', 'Satisf.×20'], data: [k.fpy, k.capa_a_tiempo, k.cumplimiento_auditorias, k.satisfaccion_promedio * 20], color: '#0f766e' },
      'cl-chart-spc': { type: 'line', labels: spc.map(s => s.fecha), datasets: [
        { label: 'Medición', data: spc.map(s => s.valor), color: '#0d9488' },
        { label: 'UCL', data: spc.map(s => s.ucl), color: '#dc2626' },
        { label: 'LCL', data: spc.map(s => s.lcl), color: '#dc2626' }
      ]},
      'cl-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'NC Total', data: tend.map(c => c.total), color: '#0d9488' },
        { label: 'Críticas', data: tend.map(c => c.criticas), color: '#dc2626' },
        { label: 'Tendencia 3M', data: tend.map((c, i) => i < 2 ? null : Math.round((tend[i].total + tend[i - 1].total + tend[i - 2].total) / 3)), color: '#14b8a6' }
      ]}
    };
    document.querySelectorAll('.cl-chart-canvas canvas').forEach(cv => {
      const c = cfgs[cv.id]; if (!c) return;
      const ctx = cv.getContext('2d');
      if (c.type === 'doughnut') {
        this._chartInst[cv.id] = new Chart(ctx, { type: 'doughnut', data: { labels: c.labels, datasets: [{ data: c.data, backgroundColor: c.colors }] }, options: { responsive: true, maintainAspectRatio: false } });
      } else if (c.datasets) {
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type || 'line', data: { labels: c.labels, datasets: c.datasets.map(ds => ({ label: ds.label, data: ds.data, borderColor: ds.color, backgroundColor: c.type === 'bar' ? ds.color + '99' : 'transparent', fill: false, tension: 0.3, borderDash: ds.label === 'UCL' || ds.label === 'LCL' ? [5, 5] : [] })) }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } } });
      } else {
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type, data: { labels: c.labels, datasets: [{ label: c.label, data: c.data, borderColor: c.color, backgroundColor: c.type === 'bar' ? c.color + '99' : 'transparent', tension: 0.3 }] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } } });
      }
    });
  },

  /* ── 27 PANELES ── */
  _pDashboard() {
    const k = CalidadData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard Calidad', 'FPY · NC · CAPA · Auditorías — sync GrcSync ISO/Riesgos/Compliance',
      `<button class="cl-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="cl-btn cl-btn-primary" data-action="registrar-nc">+ NC</button>
       <button class="cl-btn cl-btn-primary" data-action="crear-capa">+ CAPA</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'FPY', value: CalidadData._pct(k.fpy), cls: k.fpy >= 97 ? 'ok' : 'warn' },
        { label: 'NC Abiertas', value: k.nc_abiertas, cls: k.nc_abiertas <= 3 ? 'ok' : 'alert' },
        { label: 'NC Mes', value: k.nc_mes },
        { label: 'CAPA Abiertas', value: k.capas_abiertas, cls: k.capas_abiertas ? 'warn' : 'ok' },
        { label: 'CAPA a Tiempo', value: CalidadData._pct(k.capa_a_tiempo), cls: k.capa_a_tiempo >= 90 ? 'ok' : 'warn' },
        { label: 'Cumpl. Auditorías', value: CalidadData._pct(k.cumplimiento_auditorias), cls: 'ok' },
        { label: 'Satisfacción', value: k.satisfaccion_promedio.toFixed(1) + '/5', cls: k.satisfaccion_promedio >= 4.5 ? 'ok' : 'warn' },
        { label: 'Riesgos Altos', value: k.riesgos_altos, cls: k.riesgos_altos ? 'alert' : 'ok' },
        { label: 'Alertas', value: k.alertas_activas, cls: k.alertas_activas ? 'warn' : 'ok' }
      ])}
      ${this._heatmap()}
      <div class="cl-chart-grid">
        ${this._chart('cl-chart-nc', 'Tendencia No Conformidades')}
        ${this._chart('cl-chart-area', 'NC por Área')}
        ${this._chart('cl-chart-capa', 'Estado CAPA Correctivas')}
      </div>`;
  },

  _pSgc() {
    const pol = CalidadData.data.sgc_politicas;
    const cfg = CalidadData.data.configuracion;
    return `${this._roleBar()}${this._header('Sistema de Gestión de Calidad', 'ISO 9001 · NOM-251 · HACCP · Políticas y alcance SGC')}
      ${pol.map(p => `<div class="cl-sgc-card"><strong>${p.titulo}</strong><p>${p.contenido}</p><span style="font-size:11px;color:var(--cl-muted)">Vigencia: ${p.vigencia}</span></div>`).join('')}
      <div class="cl-card"><div class="cl-card-head">Alcance del SGC</div><div class="cl-card-body">
        <p style="font-size:13px;margin:0 0 10px">Restaurante y servicios de catering <strong>${cfg.empresa}</strong> — ${cfg.sucursal}. Procesos: diseño menú, compras, producción, catering, servicio y mejora continua.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px">
          <div><strong>Norma Principal</strong><br>${cfg.norma_principal}</div>
          <div><strong>Norma Sanitaria</strong><br>${cfg.norma_sanitaria}</div>
          <div><strong>Auditoría Interna</strong><br>${cfg.frecuencia_auditoria_interna}</div>
          <div><strong>SLA CAPA</strong><br>${cfg.sla_capa_dias} días</div>
        </div></div></div>
      ${this._table('Certificaciones Vigentes', [
        { l: 'ID', f: 'id' }, { l: 'Norma', f: 'norma', badge: true }, { l: 'Organismo', f: 'organismo' },
        { l: 'Alcance', f: 'alcance' }, { l: 'Vigencia', f: 'vigencia_fin' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.certificaciones, 'certificaciones', false)}`;
  },

  _pDocumental() {
    return `${this._roleBar()}${this._header('Control Documental SGC', 'Manuales · Procedimientos · Formatos HACCP · versiones')}
      ${this._alerts()}${this._filters()}
      ${this._table('Documentos del SGC', [
        { l: 'Código', f: 'codigo', drill: true }, { l: 'Título', f: 'titulo' }, { l: 'Versión', f: 'version' },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Área', f: 'area' }, { l: 'Vigencia', f: 'vigencia' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.documentos_sgc, 'documentos_sgc', false)}`;
  },

  _pProcesos() {
    return `${this._roleBar()}${this._header('Mapa de Procesos', 'Estratégicos · Operativos · Soporte · Control')}
      ${this._table('Procesos del SGC', [
        { l: 'ID', f: 'id' }, { l: 'Proceso', f: 'nombre', drill: true }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Responsable', f: 'responsable' }, { l: 'Entradas', f: 'entradas' }, { l: 'Salidas', f: 'salidas' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.procesos_sgc, 'procesos_sgc', false)}`;
  },

  _pControl() {
    return `${this._roleBar()}${this._header('Puntos de Control', 'PCC · HACCP · Límites críticos · Frecuencia de monitoreo')}
      ${this._table('Puntos Críticos de Control', [
        { l: 'ID', f: 'id' }, { l: 'PCC', f: 'nombre' }, { l: 'Proceso', f: 'proceso', badge: true },
        { l: 'Parámetro', f: 'parametro' }, { l: 'Límite', f: 'limite' }, { l: 'Frecuencia', f: 'frecuencia' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.puntos_control, 'puntos_control', false)}`;
  },

  _pProveedores() {
    return `${this._roleBar()}${this._header('Calidad Proveedores', 'Evaluación · Auditorías · NC recibidas · certificados')}
      ${this._filters()}${this._table('Proveedores Calificados', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Proveedor', f: 'proveedor' }, { l: 'Categoría', f: 'categoria', badge: true },
        { l: 'Calificación', f: 'calificacion', numFmt: 1, num: true }, { l: 'Auditorías OK', f: 'auditorias_ok', num: true },
        { l: 'NC Recibidas', f: 'nc_recibidas', num: true }, { l: 'Certificados', f: 'certificados' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.proveedores_calidad, 'proveedores_calidad', false)}`;
  },

  _pClientes() {
    return `${this._roleBar()}${this._header('Calidad Clientes', 'Catering · Banquetes · Quejas · Satisfacción · cumplimiento entrega')}
      ${this._filters()}${this._table('Clientes — Indicadores Calidad', [
        { l: 'ID', f: 'id' }, { l: 'Cliente', f: 'cliente', drill: true }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Eventos', f: 'eventos', num: true }, { l: 'Quejas', f: 'quejas', num: true },
        { l: 'Satisfacción', f: 'satisfaccion', numFmt: 1, num: true }, { l: 'Cumpl. Entrega %', f: 'cumplimiento_entrega', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.clientes_calidad, 'clientes_calidad', false)}`;
  },

  _pInspecciones() {
    const tabs = ['Todas', 'Aprobadas', 'Con Observaciones', 'Rechazadas'];
    const estMap = ['', 'aprobada', 'con_observaciones', 'rechazada'];
    const rows = estMap[this.tabIdx] ? CalidadData.data.inspecciones.filter(i => i.estatus === estMap[this.tabIdx]) : CalidadData.data.inspecciones;
    return `${this._roleBar()}${this._header('Inspecciones de Calidad', 'Recepción · Proceso · Liberación · Sanitaria · Catering')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Registro de Inspecciones', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Área', f: 'area' },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Inspector', f: 'inspector' },
        { l: 'Puntos', f: 'puntos_revisados', num: true }, { l: 'NC', f: 'no_conformidades', num: true },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'inspecciones', false)}`;
  },

  _pNoConformidades() {
    const tabs = ['Todas', 'Abiertas', 'En Tratamiento', 'Cerradas'];
    const estMap = ['', 'abierta', 'en_tratamiento', 'cerrada'];
    let rows = estMap[this.tabIdx] ? CalidadData.data.no_conformidades.filter(n => n.estatus === estMap[this.tabIdx]) : CalidadData.data.no_conformidades;
    if (this.drillDown?.table === 'no_conformidades') rows = rows.filter(n => n.id === this.drillDown.id);
    return `${this._roleBar()}${this._header('No Conformidades', 'NC-* · registrarNC() · GrcSync → ISO/Compliance',
      `<button class="cl-btn cl-btn-primary" data-action="registrar-nc">+ Registrar NC</button>`)}
      ${this.drillDown ? this._drillBanner(this.drillDown.id) : ''}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('No Conformidades', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Área', f: 'area', badge: true },
        { l: 'Clasificación', f: 'clasificacion' }, { l: 'Severidad', f: 'severidad', badge: true },
        { l: 'Origen', f: 'origen' }, { l: 'Descripción', f: 'descripcion' },
        { l: 'Días Abierta', f: 'dias_abierta', num: true }, { l: 'CAPA', f: 'tiene_capa', bool: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows.map(r => ({ ...r, tiene_capa: r.tiene_capa })), 'no_conformidades')}`;
  },

  _pCorrectivas() {
    const tabs = ['Todas', 'Abiertas', 'En Proceso', 'Cerradas'];
    const estMap = ['', 'abierta', 'en_proceso', 'cerrada'];
    const rows = estMap[this.tabIdx] ? CalidadData.data.acciones_correctivas.filter(c => c.estatus === estMap[this.tabIdx]) : CalidadData.data.acciones_correctivas;
    return `${this._roleBar()}${this._header('Acciones Correctivas', 'CAPA correctivas · crearCapa() · efectividad · GrcSync',
      `<button class="cl-btn cl-btn-primary" data-action="crear-capa">+ Crear CAPA</button>`)}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Acciones Correctivas', [
        { l: 'ID', f: 'id', drill: true }, { l: 'NC', f: 'nc_id' }, { l: 'Descripción', f: 'descripcion' },
        { l: 'Responsable', f: 'responsable' }, { l: 'Compromiso', f: 'fecha_compromiso' },
        { l: 'Efectividad', f: 'efectividad_pct', pct: true, num: true }, { l: 'Vencido días', f: 'dias_vencido', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'acciones_correctivas')}`;
  },

  _pPreventivas() {
    return `${this._roleBar()}${this._header('Acciones Preventivas', 'Prevención de NC · capacitación · checklist reforzado')}
      ${this._filters()}${this._table('Acciones Preventivas', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Descripción', f: 'descripcion' }, { l: 'Responsable', f: 'responsable' },
        { l: 'Compromiso', f: 'fecha_compromiso' }, { l: 'Cierre', f: 'fecha_cierre' },
        { l: 'Efectividad', f: 'efectividad_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.acciones_preventivas, 'acciones_preventivas', false)}`;
  },

  _pRiesgos() {
    const tabs = ['Todos', 'Activos', 'Mitigados'];
    const estMap = ['', 'activo', 'mitigado'];
    const rows = estMap[this.tabIdx] ? CalidadData.data.riesgos_calidad.filter(r => r.estatus === estMap[this.tabIdx]) : CalidadData.data.riesgos_calidad;
    return `${this._roleBar()}${this._header('Riesgos de Calidad', 'Matriz probabilidad × impacto · tratamiento · sync Riesgos GRC')}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('Riesgos Identificados', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Riesgo', f: 'nombre' }, { l: 'Categoría', f: 'categoria', badge: true },
        { l: 'Área', f: 'area' }, { l: 'Prob.', f: 'probabilidad', num: true }, { l: 'Impacto', f: 'impacto', num: true },
        { l: 'Nivel', f: 'nivel', num: true }, { l: 'Tratamiento', f: 'tratamiento' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'riesgos_calidad', false)}`;
  },

  _pAuditorias() {
    return `${this._roleBar()}${this._header('Auditorías', 'Internas · Externas · COFEPRIS · hallazgos · NC generadas')}
      ${this._filters()}${this._table('Programa de Auditorías', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Alcance', f: 'alcance' }, { l: 'Auditor', f: 'auditor' },
        { l: 'Hallazgos', f: 'hallazgos', num: true }, { l: 'NC Gen.', f: 'nc_generadas', num: true },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.auditorias, 'auditorias', false)}`;
  },

  _pCertificaciones() {
    return `${this._roleBar()}${this._header('Certificaciones', 'NOM-251 · ISO 9001 · HACCP · BRC Food · vigencias')}
      ${this._alerts()}${this._table('Certificaciones y Normas', [
        { l: 'ID', f: 'id' }, { l: 'Norma', f: 'norma', badge: true }, { l: 'Organismo', f: 'organismo' },
        { l: 'Alcance', f: 'alcance' }, { l: 'Inicio', f: 'vigencia_inicio' }, { l: 'Fin', f: 'vigencia_fin' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.certificaciones, 'certificaciones', false)}`;
  },

  _pCambios() {
    return `${this._roleBar()}${this._header('Gestión de Cambios', 'Cambios documentales · proveedores · procesos · evaluación impacto')}
      ${this._table('Solicitudes de Cambio', [
        { l: 'ID', f: 'id' }, { l: 'Título', f: 'titulo', drill: true }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Fecha', f: 'fecha' }, { l: 'Impacto', f: 'impacto', badge: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.cambios_sgc, 'cambios_sgc', false)}`;
  },

  _pSpc() {
    return `${this._roleBar()}${this._header('SPC / Control Estadístico', 'Mediciones · UCL/LCL · procesos cocina y cadena de frío')}
      ${this._filters()}
      ${this._table('Mediciones SPC', [
        { l: 'ID', f: 'id' }, { l: 'Fecha', f: 'fecha' }, { l: 'Proceso', f: 'proceso', badge: true },
        { l: 'Parámetro', f: 'parametro' }, { l: 'Valor', f: 'valor', numFmt: 2, num: true },
        { l: 'LCL', f: 'lcl', numFmt: 2, num: true }, { l: 'UCL', f: 'ucl', numFmt: 2, num: true },
        { l: 'Fuera Control', f: 'fuera_control', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.spc_mediciones.map(s => ({ ...s, fuera_control: s.fuera_control })), 'spc_mediciones', false)}
      <div class="cl-chart-grid">${this._chart('cl-chart-spc', 'Carta de Control SPC')}</div>`;
  },

  _pIndicadores() {
    return `${this._roleBar()}${this._header('Indicadores de Calidad', 'Metas vs actual · cumplimiento · periodo 2026-05')}
      ${this._table('Metas e Indicadores', [
        { l: 'ID', f: 'id' }, { l: 'Indicador', f: 'indicador', drill: true }, { l: 'Meta', f: 'meta', num: true },
        { l: 'Actual', f: 'actual', numFmt: 2, num: true }, { l: 'Unidad', f: 'unidad' },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true }, { l: 'Periodo', f: 'periodo' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.metas_calidad, 'metas_calidad', false)}`;
  },

  _pSatisfaccion() {
    return `${this._roleBar()}${this._header('Satisfacción del Cliente', 'CSAT · Encuestas evento · feedback catering y banquetes')}
      ${this._filters()}${this._table('Encuestas de Satisfacción', [
        { l: 'ID', f: 'id' }, { l: 'Cliente', f: 'cliente' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Fecha', f: 'fecha' }, { l: 'Puntaje', f: 'puntaje', numFmt: 1, num: true },
        { l: 'Comentario', f: 'comentario' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.encuestas_satisfaccion, 'encuestas_satisfaccion', false)}`;
  },

  _pMejora() {
    return `${this._roleBar()}${this._header('Mejora Continua', 'Proyectos Kaizen · ahorro estimado · avance')}
      ${this._table('Proyectos de Mejora', [
        { l: 'ID', f: 'id' }, { l: 'Proyecto', f: 'titulo', drill: true }, { l: 'Área', f: 'area', badge: true },
        { l: 'Responsable', f: 'responsable' }, { l: 'Avance', f: 'avance_pct', prog: true },
        { l: 'Ahorro Est.', f: 'ahorro_estimado', money: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.proyectos_mejora, 'proyectos_mejora', false)}`;
  },

  _pProduccion() {
    return `${this._roleBar()}${this._header('Calidad en Producción', 'Lotes · FPY · retrabajo · liberación cocina')}
      ${this._table('Control de Lotes', [
        { l: 'ID', f: 'id' }, { l: 'Lote', f: 'lote', drill: true }, { l: 'Producto', f: 'producto' },
        { l: 'Área', f: 'area', badge: true }, { l: 'Inspección', f: 'inspeccion' },
        { l: 'FPY %', f: 'fpy_pct', pct: true, num: true }, { l: 'Retrabajo', f: 'retrabajo', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.controles_produccion, 'controles_produccion', false)}`;
  },

  _pServicios() {
    return `${this._roleBar()}${this._header('Calidad en Servicios', 'Catering · banquetes · puntualidad · temperatura · presentación')}
      ${this._table('Control de Servicios', [
        { l: 'ID', f: 'id' }, { l: 'Servicio', f: 'servicio' }, { l: 'Cliente', f: 'cliente' },
        { l: 'Puntualidad %', f: 'puntualidad_pct', num: true }, { l: 'Presentación', f: 'presentacion', numFmt: 1, num: true },
        { l: 'Temp. OK', f: 'temperatura_ok', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.controles_servicio.map(s => ({ ...s, temperatura_ok: s.temperatura_ok })), 'controles_servicio', false)}`;
  },

  _pCapacitacion() {
    const tabs = ['Todas', 'Completadas', 'En Curso', 'Programadas'];
    const estMap = ['', 'completada', 'en_curso', 'programada'];
    const rows = estMap[this.tabIdx] ? CalidadData.data.capacitacion.filter(c => c.estatus === estMap[this.tabIdx]) : CalidadData.data.capacitacion;
    return `${this._roleBar()}${this._header('Capacitación en Calidad', 'HACCP · Alérgenos · Auditor Interno · BPM COFEPRIS')}
      ${this._tabs(tabs)}${this._table('Programa de Capacitación', [
        { l: 'ID', f: 'id' }, { l: 'Curso', f: 'curso', drill: true }, { l: 'Participantes', f: 'participantes', num: true },
        { l: 'Horas', f: 'horas', num: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Instructor', f: 'instructor' },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'capacitacion', false)}`;
  },

  _pKpis() {
    const k = CalidadData.getKpis();
    return `${this._roleBar()}${this._header('KPI de Calidad', 'FPY · NC · CAPA · Auditorías · Satisfacción · Proveedores')}
      ${this._kpis([
        { label: 'FPY Producción', value: CalidadData._pct(k.fpy), cls: 'ok' },
        { label: 'NC Abiertas', value: k.nc_abiertas, cls: k.nc_abiertas <= 3 ? 'ok' : 'warn' },
        { label: 'CAPA Abiertas', value: k.capas_abiertas },
        { label: 'CAPA a Tiempo', value: CalidadData._pct(k.capa_a_tiempo), cls: 'ok' },
        { label: 'Efectividad CAPA', value: CalidadData._pct(k.efectividad_capa) },
        { label: 'Cumpl. Auditorías', value: CalidadData._pct(k.cumplimiento_auditorias) },
        { label: 'Satisfacción', value: k.satisfaccion_promedio.toFixed(1) },
        { label: 'Calif. Proveedores', value: k.calificacion_proveedores.toFixed(1) + '/5' },
        { label: 'Inspecciones Mes', value: k.inspecciones_mes },
        { label: 'Riesgos Altos', value: k.riesgos_altos, cls: k.riesgos_altos ? 'alert' : 'ok' }
      ])}
      <div class="cl-chart-grid">
        ${this._chart('cl-chart-kpi', 'Dashboard KPI Calidad')}
        ${this._chart('cl-chart-nc', 'Tendencia NC 12 Meses')}
        ${this._chart('cl-chart-capa', 'Estado CAPA')}
        ${this._chart('cl-chart-area', 'NC por Área')}
      </div>
      ${this._heatmap()}`;
  },

  _pBi() {
    const porArea = CalidadData.getNcPorArea();
    return `${this._roleBar()}${this._header('Business Intelligence Calidad', 'Tendencias · heatmap · forecast NC · análisis por área')}
      ${this._heatmap()}
      <div class="cl-chart-grid">
        ${this._chart('cl-chart-bi', 'Análisis BI — NC y Tendencia')}
        ${this._chart('cl-chart-area', 'Distribución por Área')}
        ${this._chart('cl-chart-nc', 'Serie Temporal NC')}
        ${this._chart('cl-chart-spc', 'Control Estadístico')}
      </div>
      ${this._table('Resumen NC por Área', [
        { l: 'Área', f: 'area', badge: true }, { l: 'Cantidad NC', f: 'cantidad', num: true }
      ], porArea, null, false)}`;
  },

  _pAutorizaciones() {
    return `${this._roleBar()}${this._header('Autorizaciones', 'Liberación condicional · desviaciones · proveedores condicionados')}
      ${this._filters()}${this._table('Solicitudes de Autorización', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Área', f: 'area' }, { l: 'Nivel', f: 'nivel', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], CalidadData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'NC · CAPA · Auditorías · SPC · Satisfacción · ejecutivo calidad')}
      <div class="cl-card"><div class="cl-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['No Conformidades', 'Acciones CAPA', 'Auditorías SGC', 'Inspecciones', 'SPC Control', 'Satisfacción Cliente', 'Riesgos Calidad', 'Proveedores', 'Ejecutivo Calidad', 'Heatmap NC'].map(r =>
          `<button class="cl-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="cl-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pConfig() {
    const c = CalidadData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Metas SGC · integraciones GrcSync · áreas críticas · auditoría del sistema')}
      <div class="cl-card"><div class="cl-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'areas_criticas'].includes(k)).map(([k, v]) =>
          `<div class="cl-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--cl-border)"><span>${k.replace(/_/g, ' ')}</span><span>${Array.isArray(v) ? v.join(', ') : v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--cl-primary)">Áreas Críticas</h4>
        <p style="font-size:13px">${(c.areas_criticas || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--cl-primary)">Integraciones GRC</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="cl-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="cl-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>
      <h3 style="margin:20px 0 10px;font-size:15px;color:var(--cl-primary)">Auditoría del Sistema — Bitácora</h3>
      ${this._filters()}
      ${this._table('Bitácora de Cambios', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], CalidadData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], CalidadData.data.auditoria, 'auditoria', false)}`;
  }
};

window.CalidadModule = CalidadModule;