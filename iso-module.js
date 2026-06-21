/**
 * ISO MODULE V20 — ERP Eben Ezer Aviation
 * Sistema de Gestión Integrado · 24 menús · GrcSync · Normas ISO/AS9100/HACCP
 */
const IsoModule = {
  route: 'iso', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', norma: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {},

  _subId(r) { return r === 'iso' ? 'dashboard' : r.replace('iso-', ''); },
  isIsoRoute(r) { return r === 'iso' || (r && r.startsWith('iso-')); },

  render(route) {
    IsoData.init();
    this.route = route || 'iso';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="iso-module">
      <aside class="iso-sidebar">${this._nav()}</aside>
      <div class="iso-main" id="iso-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    IsoData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="iso-sidebar-header"><h2>🏅 ISO / SGI</h2><p>${IsoData.data?.meta?.empresa || 'El Sabor Norteño'} · V20</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="iso-nav-group"><div class="iso-nav-title">${gr}</div>
        ${items.map(s => `<a href="#iso${s.id === 'dashboard' ? '' : '-' + s.id}" class="iso-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = IsoData.CURRENT_USER;
    return `<div class="is-role-bar"><span>Rol GRC:</span><select id="is-rol">${Object.entries(IsoData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--is-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="is-header"><div><h1>${t}</h1><p>${d}</p></div><div class="is-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="is-kpi-grid">${c.map(k => `<div class="is-kpi ${k.cls || ''}"><div class="is-kpi-label">${k.label}</div><div class="is-kpi-value">${k.value}</div>${k.sub ? `<div class="is-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },

  _badge(s) {
    const m = {
      activo: 'green', activa: 'green', vigente: 'green', aprobado: 'green', aprobada: 'green', certificado: 'green',
      cumple: 'green', conforme: 'green', cerrada: 'green', cerrado: 'green', completada: 'green', implementado: 'green',
      en_meta: 'green', cerrada_capa: 'green',
      cerrada_aud: 'gray', finalizada: 'gray',
      nuevo: 'blue', abierta: 'blue', abierto: 'blue', en_proceso: 'blue', programada: 'blue', en_evaluacion: 'blue',
      en_progreso: 'blue', en_seguimiento: 'blue', en_proceso_cert: 'blue', en_curso: 'blue', planificada: 'blue',
      borrador: 'yellow', pendiente: 'yellow', condicionado: 'yellow', atencion: 'yellow', por_vencer: 'yellow',
      critico: 'red', fuera_meta: 'red', rechazada: 'red', alta: 'red'
    };
    return `<span class="is-badge is-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },

  _prog(pct) { const cls = pct >= 100 ? 'alert' : pct >= 90 ? 'warn' : 'ok'; return `<div class="is-progress"><div class="is-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = IsoData.data.meta.months, normas = ['Todos', ...IsoData.data.meta.normas];
    return `<div class="is-filters">
      <div class="is-filter"><label>Buscar</label><input class="is-fi" data-f="search" value="${f.search}"></div>
      <div class="is-filter"><label>Periodo</label><select class="is-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="is-filter"><label>Estatus</label><select class="is-fi" data-f="estatus">${['Todos','activo','vigente','abierta','cerrada','en_proceso','programada','pendiente','aprobado','certificado','en_proceso_cert','critico','cumple','conforme','completada','implementado','en_meta','fuera_meta','condicionado','por_vencer'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      <div class="is-filter"><label>Norma</label><select class="is-fi" data-f="norma">${normas.map(s => `<option ${f.norma === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = IsoData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = IsoData.paginate(filtered, this.page, this.pageSize);
    return `<div class="is-card"><div class="is-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--is-muted)">${total} registros</span></div>
      <div class="is-table-wrap"><table class="is-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.severidad === 'alta' || r.nivel >= 15 || r.estatus === 'critico' ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = IsoData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = IsoData._pct(v);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--is-primary);font-weight:600">${r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'capa' && r.estatus === 'abierta' ? `<button class="is-btn is-btn-sm is-btn-primary" data-act="cerrar-capa" data-id="${r.id}">Cerrar</button>` : ''}
        ${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="is-btn is-btn-sm is-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="is-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="is-btn is-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="is-btn is-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="is-chart-box"><h3>${title}</h3><div class="is-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="is-tabs">${labels.map((l, i) => `<div class="is-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = IsoData.data.alertas || [];
    return a.length ? a.slice(0, 6).map(x => `<div class="is-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), sgi: () => this._pSgi(), normas: () => this._pNormas(),
      documental: () => this._pDocumental(), auditorias: () => this._pAuditorias(),
      'no-conformidades': () => this._pNoConformidades(), capa: () => this._pCapa(), riesgos: () => this._pRiesgos(),
      kpi: () => this._pKpi(), cambios: () => this._pCambios(), capacitacion: () => this._pCapacitacion(),
      legal: () => this._pLegal(), mejora: () => this._pMejora(), proveedores: () => this._pProveedores(),
      partes: () => this._pPartes(), 'control-op': () => this._pControlOp(), incidentes: () => this._pIncidentes(),
      certificaciones: () => this._pCertificaciones(), bi: () => this._pBi(), ia: () => this._pIa(),
      reportes: () => this._pReportes(), auditoria: () => this._pAuditoria(), autorizaciones: () => this._pAutorizaciones(),
      config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.iso-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'iso' : 'iso-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => {
      if (el.dataset.act === 'drill') e.preventDefault();
      this._action(el.dataset.act || el.dataset.action, el.dataset);
    });
    area.querySelectorAll('.is-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.is-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#is-rol')?.addEventListener('change', e => { IsoData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol GRC: ' + IsoData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('iso-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración ISO?')) { IsoData.reset(); this.render(this.route); } return; }
    if (act === 'sync-grc') { IsoData.sync(); Notifications?.toast?.('Sincronización GrcSync completada'); this._refresh(); return; }
    if (act === 'nueva-nc') return this._modalNc();
    if (act === 'nueva-capa') return this._modalCapa();
    if (act === 'cerrar-capa') { const r = IsoData.cerrarCapa(ds.id); Notifications?.toast?.(r.error || 'CAPA cerrada — sync GrcSync'); this._refresh(); }
    if (act === 'aprobar-aut') { const r = IsoData.aprobarAutorizacion(ds.id); Notifications?.toast?.(r.error || 'Autorización aprobada'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalNc() {
    const normas = IsoData.data.meta.normas;
    const ov = document.createElement('div'); ov.className = 'is-modal-overlay';
    ov.innerHTML = `<div class="is-modal"><div class="is-modal-head"><h2>Registrar No Conformidad</h2><button class="is-btn is-btn-sm" id="ix">✕</button></div>
      <div class="is-modal-body">
        <div class="is-form-group"><label>Norma</label><select id="mn-norma">${normas.map(n => `<option>${n}</option>`).join('')}</select></div>
        <div class="is-form-group"><label>Proceso</label><input id="mn-proc" placeholder="Ej. Cocina Fría"></div>
        <div class="is-form-group"><label>Severidad</label><select id="mn-sev"><option>media</option><option>baja</option><option>alta</option></select></div>
        <div class="is-form-group"><label>Descripción</label><textarea id="mn-desc" rows="3"></textarea></div>
      </div><div class="is-modal-foot"><button class="is-btn" id="cc">Cancelar</button><button class="is-btn is-btn-primary" id="cs">Registrar + GrcSync</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#ix').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = IsoData.registrarNc({ norma: ov.querySelector('#mn-norma').value, proceso: ov.querySelector('#mn-proc').value, severidad: ov.querySelector('#mn-sev').value, descripcion: ov.querySelector('#mn-desc').value });
      Notifications?.toast?.(r.error || 'NC registrada — GrcSync'); close(); this._refresh();
    };
  },

  _modalCapa() {
    const ncs = IsoData.data.no_conformidades_iso.filter(n => n.estatus !== 'cerrada').slice(0, 15);
    const ov = document.createElement('div'); ov.className = 'is-modal-overlay';
    ov.innerHTML = `<div class="is-modal"><div class="is-modal-head"><h2>Nueva Acción CAPA</h2><button class="is-btn is-btn-sm" id="ix">✕</button></div>
      <div class="is-modal-body">
        <div class="is-form-group"><label>NC Relacionada</label><select id="mc-nc"><option value="">— Sin NC —</option>${ncs.map(n => `<option value="${n.id}">${n.id} — ${n.proceso}</option>`).join('')}</select></div>
        <div class="is-form-group"><label>Tipo</label><select id="mc-tipo"><option>correctiva</option><option>preventiva</option></select></div>
        <div class="is-form-group"><label>Descripción</label><textarea id="mc-desc" rows="3"></textarea></div>
      </div><div class="is-modal-foot"><button class="is-btn" id="cc">Cancelar</button><button class="is-btn is-btn-primary" id="cs">Crear CAPA</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#ix').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = IsoData.registrarCapa({ nc_id: ov.querySelector('#mc-nc').value, tipo: ov.querySelector('#mc-tipo').value, descripcion: ov.querySelector('#mc-desc').value });
      Notifications?.toast?.(r.error || 'CAPA creada — GrcSync'); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const tend = IsoData.getTendenciaCumplimiento();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const ncNorma = IsoData.getNcPorNorma();
    const riesgos = IsoData.getRiesgosPorCategoria();
    const cumpl = IsoData.getCumplimientoPorNorma();
    const k = IsoData.getKpis();
    const cfgs = {
      'is-chart-cumpl': { type: 'line', labels: months, datasets: [
        { label: 'Cumplimiento %', data: tend.map(c => c.cumplimiento), color: '#2563eb' },
        { label: 'NC', data: tend.map(c => c.nc * 10), color: '#dc2626' }
      ]},
      'is-chart-norma': { type: 'doughnut', labels: ncNorma.map(e => e.norma), data: ncNorma.map(e => e.cantidad), colors: ['#2563eb', '#60a5fa', '#1d4ed8', '#93c5fd', '#3b82f6', '#1e40af'] },
      'is-chart-riesgos': { type: 'bar', labels: riesgos.map(e => e.categoria), data: riesgos.map(e => e.cantidad), label: 'Riesgos', color: '#2563eb' },
      'is-chart-kpi': { type: 'bar', labels: ['Cumplimiento', 'Eficacia CAPA', 'KPIs en Meta', 'Certificaciones'], data: [k.cumplimiento_promedio, k.eficacia_capa, k.kpis_en_meta_pct, k.certificaciones_activas * 10], color: '#1d4ed8' },
      'is-chart-bi': { type: 'line', labels: cumpl.map(c => c.norma.split(' ')[0]), datasets: [
        { label: 'Cumplimiento Real', data: cumpl.map(c => c.cumplimiento), color: '#2563eb' },
        { label: 'Meta 95%', data: cumpl.map(() => 95), color: '#93c5fd' }
      ]}
    };
    document.querySelectorAll('.is-chart-canvas canvas').forEach(cv => {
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

  /* ── 24 PANELES ── */
  _pDashboard() {
    const k = IsoData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard ISO / SGI', 'Cumplimiento normativo · NC · CAPA · riesgos — sync GrcSync',
      `<button class="is-btn" data-action="sync-grc">↻ GrcSync</button>
       <button class="is-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="is-btn is-btn-primary" data-action="nueva-nc">+ NC</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Cumplimiento Prom.', value: IsoData._pct(k.cumplimiento_promedio), cls: k.cumplimiento_promedio >= 90 ? 'ok' : 'warn' },
        { label: 'NC Abiertas', value: k.nc_abiertas, cls: k.nc_abiertas ? 'alert' : 'ok' },
        { label: 'CAPA Abiertas', value: k.capa_abiertas, cls: k.capa_abiertas ? 'warn' : 'ok' },
        { label: 'Eficacia CAPA', value: IsoData._pct(k.eficacia_capa), cls: 'ok' },
        { label: 'Riesgos Críticos', value: k.riesgos_criticos, cls: k.riesgos_criticos ? 'alert' : 'ok' },
        { label: 'Docs Vigentes', value: k.documentos_vigentes },
        { label: 'Certificaciones', value: k.certificaciones_activas, cls: 'ok' },
        { label: 'KPIs en Meta', value: IsoData._pct(k.kpis_en_meta_pct), cls: k.kpis_en_meta_pct >= 80 ? 'ok' : 'warn' },
        { label: 'Alertas', value: k.alertas_activas, cls: k.alertas_activas ? 'alert' : 'ok' }
      ])}
      <div class="is-chart-grid">
        ${this._chart('is-chart-cumpl', 'Tendencia Cumplimiento vs NC')}
        ${this._chart('is-chart-norma', 'NC por Norma')}
        ${this._chart('is-chart-riesgos', 'Riesgos por Categoría')}
      </div>`;
  },

  _pSgi() {
    const s = IsoData.data.sgi;
    return `${this._roleBar()}${this._header('SGI Integrado', 'Políticas integradas · alcance · revisión por la dirección')}
      <div class="is-sgi-banner"><h3>Sistema de Gestión Integrado v${s.version}</h3><p>${s.alcance}</p></div>
      ${this._kpis([
        { label: 'Objetivos SGI', value: s.objetivos_count },
        { label: 'Procesos Mapeados', value: s.procesos_mapeados },
        { label: 'Revisión Dirección', value: s.revision_direccion },
        { label: 'Normas Activas', value: IsoData.NORMAS.length, cls: 'ok' }
      ])}
      <div class="is-card"><div class="is-card-head"><span>Políticas Integradas</span></div><div class="is-card-body">
        <div class="is-fin-line" style="margin-bottom:10px"><strong>Calidad:</strong> ${s.politica_calidad}</div>
        <div class="is-fin-line" style="margin-bottom:10px"><strong>Ambiental:</strong> ${s.politica_ambiental}</div>
        <div class="is-fin-line"><strong>SST:</strong> ${s.politica_sst}</div>
      </div></div>
      ${this._table('Normas del SGI', [
        { l: 'Código', f: 'codigo', badge: true }, { l: 'Nombre', f: 'nombre' }, { l: 'Ámbito', f: 'ambito' },
        { l: 'Cumplimiento', f: 'cumplimiento', pct: true, num: true }, { l: 'NC', f: 'no_conformidades', num: true },
        { l: 'Certificadora', f: 'certificadora' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], IsoData.data.normas, 'normas', false)}`;
  },

  _pNormas() {
    return `${this._roleBar()}${this._header('Normas y Estándares', 'ISO 9001 · 14001 · 45001 · 27001 · AS9100 · HACCP')}
      <div class="is-norma-grid">${IsoData.data.normas.map(n => `<div class="is-norma-card">
        <h4>${n.codigo}</h4><p>${n.nombre}</p>
        <div style="font-size:12px">Ámbito: ${n.ambito}</div>
        <div style="margin-top:8px">${this._prog(n.cumplimiento || 0)}</div>
        <div style="margin-top:8px">${this._badge(n.estatus)} · ${n.certificadora}</div>
      </div>`).join('')}</div>
      ${this._filters()}${this._table('Matriz de Normas', [
        { l: 'ID', f: 'id' }, { l: 'Código', f: 'codigo', drill: true }, { l: 'Cláusulas', f: 'clausulas', num: true },
        { l: 'Requisitos', f: 'requisitos', num: true }, { l: 'Cumplimiento', f: 'cumplimiento', pct: true, num: true },
        { l: 'Última Auditoría', f: 'ultima_auditoria' }, { l: 'Próxima', f: 'proxima_auditoria' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], IsoData.data.normas, 'normas', false)}`;
  },

  _pDocumental() {
    return `${this._roleBar()}${this._header('Control Documental', 'Procedimientos · instrucciones · formatos · planes HACCP')}
      ${this._alerts()}${this._filters()}
      ${this._table('Documentos del SGC', [
        { l: 'Folio', f: 'folio', drill: true }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Título', f: 'titulo' },
        { l: 'Proceso', f: 'proceso' }, { l: 'Norma', f: 'norma' }, { l: 'Versión', f: 'version' },
        { l: 'Responsable', f: 'responsable' }, { l: 'Vigencia', f: 'vigencia' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], IsoData.data.documental, 'documental', false)}`;
  },

  _pAuditorias() {
    const tabs = ['Todas', 'Cerradas', 'Programadas'];
    const estMap = ['', 'cerrada', 'programada'];
    const rows = estMap[this.tabIdx] ? IsoData.data.auditorias.filter(a => a.estatus === estMap[this.tabIdx]) : IsoData.data.auditorias;
    return `${this._roleBar()}${this._header('Auditorías', 'Internas · externas · certificación · surveillance')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Programa de Auditorías', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Norma', f: 'norma' },
        { l: 'Alcance', f: 'alcance' }, { l: 'Auditor', f: 'auditor' }, { l: 'Inicio', f: 'fecha_inicio' },
        { l: 'Hallazgos', f: 'hallazgos', num: true }, { l: 'Calificación', f: 'calificacion', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'auditorias', false)}`;
  },

  _pNoConformidades() {
    const tabs = ['Todas', 'Abiertas', 'En Proceso', 'Cerradas'];
    const estMap = ['', 'abierta', 'en_proceso', 'cerrada'];
    const rows = estMap[this.tabIdx] ? IsoData.data.no_conformidades_iso.filter(n => n.estatus === estMap[this.tabIdx]) : IsoData.data.no_conformidades_iso;
    return `${this._roleBar()}${this._header('No Conformidades', 'NC-ISO-* · sync Calidad/Compliance vía GrcSync',
      `<button class="is-btn is-btn-primary" data-action="nueva-nc">+ Registrar NC</button>`)}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('No Conformidades ISO', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Norma', f: 'norma', badge: true }, { l: 'Proceso', f: 'proceso' },
        { l: 'Origen', f: 'origen' }, { l: 'Severidad', f: 'severidad', badge: true }, { l: 'Responsable', f: 'responsable' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Días Abierta', f: 'dias_abierta', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'no_conformidades_iso')}`;
  },

  _pCapa() {
    const tabs = ['Todas', 'Abiertas', 'Cerradas'];
    const estMap = ['', 'abierta', 'cerrada'];
    const rows = estMap[this.tabIdx] ? IsoData.data.capa.filter(c => c.estatus === estMap[this.tabIdx]) : IsoData.data.capa;
    return `${this._roleBar()}${this._header('Acciones CAPA', 'Correctivas · preventivas · eficacia · GrcSync')}
      <button class="is-btn is-btn-primary" data-action="nueva-capa" style="margin-bottom:14px">+ Nueva CAPA</button>
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('Plan de Acciones CAPA', [
        { l: 'ID', f: 'id', drill: true }, { l: 'NC', f: 'nc_id' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Descripción', f: 'descripcion' }, { l: 'Responsable', f: 'responsable' },
        { l: 'Compromiso', f: 'fecha_compromiso' }, { l: 'Eficacia', f: 'efectividad', pct: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'capa')}`;
  },

  _pRiesgos() {
    return `${this._roleBar()}${this._header('Riesgos ISO', 'Matriz probabilidad × impacto · sync RiesgosData/GrcSync')}
      ${this._alerts()}${this._filters()}
      ${this._table('Registro de Riesgos', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Nombre', f: 'nombre' }, { l: 'Categoría', f: 'categoria', badge: true },
        { l: 'Proceso', f: 'proceso' }, { l: 'Norma', f: 'norma' }, { l: 'Prob.', f: 'probabilidad', num: true },
        { l: 'Impacto', f: 'impacto', num: true }, { l: 'Nivel', f: 'nivel', num: true },
        { l: 'Tratamiento', f: 'tratamiento' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], IsoData.data.riesgos_iso, 'riesgos_iso', false)}
      <div class="is-chart-grid">${this._chart('is-chart-riesgos', 'Distribución por Categoría')}</div>`;
  },

  _pKpi() {
    const k = IsoData.getKpis();
    return `${this._roleBar()}${this._header('KPI e Indicadores', 'Medición del SGI · metas · tendencias · eficacia')}
      ${this._kpis([
        { label: 'Cumplimiento', value: IsoData._pct(k.cumplimiento_promedio) },
        { label: 'KPIs en Meta', value: IsoData._pct(k.kpis_en_meta_pct), cls: 'ok' },
        { label: 'Eficacia CAPA', value: IsoData._pct(k.eficacia_capa) },
        { label: 'NC Abiertas', value: k.nc_abiertas, cls: k.nc_abiertas ? 'warn' : 'ok' }
      ])}
      ${this._filters()}${this._table('Indicadores del SGI', [
        { l: 'ID', f: 'id' }, { l: 'Indicador', f: 'nombre' }, { l: 'Norma', f: 'norma', badge: true },
        { l: 'Proceso', f: 'proceso' }, { l: 'Meta', f: 'meta', num: true }, { l: 'Real', f: 'real', num: true },
        { l: 'Unidad', f: 'unidad' }, { l: 'Periodo', f: 'periodo' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], IsoData.data.indicadores_kpi, 'indicadores_kpi', false)}
      <div class="is-chart-grid">${this._chart('is-chart-kpi', 'Dashboard KPI ISO')}${this._chart('is-chart-cumpl', 'Tendencia Cumplimiento')}</div>`;
  },

  _pCambios() {
    return `${this._roleBar()}${this._header('Gestión de Cambios', 'Cambios de proceso · documento · organización · tecnología')}
      ${this._filters()}${this._table('Solicitudes de Cambio', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Título', f: 'titulo' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Norma', f: 'norma' }, { l: 'Impacto', f: 'impacto', badge: true },
        { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], IsoData.data.cambios, 'cambios', false)}`;
  },

  _pCapacitacion() {
    const tabs = ['Todas', 'Completadas', 'Programadas'];
    const estMap = ['', 'completada', 'programada'];
    const rows = estMap[this.tabIdx] ? IsoData.data.capacitacion.filter(c => c.estatus === estMap[this.tabIdx]) : IsoData.data.capacitacion;
    return `${this._roleBar()}${this._header('Capacitación SGC', 'Competencias · auditor interno · HACCP · normas ISO')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Plan de Capacitación', [
        { l: 'ID', f: 'id' }, { l: 'Curso', f: 'curso' }, { l: 'Norma', f: 'norma', badge: true },
        { l: 'Instructor', f: 'instructor' }, { l: 'Fecha', f: 'fecha' }, { l: 'Participantes', f: 'participantes', num: true },
        { l: 'Horas', f: 'horas', num: true }, { l: 'Eval. Prom.', f: 'evaluacion_prom', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'capacitacion', false)}`;
  },

  _pLegal() {
    return `${this._roleBar()}${this._header('Requisitos Legales', 'NOM-251 · STPS · ambientales · permisos de operación')}
      ${this._filters()}${this._table('Matriz Legal', [
        { l: 'ID', f: 'id' }, { l: 'Norma Legal', f: 'norma_legal', badge: true }, { l: 'Descripción', f: 'descripcion' },
        { l: 'Autoridad', f: 'autoridad' }, { l: 'Evaluación', f: 'evaluacion' }, { l: 'Próxima', f: 'proxima' },
        { l: 'Cumplimiento', f: 'cumplimiento', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], IsoData.data.requisitos_legales, 'requisitos_legales', false)}`;
  },

  _pMejora() {
    return `${this._roleBar()}${this._header('Mejora Continua', 'Iniciativas · ahorros · avance · ciclo PDCA')}
      ${this._filters()}${this._table('Iniciativas de Mejora', [
        { l: 'ID', f: 'id' }, { l: 'Iniciativa', f: 'iniciativa' }, { l: 'Origen', f: 'origen', badge: true },
        { l: 'Responsable', f: 'responsable' }, { l: 'Ahorro Est.', f: 'ahorro_estimado', money: true, num: true },
        { l: 'Avance', f: 'avance', prog: true }, { l: 'Periodo', f: 'periodo' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], IsoData.data.mejora_continua, 'mejora_continua', false)}`;
  },

  _pProveedores() {
    return `${this._roleBar()}${this._header('Proveedores Calificados', 'Evaluación · aprobación · condicionamiento · trazabilidad')}
      ${this._filters()}${this._table('Proveedores Críticos SGI', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Categoría', f: 'categoria', badge: true },
        { l: 'Norma', f: 'norma' }, { l: 'Calificación', f: 'calificacion', num: true },
        { l: 'Última Eval.', f: 'ultima_eval' }, { l: 'NC Hist.', f: 'nc_historicas', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], IsoData.data.proveedores_calificados, 'proveedores_calificados', false)}`;
  },

  _pPartes() {
    return `${this._roleBar()}${this._header('Partes Interesadas', 'Clientes · colaboradores · reguladores · comunidad · EEA')}
      ${this._table('Mapa de Partes Interesadas', [
        { l: 'ID', f: 'id' }, { l: 'Parte', f: 'nombre' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Expectativa', f: 'expectativa' }, { l: 'Satisfacción', f: 'satisfaccion', num: true },
        { l: 'Comunicación', f: 'comunicacion' }, { l: 'Último Contacto', f: 'ultimo_contacto' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], IsoData.data.partes_interesadas, 'partes_interesadas', false)}`;
  },

  _pControlOp() {
    return `${this._roleBar()}${this._header('Control Operacional', 'CCP HACCP · temperaturas · checklists · calibración')}
      ${this._alerts()}${this._filters()}
      ${this._table('Controles Operacionales', [
        { l: 'ID', f: 'id' }, { l: 'Proceso', f: 'proceso' }, { l: 'Control', f: 'control', badge: true },
        { l: 'Norma', f: 'norma' }, { l: 'Frecuencia', f: 'frecuencia' }, { l: 'Cumplimiento', f: 'cumplimiento', pct: true, num: true },
        { l: 'Último Registro', f: 'ultimo_registro' }, { l: 'Responsable', f: 'responsable' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], IsoData.data.control_operacional, 'control_operacional', false)}`;
  },

  _pIncidentes() {
    const tabs = ['Todos', 'Abiertos', 'Cerrados'];
    const estMap = ['', 'abierto', 'cerrado'];
    const rows = estMap[this.tabIdx] ? IsoData.data.incidentes.filter(i => i.estatus === estMap[this.tabIdx]) : IsoData.data.incidentes;
    return `${this._roleBar()}${this._header('Incidentes', 'Inocuidad · SST · ambiental · seguridad de la información')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Registro de Incidentes', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Descripción', f: 'descripcion' },
        { l: 'Severidad', f: 'severidad', badge: true }, { l: 'Norma', f: 'norma' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Investigación', f: 'investigacion', badge: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'incidentes', false)}`;
  },

  _pCertificaciones() {
    return `${this._roleBar()}${this._header('Certificaciones', 'Certificados vigentes · surveillance · renovaciones')}
      ${this._alerts()}${this._filters()}
      ${this._table('Portafolio de Certificaciones', [
        { l: 'ID', f: 'id' }, { l: 'Norma', f: 'norma', badge: true }, { l: 'Certificadora', f: 'certificadora' },
        { l: 'Número', f: 'numero' }, { l: 'Emisión', f: 'emision' }, { l: 'Vigencia', f: 'vigencia' },
        { l: 'Alcance', f: 'alcance' }, { l: 'Surv.', f: 'auditorias_surv', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], IsoData.data.certificaciones, 'certificaciones', false)}`;
  },

  _pBi() {
    const cumpl = IsoData.getCumplimientoPorNorma();
    return `${this._roleBar()}${this._header('Business Intelligence', 'Análisis de cumplimiento · tendencias · brechas normativas')}
      <div class="is-chart-grid">
        ${this._chart('is-chart-bi', 'Cumplimiento por Norma vs Meta')}
        ${this._chart('is-chart-cumpl', 'Tendencia 12 Meses')}
        ${this._chart('is-chart-norma', 'NC por Norma')}
        ${this._chart('is-chart-riesgos', 'Riesgos por Categoría')}
      </div>
      ${this._table('Resumen por Norma', [
        { l: 'Norma', f: 'norma', badge: true }, { l: 'Cumplimiento', f: 'cumplimiento', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], cumpl, null, false)}`;
  },

  _pIa() {
    const insights = IsoData.data.ia_insights;
    return `${this._roleBar()}${this._header('IA de Cumplimiento', 'Predicciones · brechas · CAPA recurrentes · preparación auditorías')}
      ${insights.map(i => `<div class="is-ia-card"><strong>${i.tipo}</strong> — ${i.referencia}<br>${i.mensaje}
        <div class="is-ia-conf">Confianza: ${(i.confianza * 100).toFixed(0)}%</div></div>`).join('')}
      ${this._table('Insights IA', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Mensaje', f: 'mensaje' }, { l: 'Confianza', f: 'confianza', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], insights, null, false)}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'SGI · auditorías · NC/CAPA · certificaciones · ejecutivo GRC')}
      <div class="is-card"><div class="is-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Dashboard SGI', 'Matriz de Normas', 'NC y CAPA', 'Riesgos ISO', 'Auditorías', 'Control Documental', 'Certificaciones', 'Ejecutivo GRC', 'Legal y Compliance'].map(r =>
          `<button class="is-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="is-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Bitácora · trazabilidad · compliance SGI')}
      ${this._filters()}
      ${this._table('Bitácora de Cambios', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], IsoData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], IsoData.data.auditoria, 'auditoria', false)}`;
  },

  _pAutorizaciones() {
    return `${this._roleBar()}${this._header('Autorizaciones', 'Excepciones documentales · extensiones CAPA · cambios mayores SGI')}
      ${this._filters()}${this._table('Solicitudes de Autorización', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Nivel', f: 'nivel', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], IsoData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pConfig() {
    const c = IsoData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'SGI · metas · integraciones GrcSync · normas activas')}
      <div class="is-card"><div class="is-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'normas_activas'].includes(k)).map(([k, v]) =>
          `<div class="is-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--is-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--is-primary)">Normas Activas</h4>
        <p style="font-size:13px">${(c.normas_activas || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--is-primary)">Integraciones GRC</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="is-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="is-btn" data-action="sync-grc" style="margin-top:10px;margin-right:8px">Sincronizar GrcSync</button>
      <button class="is-btn" data-action="reset">Restaurar datos demo</button>`;
  }
};

window.IsoModule = IsoModule;