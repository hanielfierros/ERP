/**
 * OKRS MODULE V22 — ERP Eben Ezer Aviation
 * OKRs Corporativos · 23 menús · Kanban · Mapa Alineación · Check-ins · IntelligenceSync
 */
const OkrsModule = {
  route: 'okrs', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', nivel: 'Todos', area: 'Todos' },
  page: 1, pageSize: 12, sortField: 'avance_pct', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {},

  _subId(r) { return r === 'okrs' ? 'dashboard' : r.replace('okrs-', ''); },
  isOkrsRoute(r) { return r === 'okrs' || (r && r.startsWith('okrs-')); },

  render(route) {
    OkrsData.init();
    this.route = route || 'okrs';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="okrs-module">
      <aside class="okrs-sidebar">${this._nav()}</aside>
      <div class="okrs-main" id="okrs-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    OkrsData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="okrs-sidebar-header"><h2>🏆 OKRs Corporativos</h2><p>${OkrsData.data?.meta?.empresa || 'El Sabor Norteño'} · V22</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="okrs-nav-group"><div class="okrs-nav-title">${gr}</div>
        ${items.map(s => `<a href="#okrs${s.id === 'dashboard' ? '' : '-' + s.id}" class="okrs-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = OkrsData.CURRENT_USER;
    return `<div class="ok-role-bar"><span>Rol:</span><select id="ok-rol">${Object.entries(OkrsData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--ok-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="ok-header"><div><h1>${t}</h1><p>${d}</p></div><div class="ok-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="ok-kpi-grid">${c.map(k => `<div class="ok-kpi ${k.cls || ''}"><div class="ok-kpi-label">${k.label}</div><div class="ok-kpi-value">${k.value}</div>${k.sub ? `<div class="ok-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },

  _badge(s) {
    const m = {
      activo: 'green', vigente: 'green', aprobado: 'green', completada: 'green', completado: 'green', realizado: 'green', cerrado: 'gray', planificada: 'blue',
      en_progreso: 'blue', en_curso: 'blue', alineado: 'blue', borrador: 'gray', programado: 'yellow', pendiente: 'yellow', en_riesgo: 'red',
      alto: 'red', critico: 'red', media: 'orange', baja: 'green', registrado: 'blue', corporativo: 'gold', area: 'blue', equipo: 'orange', individual: 'purple'
    };
    return `<span class="ok-badge ok-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },

  _semaforo(s) {
    const m = { verde: 'green', amarillo: 'yellow', rojo: 'red' };
    return `<span class="ok-semaforo ok-semaforo-${m[s] || 'gray'}" title="${s}"></span>`;
  },

  _prog(pct) { const cls = pct >= 70 ? 'ok' : pct >= 45 ? 'warn' : 'alert'; return `<div class="ok-progress"><div class="ok-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(0)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = OkrsData.data.meta.months;
    const areas = ['Todos', ...OkrsData.AREAS];
    const niveles = ['Todos', ...OkrsData.NIVELES];
    return `<div class="ok-filters">
      <div class="ok-filter"><label>Buscar</label><input class="ok-fi" data-f="search" value="${f.search}"></div>
      <div class="ok-filter"><label>Periodo</label><select class="ok-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="ok-filter"><label>Nivel</label><select class="ok-fi" data-f="nivel">${niveles.map(n => `<option ${f.nivel === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="ok-filter"><label>Área</label><select class="ok-fi" data-f="area">${areas.map(a => `<option ${f.area === a ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
      <div class="ok-filter"><label>Estatus</label><select class="ok-fi" data-f="estatus">${['Todos','borrador','alineado','en_progreso','en_riesgo','completado','activo','realizado','programado','pendiente','en_curso','planificada','aprobado'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = OkrsData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = OkrsData.paginate(filtered, this.page, this.pageSize);
    return `<div class="ok-card"><div class="ok-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--ok-muted)">${total} registros</span></div>
      <div class="ok-table-wrap"><table class="ok-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.semaforo === 'rojo' || r.estatus === 'en_riesgo' ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = OkrsData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = OkrsData._pct(v);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.semaforo) v = `${this._semaforo(r[c.f])} ${r[c.f] || '—'}`;
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--ok-primary);font-weight:600">${r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'objetivos' && !['completado'].includes(r.estatus) ? `<button class="ok-btn ok-btn-sm" data-act="avanzar-okr" data-id="${r.id}">Avanzar</button>` : ''}
        ${coll === 'checkins' && r.estatus === 'programado' ? `<button class="ok-btn ok-btn-sm ok-btn-primary" data-act="checkin" data-id="${r.id}" data-obj="${r.objetivo_id}" data-kr="${r.key_result_id || ''}">Check-in</button>` : ''}
        ${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="ok-btn ok-btn-sm ok-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="ok-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="ok-btn ok-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="ok-btn ok-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="ok-chart-box"><h3>${title}</h3><div class="ok-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="ok-tabs">${labels.map((l, i) => `<div class="ok-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = OkrsData.data.alertas || [];
    return a.length ? a.slice(0, 6).map(x => `<div class="ok-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _objCols() {
    return [
      { l: 'Código', f: 'codigo', drill: true }, { l: 'Título', f: 'titulo' }, { l: 'Nivel', f: 'nivel', badge: true },
      { l: 'Área', f: 'area' }, { l: 'Owner', f: 'owner' }, { l: 'Avance', f: 'avance_pct', prog: true },
      { l: 'Semáforo', f: 'semaforo', semaforo: true }, { l: 'Estatus', f: 'estatus', badge: true }
    ];
  },

  _alineacionMap(title = 'Mapa de Alineación — Corporativo → Área → Equipo → Individual') {
    const tree = OkrsData.getAlineacionTree();
    const renderNode = (node, depth = 0) => {
      const indent = depth * 24;
      const krs = OkrsData.data.key_results.filter(k => k.objetivo_id === node.id).length;
      let html = `<div class="ok-align-node" style="margin-left:${indent}px">
        <div class="ok-align-card ${node.semaforo}">
          <span class="ok-align-level">${this._badge(node.nivel)}</span>
          <strong>${node.codigo}</strong> — ${node.titulo.slice(0, 48)}${node.titulo.length > 48 ? '…' : ''}
          <div class="ok-align-meta">${node.area} · ${node.owner} · ${krs} KR · ${this._prog(node.avance_pct || 0)}</div>
        </div></div>`;
      (node.children || []).forEach(ch => { html += renderNode(ch, depth + 1); });
      return html;
    };
    const body = tree.length ? tree.map(r => renderNode(r)).join('') : '<div class="ok-align-empty">Sin datos de alineación</div>';
    return `<div class="ok-align-wrap"><h3>${title}</h3><div class="ok-align-tree">${body}</div></div>`;
  },

  _kanbanCard(o) {
    const next = OkrsData._nextOkrEstado(o.estatus);
    const canAdvance = o.estatus !== 'completado' && o.estatus !== next;
    return `<div class="ok-kanban-card" data-act="kanban-card" data-id="${o.id}" title="Clic para avanzar estado">
      <div class="ok-kanban-card-title">${o.codigo}</div>
      <div class="ok-kanban-card-asset">${o.titulo?.slice(0, 40) || '—'}</div>
      <div class="ok-kanban-card-meta">${this._badge(o.nivel)} ${this._semaforo(o.semaforo)}</div>
      <div class="ok-kanban-card-prog">${this._prog(o.avance_pct || 0)}</div>
      <div class="ok-kanban-card-foot">
        <span>${o.owner?.split(' ').slice(-1)[0] || '—'}</span>
        ${canAdvance ? `<button class="ok-kanban-advance" data-act="kanban-advance" data-id="${o.id}" title="→ ${next}">→</button>` : ''}
      </div></div>`;
  },

  _kanban() {
    const cols = OkrsData.OKR_ESTADOS.map(s => {
      const objs = OkrsData.data.objetivos.filter(o => o.estatus === s.id);
      return `<div class="ok-kanban-col" data-estado="${s.id}">
        <div class="ok-kanban-col-head"><h4>${s.label}</h4><div class="ok-kanban-col-meta"><span>${objs.length} OKR</span></div></div>
        <div class="ok-kanban-col-body">${objs.length ? objs.slice(0, 14).map(o => this._kanbanCard(o)).join('') : '<div class="ok-kanban-empty">Sin OKRs</div>'}</div></div>`;
    }).join('');
    return `<div class="ok-card"><div class="ok-card-head"><span>Tablero Kanban — OKRs</span>
      <span style="font-size:12px;color:var(--ok-muted)">Clic tarjeta = avanzar · IntelligenceSync</span></div>
      <div class="ok-card-body"><div class="ok-kanban">${cols}</div></div></div>`;
  },

  _areaHeatmap(title = 'Cumplimiento por Área') {
    const data = OkrsData.getCumplimientoArea();
    const maxVal = Math.max(1, ...data.map(d => d.avance_pct));
    const color = v => {
      if (v >= 70) return '#a16207';
      if (v >= 45) return '#ca8a04';
      if (v >= 25) return '#eab308';
      return '#fef08a';
    };
    const rows = data.map(h => {
      const w = Math.round((h.avance_pct / maxVal) * 100);
      return `<div class="ok-area-row">
        <div class="ok-area-label" title="${h.area}">${h.area}</div>
        <div class="ok-area-bar-wrap"><div class="ok-area-bar" style="width:${w}%;background:${color(h.avance_pct)}"></div></div>
        <div class="ok-area-val">${OkrsData._pct(h.avance_pct)} ${this._semaforo(h.semaforo)}</div>
        <div class="ok-area-count">${h.objetivos} OKR</div></div>`;
    }).join('');
    return `<div class="ok-area-heatmap"><h3>${title}</h3>${rows}</div>`;
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), estructura: () => this._pEstructura(), definicion: () => this._pDefinicion(),
      corporativos: () => this._pCorporativos(), areas: () => this._pAreas(), equipos: () => this._pEquipos(),
      individuales: () => this._pIndividuales(), ciclos: () => this._pCiclos(), seguimiento: () => this._pSeguimiento(),
      metricas: () => this._pMetricas(), alineacion: () => this._pAlineacion(), evaluacion: () => this._pEvaluacion(),
      iniciativas: () => this._pIniciativas(), riesgos: () => this._pRiesgos(), bi: () => this._pBi(), ia: () => this._pIa(),
      feedback: () => this._pFeedback(), kanban: () => this._pKanban(), checkins: () => this._pCheckins(),
      reportes: () => this._pReportes(), auditoria: () => this._pAuditoria(), plantillas: () => this._pPlantillas(),
      config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.okrs-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'okrs' : 'okrs-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => {
      if (['drill', 'kanban-card', 'kanban-advance'].includes(el.dataset.act)) e.preventDefault();
      if (el.dataset.act === 'kanban-advance') e.stopPropagation();
      this._action(el.dataset.act || el.dataset.action, el.dataset);
    });
    area.querySelectorAll('.ok-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.ok-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#ok-rol')?.addEventListener('change', e => { OkrsData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + OkrsData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('okrs-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración OKRs?')) { OkrsData.reset(); this.render(this.route); } return; }
    if (act === 'crear-okr') return this._modalCrearOkr();
    if (act === 'crear-kr') return this._modalCrearKr();
    if (act === 'crear-iniciativa') return this._modalCrearIniciativa();
    if (act === 'registrar-checkin') return this._modalCheckin(ds.obj || null, ds.kr || null);
    if (act === 'checkin') return this._modalCheckin(ds.obj, ds.kr);
    if (act === 'avanzar-okr' || act === 'kanban-card' || act === 'kanban-advance') {
      const r = OkrsData.avanzarOkr(ds.id);
      Notifications?.toast?.(r.error || `OKR avanzado → ${r.estatus}`);
      this._refresh();
    }
    if (act === 'aprobar-aut') { const r = OkrsData.aprobarAutorizacion(ds.id); Notifications?.toast?.(r.error || 'Autorización aprobada'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalCrearOkr() {
    const ciclos = OkrsData.data.ciclos.filter(c => c.estatus === 'activo');
    const parents = OkrsData.data.objetivos.filter(o => o.nivel !== 'individual').slice(0, 15);
    const ov = document.createElement('div'); ov.className = 'ok-modal-overlay';
    ov.innerHTML = `<div class="ok-modal"><div class="ok-modal-head"><h2>Nuevo Objetivo OKR</h2><button class="ok-btn ok-btn-sm" id="cx">✕</button></div>
      <div class="ok-modal-body">
        <div class="ok-form-group"><label>Título *</label><input id="mo-tit" placeholder="Objetivo cualitativo e inspirador"></div>
        <div class="ok-form-group"><label>Nivel</label><select id="mo-niv">${OkrsData.NIVELES.map(n => `<option>${n}</option>`).join('')}</select></div>
        <div class="ok-form-group"><label>Área</label><select id="mo-area">${OkrsData.AREAS.map(a => `<option>${a}</option>`).join('')}</select></div>
        <div class="ok-form-group"><label>Ciclo</label><select id="mo-cic">${ciclos.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('')}</select></div>
        <div class="ok-form-group"><label>Alineado a</label><select id="mo-par"><option value="">— Sin padre —</option>${parents.map(p => `<option value="${p.id}">${p.codigo} — ${p.titulo.slice(0, 40)}</option>`).join('')}</select></div>
        <div class="ok-form-group"><label>Descripción</label><textarea id="mo-desc" rows="3"></textarea></div>
      </div><div class="ok-modal-foot"><button class="ok-btn" id="cc">Cancelar</button><button class="ok-btn ok-btn-primary" id="cs">Crear → IntelligenceSync</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = OkrsData.crearObjetivo({
        titulo: ov.querySelector('#mo-tit').value,
        nivel: ov.querySelector('#mo-niv').value,
        area: ov.querySelector('#mo-area').value,
        ciclo_id: ov.querySelector('#mo-cic').value,
        parent_id: ov.querySelector('#mo-par').value || null,
        descripcion: ov.querySelector('#mo-desc').value
      });
      Notifications?.toast?.(r.error || `OKR ${r.id} creado — IntelligenceSync`);
      close(); this._refresh();
    };
  },

  _modalCrearKr() {
    const objs = OkrsData.data.objetivos.slice(0, 25);
    const ov = document.createElement('div'); ov.className = 'ok-modal-overlay';
    ov.innerHTML = `<div class="ok-modal"><div class="ok-modal-head"><h2>Nuevo Key Result</h2><button class="ok-btn ok-btn-sm" id="cx">✕</button></div>
      <div class="ok-modal-body">
        <div class="ok-form-group"><label>Objetivo *</label><select id="mk-obj">${objs.map(o => `<option value="${o.id}">${o.codigo} — ${o.titulo.slice(0, 35)}</option>`).join('')}</select></div>
        <div class="ok-form-group"><label>Título KR *</label><input id="mk-tit" placeholder="Resultado medible"></div>
        <div class="ok-form-group"><label>Meta</label><input type="number" id="mk-meta" value="100"></div>
        <div class="ok-form-group"><label>Actual</label><input type="number" id="mk-act" value="0"></div>
        <div class="ok-form-group"><label>Confianza</label><select id="mk-conf">${OkrsData.CONFIANZA.map(c => `<option>${c}</option>`).join('')}</select></div>
      </div><div class="ok-modal-foot"><button class="ok-btn" id="cc">Cancelar</button><button class="ok-btn ok-btn-primary" id="cs">Guardar KR</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const objId = ov.querySelector('#mk-obj').value;
      const id = OkrsData._uid('KR');
      OkrsData.data.key_results.unshift({
        id, objetivo_id: objId, titulo: ov.querySelector('#mk-tit').value,
        tipo_metrica: 'porcentaje', meta_valor: +ov.querySelector('#mk-meta').value,
        actual_valor: +ov.querySelector('#mk-act').value, unidad: '%',
        avance_pct: 0, semaforo: 'amarillo', confianza: ov.querySelector('#mk-conf').value,
        owner: OkrsData.CURRENT_USER.nombre, estatus: 'activo', ...OkrsData._meta()
      });
      if (window.IntelligenceSync?.onKrProgress) IntelligenceSync.onKrProgress({ id, actual_valor: +ov.querySelector('#mk-act').value });
      OkrsData.log('key_results', id, 'crear', ov.querySelector('#mk-tit').value);
      OkrsData._recalcAll();
      Notifications?.toast?.(`KR ${id} creado`);
      close(); this._refresh();
    };
  },

  _modalCrearIniciativa() {
    const objs = OkrsData.data.objetivos.slice(0, 20);
    const ov = document.createElement('div'); ov.className = 'ok-modal-overlay';
    ov.innerHTML = `<div class="ok-modal"><div class="ok-modal-head"><h2>Nueva Iniciativa</h2><button class="ok-btn ok-btn-sm" id="cx">✕</button></div>
      <div class="ok-modal-body">
        <div class="ok-form-group"><label>Objetivo *</label><select id="mi-obj">${objs.map(o => `<option value="${o.id}">${o.codigo}</option>`).join('')}</select></div>
        <div class="ok-form-group"><label>Título *</label><input id="mi-tit"></div>
        <div class="ok-form-group"><label>Presupuesto MXN</label><input type="number" id="mi-pres" value="75000"></div>
      </div><div class="ok-modal-foot"><button class="ok-btn" id="cc">Cancelar</button><button class="ok-btn ok-btn-primary" id="cs">Crear</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = OkrsData.crearIniciativa({ objetivo_id: ov.querySelector('#mi-obj').value, titulo: ov.querySelector('#mi-tit').value, presupuesto: +ov.querySelector('#mi-pres').value });
      Notifications?.toast?.(r.error || `Iniciativa ${r.id} creada`);
      close(); this._refresh();
    };
  },

  _modalCheckin(objId, krId) {
    const objs = OkrsData.data.objetivos;
    const ov = document.createElement('div'); ov.className = 'ok-modal-overlay';
    ov.innerHTML = `<div class="ok-modal"><div class="ok-modal-head"><h2>Check-in OKR</h2><button class="ok-btn ok-btn-sm" id="cx">✕</button></div>
      <div class="ok-modal-body">
        <div class="ok-form-group"><label>Objetivo *</label><select id="mc-obj">${objs.map(o => `<option value="${o.id}" ${o.id === objId ? 'selected' : ''}>${o.codigo} — ${o.titulo.slice(0, 35)}</option>`).join('')}</select></div>
        <div class="ok-form-group"><label>KR (opcional)</label><select id="mc-kr"><option value="">— General —</option>${OkrsData.data.key_results.map(k => `<option value="${k.id}" ${k.id === krId ? 'selected' : ''}>${k.id} — ${k.titulo.slice(0, 30)}</option>`).join('')}</select></div>
        <div class="ok-form-group"><label>Avance reportado %</label><input type="number" id="mc-av" min="0" max="100" value="50"></div>
        <div class="ok-form-group"><label>Valor actual KR</label><input type="number" id="mc-val" placeholder="Actualizar métrica"></div>
        <div class="ok-form-group"><label>Confianza</label><select id="mc-conf">${OkrsData.CONFIANZA.map(c => `<option>${c}</option>`).join('')}</select></div>
        <div class="ok-form-group"><label>Bloqueadores</label><textarea id="mc-blo" rows="2" placeholder="¿Qué impide el avance?"></textarea></div>
        <div class="ok-form-group"><label>Próximos pasos</label><textarea id="mc-prox" rows="2"></textarea></div>
      </div><div class="ok-modal-foot"><button class="ok-btn" id="cc">Cancelar</button><button class="ok-btn ok-btn-primary" id="cs">Registrar Check-in</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const val = ov.querySelector('#mc-val').value;
      const r = OkrsData.registrarCheckin({
        objetivo_id: ov.querySelector('#mc-obj').value,
        key_result_id: ov.querySelector('#mc-kr').value || null,
        avance_reportado: +ov.querySelector('#mc-av').value,
        actual_valor: val ? +val : null,
        confianza: ov.querySelector('#mc-conf').value,
        bloqueadores: ov.querySelector('#mc-blo').value,
        proximos_pasos: ov.querySelector('#mc-prox').value
      });
      Notifications?.toast?.(r.error || `Check-in ${r.id} registrado`);
      close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const tend = OkrsData.getTendenciaAvance();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const niveles = OkrsData.getObjetivosPorNivel();
    const estados = OkrsData.getObjetivosPorEstado();
    const k = OkrsData.getKpis();
    const areas = OkrsData.getCumplimientoArea();
    const cfgs = {
      'ok-chart-tendencia': { type: 'line', labels: months, datasets: [
        { label: 'Check-ins', data: tend.map(c => c.checkins), color: '#ca8a04' },
        { label: 'Avance %', data: tend.map(c => c.avance_prom), color: '#059669' }
      ]},
      'ok-chart-nivel': { type: 'doughnut', labels: niveles.map(e => e.nivel), data: niveles.map(e => e.cantidad), colors: ['#a16207', '#ca8a04', '#eab308', '#fde047'] },
      'ok-chart-estado': { type: 'bar', labels: estados.map(e => e.label), data: estados.map(e => e.cantidad), label: 'OKR por Estado', color: '#ca8a04' },
      'ok-chart-kpi': { type: 'bar', labels: ['Avance Global', 'En Meta', 'En Riesgo', 'Completados'], data: [k.avance_global_pct, k.krs_en_meta, k.objetivos_en_riesgo, k.objetivos_completados], color: '#a16207' },
      'ok-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'Avance Prom.', data: tend.map(c => c.avance_prom), color: '#ca8a04' },
        { label: 'Iniciativas', data: tend.map(c => c.iniciativas), color: '#059669' }
      ]},
      'ok-chart-area': { type: 'bar', labels: areas.map(a => a.area.slice(0, 10)), data: areas.map(a => a.avance_pct), label: 'Cumplimiento Área %', color: '#ca8a04' },
      'ok-chart-semaforo': { type: 'doughnut', labels: ['Verde', 'Amarillo', 'Rojo'], data: [k.semaforo_verde, k.semaforo_amarillo, k.semaforo_rojo], colors: ['#059669', '#eab308', '#dc2626'] }
    };
    document.querySelectorAll('.ok-chart-canvas canvas').forEach(cv => {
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

  /* ── 23 PANELES ── */
  _pDashboard() {
    const k = OkrsData.getKpis();
    const syncOk = !!window.IntelligenceSync;
    return `${this._roleBar()}${this._header('Dashboard OKRs', 'Avance global · semáforos · alineación · check-ins — IntelligenceSync',
      `<button class="ok-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="ok-btn ok-btn-primary" data-action="crear-okr">+ Objetivo</button>
       <button class="ok-btn ok-btn-primary" data-action="registrar-checkin">Check-in</button>`)}
      ${this._alerts()}
      <div class="ok-sync-badge">IntelligenceSync ${syncOk ? '● Conectado' : '○ Modo local'} · onOkrUpdate · onKrProgress</div>
      ${this._kpis([
        { label: 'Avance Global', value: OkrsData._pct(k.avance_global_pct), cls: k.avance_global_pct >= 70 ? 'ok' : 'warn', sub: 'Meta 75%' },
        { label: 'OKRs Activos', value: k.objetivos_activos },
        { label: 'En Riesgo', value: k.objetivos_en_riesgo, cls: k.objetivos_en_riesgo ? 'alert' : 'ok' },
        { label: 'Completados', value: k.objetivos_completados, cls: 'ok' },
        { label: 'KRs en Meta', value: k.krs_en_meta, sub: `de ${k.key_results_total}` },
        { label: 'Semáforo Verde', value: k.semaforo_verde, cls: 'ok' },
        { label: 'Semáforo Rojo', value: k.semaforo_rojo, cls: k.semaforo_rojo ? 'alert' : 'ok' },
        { label: 'Check-ins', value: k.checkins_realizados, sub: `${k.checkins_pendientes} pendientes` },
        { label: 'Iniciativas', value: k.iniciativas_activas, cls: 'ok' }
      ])}
      ${this._areaHeatmap()}
      <div class="ok-chart-grid">
        ${this._chart('ok-chart-tendencia', 'Tendencia Check-ins y Avance')}
        ${this._chart('ok-chart-semaforo', 'Distribución Semáforos')}
        ${this._chart('ok-chart-nivel', 'OKRs por Nivel')}
      </div>`;
  },

  _pEstructura() {
    return `${this._roleBar()}${this._header('Estructura OKR', 'Jerarquía corporativo → área → equipo → individual · 4 niveles')}
      <div class="ok-card"><div class="ok-card-body" style="font-size:13px;line-height:1.7">
        <p><strong>Marco OKR El Sabor Norteño México</strong> — Ciclo activo con alineación vertical y transparencia cross-funcional.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-top:14px">
          ${OkrsData.NIVELES.map(n => `<div class="ok-struct-box"><strong>${n}</strong><br>${OkrsData.data.objetivos.filter(o => o.nivel === n).length} objetivos</div>`).join('')}
        </div>
        <p style="margin-top:14px;color:var(--ok-muted)">${OkrsData.data.alineacion_map.length} vínculos de alineación · ${OkrsData.data.ciclos.filter(c => c.estatus === 'activo').length} ciclos activos</p>
      </div></div>
      ${this._alineacionMap('Vista Estructural — Árbol de Alineación')}`;
  },

  _pDefinicion() {
    return `${this._roleBar()}${this._header('Definición OKR', 'Metodología · criterios SMART · tipos de métricas',
      `<button class="ok-btn ok-btn-primary" data-action="crear-okr">+ Definir OKR</button>`)}
      <div class="ok-card"><div class="ok-card-body" style="font-size:13px">
        <h4 style="color:var(--ok-primary);margin:0 0 10px">Guía de Definición</h4>
        <ul style="margin:0;padding-left:18px;line-height:1.8">
          <li><strong>Objetivo (O):</strong> Cualitativo, inspirador, alineado a estrategia corporativa.</li>
          <li><strong>Key Results (KR):</strong> 2–5 resultados medibles con meta y actual.</li>
          <li><strong>Check-in:</strong> Frecuencia ${OkrsData.data.configuracion.frecuencia_checkin} con confianza y bloqueadores.</li>
          <li><strong>Semáforos:</strong> Verde ≥70% · Amarillo ≥45% · Rojo &lt;45%.</li>
        </ul>
        <h4 style="color:var(--ok-primary);margin:16px 0 10px">Tipos de Métrica</h4>
        <p>${OkrsData.TIPOS_METRICA.join(' · ')}</p>
      </div></div>
      ${this._table('Objetivos en Definición / Borrador', this._objCols(), OkrsData.data.objetivos.filter(o => o.estatus === 'borrador' || o.estatus === 'alineado'), 'objetivos')}`;
  },

  _pCorporativos() {
    const rows = OkrsData.data.objetivos.filter(o => o.nivel === 'corporativo');
    return `${this._roleBar()}${this._header('OKRs Corporativos', 'Objetivos de dirección · IntelligenceSync.onOkrUpdate',
      `<button class="ok-btn ok-btn-primary" data-action="crear-okr">+ Corporativo</button>`)}
      ${this._kpis([{ label: 'Corporativos', value: rows.length }, { label: 'Avance Prom.', value: OkrsData._pct(rows.length ? rows.reduce((s, r) => s + r.avance_pct, 0) / rows.length : 0) }])}
      ${this._filters()}${this._table('OKRs Corporativos', this._objCols(), rows, 'objetivos')}`;
  },

  _pAreas() {
    const rows = OkrsData.data.objetivos.filter(o => o.nivel === 'area');
    return `${this._roleBar()}${this._header('OKRs por Área', '10 áreas funcionales · cumplimiento y semáforos')}
      ${this._areaHeatmap()}${this._filters()}${this._table('OKRs de Área', this._objCols(), rows, 'objetivos')}`;
  },

  _pEquipos() {
    const rows = OkrsData.data.objetivos.filter(o => o.nivel === 'equipo');
    return `${this._roleBar()}${this._header('OKRs de Equipos', 'Equipos tácticos alineados a áreas')}
      ${this._filters()}${this._table('OKRs Equipo', [
        ...this._objCols().slice(0, 4), { l: 'Equipo', f: 'equipo', badge: true },
        ...this._objCols().slice(4)
      ], rows, 'objetivos')}`;
  },

  _pIndividuales() {
    const rows = OkrsData.data.objetivos.filter(o => o.nivel === 'individual');
    return `${this._roleBar()}${this._header('OKRs Individuales', 'Desarrollo personal alineado a equipos')}
      ${this._filters()}${this._table('OKRs Individuales', this._objCols(), rows, 'objetivos', false)}`;
  },

  _pCiclos() {
    return `${this._roleBar()}${this._header('Ciclos OKR', 'Trimestres y semestres · planificación 2025-26')}
      ${this._table('Ciclos de Planificación', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Inicio', f: 'inicio' },
        { l: 'Fin', f: 'fin' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'OKRs', f: 'id', num: false }, { l: 'Estatus', f: 'estatus', badge: true }
      ], OkrsData.data.ciclos.map(c => ({ ...c, okrs: OkrsData.data.objetivos.filter(o => o.ciclo_id === c.id).length })), 'ciclos', false)}`;
  },

  _pSeguimiento() {
    const k = OkrsData.getKpis();
    return `${this._roleBar()}${this._header('Seguimiento OKR', 'Monitoreo continuo · avance · alertas')}
      ${this._alerts()}${this._kpis([
        { label: 'Avance Global', value: OkrsData._pct(k.avance_global_pct), cls: 'ok' },
        { label: 'Evaluaciones Pend.', value: k.evaluaciones_pendientes, cls: k.evaluaciones_pendientes ? 'warn' : 'ok' },
        { label: 'Riesgos Activos', value: k.riesgos_okr_activos, cls: k.riesgos_okr_altos ? 'alert' : 'warn' }
      ])}
      ${this._filters()}${this._table('Seguimiento Objetivos', this._objCols(), OkrsData.data.objetivos, 'objetivos')}`;
  },

  _pMetricas() {
    return `${this._roleBar()}${this._header('Métricas Key Results', 'KRs medibles · onKrProgress → IntelligenceSync',
      `<button class="ok-btn ok-btn-primary" data-action="crear-kr">+ Key Result</button>`)}
      ${this._table('Key Results', [
        { l: 'ID', f: 'id' }, { l: 'Objetivo', f: 'objetivo_id' }, { l: 'Título', f: 'titulo' },
        { l: 'Meta', f: 'meta_valor', num: true }, { l: 'Actual', f: 'actual_valor', num: true },
        { l: 'Unidad', f: 'unidad' }, { l: 'Avance', f: 'avance_pct', prog: true },
        { l: 'Semáforo', f: 'semaforo', semaforo: true }, { l: 'Confianza', f: 'confianza', badge: true }
      ], OkrsData.data.key_results, 'key_results', false)}`;
  },

  _pAlineacion() {
    return `${this._roleBar()}${this._header('Mapa de Alineación', 'Visualización jerárquica · pesos · trazabilidad estratégica')}
      ${this._alineacionMap()}
      ${this._table('Vínculos de Alineación', [
        { l: 'ID', f: 'id' }, { l: 'Padre', f: 'parent_id' }, { l: 'Hijo', f: 'child_id' },
        { l: 'Nivel', f: 'nivel', badge: true }, { l: 'Área', f: 'area' },
        { l: 'Peso %', f: 'peso_alineacion', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], OkrsData.data.alineacion_map, 'alineacion_map', false)}`;
  },

  _pEvaluacion() {
    return `${this._roleBar()}${this._header('Evaluación OKR', 'Calificación ciclo · retrospectiva · scoring')}
      ${this._table('Evaluaciones de Ciclo', [
        { l: 'ID', f: 'id' }, { l: 'Objetivo', f: 'objetivo_id' }, { l: 'Ciclo', f: 'ciclo_id' },
        { l: 'Calificación', f: 'calificacion', num: true }, { l: 'Evaluador', f: 'evaluador' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Comentario', f: 'comentario' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], OkrsData.data.evaluaciones, 'evaluaciones', false)}`;
  },

  _pIniciativas() {
    return `${this._roleBar()}${this._header('Iniciativas', 'Proyectos vinculados a OKRs · presupuesto · avance',
      `<button class="ok-btn ok-btn-primary" data-action="crear-iniciativa">+ Iniciativa</button>`)}
      ${this._filters()}${this._table('Iniciativas Estratégicas', [
        { l: 'ID', f: 'id' }, { l: 'Título', f: 'titulo' }, { l: 'Objetivo', f: 'objetivo_id' },
        { l: 'Área', f: 'area' }, { l: 'Responsable', f: 'responsable' },
        { l: 'Presupuesto', f: 'presupuesto', money: true, num: true }, { l: 'Avance', f: 'avance_pct', prog: true },
        { l: 'Inicio', f: 'fecha_inicio' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], OkrsData.data.iniciativas, 'iniciativas', false)}`;
  },

  _pRiesgos() {
    return `${this._roleBar()}${this._header('Riesgos OKR', 'Riesgos que impactan cumplimiento de objetivos')}
      ${this._alerts()}${this._filters()}${this._table('Riesgos vinculados a OKRs', [
        { l: 'ID', f: 'id' }, { l: 'Objetivo', f: 'objetivo_id' }, { l: 'Descripción', f: 'descripcion' },
        { l: 'Impacto', f: 'impacto', badge: true }, { l: 'Probabilidad', f: 'probabilidad', badge: true },
        { l: 'Mitigación', f: 'mitigacion' }, { l: 'Owner', f: 'owner' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], OkrsData.data.riesgos_okr, 'riesgos_okr', false)}`;
  },

  _pBi() {
    return `${this._roleBar()}${this._header('Business Intelligence OKRs', 'Tendencias · cumplimiento área · semáforos')}
      ${this._areaHeatmap('BI — Cumplimiento por Área')}
      <div class="ok-chart-grid">
        ${this._chart('ok-chart-bi', 'Análisis BI OKRs')}
        ${this._chart('ok-chart-area', 'Cumplimiento por Área')}
        ${this._chart('ok-chart-tendencia', 'Tendencia 12 Meses')}
        ${this._chart('ok-chart-estado', 'Estados OKR')}
      </div>`;
  },

  _pIa() {
    const insights = OkrsData.data.ia_insights;
    return `${this._roleBar()}${this._header('IA Predictiva OKRs', 'Predicciones · correlaciones · recomendaciones alineación')}
      ${insights.map(i => `<div class="ok-ia-card"><strong>${i.tipo}</strong> — ${i.referencia}<br>${i.mensaje}
        <div class="ok-ia-conf">Confianza: ${(i.confianza * 100).toFixed(0)}%</div></div>`).join('')}
      ${this._table('Insights IA', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Mensaje', f: 'mensaje' }, { l: 'Confianza', f: 'confianza', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], insights, null, false)}`;
  },

  _pFeedback() {
    return `${this._roleBar()}${this._header('Feedback 360', 'Retroalimentación entre niveles · coaching · reconocimiento')}
      ${this._filters()}${this._table('Registro de Feedback', [
        { l: 'ID', f: 'id' }, { l: 'Objetivo', f: 'objetivo_id' }, { l: 'De', f: 'de' },
        { l: 'Para', f: 'para' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Mensaje', f: 'mensaje' },
        { l: 'Periodo', f: 'periodo' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], OkrsData.data.feedback, 'feedback', false)}`;
  },

  _pKanban() {
    return `${this._roleBar()}${this._header('Kanban OKRs', 'Flujo borrador → alineado → progreso → riesgo → completado',
      `<button class="ok-btn ok-btn-primary" data-action="crear-okr">+ OKR</button>`)}
      ${this._kanban()}`;
  },

  _pCheckins() {
    return `${this._roleBar()}${this._header('Check-ins', 'Workflow semanal · confianza · bloqueadores · onKrProgress',
      `<button class="ok-btn ok-btn-primary" data-action="registrar-checkin">+ Check-in</button>`)}
      <div class="ok-checkin-flow">
        <div class="ok-checkin-step active">1. Seleccionar OKR</div>
        <div class="ok-checkin-step">2. Actualizar KR</div>
        <div class="ok-checkin-step">3. Confianza & Bloqueadores</div>
        <div class="ok-checkin-step">4. Sync IntelligenceSync</div>
      </div>
      ${this._filters()}${this._table('Historial Check-ins', [
        { l: 'ID', f: 'id' }, { l: 'Objetivo', f: 'objetivo_id' }, { l: 'KR', f: 'key_result_id' },
        { l: 'Periodo', f: 'periodo' }, { l: 'Avance', f: 'avance_reportado', pct: true, num: true },
        { l: 'Confianza', f: 'confianza', badge: true }, { l: 'Bloqueadores', f: 'bloqueadores' },
        { l: 'Participantes', f: 'participantes' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], OkrsData.data.checkins, 'checkins')}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'OKRs · KRs · check-ins · alineación · ejecutivo')}
      <div class="ok-card"><div class="ok-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Dashboard OKRs', 'Key Results', 'Check-ins', 'Mapa Alineación', 'Iniciativas', 'Evaluaciones', 'Riesgos OKR', 'Ejecutivo Corporativo', 'Cumplimiento Área'].map(r =>
          `<button class="ok-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="ok-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Bitácora · trazabilidad · compliance OKRs')}
      ${this._filters()}
      ${this._table('Bitácora de Cambios', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], OkrsData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], OkrsData.data.auditoria, 'auditoria', false)}
      ${this._table('Autorizaciones', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Justificación', f: 'justificacion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], OkrsData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pPlantillas() {
    return `${this._roleBar()}${this._header('Plantillas OKR', 'Plantillas reutilizables por nivel')}
      ${this._table('Biblioteca de Plantillas', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Nivel', f: 'nivel', badge: true },
        { l: 'KRs Sugeridos', f: 'krs_sugeridos', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], OkrsData.data.plantillas, 'plantillas', false)}`;
  },

  _pConfig() {
    const c = OkrsData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Ciclos · metas · integraciones IntelligenceSync')}
      <div class="ok-card"><div class="ok-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones'].includes(k)).map(([k, v]) =>
          `<div class="ok-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--ok-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--ok-primary)">Integraciones</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="ok-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="ok-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

function isOkrsRoute(r) { return OkrsModule.isOkrsRoute(r); }

window.OkrsModule = OkrsModule;
window.isOkrsRoute = isOkrsRoute;