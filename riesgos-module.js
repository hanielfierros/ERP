/**
 * RIESGOS MODULE V20 — ERP Eben Ezer Aviation
 * Gestión de Riesgos ERM · 26 menús · Matriz 5×5 · GrcSync
 */
const RiesgosModule = {
  route: 'riesgos', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', categoria: 'Todos', nivel: 'Todos' },
  page: 1, pageSize: 12, sortField: 'nivel', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {},

  _subId(r) { return r === 'riesgos' ? 'dashboard' : r.replace('riesgos-', ''); },
  isRiesgosRoute(r) { return r === 'riesgos' || (r && r.startsWith('riesgos-')); },

  render(route) {
    RiesgosData.init();
    this.route = route || 'riesgos';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="riesgos-module">
      <aside class="riesgos-sidebar">${this._nav()}</aside>
      <div class="riesgos-main" id="riesgos-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    RiesgosData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="riesgos-sidebar-header"><h2>⚠️ Gestión de Riesgos</h2><p>${RiesgosData.data?.meta?.empresa || 'Eben Ezer Aviation'} · V20</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="riesgos-nav-group"><div class="riesgos-nav-title">${gr}</div>
        ${items.map(s => `<a href="#riesgos${s.id === 'dashboard' ? '' : '-' + s.id}" class="riesgos-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = RiesgosData.CURRENT_USER;
    return `<div class="rk-role-bar"><span>Rol:</span><select id="rk-rol">${Object.entries(RiesgosData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--rk-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="rk-header"><div><h1>${t}</h1><p>${d}</p></div><div class="rk-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="rk-kpi-grid">${c.map(k => `<div class="rk-kpi ${k.cls || ''}"><div class="rk-kpi-label">${k.label}</div><div class="rk-kpi-value">${k.value}</div>${k.sub ? `<div class="rk-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },

  _badge(s) {
    const m = {
      activo: 'green', vigente: 'green', aprobado: 'green', completada: 'green', completado: 'green', cumple: 'green', normal: 'green', cerrado: 'gray', bajo: 'green',
      monitoreo: 'blue', en_curso: 'blue', investigacion: 'blue', parcial: 'yellow', pendiente: 'yellow', por_probar: 'yellow', alerta: 'red',
      alto: 'red', critico: 'red', media: 'orange', alta: 'red', abierto: 'red'
    };
    return `<span class="rk-badge rk-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },

  _nivelPill(n) {
    const cls = RiesgosData._nivelClass(n);
    return `<span class="rk-nivel-pill ${cls}" style="background:${RiesgosData._nivelColor(n)}">${n} · ${RiesgosData._nivelLabel(n)}</span>`;
  },

  _prog(pct) { const cls = pct >= 100 ? 'ok' : pct >= 60 ? 'warn' : 'alert'; return `<div class="rk-progress"><div class="rk-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(0)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = RiesgosData.data.meta.months;
    const cats = ['Todos', ...RiesgosData.CATEGORIAS];
    return `<div class="rk-filters">
      <div class="rk-filter"><label>Buscar</label><input class="rk-fi" data-f="search" value="${f.search}"></div>
      <div class="rk-filter"><label>Periodo</label><select class="rk-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="rk-filter"><label>Categoría</label><select class="rk-fi" data-f="categoria">${cats.map(c => `<option ${f.categoria === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="rk-filter"><label>Nivel</label><select class="rk-fi" data-f="nivel"><option>Todos</option><option value="critico" ${f.nivel === 'critico' ? 'selected' : ''}>Crítico</option><option value="alto" ${f.nivel === 'alto' ? 'selected' : ''}>Alto</option><option value="medio" ${f.nivel === 'medio' ? 'selected' : ''}>Medio</option><option value="bajo" ${f.nivel === 'bajo' ? 'selected' : ''}>Bajo</option></select></div>
      <div class="rk-filter"><label>Estatus</label><select class="rk-fi" data-f="estatus">${['Todos','activo','monitoreo','cerrado','pendiente','en_curso','completado','abierto','cerrado','investigacion','vigente','cumple','parcial','aprobado'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = RiesgosData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = RiesgosData.paginate(filtered, this.page, this.pageSize);
    return `<div class="rk-card"><div class="rk-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--rk-muted)">${total} registros</span></div>
      <div class="rk-table-wrap"><table class="rk-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.nivel >= 20 || r.severidad === 'alta' ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = RiesgosData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.nivel) v = this._nivelPill(r[c.f] || r.nivel);
        if (c.pct) v = RiesgosData._pct(v);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.kri) v = `<span class="rk-kri-semaforo ${r.estado_semaforo || 'verde'}"></span>${v}`;
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--rk-primary);font-weight:600">${r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'riesgos' && r.estatus === 'activo' ? `<button class="rk-btn rk-btn-sm" data-act="actualizar-riesgo" data-id="${r.id}">Evaluar</button>` : ''}
        ${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="rk-btn rk-btn-sm rk-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="rk-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="rk-btn rk-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="rk-btn rk-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="rk-chart-box"><h3>${title}</h3><div class="rk-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="rk-tabs">${labels.map((l, i) => `<div class="rk-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = RiesgosData.data.alertas || [];
    return a.length ? a.slice(0, 6).map(x => `<div class="rk-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _heatmap(title = 'Matriz de Riesgos 5×5 — Probabilidad × Impacto') {
    const hm = RiesgosData.getHeatmapData();
    const impactLabels = ['5 Muy Alto', '4 Alto', '3 Medio', '2 Bajo', '1 Muy Bajo'];
    const probLabels = ['1', '2', '3', '4', '5'];
    let cells = '';
    for (let imp = 5; imp >= 1; imp--) {
      cells += `<div class="rk-heatmap-y-head">${impactLabels[5 - imp]}</div>`;
      for (let prob = 1; prob <= 5; prob++) {
        const cell = hm.cells[imp - 1][prob - 1];
        const score = prob * imp;
        const cls = RiesgosData._nivelClass(score);
        const tips = cell.riesgos.map(r => r.id).join(', ') || 'Sin riesgos';
        cells += `<div class="rk-heatmap-cell ${cls}" title="P${prob} × I${imp} = ${score} · ${cell.count} riesgo(s)${tips !== 'Sin riesgos' ? ' — ' + tips : ''}">
          <span class="rk-heatmap-score">${score}</span>
          ${cell.count ? `<span class="rk-heatmap-count">${cell.count}</span>` : ''}
        </div>`;
      }
    }
    return `<div class="rk-heatmap-wrap"><h3>${title}</h3>
      <div class="rk-heatmap">
        <div class="rk-heatmap-y-title">Impacto</div>
        <div class="rk-heatmap-inner">
          <div class="rk-heatmap-grid">
            <div class="rk-heatmap-corner"></div>
            ${probLabels.map(p => `<div class="rk-heatmap-x-head">P${p}</div>`).join('')}
            ${cells}
          </div>
          <div class="rk-heatmap-x-title">Probabilidad →</div>
          <div class="rk-heatmap-legend">
            <span><i class="rk-level-bajo"></i> Bajo (1-4)</span>
            <span><i class="rk-level-medio"></i> Medio (5-9)</span>
            <span><i class="rk-level-medio-alto"></i> Medio-Alto (10-14)</span>
            <span><i class="rk-level-alto"></i> Alto (15-19)</span>
            <span><i class="rk-level-critico"></i> Crítico (20-25)</span>
            <span style="margin-left:auto">${hm.total} riesgos activos en matriz</span>
          </div>
        </div>
      </div></div>`;
  },

  _riesgosCols() {
    return [
      { l: 'Código', f: 'codigo', drill: true }, { l: 'Nombre', f: 'nombre' }, { l: 'Categoría', f: 'categoria', badge: true },
      { l: 'Prob.', f: 'probabilidad', num: true }, { l: 'Imp.', f: 'impacto', num: true },
      { l: 'Nivel', f: 'nivel', nivel: true, num: true }, { l: 'Tratamiento', f: 'tratamiento', badge: true },
      { l: 'Responsable', f: 'responsable' }, { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
    ];
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), erm: () => this._pErm(),
      identificacion: () => this._pIdentificacion(), evaluacion: () => this._pEvaluacion(),
      analisis: () => this._pAnalisis(), tratamiento: () => this._pTratamiento(), monitoreo: () => this._pMonitoreo(),
      operativos: () => this._pCategoria('Operativo', 'Riesgos Operativos', 'Procesos · cadena de suministro · operación diaria'),
      financieros: () => this._pCategoria('Financiero', 'Riesgos Financieros', 'Liquidez · tipo de cambio · concentración ingresos'),
      tecnologicos: () => this._pCategoria('Tecnológico', 'Riesgos Tecnológicos', 'TI · ciberseguridad · sistemas críticos'),
      legales: () => this._pCategoria('Legal', 'Riesgos Legales', 'Normativa · fiscal · laboral · regulatorio'),
      seguridad: () => this._pCategoria('Seguridad', 'Seguridad', 'Física · incendio · robo · protección activos'),
      proveedores: () => this._pProveedores(), clientes: () => this._pClientes(),
      incidentes: () => this._pIncidentes(), bcp: () => this._pBcp(), cumplimiento: () => this._pCumplimiento(),
      kri: () => this._pKri(), matriz: () => this._pMatriz(), escenarios: () => this._pEscenarios(),
      bi: () => this._pBi(), ia: () => this._pIa(), auditoria: () => this._pAuditoria(),
      reportes: () => this._pReportes(), autorizaciones: () => this._pAutorizaciones(), config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.riesgos-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'riesgos' : 'riesgos-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.rk-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.rk-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#rk-rol')?.addEventListener('change', e => { RiesgosData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + RiesgosData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('riesgos-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración Riesgos?')) { RiesgosData.reset(); this.render(this.route); } return; }
    if (act === 'identificar-riesgo') return this._modalIdentificar();
    if (act === 'actualizar-riesgo') return this._modalActualizar(ds.id);
    if (act === 'aprobar-aut') { const r = RiesgosData.aprobarAutorizacion(ds.id); Notifications?.toast?.(r.error || 'Autorización aprobada'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalIdentificar() {
    const ov = document.createElement('div'); ov.className = 'rk-modal-overlay';
    ov.innerHTML = `<div class="rk-modal"><div class="rk-modal-head"><h2>Identificar Riesgo</h2><button class="rk-btn rk-btn-sm" id="cx">✕</button></div>
      <div class="rk-modal-body">
        <div class="rk-form-group"><label>Nombre *</label><input id="ri-nombre" placeholder="Descripción del riesgo"></div>
        <div class="rk-form-group"><label>Categoría</label><select id="ri-cat">${RiesgosData.CATEGORIAS.map(c => `<option>${c}</option>`).join('')}</select></div>
        <div class="rk-form-group"><label>Probabilidad (1-5)</label><input type="number" id="ri-prob" min="1" max="5" value="3"></div>
        <div class="rk-form-group"><label>Impacto (1-5)</label><input type="number" id="ri-imp" min="1" max="5" value="3"></div>
        <div class="rk-form-group"><label>Tratamiento</label><select id="ri-trt">${RiesgosData.TRATAMIENTOS.map(t => `<option>${t}</option>`).join('')}</select></div>
        <div class="rk-form-group"><label>Descripción</label><textarea id="ri-desc" rows="3" placeholder="Contexto y causas"></textarea></div>
      </div><div class="rk-modal-foot"><button class="rk-btn" id="cc">Cancelar</button><button class="rk-btn rk-btn-primary" id="cs">Identificar → GrcSync</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = RiesgosData.identificarRiesgo({
        nombre: ov.querySelector('#ri-nombre').value,
        categoria: ov.querySelector('#ri-cat').value,
        probabilidad: parseInt(ov.querySelector('#ri-prob').value, 10) || 3,
        impacto: parseInt(ov.querySelector('#ri-imp').value, 10) || 3,
        tratamiento: ov.querySelector('#ri-trt').value,
        descripcion: ov.querySelector('#ri-desc').value
      });
      Notifications?.toast?.(r.error || `Riesgo identificado ${r.id} — sync GrcSync`);
      close(); this._refresh();
    };
  },

  _modalActualizar(id) {
    const riesgo = RiesgosData.data.riesgos.find(r => r.id === id);
    if (!riesgo) return;
    const ov = document.createElement('div'); ov.className = 'rk-modal-overlay';
    ov.innerHTML = `<div class="rk-modal"><div class="rk-modal-head"><h2>Actualizar Riesgo — ${id}</h2><button class="rk-btn rk-btn-sm" id="cx">✕</button></div>
      <div class="rk-modal-body">
        <p style="font-size:13px;margin:0 0 12px;color:var(--rk-muted)">${riesgo.nombre}</p>
        <div class="rk-form-group"><label>Probabilidad (1-5)</label><input type="number" id="ru-prob" min="1" max="5" value="${riesgo.probabilidad}"></div>
        <div class="rk-form-group"><label>Impacto (1-5)</label><input type="number" id="ru-imp" min="1" max="5" value="${riesgo.impacto}"></div>
        <div class="rk-form-group"><label>Tratamiento</label><select id="ru-trt">${RiesgosData.TRATAMIENTOS.map(t => `<option ${riesgo.tratamiento === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="rk-form-group"><label>Estatus</label><select id="ru-est"><option value="activo" ${riesgo.estatus === 'activo' ? 'selected' : ''}>activo</option><option value="monitoreo" ${riesgo.estatus === 'monitoreo' ? 'selected' : ''}>monitoreo</option><option value="cerrado" ${riesgo.estatus === 'cerrado' ? 'selected' : ''}>cerrado</option></select></div>
      </div><div class="rk-modal-foot"><button class="rk-btn" id="cc">Cancelar</button><button class="rk-btn rk-btn-primary" id="cs">Actualizar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = RiesgosData.actualizarRiesgo(id, {
        probabilidad: parseInt(ov.querySelector('#ru-prob').value, 10),
        impacto: parseInt(ov.querySelector('#ru-imp').value, 10),
        tratamiento: ov.querySelector('#ru-trt').value,
        estatus: ov.querySelector('#ru-est').value
      });
      Notifications?.toast?.(r.error || `Riesgo actualizado — nivel ${r.nivel}`);
      close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const tend = RiesgosData.getTendenciaRiesgos();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const cats = RiesgosData.getRiesgosPorCategoria();
    const niveles = RiesgosData.getRiesgosPorNivel();
    const k = RiesgosData.getKpis();
    const cfgs = {
      'rk-chart-tendencia': { type: 'line', labels: months, datasets: [
        { label: 'Identificados', data: tend.map(c => c.identificados), color: '#ea580c' },
        { label: 'Críticos', data: tend.map(c => c.criticos), color: '#dc2626' },
        { label: 'Cerrados', data: tend.map(c => c.cerrados), color: '#059669' }
      ]},
      'rk-chart-categoria': { type: 'doughnut', labels: cats.map(e => e.categoria), data: cats.map(e => e.cantidad), colors: ['#ea580c', '#fb923c', '#c2410c', '#f97316', '#fdba74', '#fed7aa', '#9a3412', '#7c2d12', '#ffedd5', '#fff7ed'] },
      'rk-chart-nivel': { type: 'bar', labels: niveles.map(e => e.label), data: niveles.map(e => e.cantidad), label: 'Riesgos por Nivel', color: '#ea580c' },
      'rk-chart-kpi': { type: 'bar', labels: ['Activos', 'Críticos', 'Score ERM', 'Sobre Tolerancia'], data: [k.riesgos_activos, k.riesgos_criticos, k.score_erm, k.sobre_tolerancia], color: '#c2410c' },
      'rk-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'Riesgos Activos', data: tend.map(c => c.identificados - c.cerrados), color: '#ea580c' },
        { label: 'Score ERM', data: tend.map(() => k.score_erm + Math.round(Math.random() * 8 - 4)), color: '#fb923c' },
        { label: 'Incidentes', data: tend.map(c => Math.round(c.criticos + Math.random() * 2)), color: '#dc2626' }
      ]}
    };
    document.querySelectorAll('.rk-chart-canvas canvas').forEach(cv => {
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

  /* ── 26 PANELES ── */
  _pDashboard() {
    const k = RiesgosData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard Riesgos', 'ERM · matriz 5×5 · KRI · incidentes — sync GrcSync Calidad/ISO/Compliance',
      `<button class="rk-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="rk-btn rk-btn-primary" data-action="identificar-riesgo">+ Identificar Riesgo</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Riesgos Activos', value: k.riesgos_activos, cls: 'warn' },
        { label: 'Críticos', value: k.riesgos_criticos, cls: k.riesgos_criticos ? 'alert' : 'ok' },
        { label: 'Score ERM', value: k.score_erm, cls: k.score_erm >= 70 ? 'ok' : 'warn' },
        { label: 'Sobre Tolerancia', value: k.sobre_tolerancia, cls: k.sobre_tolerancia ? 'alert' : 'ok' },
        { label: 'Incidentes Abiertos', value: k.incidentes_abiertos, cls: k.incidentes_abiertos ? 'warn' : 'ok' },
        { label: 'KRI en Rojo', value: k.kri_en_rojo, cls: k.kri_en_rojo ? 'alert' : 'ok' },
        { label: 'Tratamientos Pend.', value: k.tratamientos_pendientes },
        { label: 'Mitigados', value: k.riesgos_mitigados, cls: 'ok' },
        { label: 'Alertas', value: k.alertas_activas, cls: k.alertas_activas ? 'alert' : 'ok' }
      ])}
      ${this._heatmap('RISK HEATMAP — Probabilidad × Impacto')}
      <div class="rk-chart-grid">
        ${this._chart('rk-chart-tendencia', 'Tendencia de Riesgos')}
        ${this._chart('rk-chart-categoria', 'Por Categoría')}
        ${this._chart('rk-chart-nivel', 'Distribución por Nivel')}
      </div>`;
  },

  _pErm() {
    const e = RiesgosData.data.erm;
    return `${this._roleBar()}${this._header('Marco ERM', 'ISO 31000 · gobernanza · apetito y tolerancia al riesgo')}
      ${this._kpis([
        { label: 'Marco', value: e.marco }, { label: 'Apetito', value: e.apetito },
        { label: 'Tolerancia', value: e.tolerancia }, { label: 'Score ERM', value: e.score, cls: 'ok' },
        { label: 'Riesgos Activos', value: e.riesgos_activos }, { label: 'Críticos', value: e.riesgos_criticos, cls: e.riesgos_criticos ? 'alert' : 'ok' }
      ])}
      <div class="rk-card"><div class="rk-card-body">
        <div class="rk-fin-line" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--rk-border)"><span>Política</span><span>${e.politica}</span></div>
        <div class="rk-fin-line" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--rk-border)"><span>Comité</span><span>${e.comite}</span></div>
        <div class="rk-fin-line" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--rk-border)"><span>Revisión</span><span>${e.revision}</span></div>
        <div class="rk-fin-line" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--rk-border)"><span>Última revisión</span><span>${e.ultima_revision}</span></div>
        <div class="rk-fin-line" style="display:flex;justify-content:space-between;padding:8px 0"><span>Próxima revisión</span><span>${e.proxima_revision}</span></div>
        <h4 style="margin:16px 0 8px;color:var(--rk-primary)">Áreas bajo ERM</h4>
        <p style="font-size:13px">${(e.areas || []).join(' · ')}</p>
      </div></div>`;
  },

  _pIdentificacion() {
    return `${this._roleBar()}${this._header('Identificación de Riesgos', 'Fuentes · registro · identificarRiesgo() → GrcSync.onRiesgo',
      `<button class="rk-btn rk-btn-primary" data-action="identificar-riesgo">+ Identificar Riesgo</button>`)}
      ${this._filters()}${this._table('Registro de Riesgos Identificados', this._riesgosCols(), RiesgosData.data.riesgos, 'riesgos')}`;
  },

  _pEvaluacion() {
    return `${this._roleBar()}${this._header('Evaluación de Riesgos', 'Cualitativo · semi-cuantitativo · probabilidad × impacto')}
      ${this._filters()}${this._table('Evaluaciones', [
        { l: 'ID', f: 'id' }, { l: 'Riesgo', f: 'riesgo' }, { l: 'Método', f: 'metodo', badge: true },
        { l: 'Prob.', f: 'probabilidad', num: true }, { l: 'Imp.', f: 'impacto', num: true },
        { l: 'Nivel', f: 'nivel', nivel: true, num: true }, { l: 'Evaluador', f: 'evaluador' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], RiesgosData.data.evaluaciones, 'evaluaciones', false)}`;
  },

  _pAnalisis() {
    return `${this._roleBar()}${this._header('Análisis de Riesgos', 'Causa raíz · correlación · tendencias · sensibilidad')}
      ${this._filters()}${this._table('Análisis Realizados', [
        { l: 'ID', f: 'id' }, { l: 'Riesgo', f: 'riesgo' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Hallazgo', f: 'hallazgo' }, { l: 'Recomendación', f: 'recomendacion' },
        { l: 'Analista', f: 'analista' }, { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], RiesgosData.data.analisis, 'analisis', false)}`;
  },

  _pTratamiento() {
    return `${this._roleBar()}${this._header('Tratamiento de Riesgos', 'Evitar · reducir · transferir · aceptar — planes de acción')}
      ${this._filters()}${this._table('Planes de Tratamiento', [
        { l: 'ID', f: 'id' }, { l: 'Riesgo', f: 'riesgo' }, { l: 'Estrategia', f: 'estrategia', badge: true },
        { l: 'Plan', f: 'plan' }, { l: 'Responsable', f: 'responsable' },
        { l: 'Costo Est.', f: 'costo_estimado', money: true, num: true }, { l: 'Avance', f: 'avance_pct', prog: true },
        { l: 'Inicio', f: 'fecha_inicio' }, { l: 'Fin', f: 'fecha_fin' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], RiesgosData.data.tratamientos, 'tratamientos', false)}`;
  },

  _pMonitoreo() {
    const tabs = ['Todos', 'Normal', 'Alerta'];
    const estMap = ['', 'normal', 'alerta'];
    const rows = estMap[this.tabIdx] ? RiesgosData.data.monitoreo.filter(m => m.estatus === estMap[this.tabIdx]) : RiesgosData.data.monitoreo;
    return `${this._roleBar()}${this._header('Monitoreo de Riesgos', 'Revisiones periódicas · indicadores · alertas tempranas')}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('Monitoreo Activo', [
        { l: 'ID', f: 'id' }, { l: 'Riesgo', f: 'riesgo' }, { l: 'Frecuencia', f: 'frecuencia', badge: true },
        { l: 'Última Rev.', f: 'ultima_revision' }, { l: 'Próxima Rev.', f: 'proxima_revision' },
        { l: 'Indicador', f: 'indicador' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'monitoreo', false)}`;
  },

  _pCategoria(cat, title, desc) {
    const rows = RiesgosData.getRiesgosByCategoria(cat);
    return `${this._roleBar()}${this._header(title, desc,
      `<button class="rk-btn rk-btn-primary" data-action="identificar-riesgo">+ Identificar</button>`)}
      ${this._kpis([
        { label: 'Activos', value: rows.length },
        { label: 'Críticos', value: rows.filter(r => r.nivel >= 20).length, cls: rows.some(r => r.nivel >= 20) ? 'alert' : 'ok' },
        { label: 'Nivel Prom.', value: rows.length ? (rows.reduce((s, r) => s + r.nivel, 0) / rows.length).toFixed(1) : '0' }
      ])}
      ${this._filters()}${this._table(`Riesgos — ${cat}`, this._riesgosCols(), rows, 'riesgos')}`;
  },

  _pProveedores() {
    return `${this._roleBar()}${this._header('Riesgos de Proveedores', 'Dependencia · SLA · calidad · evaluación terceros')}
      ${this._table('Evaluación Proveedores', [
        { l: 'ID', f: 'id' }, { l: 'Proveedor', f: 'proveedor' }, { l: 'Categoría', f: 'categoria', badge: true },
        { l: 'Riesgo Principal', f: 'riesgo_principal' }, { l: 'Nivel', f: 'nivel', nivel: true, num: true },
        { l: 'Evaluación', f: 'evaluacion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], RiesgosData.data.proveedores_riesgo, 'proveedores_riesgo', false)}`;
  },

  _pClientes() {
    return `${this._roleBar()}${this._header('Riesgos de Clientes', 'Concentración · churn · reputación · contratos')}
      ${this._table('Perfil de Riesgo Clientes', [
        { l: 'ID', f: 'id' }, { l: 'Cliente', f: 'cliente' }, { l: 'Segmento', f: 'segmento', badge: true },
        { l: 'Riesgo', f: 'riesgo' }, { l: 'Nivel', f: 'nivel', nivel: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], RiesgosData.data.clientes_riesgo, 'clientes_riesgo', false)}`;
  },

  _pIncidentes() {
    const tabs = ['Todos', 'Abiertos', 'Investigación', 'Cerrados'];
    const estMap = ['', 'abierto', 'investigacion', 'cerrado'];
    const rows = estMap[this.tabIdx] ? RiesgosData.data.incidentes.filter(i => i.estatus === estMap[this.tabIdx]) : RiesgosData.data.incidentes;
    return `${this._roleBar()}${this._header('Incidentes', 'Eventos materializados · respuesta · vinculación a riesgos')}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('Registro de Incidentes', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Título', f: 'titulo' }, { l: 'Riesgo', f: 'riesgo_id' },
        { l: 'Severidad', f: 'severidad', badge: true }, { l: 'Fecha', f: 'fecha' },
        { l: 'Reportado', f: 'reportado_por' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'incidentes', false)}`;
  },

  _pBcp() {
    return `${this._roleBar()}${this._header('Continuidad del Negocio (BCP)', 'RTO · RPO · planes · pruebas periódicas')}
      ${this._table('Planes BCP', [
        { l: 'ID', f: 'id' }, { l: 'Plan', f: 'plan' }, { l: 'RTO (hrs)', f: 'rto_hrs', num: true },
        { l: 'RPO (hrs)', f: 'rpo_hrs', num: true }, { l: 'Responsable', f: 'responsable' },
        { l: 'Última Prueba', f: 'ultima_prueba' }, { l: 'Próxima Prueba', f: 'proxima_prueba' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], RiesgosData.data.bcp, 'bcp', false)}`;
  },

  _pCumplimiento() {
    return `${this._roleBar()}${this._header('Cumplimiento', 'ISO 31000 · NOM · LFPDPPP · marcos regulatorios')}
      ${this._table('Matriz de Cumplimiento', [
        { l: 'ID', f: 'id' }, { l: 'Marco', f: 'marco', badge: true }, { l: 'Requisito', f: 'requisito' },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', pct: true, num: true }, { l: 'Responsable', f: 'responsable' },
        { l: 'Revisión', f: 'fecha_revision' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], RiesgosData.data.cumplimiento, 'cumplimiento', false)}`;
  },

  _pKri() {
    return `${this._roleBar()}${this._header('KRI — Indicadores Clave de Riesgo', 'Umbrales verde/amarillo/rojo · monitoreo continuo')}
      ${this._alerts()}${this._table('Key Risk Indicators', [
        { l: 'ID', f: 'id' }, { l: 'Indicador', f: 'nombre' },
        { l: 'Valor', f: 'valor_actual', kri: true, num: true }, { l: 'Umbral Rojo', f: 'umbral_rojo', num: true },
        { l: 'Unidad', f: 'unidad' }, { l: 'Frecuencia', f: 'frecuencia', badge: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], RiesgosData.data.kri, 'kri', false)}
      <div class="rk-chart-grid">${this._chart('rk-chart-kpi', 'Dashboard KRI')}</div>`;
  },

  _pMatriz() {
    const activos = RiesgosData.data.riesgos.filter(r => r.estatus === 'activo' || r.estatus === 'monitoreo');
    return `${this._roleBar()}${this._header('Matriz de Riesgos', 'Heatmap 5×5 · probabilidad × impacto · posicionamiento de riesgos',
      `<button class="rk-btn" data-action="export" data-fmt="Matriz PDF">Exportar Matriz</button>
       <button class="rk-btn rk-btn-primary" data-action="identificar-riesgo">+ Riesgo</button>`)}
      ${this._heatmap('RISK HEATMAP — Matriz Completa 5×5')}
      ${this._table('Detalle de Riesgos en Matriz', this._riesgosCols(), activos, 'riesgos')}`;
  },

  _pEscenarios() {
    return `${this._roleBar()}${this._header('Análisis de Escenarios', 'Simulaciones · impacto financiero · planes de contingencia')}
      ${this._filters()}${this._table('Escenarios de Riesgo', [
        { l: 'ID', f: 'id' }, { l: 'Escenario', f: 'nombre' },
        { l: 'Prob.', f: 'probabilidad', num: true }, { l: 'Impacto $', f: 'impacto_financiero', money: true, num: true },
        { l: 'Duración días', f: 'duracion_dias', num: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], RiesgosData.data.escenarios, 'escenarios', false)}`;
  },

  _pBi() {
    return `${this._roleBar()}${this._header('Business Intelligence Riesgos', 'Tendencias · categorías · niveles · score ERM')}
      <div class="rk-chart-grid">
        ${this._chart('rk-chart-bi', 'Análisis BI Riesgos')}
        ${this._chart('rk-chart-tendencia', 'Tendencia 12 Meses')}
        ${this._chart('rk-chart-categoria', 'Por Categoría')}
        ${this._chart('rk-chart-nivel', 'Por Nivel de Riesgo')}
      </div>`;
  },

  _pIa() {
    const insights = RiesgosData.data.ia_insights;
    return `${this._roleBar()}${this._header('IA Predictiva de Riesgos', 'Predicciones · correlaciones · simulación escenarios')}
      ${insights.map(i => `<div class="rk-ia-card"><strong>${i.tipo}</strong> — ${i.referencia}<br>${i.mensaje}
        <div class="rk-ia-conf">Confianza: ${(i.confianza * 100).toFixed(0)}%</div></div>`).join('')}
      ${this._table('Insights IA', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Mensaje', f: 'mensaje' }, { l: 'Confianza', f: 'confianza', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], insights, null, false)}`;
  },

  _pAutorizaciones() {
    return `${this._roleBar()}${this._header('Autorizaciones', 'Aceptación de riesgo · planes de tratamiento · exceder tolerancia')}
      ${this._filters()}${this._table('Solicitudes de Autorización', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Nivel', f: 'nivel', num: true },
        { l: 'Justificación', f: 'justificacion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], RiesgosData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'Matriz · ERM · incidentes · KRI · ejecutivo de riesgos')}
      <div class="rk-card"><div class="rk-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Matriz de Riesgos', 'Reporte ERM', 'Incidentes', 'KRI Dashboard', 'Tratamientos', 'Escenarios', 'Por Categoría', 'Ejecutivo Riesgos', 'Compliance GRC'].map(r =>
          `<button class="rk-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="rk-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Bitácora · trazabilidad · compliance GRC')}
      ${this._filters()}
      ${this._table('Bitácora de Cambios', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], RiesgosData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], RiesgosData.data.auditoria, 'auditoria', false)}`;
  },

  _pConfig() {
    const c = RiesgosData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'ERM · escalas · tolerancia · integraciones GrcSync')}
      <div class="rk-card"><div class="rk-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones'].includes(k)).map(([k, v]) =>
          `<div class="rk-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--rk-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--rk-primary)">Integraciones GRC</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="rk-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="rk-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.RiesgosModule = RiesgosModule;