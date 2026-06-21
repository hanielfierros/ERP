/* Ventas V18 — 25 Menús · Omnicanal Sales · tema vn- */
const VentasModule = {
  route: 'ventas', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {},

  _subId(r) { return r === 'ventas' ? 'dashboard' : r.replace('ventas-', ''); },
  isVentasRoute(r) { return r === 'ventas' || (r && r.startsWith('ventas-')); },

  render(route) {
    VentasData.init();
    this.route = route || 'ventas';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="ventas-module">
      <aside class="ventas-sidebar">${this._nav()}</aside>
      <div class="ventas-main" id="ventas-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    VentasData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="ventas-sidebar-header"><h2>🛒 Ventas Omnicanal</h2><p>${VentasData.data?.meta?.empresa || 'El Sabor Norteño'} · ${VentasData.data?.meta?.sucursal || 'Culiacán'} · V18</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="ventas-nav-group"><div class="ventas-nav-title">${gr}</div>
        ${items.map(s => `<a href="#ventas${s.id === 'dashboard' ? '' : '-' + s.id}" class="ventas-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = VentasData.CURRENT_USER;
    return `<div class="vn-role-bar"><span>Rol:</span><select id="vn-rol">${Object.entries(VentasData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--vn-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="vn-header"><div><h1>${t}</h1><p>${d}</p></div><div class="vn-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="vn-kpi-grid">${c.map(k => `<div class="vn-kpi ${k.cls || ''}"><div class="vn-kpi-label">${k.label}</div><div class="vn-kpi-value">${k.value}</div>${k.sub ? `<div class="vn-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },
  _badge(s) {
    const m = {
      activo: 'green', vigente: 'green', aprobada: 'green', aprobado: 'green', autorizada: 'green', convertida: 'green',
      confirmado: 'green', entregado: 'green', entregada: 'green', facturado: 'green', cobrada: 'green', emitida: 'green',
      pagada: 'green', cerrado: 'green', resuelto: 'green', liberado: 'green', al_dia: 'green', completada: 'green',
      pendiente: 'yellow', enviada: 'blue', programada: 'blue', en_proceso: 'blue', en_seguimiento: 'blue',
      en_transito: 'blue', en_aduana: 'blue', promesa: 'yellow', por_vencer: 'yellow', por_renovar: 'yellow',
      vencida: 'red', moroso: 'red', cancelada: 'red', abierto: 'yellow', proyectado: 'blue'
    };
    return `<span class="vn-badge vn-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },
  _prog(pct) { const cls = pct >= 100 ? 'ok' : pct >= 85 ? 'warn' : 'alert'; return `<div class="vn-progress"><div class="vn-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = VentasData.data.meta.months;
    return `<div class="vn-filters">
      <div class="vn-filter"><label>Buscar</label><input class="vn-fi" data-f="search" value="${f.search}"></div>
      <div class="vn-filter"><label>Periodo</label><select class="vn-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="vn-filter"><label>Estatus</label><select class="vn-fi" data-f="estatus">${['Todos','activo','pendiente','confirmado','entregado','facturado','emitida','cobrada','vencida','por_vencer','aprobado','enviada','convertida','vigente','programada','entregada','en_proceso','abierto','moroso','al_dia','en_transito','en_aduana','liberado','pagada','por_renovar'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = VentasData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = VentasData.paginate(filtered, this.page, this.pageSize);
    return `<div class="vn-card"><div class="vn-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--vn-muted)">${total} registros</span></div>
      <div class="vn-table-wrap"><table class="vn-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.estatus === 'vencida' || r.estatus === 'moroso' ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = VentasData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = VentasData._pct(v);
        if (c.numFmt) v = VentasData._num(v, c.numFmt === true ? 2 : c.numFmt);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--vn-primary);font-weight:600">${c.money ? VentasData._fmt(r[c.f]) : r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'pedidos' && ['confirmado', 'entregado'].includes(r.estatus) ? `<button class="vn-btn vn-btn-sm vn-btn-primary" data-act="facturar" data-id="${r.id}">Facturar</button>` : ''}
        ${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="vn-btn vn-btn-sm vn-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="vn-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="vn-btn vn-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="vn-btn vn-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="vn-chart-box"><h3>${title}</h3><div class="vn-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="vn-tabs">${labels.map((l, i) => `<div class="vn-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = VentasData.data.alertas || [];
    return a.length ? a.slice(0, 6).map(x => `<div class="vn-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _pipeline() {
    const crm = VentasData.data.crm_comercial;
    return `<div class="vn-pipeline">${crm.etapas.map(e => `<div class="vn-pipeline-stage"><h4>${e.etapa}</h4><div class="val">${VentasData._fmt(e.valor)}</div><div class="cnt">${e.cantidad} oportunidades</div></div>`).join('')}</div>`;
  },

  _drillBanner(label) {
    return `<div class="vn-alert-box" style="display:flex;justify-content:space-between;align-items:center"><span>Drill-down: <strong>${label}</strong></span><button class="vn-btn vn-btn-sm" data-act="clear-drill">✕ Cerrar</button></div>`;
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), 'crm-comercial': () => this._pCrmComercial(), clientes: () => this._pClientes(),
      cotizaciones: () => this._pCotizaciones(), catalogo: () => this._pCatalogo(), pedidos: () => this._pPedidos(),
      contratos: () => this._pContratos(), entregas: () => this._pEntregas(), facturacion: () => this._pFacturacion(),
      cobrar: () => this._pCobrar(), cobranza: () => this._pCobranza(), comisiones: () => this._pComisiones(),
      metas: () => this._pMetas(), forecast: () => this._pForecast(), precios: () => this._pPrecios(),
      'por-proyecto': () => this._pProyecto(), internacional: () => this._pInternacional(), marketplace: () => this._pMarketplace(),
      postventa: () => this._pPostventa(), kpis: () => this._pKpis(), bi: () => this._pBi(),
      autorizaciones: () => this._pAutorizaciones(), reportes: () => this._pReportes(), auditoria: () => this._pAuditoria(),
      config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.ventas-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'ventas' : 'ventas-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.vn-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.vn-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#vn-rol')?.addEventListener('change', e => { VentasData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + VentasData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('ventas-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración?')) { VentasData.reset(); this.render(this.route); } return; }
    if (act === 'nuevo-pedido') return this._modalPedido();
    if (act === 'nueva-cotizacion') return this._modalCotizacion();
    if (act === 'facturar') { const r = VentasData.facturarPedido(ds.id); Notifications?.toast?.(r.error || 'Pedido facturado — CFDI emitido'); this._refresh(); }
    if (act === 'aprobar-aut') { const r = VentasData.aprobarAutorizacion(ds.id); Notifications?.toast?.(r.error || 'Autorización aprobada'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalPedido() {
    const clis = VentasData.data.clientes.filter(c => c.estatus === 'activo');
    const canales = VentasData.data.configuracion.canales || [];
    const ov = document.createElement('div'); ov.className = 'vn-modal-overlay';
    ov.innerHTML = `<div class="vn-modal"><div class="vn-modal-head"><h2>Nuevo Pedido</h2><button class="vn-btn vn-btn-sm" id="cx">✕</button></div>
      <div class="vn-modal-body">
        <div class="vn-form-group"><label>Cliente</label><select id="mp-cli">${clis.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('')}</select></div>
        <div class="vn-form-group"><label>Canal</label><select id="mp-canal">${canales.map(c => `<option>${c}</option>`).join('')}</select></div>
        <div class="vn-form-group"><label>Subtotal</label><input type="number" id="mp-sub" value="3500"></div>
        <div class="vn-form-group"><label>Items</label><input type="number" id="mp-items" value="3"></div>
      </div><div class="vn-modal-foot"><button class="vn-btn" id="cc">Cancelar</button><button class="vn-btn vn-btn-primary" id="cs">Crear Pedido</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = VentasData.crearPedido({
        cliente_id: ov.querySelector('#mp-cli').value,
        canal: ov.querySelector('#mp-canal').value,
        subtotal: parseFloat(ov.querySelector('#mp-sub').value) || 0,
        items: parseInt(ov.querySelector('#mp-items').value) || 1
      });
      Notifications?.toast?.(r.error || 'Pedido creado — KPIs actualizados'); close(); this._refresh();
    };
  },

  _modalCotizacion() {
    const clis = VentasData.data.clientes.filter(c => c.estatus === 'activo');
    const prods = VentasData.data.productos.slice(0, 8);
    const ov = document.createElement('div'); ov.className = 'vn-modal-overlay';
    ov.innerHTML = `<div class="vn-modal"><div class="vn-modal-head"><h2>Nueva Cotización</h2><button class="vn-btn vn-btn-sm" id="cx">✕</button></div>
      <div class="vn-modal-body">
        <div class="vn-form-group"><label>Cliente</label><select id="mc-cli">${clis.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('')}</select></div>
        <div class="vn-form-group"><label>Producto/Servicio</label><select id="mc-prod">${prods.map(p => `<option value="${p.precio_base}">${p.nombre}</option>`).join('')}</select></div>
        <div class="vn-form-group"><label>Subtotal</label><input type="number" id="mc-sub" value="18500"></div>
        <div class="vn-form-group"><label>Canal</label><select id="mc-canal"><option>Catering B2B</option><option>Sucursal</option><option>Internacional</option></select></div>
      </div><div class="vn-modal-foot"><button class="vn-btn" id="cc">Cancelar</button><button class="vn-btn vn-btn-primary" id="cs">Enviar Cotización</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#mc-prod').onchange = e => { ov.querySelector('#mc-sub').value = e.target.value; };
    ov.querySelector('#cs').onclick = () => {
      const prodSel = ov.querySelector('#mc-prod');
      const r = VentasData.crearCotizacion({
        cliente_id: ov.querySelector('#mc-cli').value,
        subtotal: parseFloat(ov.querySelector('#mc-sub').value) || 0,
        canal: ov.querySelector('#mc-canal').value,
        productos: prodSel.options[prodSel.selectedIndex].text
      });
      Notifications?.toast?.(r.error || 'Cotización enviada'); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const tend = VentasData.getTendenciaVentas();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const porCanal = VentasData.getVentasPorCanal();
    const porEst = VentasData.getPedidosPorEstatus();
    const k = VentasData.getKpis();
    const cfgs = {
      'vn-chart-ventas': { type: 'line', labels: months, datasets: [
        { label: 'Ventas Real', data: tend.map(c => c.ventas), color: '#059669' },
        { label: 'Meta', data: tend.map(c => c.meta), color: '#047857' }
      ]},
      'vn-chart-pedidos': { type: 'bar', labels: months, data: tend.map(c => c.pedidos), label: 'Pedidos', color: '#059669' },
      'vn-chart-canales': { type: 'doughnut', labels: porCanal.map(e => e.canal), data: porCanal.map(e => e.monto), colors: ['#059669', '#10b981', '#047857', '#34d399', '#6ee7b7'] },
      'vn-chart-estatus': { type: 'doughnut', labels: porEst.map(e => e.estatus), data: porEst.map(e => e.cantidad), colors: ['#059669', '#10b981', '#047857', '#d97706', '#dc2626', '#a7f3d0'] },
      'vn-chart-kpi': { type: 'bar', labels: ['Cumplim.', 'Conversión', 'OTIF', 'NPS'], data: [k.cumplimiento_meta, k.conversion_cotizaciones, k.otif_entregas, k.nps_promedio], color: '#059669' },
      'vn-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'Ventas Real', data: tend.map(c => c.ventas), color: '#059669' },
        { label: 'Forecast', data: tend.map(c => Math.round(c.meta * 1.06)), color: '#047857' },
        { label: 'Meta', data: tend.map(c => c.meta), color: '#10b981' }
      ]},
      'vn-chart-forecast': { type: 'line', labels: VentasData.data.forecast.slice(0, 12).map(f => f.periodo.slice(5) + '/' + f.periodo.slice(2, 4)),
        datasets: [
          { label: 'Forecast', data: VentasData.data.forecast.slice(0, 12).map(f => f.venta_forecast), color: '#047857' },
          { label: 'Real', data: VentasData.data.forecast.slice(0, 12).map(f => f.venta_real || 0), color: '#059669' }
        ]},
      'vn-chart-metas': { type: 'bar', labels: VentasData.data.metas.map(m => m.periodo.slice(5) + '/' + m.periodo.slice(2, 4)),
        datasets: [
          { label: 'Meta', data: VentasData.data.metas.map(m => m.meta_monto), color: '#a7f3d0' },
          { label: 'Real', data: VentasData.data.metas.map(m => m.real_monto), color: '#059669' }
        ]}
    };
    document.querySelectorAll('.vn-chart-canvas canvas').forEach(cv => {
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
    const k = VentasData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard de Ventas', 'Omnicanal — restaurante · catering · delivery · marketplace · B2B',
      `<button class="vn-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="vn-btn vn-btn-primary" data-action="nuevo-pedido">+ Pedido</button>
       <button class="vn-btn vn-btn-primary" data-action="nueva-cotizacion">+ Cotización</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Ventas Mes', value: VentasData._fmt(k.ventas_mes), cls: 'ok' },
        { label: 'Cumplimiento Meta', value: VentasData._pct(k.cumplimiento_meta), cls: k.cumplimiento_meta >= 95 ? 'ok' : 'warn' },
        { label: 'Ticket Promedio', value: VentasData._fmt(k.ticket_promedio) },
        { label: 'Pedidos Mes', value: k.pedidos_mes, sub: 'May 2026' },
        { label: 'CxC Pendiente', value: VentasData._fmt(k.cxc_pendiente), cls: k.cxc_pendiente > 200000 ? 'warn' : 'ok' },
        { label: 'Conversión Cotiz.', value: VentasData._pct(k.conversion_cotizaciones), cls: 'ok' },
        { label: 'OTIF Entregas', value: VentasData._pct(k.otif_entregas), cls: k.otif_entregas >= 92 ? 'ok' : 'warn' },
        { label: 'NPS Promedio', value: VentasData._num(k.nps_promedio, 0), cls: k.nps_promedio >= 75 ? 'ok' : 'warn' },
        { label: 'Pipeline CRM', value: VentasData._fmt(k.pipeline_valor) },
        { label: 'Alertas', value: k.alertas_activas, cls: k.alertas_activas ? 'alert' : 'ok' }
      ])}
      <div class="vn-chart-grid">
        ${this._chart('vn-chart-ventas', 'Tendencia Ventas vs Meta')}
        ${this._chart('vn-chart-canales', 'Ventas por Canal')}
        ${this._chart('vn-chart-estatus', 'Pedidos por Estatus')}
        ${this._chart('vn-chart-pedidos', 'Pedidos Mensuales')}
      </div>`;
  },

  _pCrmComercial() {
    const crm = VentasData.data.crm_comercial;
    return `${this._roleBar()}${this._header('CRM Comercial', 'Pipeline · oportunidades · actividades · conversión — sync ComercialSync V18')}
      ${this._kpis([
        { label: 'Pipeline Valor', value: VentasData._fmt(crm.pipeline_valor) },
        { label: 'Oportunidades', value: crm.oportunidades_abiertas },
        { label: 'Leads Nuevos', value: crm.leads_nuevos_mes, sub: 'Este mes' },
        { label: 'Conversión', value: VentasData._pct(crm.conversion_pct), cls: 'ok' }
      ])}
      ${this._pipeline()}
      ${this._table('Actividades Comerciales', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Cliente', f: 'cliente' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Vendedor', f: 'vendedor' }, { l: 'Resultado', f: 'resultado' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], crm.actividades, 'crm_actividades', false)}`;
  },

  _pClientes() {
    let rows = VentasData.data.clientes;
    if (this.drillDown?.table === 'clientes') {
      const c = rows.find(x => x.id === this.drillDown.id);
      if (c) {
        const peds = VentasData.data.pedidos.filter(p => p.cliente_id === c.id);
        const cots = VentasData.data.cotizaciones.filter(x => x.cliente_id === c.id);
        return `${this._roleBar()}${this._drillBanner(c.nombre)}
          ${this._kpis([{ label: 'Pedidos', value: peds.length }, { label: 'Ticket Prom.', value: VentasData._fmt(c.ticket_promedio) }, { label: 'NPS', value: c.nps }, { label: 'Crédito Usado', value: VentasData._fmt(c.credito_usado) }])}
          ${this._table('Pedidos del Cliente', [{ l: 'Folio', f: 'folio' }, { l: 'Fecha', f: 'fecha' }, { l: 'Canal', f: 'canal' }, { l: 'Total', f: 'total', money: true }, { l: 'Estatus', f: 'estatus', badge: true }], peds, null, false)}
          ${this._table('Cotizaciones', [{ l: 'Folio', f: 'folio' }, { l: 'Fecha', f: 'fecha' }, { l: 'Total', f: 'total', money: true }, { l: 'Estatus', f: 'estatus', badge: true }], cots, null, false)}`;
      }
    }
    return `${this._roleBar()}${this._header('Clientes', 'Catálogo · segmentos · crédito · historial · NPS')}
      ${this._alerts()}${this._filters()}
      ${this._table('Cartera de Clientes', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre', drill: true }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Segmento', f: 'segmento' }, { l: 'Ciudad', f: 'ciudad' }, { l: 'Pedidos', f: 'pedidos_anual', num: true },
        { l: 'Ticket Prom.', f: 'ticket_promedio', money: true, num: true }, { l: 'NPS', f: 'nps', num: true },
        { l: 'Crédito', f: 'credito_usado', money: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'clientes', false)}`;
  },

  _pCotizaciones() {
    const tabs = ['Todas', 'Enviadas', 'Aprobadas', 'Convertidas', 'Pendientes'];
    const estMap = ['', 'enviada', 'aprobada', 'convertida', 'pendiente'];
    const rows = estMap[this.tabIdx] ? VentasData.data.cotizaciones.filter(c => c.estatus === estMap[this.tabIdx]) : VentasData.data.cotizaciones;
    return `${this._roleBar()}${this._header('Cotizaciones', 'Propuestas comerciales · validez · conversión a pedidos',
      `<button class="vn-btn vn-btn-primary" data-action="nueva-cotizacion">+ Nueva Cotización</button>`)}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Cotizaciones', [
        { l: 'Folio', f: 'folio', drill: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Cliente', f: 'cliente' },
        { l: 'Canal', f: 'canal', badge: true }, { l: 'Vendedor', f: 'vendedor' }, { l: 'Productos', f: 'productos' },
        { l: 'Subtotal', f: 'subtotal', money: true, num: true }, { l: 'Total', f: 'total', money: true, num: true },
        { l: 'Validez días', f: 'validez_dias', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'cotizaciones', false)}`;
  },

  _pCatalogo() {
    const tabs = ['Productos', 'Servicios'];
    const rows = this.tabIdx === 1 ? VentasData.data.productos.filter(p => p.tipo === 'Servicio') : VentasData.data.productos.filter(p => p.tipo === 'Producto');
    return `${this._roleBar()}${this._header('Catálogo Productos y Servicios', 'Menú · catering · combos delivery · exportación')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Catálogo', [
        { l: 'SKU', f: 'sku' }, { l: 'Nombre', f: 'nombre' }, { l: 'Categoría', f: 'categoria', badge: true },
        { l: 'Tipo', f: 'tipo' }, { l: 'Precio', f: 'precio_base', money: true, num: true },
        { l: 'Costo', f: 'costo', money: true, num: true }, { l: 'Margen %', f: 'margen_pct', pct: true, num: true },
        { l: 'Canal', f: 'canal' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'productos', false)}`;
  },

  _pPedidos() {
    const tabs = ['Todos', 'Confirmados', 'Entregados', 'Facturados', 'Pendientes'];
    const estMap = ['', 'confirmado', 'entregado', 'facturado', 'pendiente'];
    const rows = estMap[this.tabIdx] ? VentasData.data.pedidos.filter(p => p.estatus === estMap[this.tabIdx]) : VentasData.data.pedidos;
    return `${this._roleBar()}${this._header('Pedidos', 'Omnicanal · confirmación · entrega · facturación',
      `<button class="vn-btn vn-btn-primary" data-action="nuevo-pedido">+ Nuevo Pedido</button>`)}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Pedidos de Venta', [
        { l: 'Folio', f: 'folio', drill: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Cliente', f: 'cliente' },
        { l: 'Canal', f: 'canal', badge: true }, { l: 'Vendedor', f: 'vendedor' }, { l: 'Items', f: 'items', num: true },
        { l: 'Subtotal', f: 'subtotal', money: true, num: true }, { l: 'Total', f: 'total', money: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'pedidos')}`;
  },

  _pContratos() {
    return `${this._roleBar()}${this._header('Contratos Comerciales', 'Catering anual · HORECA · exportación · renovaciones')}
      ${this._alerts()}${this._filters()}
      ${this._table('Contratos Vigentes', [
        { l: 'Folio', f: 'folio' }, { l: 'Cliente', f: 'cliente' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Inicio', f: 'inicio' }, { l: 'Fin', f: 'fin' }, { l: 'Monto Anual', f: 'monto_anual', money: true, num: true },
        { l: 'Eventos/Mes', f: 'eventos_mes', num: true }, { l: 'KAM', f: 'kam' },
        { l: 'Renov. Auto', f: 'renovacion_auto', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], VentasData.data.contratos.map(c => ({ ...c, renovacion_auto: c.renovacion_auto })), 'contratos', false)}`;
  },

  _pEntregas() {
    const tabs = ['Todas', 'Programadas', 'Entregadas'];
    const estMap = ['', 'programada', 'entregada'];
    const rows = estMap[this.tabIdx] ? VentasData.data.entregas_programadas.filter(e => e.estatus === estMap[this.tabIdx]) : VentasData.data.entregas_programadas;
    return `${this._roleBar()}${this._header('Entregas Programadas', 'Catering · delivery · B2B — OTIF y puntualidad')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Entregas', [
        { l: 'Folio', f: 'folio' }, { l: 'Pedido', f: 'pedido_id' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Cliente', f: 'cliente' }, { l: 'Dirección', f: 'direccion' }, { l: 'Hora', f: 'hora_programada' },
        { l: 'Canal', f: 'canal', badge: true }, { l: 'On Time', f: 'on_time', bool: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows.map(e => ({ ...e, on_time: e.on_time })), 'entregas_programadas', false)}`;
  },

  _pFacturacion() {
    const tabs = ['Todas', 'Emitidas', 'Pendientes', 'Cobradas'];
    const estMap = ['', 'emitida', 'pendiente', 'cobrada'];
    const rows = estMap[this.tabIdx] ? VentasData.data.facturas.filter(f => f.estatus === estMap[this.tabIdx]) : VentasData.data.facturas;
    return `${this._roleBar()}${this._header('Facturación', 'CFDI 4.0 · PUE/PPD · integración Contabilidad y Tesorería')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Facturas de Venta', [
        { l: 'Folio', f: 'folio', drill: true }, { l: 'Pedido', f: 'pedido_id' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Cliente', f: 'cliente' }, { l: 'Subtotal', f: 'subtotal', money: true, num: true },
        { l: 'IVA', f: 'iva', money: true, num: true }, { l: 'Total', f: 'total', money: true, num: true },
        { l: 'CFDI', f: 'cfdi' }, { l: 'Método', f: 'metodo_pago' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'facturas', false)}`;
  },

  _pCobrar() {
    const tabs = ['Todas', 'Pendientes', 'Por Vencer', 'Vencidas', 'Cobradas'];
    const estMap = ['', 'pendiente', 'por_vencer', 'vencida', 'cobrada'];
    const rows = estMap[this.tabIdx] ? VentasData.data.cuentas_cobrar.filter(c => c.estatus === estMap[this.tabIdx]) : VentasData.data.cuentas_cobrar;
    const k = VentasData.getKpis();
    return `${this._roleBar()}${this._header('Cuentas por Cobrar', 'CxC · aging · saldos · integración Tesorería')}
      ${this._kpis([{ label: 'CxC Pendiente', value: VentasData._fmt(k.cxc_pendiente), cls: 'warn' }, { label: 'Cobrado Total', value: VentasData._fmt(k.cobrado_total), cls: 'ok' }])}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('Cuentas por Cobrar', [
        { l: 'ID', f: 'id' }, { l: 'Factura', f: 'factura_id' }, { l: 'Cliente', f: 'cliente', drill: true },
        { l: 'Emisión', f: 'fecha_emision' }, { l: 'Vencimiento', f: 'fecha_vencimiento' },
        { l: 'Monto', f: 'monto', money: true, num: true }, { l: 'Saldo', f: 'saldo', money: true, num: true },
        { l: 'Días', f: 'dias_vencimiento', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'cuentas_cobrar', false)}`;
  },

  _pCobranza() {
    return `${this._roleBar()}${this._header('Cobranza', 'Gestión de cartera · promesas de pago · seguimiento')}
      ${this._alerts()}${this._filters()}
      ${this._table('Gestión de Cobranza', [
        { l: 'ID', f: 'id' }, { l: 'Cliente', f: 'cliente' }, { l: 'Gestor', f: 'gestor' },
        { l: 'Último Contacto', f: 'ultimo_contacto' }, { l: 'Promesa Pago', f: 'promesa_pago' },
        { l: 'Monto Total', f: 'monto_total', money: true, num: true }, { l: 'Gestiones', f: 'gestiones', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], VentasData.data.cobranza, 'cobranza', false)}`;
  },

  _pComisiones() {
    const tabs = ['Todas', 'Pendientes', 'Pagadas'];
    const estMap = ['', 'pendiente', 'pagada'];
    const rows = estMap[this.tabIdx] ? VentasData.data.comisiones.filter(c => c.estatus === estMap[this.tabIdx]) : VentasData.data.comisiones;
    const k = VentasData.getKpis();
    return `${this._roleBar()}${this._header('Comisiones', 'Vendedores · B2B 5% · retail 3% · liquidación mensual')}
      ${this._kpis([{ label: 'Comisiones Pendientes', value: VentasData._fmt(k.comisiones_pendientes), cls: k.comisiones_pendientes ? 'warn' : 'ok' }])}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Comisiones de Venta', [
        { l: 'ID', f: 'id' }, { l: 'Pedido', f: 'pedido_id' }, { l: 'Vendedor', f: 'vendedor' },
        { l: 'Periodo', f: 'periodo' }, { l: 'Base', f: 'base', money: true, num: true },
        { l: '%', f: 'pct', num: true }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'comisiones', false)}`;
  },

  _pMetas() {
    return `${this._roleBar()}${this._header('Metas de Venta', 'Objetivos mensuales · cumplimiento · pedidos · nuevos clientes')}
      <div class="vn-chart-grid">${this._chart('vn-chart-metas', 'Meta vs Real por Periodo')}</div>
      ${this._filters()}
      ${this._table('Metas Comerciales', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Meta $', f: 'meta_monto', money: true, num: true },
        { l: 'Real $', f: 'real_monto', money: true, num: true }, { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true },
        { l: 'Meta Pedidos', f: 'meta_pedidos', num: true }, { l: 'Real Pedidos', f: 'real_pedidos', num: true },
        { l: 'Nuevos Clientes', f: 'real_nuevos', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], VentasData.data.metas, 'metas', false)}`;
  },

  _pForecast() {
    return `${this._roleBar()}${this._header('Forecast de Ventas', 'Proyecciones · escenarios · confianza · canales')}
      <div class="vn-chart-grid">${this._chart('vn-chart-forecast', 'Forecast vs Real')}</div>
      ${this._filters()}
      ${this._table('Proyecciones', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Escenario', f: 'escenario', badge: true },
        { l: 'Forecast', f: 'venta_forecast', money: true, num: true }, { l: 'Real', f: 'venta_real', money: true, num: true },
        { l: 'Variación %', f: 'variacion_pct', pct: true, num: true }, { l: 'Confianza %', f: 'confianza_pct', num: true },
        { l: 'Canal Principal', f: 'canal_principal' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], VentasData.data.forecast, 'forecast', false)}`;
  },

  _pPrecios() {
    return `${this._roleBar()}${this._header('Listas de Precios', 'Por canal · vigencia · descuentos máximos · productos')}
      ${this._filters()}
      ${this._table('Listas de Precios', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Canal', f: 'canal', badge: true },
        { l: 'Vigencia', f: 'vigencia' }, { l: 'Productos', f: 'productos', num: true },
        { l: 'Desc. Máx %', f: 'descuento_max_pct', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], VentasData.data.listas_precios, 'listas_precios', false)}
      ${this._table('Precios Base Catálogo', [
        { l: 'SKU', f: 'sku' }, { l: 'Producto', f: 'nombre' }, { l: 'Canal', f: 'canal' },
        { l: 'Precio', f: 'precio_base', money: true, num: true }, { l: 'Margen %', f: 'margen_pct', pct: true }
      ], VentasData.data.productos, null, false)}`;
  },

  _pProyecto() {
    return `${this._roleBar()}${this._header('Ventas por Proyecto', 'Expansión · catering corporativo · omnicanal — sync Proyectos ERP')}
      ${this._filters()}
      ${this._table('Ventas vinculadas a Proyectos', [
        { l: 'Proyecto', f: 'proyecto_id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Pedidos', f: 'pedidos', num: true },
        { l: 'Clientes', f: 'clientes', num: true }, { l: 'Ingresos', f: 'ingresos', money: true, num: true },
        { l: 'Margen %', f: 'margen_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], VentasData.data.ventas_proyecto, 'ventas_proyecto', false)}`;
  },

  _pInternacional() {
    return `${this._roleBar()}${this._header('Ventas Internacionales', 'Exportación · incoterms · aduanas · pedimentos')}
      ${this._filters()}
      ${this._table('Operaciones Internacionales', [
        { l: 'ID', f: 'id' }, { l: 'Cliente', f: 'cliente' }, { l: 'País', f: 'pais' },
        { l: 'Producto', f: 'producto' }, { l: 'Incoterm', f: 'incoterm', badge: true },
        { l: 'USD', f: 'monto_usd', money: true, num: true }, { l: 'MXN', f: 'monto_mxn', money: true, num: true },
        { l: 'Pedimento', f: 'pedimento' }, { l: 'Aduana', f: 'aduana' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], VentasData.data.internacional, 'internacional', false)}`;
  },

  _pMarketplace() {
    return `${this._roleBar()}${this._header('Canales y Marketplace', 'Uber Eats · Rappi · DiDi · WhatsApp · Web propia')}
      ${this._filters()}
      ${this._table('Canales Digitales', [
        { l: 'Canal', f: 'canal' }, { l: 'Comisión %', f: 'comision_pct', num: true },
        { l: 'Pedidos Mes', f: 'pedidos_mes', num: true }, { l: 'Ingresos Mes', f: 'ingresos_mes', money: true, num: true },
        { l: 'Ticket Prom.', f: 'ticket_promedio', money: true, num: true }, { l: 'Calificación', f: 'calificacion', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], VentasData.data.marketplace, 'marketplace', false)}
      <div class="vn-chart-grid">${this._chart('vn-chart-canales', 'Distribución Ventas por Canal')}</div>`;
  },

  _pPostventa() {
    const tabs = ['Todos', 'Abiertos', 'En Proceso', 'Resueltos'];
    const estMap = ['', 'abierto', 'en_proceso', 'resuelto'];
    const rows = estMap[this.tabIdx] ? VentasData.data.postventa.filter(p => p.estatus === estMap[this.tabIdx]) : VentasData.data.postventa;
    return `${this._roleBar()}${this._header('Postventa', 'NPS · reclamos · devoluciones · seguimiento y resolución')}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('Casos Postventa', [
        { l: 'ID', f: 'id' }, { l: 'Pedido', f: 'pedido_id' }, { l: 'Cliente', f: 'cliente' },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Calificación', f: 'calificacion', num: true },
        { l: 'Comentario', f: 'comentario' }, { l: 'Resolución', f: 'resolucion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'postventa', false)}`;
  },

  _pKpis() {
    const k = VentasData.getKpis();
    return `${this._roleBar()}${this._header('KPI e Indicadores', 'Ventas · conversión · OTIF · NPS · CxC · comisiones')}
      ${this._kpis([
        { label: 'Ventas Anual', value: VentasData._fmt(k.ventas_anual) },
        { label: 'Ventas Mes', value: VentasData._fmt(k.ventas_mes), cls: 'ok' },
        { label: 'Cumplimiento Meta', value: VentasData._pct(k.cumplimiento_meta), cls: k.cumplimiento_meta >= 95 ? 'ok' : 'warn' },
        { label: 'Ticket Promedio', value: VentasData._fmt(k.ticket_promedio) },
        { label: 'Conversión', value: VentasData._pct(k.conversion_cotizaciones), cls: 'ok' },
        { label: 'OTIF', value: VentasData._pct(k.otif_entregas), cls: k.otif_entregas >= 92 ? 'ok' : 'warn' },
        { label: 'NPS', value: VentasData._num(k.nps_promedio, 0), cls: k.nps_promedio >= 75 ? 'ok' : 'warn' },
        { label: 'Facturado', value: VentasData._fmt(k.facturado_total) },
        { label: 'CxC Pendiente', value: VentasData._fmt(k.cxc_pendiente), cls: 'warn' },
        { label: 'Clientes Activos', value: k.clientes_activos, cls: 'ok' }
      ])}
      <div class="vn-chart-grid">
        ${this._chart('vn-chart-kpi', 'Dashboard KPI Ventas')}
        ${this._chart('vn-chart-ventas', 'Tendencia Ventas')}
        ${this._chart('vn-chart-canales', 'Ventas por Canal')}
        ${this._chart('vn-chart-estatus', 'Pedidos por Estatus')}
        ${this._chart('vn-chart-metas', 'Cumplimiento Metas')}
      </div>`;
  },

  _pBi() {
    const porCanal = VentasData.getVentasPorCanal();
    return `${this._roleBar()}${this._header('Business Intelligence', 'Dashboard ejecutivo · forecast · canales · análisis comercial')}
      <div class="vn-chart-grid">
        ${this._chart('vn-chart-bi', 'Forecast y Ventas — Análisis Ejecutivo')}
        ${this._chart('vn-chart-canales', 'Mix de Canales')}
        ${this._chart('vn-chart-forecast', 'Proyección vs Real')}
        ${this._chart('vn-chart-ventas', 'Tendencia 12 Meses')}
        ${this._chart('vn-chart-metas', 'Metas Comerciales')}
      </div>
      ${this._table('Resumen por Canal', [{ l: 'Canal', f: 'canal', badge: true }, { l: 'Monto', f: 'monto', money: true, num: true }], porCanal, null, false)}`;
  },

  _pAutorizaciones() {
    return `${this._roleBar()}${this._header('Autorizaciones', 'Descuentos especiales · crédito extendido · precios exportación')}
      ${this._alerts()}${this._filters()}
      ${this._table('Solicitudes de Autorización', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Cliente', f: 'cliente' }, { l: 'Solicitante', f: 'solicitante' },
        { l: 'Monto', f: 'monto', money: true, num: true }, { l: 'Desc. %', f: 'descuento_pct', num: true },
        { l: 'Nivel', f: 'nivel', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], VentasData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'Ventas · clientes · cotizaciones · CxC · comisiones · KPI · ejecutivos')}
      <div class="vn-card"><div class="vn-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Ventas por Periodo', 'Cartera de Clientes', 'Cotizaciones y Conversión', 'Pedidos Omnicanal', 'Facturación CFDI', 'CxC y Aging', 'Comisiones Vendedores', 'KPI Comercial', 'Ejecutivo Ventas'].map(r =>
          `<button class="vn-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="vn-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Bitácora · historial · trazabilidad · cumplimiento comercial')}
      ${this._filters()}
      ${this._table('Bitácora de Cambios', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], VentasData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], VentasData.data.auditoria, 'auditoria', false)}`;
  },

  _pConfig() {
    const c = VentasData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Canales · comisiones · crédito · autorizaciones · integraciones ERP')}
      <div class="vn-card"><div class="vn-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'canales', 'segmentos'].includes(k)).map(([k, v]) =>
          `<div class="vn-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--vn-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--vn-primary)">Canales Omnicanal</h4>
        <p style="font-size:13px">${(c.canales || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--vn-primary)">Segmentos de Cliente</h4>
        <p style="font-size:13px">${(c.segmentos || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--vn-primary)">Integraciones ERP</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="vn-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="vn-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.VentasModule = VentasModule;