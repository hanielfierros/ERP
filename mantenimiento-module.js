/**
 * MANTENIMIENTO MODULE V21 — ERP Eben Ezer Aviation
 * CMMS Industrial · 25 menús · Kanban OT · Heatmap Fallas · IoT · IndustrialSync
 */
const MantenimientoModule = {
  route: 'mantenimiento', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', categoria: 'Todos', tipo: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {}, _iotTimer: null,

  _subId(r) { return r === 'mantenimiento' ? 'dashboard' : r.replace('mantenimiento-', ''); },
  isMantenimientoRoute(r) { return r === 'mantenimiento' || (r && r.startsWith('mantenimiento-')); },

  render(route) {
    MantenimientoData.init();
    this._stopIoT();
    this.route = route || 'mantenimiento';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="mantenimiento-module">
      <aside class="mantenimiento-sidebar">${this._nav()}</aside>
      <div class="mantenimiento-main" id="mantenimiento-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    this._startIoT();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    MantenimientoData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="mantenimiento-sidebar-header"><h2>🔧 Mantenimiento CMMS</h2><p>${MantenimientoData.data?.meta?.empresa || 'El Sabor Norteño'} · V21</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="mantenimiento-nav-group"><div class="mantenimiento-nav-title">${gr}</div>
        ${items.map(s => `<a href="#mantenimiento${s.id === 'dashboard' ? '' : '-' + s.id}" class="mantenimiento-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = MantenimientoData.CURRENT_USER;
    return `<div class="mt-role-bar"><span>Rol:</span><select id="mt-rol">${Object.entries(MantenimientoData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--mt-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="mt-header"><div><h1>${t}</h1><p>${d}</p></div><div class="mt-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="mt-kpi-grid">${c.map(k => `<div class="mt-kpi ${k.cls || ''}"><div class="mt-kpi-label">${k.label}</div><div class="mt-kpi-value">${k.value}</div>${k.sub ? `<div class="mt-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },

  _badge(s) {
    const m = {
      operativo: 'green', vigente: 'green', aprobado: 'green', completada: 'green', completado: 'green', cerrada: 'gray', disponible: 'green', normal: 'green',
      programada: 'blue', en_proceso: 'blue', activo: 'blue', pendiente: 'yellow', abierta: 'yellow', alerta: 'yellow', en_mantenimiento: 'yellow', mantenimiento: 'yellow',
      critica: 'red', critico: 'red', alta: 'red', fuera_servicio: 'red', bajo_stock: 'red', vencido: 'red', emergencia: 'red',
      media: 'orange', preventivo: 'blue', correctivo: 'orange', predictivo: 'green'
    };
    return `<span class="mt-badge mt-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },

  _prog(pct) { const cls = pct >= 90 ? 'ok' : pct >= 70 ? 'warn' : 'alert'; return `<div class="mt-progress"><div class="mt-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(0)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = MantenimientoData.data.meta.months;
    const cats = ['Todos', ...MantenimientoData.CATEGORIAS_ACTIVO];
    const tipos = ['Todos', ...MantenimientoData.TIPOS_MANT];
    return `<div class="mt-filters">
      <div class="mt-filter"><label>Buscar</label><input class="mt-fi" data-f="search" value="${f.search}"></div>
      <div class="mt-filter"><label>Periodo</label><select class="mt-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="mt-filter"><label>Categoría</label><select class="mt-fi" data-f="categoria">${cats.map(c => `<option ${f.categoria === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="mt-filter"><label>Tipo</label><select class="mt-fi" data-f="tipo">${tipos.map(t => `<option ${f.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="mt-filter"><label>Estatus</label><select class="mt-fi" data-f="estatus">${['Todos','operativo','en_mantenimiento','fuera_servicio','pendiente','programada','en_proceso','en_espera_refaccion','completada','cerrada','abierta','vigente','vencido','bajo_stock','alerta','critico','aprobado'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = MantenimientoData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = MantenimientoData.paginate(filtered, this.page, this.pageSize);
    return `<div class="mt-card"><div class="mt-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--mt-muted)">${total} registros</span></div>
      <div class="mt-table-wrap"><table class="mt-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.criticidad === 'critica' || r.severidad === 'critica' || r.prioridad === 'critica' ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = MantenimientoData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = MantenimientoData._pct(v);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--mt-primary);font-weight:600">${r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'ordenes_trabajo' && !['cerrada', 'completada'].includes(r.estatus) ? `<button class="mt-btn mt-btn-sm" data-act="avanzar-ot" data-id="${r.id}">Avanzar</button>` : ''}
        ${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="mt-btn mt-btn-sm mt-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="mt-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="mt-btn mt-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="mt-btn mt-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="mt-chart-box"><h3>${title}</h3><div class="mt-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="mt-tabs">${labels.map((l, i) => `<div class="mt-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = MantenimientoData.data.alertas || [];
    return a.length ? a.slice(0, 6).map(x => `<div class="mt-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _drillBanner(id) {
    const act = MantenimientoData.getActivoById(id);
    if (!act) return '';
    const ots = MantenimientoData.data.ordenes_trabajo.filter(o => o.activo_id === id);
    const fls = MantenimientoData.data.fallas.filter(f => f.activo_id === id);
    return `<div class="mt-drill-banner">
      <div><strong>Drill-down:</strong> ${act.codigo} — ${act.nombre} · ${act.area} · ${this._badge(act.estatus)}</div>
      <div class="mt-drill-meta">${ots.length} OT · ${fls.length} fallas · Disp. ${act.disponibilidad_pct}%</div>
      <button class="mt-btn mt-btn-sm" data-act="clear-drill">✕ Cerrar</button></div>`;
  },

  _activosCols() {
    return [
      { l: 'Código', f: 'codigo', drill: true }, { l: 'Nombre', f: 'nombre' }, { l: 'Categoría', f: 'categoria', badge: true },
      { l: 'Área', f: 'area' }, { l: 'Criticidad', f: 'criticidad', badge: true },
      { l: 'Disp.', f: 'disponibilidad_pct', pct: true, num: true }, { l: 'MTBF hrs', f: 'mtbf_hrs', num: true },
      { l: 'Próx. PM', f: 'proximo_mantenimiento' }, { l: 'Estatus', f: 'estatus', badge: true }
    ];
  },

  _fallasHeatmap(title = 'Heatmap de Fallas — Área × Periodo') {
    const hm = MantenimientoData.getFallasHeatmap();
    const months = MantenimientoData.data.meta.months;
    const maxVal = Math.max(1, ...hm.flatMap(h => h.cells));
    const color = v => {
      if (!v) return '#fef3c7';
      const r = v / maxVal;
      if (r >= 0.75) return '#7f1d1d';
      if (r >= 0.5) return '#dc2626';
      if (r >= 0.25) return '#d97706';
      return '#fbbf24';
    };
    const head = `<div class="mt-heatmap-row head"><div class="mt-heatmap-area"></div>${months.map(m => `<div class="mt-heatmap-label">${m.slice(5)}/${m.slice(2, 4)}</div>`).join('')}</div>`;
    const rows = hm.map(h => {
      const cells = h.cells.map(v => `<div class="mt-heatmap-cell" style="background:${color(v)}" title="${h.area} · ${v} falla(s)">${v || ''}</div>`).join('');
      return `<div class="mt-heatmap-row"><div class="mt-heatmap-area" title="${h.area}">${h.area}</div>${cells}</div>`;
    }).join('');
    return `<div class="mt-heatmap-wrap"><h3>${title}</h3>
      <div class="mt-heatmap">${head}${rows}</div>
      <div class="mt-heatmap-legend">
        <span><span class="mt-heatmap-swatch" style="background:#fef3c7"></span>0</span>
        <span><span class="mt-heatmap-swatch" style="background:#fbbf24"></span>Bajo</span>
        <span><span class="mt-heatmap-swatch" style="background:#d97706"></span>Medio</span>
        <span><span class="mt-heatmap-swatch" style="background:#dc2626"></span>Alto</span>
        <span><span class="mt-heatmap-swatch" style="background:#7f1d1d"></span>Crítico</span>
      </div></div>`;
  },

  _kanbanCard(o) {
    const next = MantenimientoData._nextOrdenEstado(o.estatus);
    const canAdvance = o.estatus !== 'cerrada' && o.estatus !== next;
    return `<div class="mt-kanban-card" data-act="kanban-card" data-id="${o.id}" title="Clic para avanzar estado">
      <div class="mt-kanban-card-title">${o.codigo}</div>
      <div class="mt-kanban-card-asset">${o.activo?.slice(0, 35) || '—'}</div>
      <div class="mt-kanban-card-meta">${this._badge(o.tipo_mantenimiento)} ${this._badge(o.prioridad)}</div>
      <div class="mt-kanban-card-foot">
        <span>${o.tecnico?.split(' ').pop() || '—'}</span>
        ${canAdvance ? `<button class="mt-kanban-advance" data-act="kanban-advance" data-id="${o.id}" title="→ ${next}">→</button>` : ''}
      </div></div>`;
  },

  _kanban() {
    const stages = MantenimientoData.ORDEN_ESTADOS.filter(s => s.id !== 'cerrada');
    const cols = stages.map(s => {
      const ots = MantenimientoData.data.ordenes_trabajo.filter(o => o.estatus === s.id);
      return `<div class="mt-kanban-col" data-estado="${s.id}">
        <div class="mt-kanban-col-head"><h4>${s.label}</h4><div class="mt-kanban-col-meta"><span>${ots.length} OT</span></div></div>
        <div class="mt-kanban-col-body">${ots.length ? ots.slice(0, 12).map(o => this._kanbanCard(o)).join('') : '<div class="mt-kanban-empty">Sin órdenes</div>'}</div></div>`;
    }).join('');
    return `<div class="mt-card"><div class="mt-card-head"><span>Tablero Kanban — Órdenes de Trabajo</span>
      <span style="font-size:12px;color:var(--mt-muted)">Clic tarjeta = avanzar · IndustrialSync</span></div>
      <div class="mt-card-body"><div class="mt-kanban">${cols}</div></div></div>`;
  },

  _iotTicker() {
    const sensors = MantenimientoData.data.sensores_iot.slice(0, 8);
    const items = sensors.map(s => `<div class="mt-iot-item ${s.estatus}">
      <span class="mt-iot-id">${s.id}</span>
      <span class="mt-iot-asset">${s.activo?.slice(0, 28)}</span>
      <span class="mt-iot-val">${s.valor_actual} ${s.unidad}</span>
      <span class="mt-iot-type">${s.tipo}</span>
      ${this._badge(s.estatus)}
    </div>`).join('');
    return `<div class="mt-iot-ticker-wrap"><div class="mt-iot-ticker-head"><span class="mt-iot-pulse"></span> IoT Live — Sensores Simulados</div>
      <div class="mt-iot-ticker" id="mt-iot-ticker">${items}</div></div>`;
  },

  _startIoT() {
    if (!['dashboard', 'monitoreo', 'predictivo'].includes(this.subRoute)) return;
    this._stopIoT();
    this._iotTimer = setInterval(() => {
      MantenimientoData.simularIoT();
      const el = document.getElementById('mt-iot-ticker');
      if (el) {
        const sensors = MantenimientoData.data.sensores_iot.slice(0, 8);
        el.innerHTML = sensors.map(s => `<div class="mt-iot-item ${s.estatus}">
          <span class="mt-iot-id">${s.id}</span>
          <span class="mt-iot-asset">${s.activo?.slice(0, 28)}</span>
          <span class="mt-iot-val">${s.valor_actual} ${s.unidad}</span>
          <span class="mt-iot-type">${s.tipo}</span>
          <span class="mt-badge mt-badge-${s.estatus === 'critico' ? 'red' : s.estatus === 'alerta' ? 'yellow' : 'green'}">${s.estatus}</span>
        </div>`).join('');
      }
    }, 4000);
  },

  _stopIoT() { if (this._iotTimer) { clearInterval(this._iotTimer); this._iotTimer = null; } },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), activos: () => this._pActivos(),
      preventivo: () => this._pPreventivo(), correctivo: () => this._pCorrectivo(),
      predictivo: () => this._pPredictivo(), ordenes: () => this._pOrdenes(),
      tecnicos: () => this._pTecnicos(), refacciones: () => this._pRefacciones(),
      talleres: () => this._pTalleres(), flota: () => this._pFlota(),
      infraestructura: () => this._pInfraestructura(), 'equipos-prod': () => this._pEquiposProd(),
      costos: () => this._pCostos(), programacion: () => this._pProgramacion(),
      fallas: () => this._pFallas(), seguridad: () => this._pSeguridad(),
      kpis: () => this._pKpis(), bi: () => this._pBi(), ia: () => this._pIa(),
      autorizaciones: () => this._pAutorizaciones(), reportes: () => this._pReportes(),
      auditoria: () => this._pAuditoria(), cmms: () => this._pCmms(),
      monitoreo: () => this._pMonitoreo(), config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.mantenimiento-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'mantenimiento' : 'mantenimiento-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => {
      if (['drill', 'kanban-card', 'kanban-advance'].includes(el.dataset.act)) e.preventDefault();
      if (el.dataset.act === 'kanban-advance') e.stopPropagation();
      this._action(el.dataset.act || el.dataset.action, el.dataset);
    });
    area.querySelectorAll('.mt-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.mt-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#mt-rol')?.addEventListener('change', e => { MantenimientoData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + MantenimientoData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('mantenimiento-main');
    if (!main) return;
    this._stopIoT();
    Object.values(this._chartInst).forEach(c => c.destroy?.());
    this._chartInst = {};
    main.innerHTML = this._panel();
    this._bind(document.getElementById('content-area'));
    this._charts();
    this._startIoT();
    if (window.lucide) lucide.createIcons();
  },

  _action(act, ds) {
    if (act === 'export') return Notifications?.toast?.(`Exportando ${ds.fmt}…`);
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración Mantenimiento?')) { MantenimientoData.reset(); this.render(this.route); } return; }
    if (act === 'crear-ot') return this._modalCrearOT();
    if (act === 'registrar-falla') return this._modalRegistrarFalla();
    if (act === 'avanzar-ot' || act === 'kanban-card' || act === 'kanban-advance') {
      const r = MantenimientoData.avanzarOrden(ds.id);
      Notifications?.toast?.(r.error || `OT avanzada → ${r.estatus}`);
      this._refresh();
    }
    if (act === 'aprobar-aut') { const r = MantenimientoData.aprobarAutorizacion(ds.id); Notifications?.toast?.(r.error || 'Autorización aprobada'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalCrearOT() {
    const activos = MantenimientoData.data.activos.slice(0, 20);
    const ov = document.createElement('div'); ov.className = 'mt-modal-overlay';
    ov.innerHTML = `<div class="mt-modal"><div class="mt-modal-head"><h2>Nueva Orden de Trabajo</h2><button class="mt-btn mt-btn-sm" id="cx">✕</button></div>
      <div class="mt-modal-body">
        <div class="mt-form-group"><label>Activo</label><select id="mo-act"><option value="">— General —</option>${activos.map(a => `<option value="${a.id}">${a.codigo} — ${a.nombre}</option>`).join('')}</select></div>
        <div class="mt-form-group"><label>Tipo</label><select id="mo-tipo">${MantenimientoData.TIPOS_MANT.map(t => `<option>${t}</option>`).join('')}</select></div>
        <div class="mt-form-group"><label>Prioridad</label><select id="mo-pri">${MantenimientoData.PRIORIDADES.map(p => `<option>${p}</option>`).join('')}</select></div>
        <div class="mt-form-group"><label>Descripción</label><textarea id="mo-desc" rows="3" placeholder="Descripción del trabajo"></textarea></div>
      </div><div class="mt-modal-foot"><button class="mt-btn" id="cc">Cancelar</button><button class="mt-btn mt-btn-primary" id="cs">Crear → IndustrialSync</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = MantenimientoData.crearOrden({
        activo_id: ov.querySelector('#mo-act').value || null,
        tipo_mantenimiento: ov.querySelector('#mo-tipo').value,
        prioridad: ov.querySelector('#mo-pri').value,
        descripcion: ov.querySelector('#mo-desc').value
      });
      Notifications?.toast?.(r.error || `OT ${r.id} creada — sync IndustrialSync`);
      close(); this._refresh();
    };
  },

  _modalRegistrarFalla() {
    const activos = MantenimientoData.data.activos.slice(0, 20);
    const ov = document.createElement('div'); ov.className = 'mt-modal-overlay';
    ov.innerHTML = `<div class="mt-modal"><div class="mt-modal-head"><h2>Registrar Falla</h2><button class="mt-btn mt-btn-sm" id="cx">✕</button></div>
      <div class="mt-modal-body">
        <div class="mt-form-group"><label>Activo *</label><select id="mf-act">${activos.map(a => `<option value="${a.id}">${a.codigo} — ${a.nombre}</option>`).join('')}</select></div>
        <div class="mt-form-group"><label>Severidad</label><select id="mf-sev"><option>media</option><option>alta</option><option>critica</option><option>baja</option></select></div>
        <div class="mt-form-group"><label>Tiempo parada (hrs)</label><input type="number" id="mf-par" min="0" step="0.5" value="2"></div>
        <div class="mt-form-group"><label>Descripción</label><textarea id="mf-desc" rows="3" placeholder="Descripción de la falla"></textarea></div>
      </div><div class="mt-modal-foot"><button class="mt-btn" id="cc">Cancelar</button><button class="mt-btn mt-btn-primary" id="cs">Registrar → IndustrialSync</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = MantenimientoData.registrarFalla({
        activo_id: ov.querySelector('#mf-act').value,
        severidad: ov.querySelector('#mf-sev').value,
        tiempo_parada_hrs: parseFloat(ov.querySelector('#mf-par').value) || 0,
        descripcion: ov.querySelector('#mf-desc').value
      });
      Notifications?.toast?.(r.error || `Falla ${r.id} registrada — sync IndustrialSync`);
      close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const tend = MantenimientoData.getTendenciaMantenimiento();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const tipos = MantenimientoData.getOrdenesPorTipo();
    const estados = MantenimientoData.getOrdenesPorEstado();
    const k = MantenimientoData.getKpis();
    const cfgs = {
      'mt-chart-tendencia': { type: 'line', labels: months, datasets: [
        { label: 'Órdenes', data: tend.map(c => c.ordenes), color: '#d97706' },
        { label: 'Preventivo', data: tend.map(c => c.preventivo), color: '#059669' },
        { label: 'Correctivo', data: tend.map(c => c.correctivo), color: '#dc2626' }
      ]},
      'mt-chart-tipo': { type: 'doughnut', labels: tipos.map(e => e.tipo), data: tipos.map(e => e.cantidad), colors: ['#059669', '#d97706', '#2563eb', '#dc2626'] },
      'mt-chart-estado': { type: 'bar', labels: estados.map(e => e.label), data: estados.map(e => e.cantidad), label: 'OT por Estado', color: '#d97706' },
      'mt-chart-kpi': { type: 'bar', labels: ['MTBF', 'MTTR', 'Disp.%', 'Cumpl.PM%'], data: [k.mtbf_hrs, k.mttr_hrs, k.disponibilidad_pct, k.cumplimiento_preventivo_pct], color: '#b45309' },
      'mt-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'Costos MXN', data: tend.map(c => c.costo / 1000), color: '#d97706' },
        { label: 'Disponibilidad', data: tend.map(() => k.disponibilidad_pct + Math.round(Math.random() * 4 - 2)), color: '#059669' },
        { label: 'Eficiencia', data: tend.map(() => k.eficiencia_pct + Math.round(Math.random() * 6 - 3)), color: '#b45309' }
      ]},
      'mt-chart-costos': { type: 'bar', labels: months, data: tend.map(c => c.costo), label: 'Costo Mensual', color: '#d97706' }
    };
    document.querySelectorAll('.mt-chart-canvas canvas').forEach(cv => {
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

  /* ── 25 PANELES ── */
  _pDashboard() {
    const k = MantenimientoData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard Mantenimiento', 'CMMS · MTBF/MTTR · OT · PM · IoT — sync IndustrialSync',
      `<button class="mt-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="mt-btn mt-btn-primary" data-action="crear-ot">+ Orden Trabajo</button>`)}
      ${this._alerts()}${this._iotTicker()}
      ${this._kpis([
        { label: 'MTBF (hrs)', value: k.mtbf_hrs, cls: 'ok' },
        { label: 'MTTR (hrs)', value: k.mttr_hrs, cls: k.mttr_hrs <= 4 ? 'ok' : 'warn' },
        { label: 'Disponibilidad', value: MantenimientoData._pct(k.disponibilidad_pct), cls: k.disponibilidad_pct >= 95 ? 'ok' : 'warn' },
        { label: 'Costos MTTO', value: MantenimientoData._fmt(k.costos_mantenimiento) },
        { label: 'Cumpl. Preventivo', value: MantenimientoData._pct(k.cumplimiento_preventivo_pct), cls: k.cumplimiento_preventivo_pct >= 90 ? 'ok' : 'warn' },
        { label: 'Eficiencia', value: MantenimientoData._pct(k.eficiencia_pct), cls: 'ok' },
        { label: 'OT Abiertas', value: k.ordenes_abiertas, cls: k.ordenes_abiertas > 20 ? 'warn' : 'ok' },
        { label: 'Fallas Abiertas', value: k.fallas_abiertas, cls: k.fallas_abiertas ? 'alert' : 'ok' },
        { label: 'Sensores Alerta', value: k.sensores_alerta, cls: k.sensores_alerta ? 'warn' : 'ok' }
      ])}
      ${this._fallasHeatmap()}
      <div class="mt-chart-grid">
        ${this._chart('mt-chart-tendencia', 'Tendencia Órdenes de Trabajo')}
        ${this._chart('mt-chart-tipo', 'Por Tipo de Mantenimiento')}
        ${this._chart('mt-chart-estado', 'OT por Estado')}
      </div>`;
  },

  _pActivos() {
    let rows = MantenimientoData.data.activos;
    if (this.drillDown?.table === 'activos') rows = rows.filter(a => a.id === this.drillDown.id);
    const act = this.drillDown?.id ? MantenimientoData.getActivoById(this.drillDown.id) : null;
    const detail = act ? `<div class="mt-card"><div class="mt-card-head">Detalle Activo — ${act.codigo}</div><div class="mt-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;font-size:13px">
      <div><strong>Marca:</strong> ${act.marca}</div><div><strong>Ubicación:</strong> ${act.ubicacion}</div>
      <div><strong>Horas Op.:</strong> ${act.horas_operacion?.toLocaleString()}</div><div><strong>OT Abiertas:</strong> ${act.ordenes_abiertas}</div>
      <div><strong>Fallas:</strong> ${act.fallas_count}</div><div><strong>Último PM:</strong> ${act.ultimo_mantenimiento}</div>
    </div></div>
    ${this._table('Órdenes del Activo', [
      { l: 'OT', f: 'codigo' }, { l: 'Tipo', f: 'tipo_mantenimiento', badge: true }, { l: 'Prioridad', f: 'prioridad', badge: true },
      { l: 'Técnico', f: 'tecnico' }, { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
    ], MantenimientoData.data.ordenes_trabajo.filter(o => o.activo_id === act.id), 'ordenes_trabajo', false)}` : '';
    return `${this._roleBar()}${this._header('Activos / Equipos', '32+ activos · drill-down · criticidad · disponibilidad',
      `<button class="mt-btn mt-btn-primary" data-action="registrar-falla">+ Falla</button>`)}
      ${this.drillDown ? this._drillBanner(this.drillDown.id) : ''}
      ${this._filters()}${detail}${this._table('Registro de Activos', this._activosCols(), rows, 'activos', false)}`;
  },

  _pPreventivo() {
    return `${this._roleBar()}${this._header('Mantenimiento Preventivo', 'Planes PM · frecuencia · cumplimiento · programación')}
      ${this._filters()}${this._table('Planes Preventivos', [
        { l: 'ID', f: 'id' }, { l: 'Activo', f: 'activo' }, { l: 'Frecuencia', f: 'frecuencia', badge: true },
        { l: 'Tarea', f: 'tarea' }, { l: 'Última Ej.', f: 'ultima_ejecucion' }, { l: 'Próxima', f: 'proxima_ejecucion' },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.planes_preventivos, 'planes_preventivos', false)}`;
  },

  _pCorrectivo() {
    const rows = MantenimientoData.data.ordenes_trabajo.filter(o => o.tipo_mantenimiento === 'correctivo' || o.tipo_mantenimiento === 'emergencia');
    return `${this._roleBar()}${this._header('Mantenimiento Correctivo', 'OT correctivas · emergencias · tiempo parada')}
      ${this._filters()}${this._table('Órdenes Correctivas', [
        { l: 'OT', f: 'codigo', drill: true }, { l: 'Activo', f: 'activo' }, { l: 'Tipo', f: 'tipo_mantenimiento', badge: true },
        { l: 'Prioridad', f: 'prioridad', badge: true }, { l: 'Técnico', f: 'tecnico' },
        { l: 'Hrs Est.', f: 'horas_estimadas', num: true }, { l: 'Costo Est.', f: 'costo_estimado', money: true, num: true },
        { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'ordenes_trabajo')}`;
  },

  _pPredictivo() {
    const insights = MantenimientoData.data.ia_insights;
    return `${this._roleBar()}${this._header('Mantenimiento Predictivo', 'IoT · IA · condición · vibración · temperatura')}
      ${this._iotTicker()}${this._alerts()}
      ${insights.map(i => `<div class="mt-ia-card"><strong>${i.tipo}</strong> — ${i.referencia}<br>${i.mensaje}
        <div class="mt-ia-conf">Confianza: ${(i.confianza * 100).toFixed(0)}%</div></div>`).join('')}
      ${this._table('Sensores Predictivos', [
        { l: 'ID', f: 'id' }, { l: 'Activo', f: 'activo' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Valor', f: 'valor_actual', num: true }, { l: 'Unidad', f: 'unidad' },
        { l: 'Umbral Alerta', f: 'umbral_alerta', num: true }, { l: 'Última Lectura', f: 'ultima_lectura' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.sensores_iot, 'sensores_iot', false)}`;
  },

  _pOrdenes() {
    return `${this._roleBar()}${this._header('Órdenes de Trabajo', 'Kanban · crearOrden() → IndustrialSync.onOrden',
      `<button class="mt-btn mt-btn-primary" data-action="crear-ot">+ Nueva OT</button>`)}
      ${this._kanban()}${this._filters()}
      ${this._table('Listado de Órdenes', [
        { l: 'OT', f: 'codigo', drill: true }, { l: 'Activo', f: 'activo' }, { l: 'Tipo', f: 'tipo_mantenimiento', badge: true },
        { l: 'Prioridad', f: 'prioridad', badge: true }, { l: 'Técnico', f: 'tecnico' }, { l: 'Taller', f: 'taller' },
        { l: 'Hrs', f: 'horas_estimadas', num: true }, { l: 'Costo', f: 'costo_estimado', money: true, num: true },
        { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.ordenes_trabajo, 'ordenes_trabajo')}`;
  },

  _pTecnicos() {
    return `${this._roleBar()}${this._header('Técnicos de Mantenimiento', 'Especialidades · turnos · carga de trabajo · eficiencia')}
      ${this._table('Equipo Técnico', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Especialidad', f: 'especialidad' },
        { l: 'Certificación', f: 'cert' }, { l: 'Turno', f: 'turno', badge: true },
        { l: 'OT Activas', f: 'ordenes_activas', num: true }, { l: 'Hrs Mes', f: 'horas_mes', num: true },
        { l: 'Eficiencia', f: 'eficiencia_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.tecnicos, 'tecnicos', false)}`;
  },

  _pRefacciones() {
    return `${this._roleBar()}${this._header('Refacciones / Spare Parts', 'Stock · mínimos · ubicación · proveedores')}
      ${this._alerts()}${this._table('Inventario Refacciones', [
        { l: 'ID', f: 'id' }, { l: 'Código', f: 'codigo' }, { l: 'Nombre', f: 'nombre' },
        { l: 'Stock', f: 'stock', num: true }, { l: 'Mín.', f: 'min', num: true },
        { l: 'Costo', f: 'costo', money: true, num: true }, { l: 'Ubicación', f: 'ubicacion' },
        { l: 'Proveedor', f: 'proveedor' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.refacciones, 'refacciones', false)}`;
  },

  _pTalleres() {
    return `${this._roleBar()}${this._header('Talleres', 'Capacidad · ocupación · responsables')}
      ${this._table('Talleres de Mantenimiento', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Área', f: 'area', badge: true },
        { l: 'Capacidad', f: 'capacidad', num: true }, { l: 'Ocupación', f: 'ocupacion', num: true },
        { l: 'Responsable', f: 'responsable' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.talleres, 'talleres', false)}`;
  },

  _pFlota() {
    return `${this._roleBar()}${this._header('Flota Vehicular', 'Camiones · montacargas · disponibilidad · servicios')}
      ${this._table('Flota Planta / Distribución', [
        { l: 'ID', f: 'id' }, { l: 'Placa', f: 'placa' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Marca', f: 'marca' }, { l: 'Odómetro km', f: 'odometro_km', num: true },
        { l: 'Próx. Servicio', f: 'proximo_servicio_km', num: true },
        { l: 'Disp.', f: 'disponibilidad_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.flota, 'flota', false)}`;
  },

  _pInfraestructura() {
    return `${this._roleBar()}${this._header('Infraestructura Planta', 'Edificios · instalaciones · inspecciones')}
      ${this._table('Infraestructura', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'm²', f: 'm2', num: true }, { l: 'Año', f: 'anio', num: true },
        { l: 'Condición', f: 'condicion', badge: true }, { l: 'Última Insp.', f: 'ultima_inspeccion' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.infraestructura, 'infraestructura', false)}`;
  },

  _pEquiposProd() {
    const rows = MantenimientoData.data.activos.filter(a => a.categoria === 'Producción' || a.categoria === 'Empaque');
    return `${this._roleBar()}${this._header('Equipos de Producción', 'Hornos · líneas · mezcladoras · envasadoras — Planta Culiacán')}
      ${this._kpis([
        { label: 'Equipos', value: rows.length },
        { label: 'En Mantenimiento', value: rows.filter(r => r.estatus === 'en_mantenimiento').length, cls: 'warn' },
        { label: 'Disp. Prom.', value: MantenimientoData._pct(rows.length ? rows.reduce((s, r) => s + r.disponibilidad_pct, 0) / rows.length : 0) }
      ])}
      ${this._filters()}${this._table('Equipos Producción / Empaque', this._activosCols(), rows, 'activos', false)}`;
  },

  _pCostos() {
    return `${this._roleBar()}${this._header('Costos de Mantenimiento', 'Mano obra · refacciones · servicios externos · 12 meses')}
      <div class="mt-chart-grid">${this._chart('mt-chart-costos', 'Costos Mensuales')}</div>
      ${this._table('Desglose Costos por Periodo', [
        { l: 'ID', f: 'id' }, { l: 'Periodo', f: 'periodo' }, { l: 'Mano Obra', f: 'mano_obra', money: true, num: true },
        { l: 'Refacciones', f: 'refacciones', money: true, num: true }, { l: 'Serv. Externos', f: 'servicios_externos', money: true, num: true },
        { l: 'Total', f: 'total', money: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.costos, 'costos', false)}`;
  },

  _pProgramacion() {
    return `${this._roleBar()}${this._header('Programación', 'Planificación OT · horas · cumplimiento mensual')}
      ${this._table('Programación Mensual', [
        { l: 'ID', f: 'id' }, { l: 'Periodo', f: 'periodo' }, { l: 'OT Planificadas', f: 'ordenes_planificadas', num: true },
        { l: 'OT Ejecutadas', f: 'ordenes_ejecutadas', num: true }, { l: 'Hrs Plan.', f: 'horas_planificadas', num: true },
        { l: 'Hrs Ejec.', f: 'horas_ejecutadas', num: true }, { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.programacion, 'programacion', false)}`;
  },

  _pFallas() {
    return `${this._roleBar()}${this._header('Registro de Fallas', 'registrarFalla() → IndustrialSync.onFalla · causa raíz · paradas',
      `<button class="mt-btn mt-btn-primary" data-action="registrar-falla">+ Registrar Falla</button>`)}
      ${this._fallasHeatmap('Heatmap Fallas por Área')}
      ${this._filters()}${this._table('Fallas Registradas', [
        { l: 'ID', f: 'id' }, { l: 'Activo', f: 'activo' }, { l: 'OT', f: 'orden_id' },
        { l: 'Descripción', f: 'descripcion' }, { l: 'Causa Raíz', f: 'causa_raiz' },
        { l: 'Severidad', f: 'severidad', badge: true }, { l: 'Parada hrs', f: 'tiempo_parada_hrs', num: true },
        { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.fallas, 'fallas', false)}`;
  },

  _pSeguridad() {
    return `${this._roleBar()}${this._header('Seguridad Industrial', 'LOTO · permisos trabajo · espacios confinados · altura')}
      ${this._table('Permisos y Protocolos', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Área', f: 'area' },
        { l: 'Responsable', f: 'responsable' }, { l: 'Fecha', f: 'fecha' }, { l: 'Vigencia', f: 'vigencia_hasta' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.seguridad, 'seguridad', false)}`;
  },

  _pKpis() {
    const k = MantenimientoData.getKpis();
    return `${this._roleBar()}${this._header('KPI Mantenimiento', 'MTBF · MTTR · Disponibilidad · Costos · Cumplimiento PM · Eficiencia')}
      ${this._kpis([
        { label: 'MTBF (hrs)', value: k.mtbf_hrs, sub: 'Meta 720 hrs', cls: k.mtbf_hrs >= 720 ? 'ok' : 'warn' },
        { label: 'MTTR (hrs)', value: k.mttr_hrs, sub: 'Meta ≤ 4 hrs', cls: k.mttr_hrs <= 4 ? 'ok' : 'warn' },
        { label: 'Disponibilidad', value: MantenimientoData._pct(k.disponibilidad_pct), sub: 'Meta 95%', cls: k.disponibilidad_pct >= 95 ? 'ok' : 'warn' },
        { label: 'Costos Total', value: MantenimientoData._fmt(k.costos_mantenimiento) },
        { label: 'Cumpl. Preventivo', value: MantenimientoData._pct(k.cumplimiento_preventivo_pct), sub: 'Meta 90%', cls: k.cumplimiento_preventivo_pct >= 90 ? 'ok' : 'warn' },
        { label: 'Eficiencia', value: MantenimientoData._pct(k.eficiencia_pct), cls: 'ok' }
      ])}
      <div class="mt-chart-grid">${this._chart('mt-chart-kpi', 'Dashboard KPI CMMS')}</div>`;
  },

  _pBi() {
    return `${this._roleBar()}${this._header('Business Intelligence Mantenimiento', 'Tendencias · costos · disponibilidad · eficiencia')}
      ${this._fallasHeatmap()}
      <div class="mt-chart-grid">
        ${this._chart('mt-chart-bi', 'Análisis BI Mantenimiento')}
        ${this._chart('mt-chart-tendencia', 'Tendencia 12 Meses')}
        ${this._chart('mt-chart-costos', 'Costos por Periodo')}
        ${this._chart('mt-chart-tipo', 'Distribución por Tipo')}
      </div>`;
  },

  _pIa() {
    const insights = MantenimientoData.data.ia_insights;
    return `${this._roleBar()}${this._header('IA Predictiva Mantenimiento', 'Predicciones · anomalías IoT · optimización PM')}
      ${insights.map(i => `<div class="mt-ia-card"><strong>${i.tipo}</strong> — ${i.referencia}<br>${i.mensaje}
        <div class="mt-ia-conf">Confianza: ${(i.confianza * 100).toFixed(0)}%</div></div>`).join('')}
      ${this._table('Insights IA', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Mensaje', f: 'mensaje' }, { l: 'Confianza', f: 'confianza', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], insights, null, false)}`;
  },

  _pAutorizaciones() {
    return `${this._roleBar()}${this._header('Autorizaciones', 'OT emergencia · compras urgentes · paros programados')}
      ${this._filters()}${this._table('Solicitudes de Autorización', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Justificación', f: 'justificacion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'OT · PM · fallas · costos · KPI · ejecutivo mantenimiento')}
      <div class="mt-card"><div class="mt-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Órdenes de Trabajo', 'Planes Preventivos', 'Fallas', 'Costos Mantenimiento', 'KPI CMMS', 'Disponibilidad Activos', 'Refacciones', 'Ejecutivo Mantenimiento', 'IoT Sensores'].map(r =>
          `<button class="mt-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="mt-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Bitácora · trazabilidad · compliance CMMS')}
      ${this._filters()}
      ${this._table('Bitácora de Cambios', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], MantenimientoData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], MantenimientoData.data.auditoria, 'auditoria', false)}`;
  },

  _pCmms() {
    const c = MantenimientoData.data.cmms;
    const k = MantenimientoData.getKpis();
    return `${this._roleBar()}${this._header('CMMS Integrado', 'Sistema central · módulos · IndustrialSync · registros')}
      ${this._kpis([
        { label: 'Sistema', value: c.sistema }, { label: 'Registros', value: c.registros_totales },
        { label: 'Activos', value: k.activos_total }, { label: 'OT Total', value: k.ordenes_abiertas + k.ordenes_cerradas }
      ])}
      <div class="mt-card"><div class="mt-card-body">
        <div class="mt-fin-line" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--mt-border)"><span>Proveedor</span><span>${c.proveedor}</span></div>
        <div class="mt-fin-line" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--mt-border)"><span>Última Sync</span><span>${c.ultima_sync?.slice(0, 19) || '—'}</span></div>
        <div class="mt-fin-line" style="display:flex;justify-content:space-between;padding:8px 0"><span>Estatus</span><span>${this._badge(c.estatus)}</span></div>
        <h4 style="margin:16px 0 8px;color:var(--mt-primary)">Módulos CMMS</h4>
        <p style="font-size:13px">${(c.modulos || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--mt-primary)">Integraciones</h4>
        ${Object.entries(c.integraciones || {}).map(([k2, v]) => `<div class="mt-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k2}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>`;
  },

  _pMonitoreo() {
    return `${this._roleBar()}${this._header('Monitoreo IoT', 'Sensores simulados · ticker en vivo · umbrales · alertas')}
      ${this._iotTicker()}${this._alerts()}
      ${this._table('Sensores IoT — Planta Culiacán', [
        { l: 'ID', f: 'id' }, { l: 'Activo', f: 'activo' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Valor', f: 'valor_actual', num: true }, { l: 'Unidad', f: 'unidad' },
        { l: 'Alerta', f: 'umbral_alerta', num: true }, { l: 'Crítico', f: 'umbral_critico', num: true },
        { l: 'Última Lectura', f: 'ultima_lectura' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], MantenimientoData.data.sensores_iot, 'sensores_iot', false)}`;
  },

  _pConfig() {
    const c = MantenimientoData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Planta · metas KPI · integraciones IndustrialSync')}
      <div class="mt-card"><div class="mt-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones'].includes(k)).map(([k, v]) =>
          `<div class="mt-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--mt-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--mt-primary)">Integraciones</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="mt-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="mt-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.MantenimientoModule = MantenimientoModule;