/**
 * MANUFACTURA MODULE V21 — ERP Eben Ezer Aviation
 * Manufactura Avanzada · 26 menús · SCADA · BOM Tree · ECO · IndustrialSync
 */
const ManufacturaModule = {
  route: 'manufactura', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', linea: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha_inicio', sortDir: 'desc', tabIdx: 0,
  bomProductoId: 'PRD-MF-001', ecoSelected: 'ECO-002', drillDown: null, _chartInst: {},

  _subId(r) { return r === 'manufactura' ? 'dashboard' : r.replace('manufactura-', ''); },
  isManufacturaRoute(r) { return r === 'manufactura' || (r && r.startsWith('manufactura-')); },

  render(route) {
    ManufacturaData.init();
    this.route = route || 'manufactura';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="manufactura-module">
      <aside class="manufactura-sidebar">${this._nav()}</aside>
      <div class="manufactura-main" id="manufactura-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    ManufacturaData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="manufactura-sidebar-header"><h2>🏗️ Manufactura</h2><p>${ManufacturaData.data?.meta?.empresa || 'El Sabor Norteño'} · V21</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="manufactura-nav-group"><div class="manufactura-nav-title">${gr}</div>
        ${items.map(s => `<a href="#manufactura${s.id === 'dashboard' ? '' : '-' + s.id}" class="manufactura-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = ManufacturaData.CURRENT_USER;
    return `<div class="mf-role-bar"><span>Rol:</span><select id="mf-rol">${Object.entries(ManufacturaData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--mf-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="mf-header"><div><h1>${t}</h1><p>${d}</p></div><div class="mf-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="mf-kpi-grid">${c.map(k => `<div class="mf-kpi ${k.cls || ''}"><div class="mf-kpi-label">${k.label}</div><div class="mf-kpi-value">${k.value}</div>${k.sub ? `<div class="mf-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },

  _badge(s) {
    const m = {
      activo: 'green', operativo: 'green', vigente: 'green', aprobado: 'green', liberado: 'green', liberada: 'green',
      cerrada: 'green', cerrado: 'green', completado: 'green', completada: 'green', normal: 'green', calculado: 'green', implementado: 'green',
      en_proceso: 'blue', planificada: 'blue', programado: 'blue', en_curso: 'blue', borrador: 'gray',
      pendiente: 'yellow', condicionado: 'yellow', revision: 'yellow', analisis_impacto: 'yellow', calidad: 'violet', ingenieria: 'violet',
      critico: 'red', alarma: 'red', alta: 'red', mantenimiento: 'orange', rechazado: 'red'
    };
    return `<span class="mf-badge mf-badge-${m[s] || 'gray'}">${(s || '—').replace(/_/g, ' ')}</span>`;
  },

  _prog(pct) { const cls = pct >= 100 ? 'ok' : pct >= 85 ? 'warn' : 'alert'; return `<div class="mf-progress"><div class="mf-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = ManufacturaData.data.meta.months;
    const lineas = ['Todos', ...ManufacturaData.LINEAS];
    return `<div class="mf-filters">
      <div class="mf-filter"><label>Buscar</label><input class="mf-fi" data-f="search" value="${f.search}"></div>
      <div class="mf-filter"><label>Periodo</label><select class="mf-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="mf-filter"><label>Línea</label><select class="mf-fi" data-f="linea">${lineas.map(l => `<option ${f.linea === l ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="mf-filter"><label>Estatus</label><select class="mf-fi" data-f="estatus">${['Todos','activo','planificada','en_proceso','cerrada','liberada','operativo','alarma','normal','critico','implementado','borrador','calidad','mantenimiento','programado','en_curso','cerrado'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = ManufacturaData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = ManufacturaData.paginate(filtered, this.page, this.pageSize);
    return `<div class="mf-card"><div class="mf-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--mf-muted)">${total} registros</span></div>
      <div class="mf-table-wrap"><table class="mf-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.severidad === 'alta' || r.estatus === 'alarma' || r.estatus === 'critico' ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = ManufacturaData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = ManufacturaData._pct(v);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.numFmt) v = ManufacturaData._num(v, c.numFmt === true ? 2 : c.numFmt);
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--mf-primary);font-weight:600">${r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'eco_cambios' && !['implementado','rechazado'].includes(r.estatus) ? `<button class="mf-btn mf-btn-sm mf-btn-primary" data-act="avanzar-eco" data-id="${r.id}">Avanzar</button>` : ''}
        ${coll === 'ordenes_manufactura' && r.estatus === 'planificada' ? `<button class="mf-btn mf-btn-sm" data-act="liberar-of" data-id="${r.id}">Liberar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="mf-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="mf-btn mf-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="mf-btn mf-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="mf-chart-box"><h3>${title}</h3><div class="mf-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="mf-tabs">${labels.map((l, i) => `<div class="mf-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = ManufacturaData.data.alertas || [];
    return a.length ? a.slice(0, 6).map(x => `<div class="mf-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _bomTreeNode(node, depth = 0) {
    if (!node) return '';
    const cls = depth > 0 ? ' child' : '';
    let html = `<div class="mf-bom-node${cls}"><div class="mf-bom-item">
      <span class="mf-bom-type ${node.tipo}">${node.tipo}</span>
      <strong>${node.componente}</strong>
      <span style="font-size:11px;color:var(--mf-muted)">${node.sku || ''}</span>
      <span class="mf-bom-qty">${node.cantidad} ${node.uom}</span>
    </div>`;
    (node.hijos || []).forEach(h => { html += this._bomTreeNode(h, depth + 1); });
    return html + '</div>';
  },

  _bomTree(productoId) {
    const tree = ManufacturaData.getBomTree(productoId);
    const prods = ManufacturaData.data.productos;
    const sel = productoId || this.bomProductoId;
    return `<div class="mf-bom-tree"><h3>Árbol BOM Multinivel</h3>
      <div class="mf-filter" style="margin-bottom:12px"><label>Producto</label>
        <select id="mf-bom-sel" class="mf-fi" style="min-width:280px">${prods.map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select>
      </div>
      ${tree ? this._bomTreeNode(tree) : '<p>Sin BOM definido</p>'}</div>`;
  },

  _scadaPanel() {
    const live = ManufacturaData.getScadaLive();
    return `<div class="mf-scada-grid">${live.map(s => `<div class="mf-scada-panel ${s.estatus}">
      <div class="mf-scada-tag">${s.tag}</div>
      <div class="mf-scada-valor ${s.estatus === 'alarma' ? 'alarma' : ''}">${s.valor}</div>
      <div class="mf-scada-unidad">${s.unidad} · ${s.min}–${s.max}</div>
      <div class="mf-scada-linea">${s.linea}</div>
      <span class="mf-scada-status ${s.estatus}">${s.estatus === 'alarma' ? '⚠ ALARMA' : '● NORMAL'}</span>
    </div>`).join('')}</div>`;
  },

  _ecoWorkflow(ecoId) {
    const steps = ManufacturaData.getEcoWorkflow(ecoId);
    if (!steps) return '';
    return `<div class="mf-eco-workflow">${steps.map(s => `<div class="mf-eco-step ${s.completado ? 'completado' : ''} ${s.activo ? 'activo' : ''}">
      <span class="mf-eco-step-num">${s.paso}</span>${s.label}</div>`).join('')}</div>`;
  },

  _oeeBreakdown(of) {
    return `<div class="mf-oee-gauge">
      <div class="mf-oee-item"><strong>${ManufacturaData._pct(of.oee_pct)}</strong><span>OEE</span></div>
      <div class="mf-oee-item"><strong>${ManufacturaData._pct(of.disponibilidad_pct)}</strong><span>Disponibilidad</span></div>
      <div class="mf-oee-item"><strong>${ManufacturaData._pct(of.rendimiento_pct)}</strong><span>Rendimiento</span></div>
      <div class="mf-oee-item"><strong>${ManufacturaData._pct(of.calidad_pct)}</strong><span>Calidad</span></div>
    </div>`;
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), producto: () => this._pProducto(), procesos: () => this._pProcesos(),
      bom: () => this._pBom(), planeacion: () => this._pPlaneacion(), piso: () => this._pPiso(),
      automatizacion: () => this._pAutomatizacion(), ordenes: () => this._pOrdenes(), calidad: () => this._pCalidad(),
      materiales: () => this._pMateriales(), capacidad: () => this._pCapacidad(), mantenimiento: () => this._pMantenimiento(),
      'calidad-ingenieria': () => this._pCalidadIng(), trazabilidad: () => this._pTrazabilidad(), costos: () => this._pCostos(),
      seguridad: () => this._pSeguridad(), kpis: () => this._pKpis(), bi: () => this._pBi(), ia: () => this._pIa(),
      eco: () => this._pEco(), auditoria: () => this._pAuditoria(), reportes: () => this._pReportes(),
      scada: () => this._pScada(), robots: () => this._pRobots(), integracion: () => this._pIntegracion(), config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.manufactura-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'manufactura' : 'manufactura-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.mf-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.mf-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#mf-rol')?.addEventListener('change', e => { ManufacturaData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + ManufacturaData.ROLES[e.target.value].label); this._refresh(); });
    area.querySelector('#mf-bom-sel')?.addEventListener('change', e => { this.bomProductoId = e.target.value; this._refresh(); });
    area.querySelector('#mf-eco-sel')?.addEventListener('change', e => { this.ecoSelected = e.target.value; this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('manufactura-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración Manufactura?')) { ManufacturaData.reset(); this.render(this.route); } return; }
    if (act === 'sync-industrial') { const r = ManufacturaData.sync(); Notifications?.toast?.(r.offline ? 'Recalculado local (IndustrialSync offline)' : 'IndustrialSync sincronizado'); this._refresh(); return; }
    if (act === 'crear-of') return this._modalOF();
    if (act === 'avanzar-eco') { const r = ManufacturaData.avanzarEco(ds.id); Notifications?.toast?.(r.error || `ECO → ${r.estatus}`); this._refresh(); }
    if (act === 'liberar-of') {
      const of = ManufacturaData.data.ordenes_manufactura.find(o => o.id === ds.id);
      if (of) { of.estatus = 'en_proceso'; of.cantidad_real = Math.round(of.cantidad_plan * 0.3); ManufacturaData.log('ordenes_manufactura', ds.id, 'liberar', of.producto); ManufacturaData._recalcAll(); Notifications?.toast?.(`OF ${ds.id} liberada`); this._refresh(); }
    }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalOF() {
    const prods = ManufacturaData.data.productos;
    const ov = document.createElement('div'); ov.className = 'mf-modal-overlay';
    ov.innerHTML = `<div class="mf-modal"><div class="mf-modal-head"><h2>Nueva Orden de Fabricación</h2><button class="mf-btn mf-btn-sm" id="cx">✕</button></div>
      <div class="mf-modal-body">
        <div class="mf-form-group"><label>Producto</label><select id="mof-prod">${prods.map(p => `<option value="${p.id}" data-n="${p.nombre}" data-sku="${p.sku}" data-linea="${p.linea}">${p.nombre}</option>`).join('')}</select></div>
        <div class="mf-form-group"><label>Cantidad Plan</label><input type="number" id="mof-qty" value="200"></div>
        <div class="mf-form-group"><label>Prioridad</label><select id="mof-pri"><option>normal</option><option>alta</option></select></div>
      </div><div class="mf-modal-foot"><button class="mf-btn" id="cc">Cancelar</button><button class="mf-btn mf-btn-primary" id="cs">Crear OF → IndustrialSync</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const sel = ov.querySelector('#mof-prod');
      const opt = sel.selectedOptions[0];
      const r = ManufacturaData.crearOrden({
        producto_id: sel.value, producto: opt.dataset.n, sku: opt.dataset.sku, linea: opt.dataset.linea,
        cantidad_plan: +ov.querySelector('#mof-qty').value, prioridad: ov.querySelector('#mof-pri').value
      });
      Notifications?.toast?.(r.error || `OF ${r.id} creada — IndustrialSync`); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const tend = ManufacturaData.getTendenciaOEE();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const k = ManufacturaData.getKpis();
    const lineas = ManufacturaData.data.kpis_linea || [];
    const cfgs = {
      'mf-chart-oee': { type: 'line', labels: months, datasets: [
        { label: 'OEE %', data: tend.map(c => c.oee), color: '#7c3aed' },
        { label: 'Eficiencia %', data: tend.map(c => c.eficiencia), color: '#a78bfa' },
        { label: 'Scrap %', data: tend.map(c => c.scrap), color: '#dc2626' }
      ]},
      'mf-chart-linea': { type: 'bar', labels: lineas.map(l => l.linea.slice(0, 14)), data: lineas.map(l => l.oee_pct), label: 'OEE por Línea', color: '#6d28d9' },
      'mf-chart-scrap': { type: 'doughnut', labels: lineas.map(l => l.linea.slice(0, 10)), data: lineas.map(l => l.scrap_pct), colors: ['#7c3aed', '#a78bfa', '#c4b5fd', '#ddd6fe', '#6d28d9', '#5b21b6'] },
      'mf-chart-kpi': { type: 'bar', labels: ['OEE', 'Efic.', 'OTIF', 'FPY'], data: [k.oee_planta, k.eficiencia_linea, k.otif, k.fpy], color: '#7c3aed' },
      'mf-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'OEE', data: tend.map(c => c.oee), color: '#7c3aed' },
        { label: 'Media 3M', data: tend.map((c, i) => i < 2 ? null : Math.round((tend[i].oee + tend[i - 1].oee + tend[i - 2].oee) / 3 * 10) / 10), color: '#059669' }
      ]},
      'mf-chart-scada': { type: 'line', labels: ManufacturaData.data.plc_sensores.slice(-20).map(s => s.tag.slice(-6)), data: ManufacturaData.data.plc_sensores.slice(-20).map(s => s.valor), label: 'Lecturas', color: '#7c3aed' }
    };
    document.querySelectorAll('.mf-chart-canvas canvas').forEach(cv => {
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
    const k = ManufacturaData.getKpis();
    const ofActiva = ManufacturaData.data.ordenes_manufactura.find(o => o.estatus === 'en_proceso');
    return `${this._roleBar()}${this._header('Dashboard Manufactura', 'OEE avanzado · Eficiencia · Scrap · Cuellos de botella — IndustrialSync',
      `<button class="mf-btn" data-action="sync-industrial">↻ IndustrialSync</button>
       <button class="mf-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="mf-btn mf-btn-primary" data-action="crear-of">+ Orden FAB</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'OEE Planta', value: ManufacturaData._pct(k.oee_planta), cls: k.oee_planta >= 80 ? 'ok' : 'warn' },
        { label: 'Eficiencia Línea', value: ManufacturaData._pct(k.eficiencia_linea), cls: k.eficiencia_linea >= 88 ? 'ok' : 'warn' },
        { label: 'Scrap Rate', value: ManufacturaData._pct(k.scrap_rate), cls: k.scrap_rate <= 2.5 ? 'ok' : 'alert' },
        { label: 'OTIF', value: ManufacturaData._pct(k.otif), cls: 'ok' },
        { label: 'FPY Calidad', value: ManufacturaData._pct(k.fpy), cls: 'ok' },
        { label: 'WIP Activo', value: k.wip_activo },
        { label: 'Cuellos Botella', value: k.cuellos_botella, cls: k.cuellos_botella ? 'alert' : 'ok' },
        { label: 'Alarmas SCADA', value: k.alarmas_scada, cls: k.alarmas_scada ? 'warn' : 'ok' },
        { label: 'ECO Pendientes', value: k.eco_pendientes, cls: k.eco_pendientes ? 'warn' : 'ok' }
      ])}
      ${ofActiva ? this._oeeBreakdown(ofActiva) : ''}
      ${this._scadaPanel()}
      <div class="mf-chart-grid">
        ${this._chart('mf-chart-oee', 'Tendencia OEE / Eficiencia / Scrap')}
        ${this._chart('mf-chart-linea', 'OEE por Línea')}
        ${this._chart('mf-chart-scrap', 'Scrap por Línea')}
      </div>`;
  },

  _pProducto() {
    return `${this._roleBar()}${this._header('Productos Manufacturados', 'SKU · Familia · Costo estándar · Lead time · El Sabor Norteño')}
      ${this._filters()}${this._table('Catálogo de Productos', [
        { l: 'ID', f: 'id' }, { l: 'SKU', f: 'sku', drill: true }, { l: 'Producto', f: 'nombre' },
        { l: 'Familia', f: 'familia', badge: true }, { l: 'Línea', f: 'linea' }, { l: 'UoM', f: 'uom' },
        { l: 'Costo Std', f: 'costo_std', money: true, num: true }, { l: 'Lead Time', f: 'lead_time_dias', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.productos, 'productos', false)}`;
  },

  _pProcesos() {
    return `${this._roleBar()}${this._header('Procesos de Manufactura', 'Rutas · Estaciones · Tiempo ciclo · OEE objetivo')}
      ${this._table('Rutas de Manufactura', [
        { l: 'Código', f: 'codigo', drill: true }, { l: 'Ruta', f: 'nombre' }, { l: 'Línea', f: 'linea', badge: true },
        { l: 'Versión', f: 'version' }, { l: 'Estaciones', f: 'estaciones', num: true },
        { l: 'Ciclo min', f: 'tiempo_ciclo_min', num: true }, { l: 'OEE Obj.', f: 'oee_objetivo', pct: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.procesos_manufactura, 'procesos_manufactura', false)}`;
  },

  _pBom() {
    return `${this._roleBar()}${this._header('BOM Multinivel', 'Árbol PT → SF → MP · Explosión materiales · IndustrialSync')}
      ${this._bomTree(this.bomProductoId)}
      ${this._table('Lista Plana BOM', [
        { l: 'Nivel', f: 'nivel', num: true }, { l: 'Componente', f: 'componente', drill: true }, { l: 'SKU', f: 'sku' },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Cantidad', f: 'cantidad', numFmt: 3, num: true }, { l: 'UoM', f: 'uom' }
      ], ManufacturaData.data.bom_multinivel.filter(b => b.producto_id === this.bomProductoId), 'bom_multinivel', false)}`;
  },

  _pPlaneacion() {
    return `${this._roleBar()}${this._header('Planeación MRP', 'Demanda · Capacidad · Órdenes sugeridas · Faltantes MP')}
      ${this._filters()}${this._table('Plan Maestro 12 Meses', [
        { l: 'Periodo', f: 'periodo', drill: true }, { l: 'Demanda Forecast', f: 'demanda_forecast', num: true },
        { l: 'Capacidad', f: 'capacidad_disponible', num: true }, { l: 'OF Sugeridas', f: 'ordenes_sugeridas', num: true },
        { l: 'Faltantes MP', f: 'faltantes_mp', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.planeacion_mrp, 'planeacion_mrp', false)}`;
  },

  _pPiso() {
    return `${this._roleBar()}${this._header('Piso de Producción', 'WIP · Estaciones · Tiempos de espera · Cuellos de botella')}
      ${this._alerts()}
      ${this._table('WIP en Piso', [
        { l: 'ID', f: 'id' }, { l: 'OF', f: 'of_id', drill: true }, { l: 'Producto', f: 'producto' },
        { l: 'Línea', f: 'linea', badge: true }, { l: 'Estación', f: 'estacion' }, { l: 'Cantidad', f: 'cantidad', num: true },
        { l: 'Espera min', f: 'tiempo_espera_min', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.wip, 'wip', false)}
      ${this._table('Cuellos de Botella Detectados', [
        { l: 'Línea', f: 'linea', badge: true }, { l: 'Utilización %', f: 'utilizacion_pct', pct: true, num: true },
        { l: 'Estación Crítica', f: 'estacion_critica' }, { l: 'Espera Total min', f: 'tiempo_espera_min', num: true },
        { l: 'Severidad', f: 'severidad', badge: true }
      ], ManufacturaData.data.cuellos_botella, 'cuellos_botella', false)}`;
  },

  _pAutomatizacion() {
    return `${this._roleBar()}${this._header('Automatización', 'PLC · Cobots · AGV · Visión · Protocolo OPC-UA')}
      ${this._scadaPanel()}
      ${this._table('Robots y Automatización', [
        { l: 'ID', f: 'id' }, { l: 'Equipo', f: 'nombre', drill: true }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Línea', f: 'linea' }, { l: 'Uptime %', f: 'uptime_pct', pct: true, num: true },
        { l: 'Ciclos/día', f: 'ciclos_dia', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.robots, 'robots', false)}`;
  },

  _pOrdenes() {
    const tabs = ['Todas', 'Planificadas', 'En Proceso', 'Cerradas'];
    const estMap = ['', 'planificada', 'en_proceso', 'cerrada'];
    let rows = estMap[this.tabIdx] ? ManufacturaData.data.ordenes_manufactura.filter(o => o.estatus === estMap[this.tabIdx]) : ManufacturaData.data.ordenes_manufactura;
    if (this.drillDown?.table === 'ordenes_manufactura') rows = rows.filter(o => o.id === this.drillDown.id);
    return `${this._roleBar()}${this._header('Órdenes de Fabricación', 'OF-* · OEE · Scrap · crearOrden() → IndustrialSync',
      `<button class="mf-btn mf-btn-primary" data-action="crear-of">+ Nueva OF</button>`)}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Órdenes de Manufactura', [
        { l: 'OF', f: 'id', drill: true }, { l: 'Producto', f: 'producto' }, { l: 'Línea', f: 'linea', badge: true },
        { l: 'Plan', f: 'cantidad_plan', num: true }, { l: 'Real', f: 'cantidad_real', num: true },
        { l: 'OEE', f: 'oee_pct', pct: true, num: true }, { l: 'Efic.', f: 'eficiencia_linea_pct', pct: true, num: true },
        { l: 'Scrap %', f: 'scrap_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'ordenes_manufactura')}`;
  },

  _pCalidad() {
    return `${this._roleBar()}${this._header('Calidad en Línea', 'FPY · Defectos · Inspección por estación')}
      ${this._filters()}${this._table('Registros Calidad Línea', [
        { l: 'ID', f: 'id' }, { l: 'Línea', f: 'linea', badge: true }, { l: 'Fecha', f: 'fecha' },
        { l: 'FPY %', f: 'fpy_pct', pct: true, num: true }, { l: 'Defectos', f: 'defectos', num: true },
        { l: 'Tipo', f: 'tipo_defecto' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.calidad_linea, 'calidad_linea', false)}`;
  },

  _pMateriales() {
    return `${this._roleBar()}${this._header('Materiales', 'MP · Stock · Mínimos · Abastecimiento líneas')}
      ${this._alerts()}${this._table('Materias Primas e Insumos', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Material', f: 'nombre' }, { l: 'Categoría', f: 'categoria', badge: true },
        { l: 'Stock', f: 'stock', num: true }, { l: 'Mínimo', f: 'min', num: true }, { l: 'UoM', f: 'uom' },
        { l: 'Costo', f: 'costo', money: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.materiales_mp, 'materiales_mp', false)}`;
  },

  _pCapacidad() {
    return `${this._roleBar()}${this._header('Capacidad', 'Utilización · Turnos · Detección cuellos de botella')}
      ${this._table('Capacidad por Línea', [
        { l: 'Línea', f: 'linea', badge: true }, { l: 'Turnos', f: 'turnos', num: true },
        { l: 'Capacidad/hr', f: 'capacidad_hr', num: true }, { l: 'Utilización', f: 'utilizacion_pct', prog: true },
        { l: 'Cuello Botella', f: 'cuello_botella', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.capacidad_lineas.map(c => ({ ...c, cuello_botella: c.cuello_botella })), 'capacidad_lineas', false)}
      <div class="mf-chart-grid">${this._chart('mf-chart-linea', 'OEE por Línea de Producción')}</div>`;
  },

  _pMantenimiento() {
    return `${this._roleBar()}${this._header('Mantenimiento', 'Preventivo · Correctivo · Activos críticos planta')}
      ${this._table('Órdenes de Mantenimiento', [
        { l: 'ID', f: 'id' }, { l: 'Activo', f: 'activo', drill: true }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Fecha', f: 'fecha' }, { l: 'Duración hrs', f: 'duracion_hrs', num: true },
        { l: 'Técnico', f: 'tecnico' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.mantenimiento_ordenes, 'mantenimiento_ordenes', false)}`;
  },

  _pCalidadIng() {
    return `${this._roleBar()}${this._header('Calidad Ingeniería', 'PPAP · FMEA · Validación de procesos')}
      ${this._table('Documentos Calidad Ingeniería', [
        { l: 'ID', f: 'id' }, { l: 'Producto', f: 'producto', drill: true }, { l: 'Fase', f: 'fase', badge: true },
        { l: 'Resultado', f: 'resultado' }, { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.calidad_ingenieria, 'calidad_ingenieria', false)}`;
  },

  _pTrazabilidad() {
    return `${this._roleBar()}${this._header('Trazabilidad', 'Lotes · Serialización · GS1 · OF origen')}
      ${this._filters()}${this._table('Lotes y Serialización', [
        { l: 'Lote', f: 'id', drill: true }, { l: 'OF', f: 'of_id' }, { l: 'Producto', f: 'producto' },
        { l: 'Serial', f: 'serial' }, { l: 'GS1', f: 'gs1' }, { l: 'Cantidad', f: 'cantidad', num: true },
        { l: 'Trazabilidad OK', f: 'trazabilidad_ok', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.lotes_serializacion, 'lotes_serializacion', false)}`;
  },

  _pCostos() {
    return `${this._roleBar()}${this._header('Costos de Manufactura', 'Std vs Real · Variación · Costo scrap')}
      ${this._filters()}${this._table('Análisis de Costos por OF', [
        { l: 'ID', f: 'id' }, { l: 'OF', f: 'of_id', drill: true }, { l: 'Producto', f: 'producto' },
        { l: 'Costo Std', f: 'costo_std', money: true, num: true }, { l: 'Costo Real', f: 'costo_real', money: true, num: true },
        { l: 'Variación', f: 'variacion_pct', pct: true, num: true }, { l: 'Scrap $', f: 'scrap_costo', money: true, num: true },
        { l: 'Línea', f: 'linea', badge: true }
      ], ManufacturaData.data.costos, 'costos', false)}`;
  },

  _pSeguridad() {
    return `${this._roleBar()}${this._header('Seguridad Industrial', 'EPP · Casi accidentes · Áreas de riesgo')}
      ${this._table('Eventos de Seguridad', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Área', f: 'area' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Severidad', f: 'severidad', badge: true },
        { l: 'Descripción', f: 'descripcion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.seguridad_eventos, 'seguridad_eventos', false)}`;
  },

  _pKpis() {
    const k = ManufacturaData.getKpis();
    return `${this._roleBar()}${this._header('KPI Manufactura', 'OEE · Scrap · OTIF · FPY · Metas vs actual')}
      ${this._kpis([
        { label: 'OEE Planta', value: ManufacturaData._pct(k.oee_planta), cls: 'ok' },
        { label: 'Eficiencia', value: ManufacturaData._pct(k.eficiencia_linea) },
        { label: 'Scrap Rate', value: ManufacturaData._pct(k.scrap_rate) },
        { label: 'OTIF', value: ManufacturaData._pct(k.otif) },
        { label: 'FPY', value: ManufacturaData._pct(k.fpy) },
        { label: 'Órdenes Mes', value: k.ordenes_mes },
        { label: 'Robots OK', value: k.robots_operativos },
        { label: 'Alertas', value: k.alertas_activas, cls: k.alertas_activas ? 'warn' : 'ok' }
      ])}
      ${this._table('Metas Manufactura', [
        { l: 'Indicador', f: 'indicador', drill: true }, { l: 'Meta', f: 'meta', num: true },
        { l: 'Actual', f: 'actual', numFmt: 2, num: true }, { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true },
        { l: 'Periodo', f: 'periodo' }
      ], ManufacturaData.data.metas_manufactura, 'metas_manufactura', false)}
      <div class="mf-chart-grid">
        ${this._chart('mf-chart-kpi', 'KPI Dashboard')}
        ${this._chart('mf-chart-oee', 'Tendencia OEE 12 Meses')}
        ${this._chart('mf-chart-scrap', 'Scrap por Línea')}
      </div>`;
  },

  _pBi() {
    return `${this._roleBar()}${this._header('Business Intelligence', 'OEE · Forecast · Análisis líneas · Cuellos de botella')}
      <div class="mf-chart-grid">
        ${this._chart('mf-chart-bi', 'Análisis BI — OEE y Media Móvil')}
        ${this._chart('mf-chart-oee', 'Serie Temporal OEE')}
        ${this._chart('mf-chart-linea', 'Comparativo Líneas')}
        ${this._chart('mf-chart-scrap', 'Distribución Scrap')}
      </div>
      ${this._table('KPI por Línea', [
        { l: 'Línea', f: 'linea', badge: true }, { l: 'OEE %', f: 'oee_pct', pct: true, num: true },
        { l: 'Eficiencia %', f: 'eficiencia_pct', pct: true, num: true }, { l: 'Scrap %', f: 'scrap_pct', pct: true, num: true },
        { l: 'Órdenes', f: 'ordenes', num: true }
      ], ManufacturaData.data.kpis_linea, null, false)}`;
  },

  _pIa() {
    return `${this._roleBar()}${this._header('IA Predictiva', 'Forecast OEE · Scrap · Recomendaciones mantenimiento')}
      ${this._table('Predicciones IA — Últimos 6 Meses', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Modelo', f: 'modelo', badge: true },
        { l: 'OEE Pred.', f: 'prediccion_oee', pct: true, num: true }, { l: 'Scrap Pred.', f: 'prediccion_scrap', numFmt: 2, num: true },
        { l: 'Confianza', f: 'confianza_pct', pct: true, num: true }, { l: 'Recomendación', f: 'recomendacion' }
      ], ManufacturaData.data.predicciones_ia, 'predicciones_ia', false)}`;
  },

  _pEco() {
    const ecos = ManufacturaData.data.eco_cambios;
    const sel = this.ecoSelected || ecos[0]?.id;
    const eco = ecos.find(e => e.id === sel);
    return `${this._roleBar()}${this._header('ECO / Engineering Change Orders', 'Workflow 8 pasos · Impacto · avanzarEco() → IndustrialSync')}
      <div class="mf-filter" style="margin-bottom:14px"><label>ECO Seleccionado</label>
        <select id="mf-eco-sel" style="min-width:320px;padding:8px;border:1px solid var(--mf-border);border-radius:8px">
          ${ecos.map(e => `<option value="${e.id}" ${e.id === sel ? 'selected' : ''}>${e.id} — ${e.titulo}</option>`).join('')}
        </select></div>
      ${eco ? `<div class="mf-card"><div class="mf-card-head">${eco.id}: ${eco.titulo}</div><div class="mf-card-body">
        <p style="font-size:13px;margin:0 0 12px">Producto: <strong>${eco.producto}</strong> · Tipo: ${eco.tipo} · Impacto: ${eco.impacto} · Solicitante: ${eco.solicitante}</p>
        ${this._ecoWorkflow(eco.id)}
        <button class="mf-btn mf-btn-primary mf-btn-sm" data-act="avanzar-eco" data-id="${eco.id}" style="margin-top:10px">Avanzar Workflow →</button>
      </div></div>` : ''}
      ${this._table('Todos los ECO', [
        { l: 'ECO', f: 'id', drill: true }, { l: 'Título', f: 'titulo' }, { l: 'Producto', f: 'producto' },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Impacto', f: 'impacto', badge: true },
        { l: 'Paso', f: 'workflow_paso', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ecos, 'eco_cambios')}`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría Manufactura', 'Bitácora · Cambios · Trazabilidad acciones')}
      ${this._filters()}
      ${this._table('Bitácora de Cambios', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], ManufacturaData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Sistema', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], ManufacturaData.data.auditoria, 'auditoria', false)}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'OEE · OF · BOM · SCADA · Costos · ECO · Ejecutivo manufactura')}
      <div class="mf-card"><div class="mf-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['OEE Planta', 'Órdenes FAB', 'BOM Explosión', 'SCADA Alarmas', 'Costos Std/Real', 'ECO Workflow', 'Trazabilidad Lotes', 'Cuellos Botella', 'Robots Uptime', 'Ejecutivo Manufactura'].map(r =>
          `<button class="mf-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="mf-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pScada() {
    return `${this._roleBar()}${this._header('SCADA / IoT', 'Simulación PLC · OPC-UA · Sensores en tiempo real · IndustrialSync.onScadaAlert()',
      `<button class="mf-btn" data-action="sync-industrial">↻ Sync SCADA</button>`)}
      ${this._alerts()}${this._scadaPanel()}
      ${this._filters()}
      ${this._table('Histórico Sensores PLC', [
        { l: 'Tag', f: 'tag', drill: true }, { l: 'Línea', f: 'linea', badge: true }, { l: 'Valor', f: 'valor', numFmt: 2, num: true },
        { l: 'Unidad', f: 'unidad' }, { l: 'Rango', f: 'min', num: true }, { l: 'Timestamp', f: 'timestamp' },
        { l: 'Protocolo', f: 'protocolo' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.plc_sensores, 'plc_sensores', false)}
      <div class="mf-chart-grid">${this._chart('mf-chart-scada', 'Últimas Lecturas Sensores')}</div>`;
  },

  _pRobots() {
    return `${this._roleBar()}${this._header('Robots / Cobots', 'UR5e · KUKA · AGV · Visión QC · Uptime y ciclos')}
      ${this._table('Flota Robótica', [
        { l: 'ID', f: 'id' }, { l: 'Equipo', f: 'nombre', drill: true }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Línea', f: 'linea' }, { l: 'Tareas', f: 'tareas' },
        { l: 'Uptime', f: 'uptime_pct', prog: true }, { l: 'Ciclos/día', f: 'ciclos_dia', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], ManufacturaData.data.robots, 'robots', false)}`;
  },

  _pIntegracion() {
    const c = ManufacturaData.data.configuracion;
    const syncOk = !!window.IndustrialSync;
    return `${this._roleBar()}${this._header('Integración IndustrialSync', 'MES · Inventarios · Compras · Calidad · SCADA · Mantenimiento')}
      <div class="mf-sync-card"><strong>IndustrialSync ${syncOk ? '● Conectado' : '○ Offline (modo local)'}</strong>
        <p>Puente de sincronización: onOrdenFabricacion() · onEcoCambio() · onScadaAlert() · recalcAll()</p>
        <button class="mf-btn mf-btn-primary" data-action="sync-industrial" style="margin-top:10px">Sincronizar Ahora</button>
      </div>
      <div class="mf-card"><div class="mf-card-head">Integraciones Activas</div><div class="mf-card-body">
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="mf-fin-line" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--mf-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <div class="mf-card"><div class="mf-card-head">Protocolos Industriales</div><div class="mf-card-body">
        <p style="font-size:13px;margin:0">SCADA: <strong>${c.protocolo_scada}</strong> · Turnos: ${c.turnos} × ${c.horas_turno}h · Meta OEE: ${c.meta_oee}%</p>
      </div></div>`;
  },

  _pConfig() {
    const c = ManufacturaData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Metas planta · integraciones IndustrialSync · líneas activas')}
      <div class="mf-card"><div class="mf-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'lineas_activas'].includes(k)).map(([k, v]) =>
          `<div class="mf-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--mf-border)"><span>${k.replace(/_/g, ' ')}</span><span>${Array.isArray(v) ? v.join(', ') : v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--mf-primary)">Líneas Activas</h4>
        <p style="font-size:13px">${(c.lineas_activas || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--mf-primary)">IndustrialSync</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="mf-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="mf-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.ManufacturaModule = ManufacturaModule;