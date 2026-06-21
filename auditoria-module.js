/**
 * AUDITORÍA MODULE V25 — Checklists por 20 Áreas
 */
const AuditoriaModule = {
  route: 'auditoria', subRoute: 'dashboard',
  filters: { search: '', area: 'Todos', severidad: 'Todos', estatus: 'Todos' },
  _chartInst: {},

  _subId(r) { return r === 'auditoria' ? 'dashboard' : r.replace('auditoria-', ''); },
  isAuditoriaRoute(r) { return r === 'auditoria' || (r && r.startsWith('auditoria-')); },

  render(route) {
    AuditoriaData.init();
    this.route = route || 'auditoria';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="aud-module">
      <aside class="aud-sidebar">${this._nav()}</aside>
      <div class="aud-main" id="aud-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {}, resumen = AuditoriaData.data.resumen_areas || [];
    AuditoriaData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    const pctMap = Object.fromEntries(resumen.map(r => [r.area_id, r.cumplimiento_pct]));
    return `<div class="aud-sidebar-header"><h2>🔎 Auditoría Interna</h2><p>${AuditoriaData.data.auditoria_activa?.titulo || 'Q2 2026'}</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="aud-nav-group"><div class="aud-nav-title">${gr}</div>
        ${items.map(s => {
          const pct = pctMap[s.id];
          return `<a href="#auditoria${s.id === 'dashboard' ? '' : '-' + s.id}" class="aud-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
            <i data-lucide="${s.icon}"></i>${s.label}${pct != null ? `<span class="aud-pct">${pct}%</span>` : ''}</a>`;
        }).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = AuditoriaData.CURRENT_USER;
    return `<div class="aud-role-bar"><span>Rol:</span><select id="aud-rol">${Object.entries(AuditoriaData.ROLES).map(([k, v]) =>
      `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--text-tertiary)">${u.nombre} · ${AuditoriaData.data.auditoria_activa?.id}</span></div>`;
  },

  _header(t, d, a = '') {
    return `<div class="aud-header"><div><h1>${t}</h1><p>${d}</p></div><div class="aud-actions">${a}</div></div>`;
  },

  _kpis(c) {
    return `<div class="aud-kpi-grid">${c.map(k => `<div class="aud-kpi ${k.cls || ''}"><div class="aud-kpi-label">${k.label}</div><div class="aud-kpi-value">${k.value}</div></div>`).join('')}</div>`;
  },

  _badge(s, map) {
    const m = map || { pendiente: 'pendiente', en_proceso: 'en_proceso', cumplido: 'cumplido', no_cumplido: 'no_cumplido', no_aplica: 'no_aplica' };
    return `<span class="aud-badge aud-badge-${m[s] || s}">${(s || '—').replace(/_/g, ' ')}</span>`;
  },

  _prog(pct) {
    return `<div class="aud-prog"><div class="aud-prog-bar" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct}%</span>`;
  },

  _isAreaRoute() {
    return AuditoriaData.AREAS.some(a => a.id === this.subRoute);
  },

  _panel() {
    const p = this.subRoute;
    if (p === 'dashboard') return this._dashboard();
    if (p === 'mapa_calor') return this._mapaCalor();
    if (p === 'planes') return this._planes();
    if (p === 'historial') return this._historial();
    if (p === 'reportes') return this._reportes();
    if (p === 'filtros') return this._filtros();
    if (p === 'config') return this._config();
    if (this._isAreaRoute()) return this._areaChecklist(p);
    return this._dashboard();
  },

  _dashboard() {
    const k = AuditoriaData.getKpis(), res = AuditoriaData.data.resumen_areas || [];
    const aud = AuditoriaData.data.auditoria_activa;
    return `${this._roleBar()}${this._header('Dashboard Consolidado — 20 Áreas', aud?.titulo || 'Auditoría Interna',
      `<button class="aud-btn aud-btn-primary" data-act="clonar">Clonar Auditoría</button>
       <button class="aud-btn" data-act="export-pdf">Exportar PDF</button>
       <button class="aud-btn" data-act="export-excel">Exportar Excel</button>`)}
      ${this._kpis([
        { label: 'Auditorías Activas', value: k.auditorias_activas },
        { label: '% Cumplimiento Prom.', value: k.cumplimiento_promedio + '%' },
        { label: 'Hallazgos Críticos', value: k.hallazgos_criticos_abiertos, cls: k.hallazgos_criticos_abiertos > 0 ? 'critico' : '' },
        { label: 'Área Mayor Riesgo', value: (k.area_mayor_riesgo || '—').split(' ').slice(-1)[0] },
        { label: 'Planes Abiertos', value: k.planes_abiertos },
        { label: 'Ítems Total', value: k.items_total }
      ])}
      <div class="aud-chart-grid">
        <div class="aud-chart-box"><h3>Cumplimiento por Área</h3><div class="aud-chart-canvas"><canvas id="aud-chart-bars"></canvas></div></div>
        <div class="aud-chart-box"><h3>Hallazgos por Severidad</h3><div class="aud-chart-canvas"><canvas id="aud-chart-sev"></canvas></div></div>
      </div>
      <div class="aud-card"><div class="aud-card-head">Resumen por Área <span style="font-weight:400;font-size:11px">${res.length} áreas</span></div>
        <div class="aud-table-wrap"><table class="aud-table"><thead><tr>
          <th>Área</th><th>Cumplimiento</th><th>Avance</th><th>Críticos</th><th>Riesgo</th><th></th>
        </tr></thead><tbody>${res.map(r => `<tr>
          <td><strong>${r.label}</strong></td><td>${r.cumplimiento_pct}%</td><td>${this._prog(r.avance)}</td>
          <td>${r.criticos_abiertos}</td><td>${this._badge(r.riesgo === 'alto' ? 'critica' : r.riesgo === 'medio' ? 'media' : 'baja')}</td>
          <td><a href="#auditoria-${r.area_id}" class="aud-btn aud-btn-sm">Ver Checklist</a></td>
        </tr>`).join('')}</tbody></table></div></div>`;
  },

  _mapaCalor() {
    const res = AuditoriaData.data.resumen_areas || [];
    return `${this._roleBar()}${this._header('Mapa de Calor — Hallazgos Críticos', '20 áreas empresariales · clic para ir al checklist')}
      <div class="aud-heatmap">${res.map(r => {
        const cls = r.riesgo === 'alto' ? 'alto' : r.riesgo === 'medio' ? 'medio' : 'bajo';
        return `<a href="#auditoria-${r.area_id}" class="aud-heat-cell aud-heat-${cls}" style="text-decoration:none;color:#fff">
          ${r.label.replace('Auditoría de ', '').replace('Auditoría ', '').slice(0, 18)}
          <span>${r.cumplimiento_pct}%</span><small>${r.criticos_abiertos} crít.</small></a>`;
      }).join('')}</div>
      <div class="aud-chart-grid" style="margin-top:20px">
        <div class="aud-chart-box"><h3>Distribución de Riesgo</h3><div class="aud-chart-canvas"><canvas id="aud-chart-heat"></canvas></div></div>
      </div>`;
  },

  _areaChecklist(areaId) {
    const area = AuditoriaData.getArea(areaId);
    const items = AuditoriaData.getItems(areaId);
    const k = AuditoriaData.getAreaKpis(areaId);
    const f = this.filters;
    const filtered = items.filter(i => {
      if (f.search && !i.descripcion.toLowerCase().includes(f.search.toLowerCase())) return false;
      if (f.estatus !== 'Todos' && i.estatus !== f.estatus) return false;
      if (f.severidad !== 'Todos' && i.severidad !== f.severidad) return false;
      return true;
    });

    return `${this._roleBar()}${this._header(area?.label || areaId, `Checklist interactivo · ${items.length} ítems · Auditoría ${AuditoriaData.data.auditoria_activa?.id}`,
      `<button class="aud-btn" data-act="export-area">Exportar Área</button>`)}
      ${this._kpis([
        { label: '% Cumplimiento', value: k.cumplimiento_pct + '%' },
        { label: 'Ítems Abiertos', value: k.items_abiertos },
        { label: 'Críticos Abiertos', value: k.criticos_abiertos, cls: k.criticos_abiertos ? 'critico' : '' },
        { label: 'Avance', value: k.avance + '%' }
      ])}
      <div class="aud-filters">
        <div class="aud-filter"><label>Buscar</label><input data-f="search" value="${f.search}"></div>
        <div class="aud-filter"><label>Estatus</label><select data-f="estatus"><option>Todos</option>${AuditoriaData.ITEM_ESTADOS.map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
        <div class="aud-filter"><label>Severidad</label><select data-f="severidad"><option>Todos</option>${AuditoriaData.SEVERIDADES.map(s => `<option ${f.severidad === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      </div>
      <div class="aud-card"><div class="aud-card-head">Checklist — ${area?.label}</div>
        <ul class="aud-checklist">${filtered.map((it, idx) => `<li class="aud-check-item ${it.estatus === 'no_cumplido' && (it.severidad === 'critica' || it.severidad === 'alta') ? 'critico' : ''} ${it.estatus === 'cumplido' ? 'cumplido' : ''}" data-item="${it.id}">
          <div class="aud-check-num">${it.orden || idx + 1}</div>
          <div class="aud-check-body">
            <h4>${it.descripcion}</h4>
            ${it.observaciones ? `<p style="font-size:12px;color:var(--text-secondary);margin-top:4px">${it.observaciones}</p>` : ''}
            <div class="aud-check-meta">
              ${this._badge(it.estatus)} ${this._badge(it.severidad)}
              <span>👤 ${it.responsable || '—'}</span>
              <span>📅 ${it.fecha_revision || 'Pendiente'}</span>
              ${it.evidencia ? `<span>📎 ${it.evidencia}</span>` : ''}
            </div>
          </div>
          <div class="aud-check-actions">
            <select data-act="estatus" data-area="${areaId}" data-id="${it.id}">
              ${AuditoriaData.ITEM_ESTADOS.map(s => `<option value="${s}" ${it.estatus === s ? 'selected' : ''}>${s.replace(/_/g, ' ')}</option>`).join('')}
            </select>
            <button class="aud-btn aud-btn-sm" data-act="hallazgo" data-area="${areaId}" data-id="${it.id}">Hallazgo</button>
            ${it.estatus === 'no_cumplido' ? `<button class="aud-btn aud-btn-sm aud-btn-primary" data-act="plan" data-area="${areaId}" data-id="${it.id}">Plan Acción</button>` : ''}
          </div>
        </li>`).join('')}</ul></div>
      <div class="aud-chart-grid">
        <div class="aud-chart-box"><h3>Estado Ítems</h3><div class="aud-chart-canvas"><canvas id="aud-chart-area"></canvas></div></div>
        <div class="aud-chart-box"><h3>Severidad Hallazgos</h3><div class="aud-chart-canvas"><canvas id="aud-chart-area-sev"></canvas></div></div>
      </div>`;
  },

  _planes() {
    const planes = AuditoriaData.data.planes_accion || [];
    return `${this._roleBar()}${this._header('Planes de Acción', 'Generados desde ítems no cumplidos · seguimiento CAPA')}
      <div class="aud-table-wrap"><table class="aud-table"><thead><tr>
        <th>ID</th><th>Área</th><th>Título</th><th>Responsable</th><th>Severidad</th><th>Avance</th><th>Límite</th><th>Estatus</th>
      </tr></thead><tbody>${planes.map(p => `<tr>
        <td>${p.id}</td><td>${AuditoriaData.getArea(p.area_id)?.label?.slice(0, 20) || p.area_id}</td>
        <td>${p.titulo}</td><td>${p.responsable}</td><td>${this._badge(p.severidad)}</td>
        <td>${this._prog(p.avance_pct || 0)}</td><td>${p.fecha_limite}</td><td>${this._badge(p.estatus)}</td>
      </tr>`).join('')}</tbody></table></div>`;
  },

  _historial() {
    const hist = AuditoriaData.data.auditorias.filter(a => a.estatus === 'cerrada');
    return `${this._roleBar()}${this._header('Historial de Auditorías', 'Auditorías cerradas · clonar para nueva revisión')}
      <div class="aud-table-wrap"><table class="aud-table"><thead><tr>
        <th>ID</th><th>Título</th><th>Periodo</th><th>Cumplimiento</th><th>Críticos</th><th>Cierre</th><th></th>
      </tr></thead><tbody>${hist.map(h => `<tr>
        <td>${h.id}</td><td>${h.titulo}</td><td>${h.periodo}</td><td>${h.cumplimiento_pct || '—'}%</td>
        <td>${h.hallazgos_criticos || 0}</td><td>${h.fecha_cierre || '—'}</td>
        <td><button class="aud-btn aud-btn-sm" data-act="clonar-id" data-id="${h.id}">Clonar</button></td>
      </tr>`).join('') || '<tr><td colspan="7">Sin historial cerrado</td></tr>'}</tbody></table></div>`;
  },

  _reportes() {
    return `${this._roleBar()}${this._header('Reportes Ejecutivos', 'Consolidado general + reporte por área')}
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px">
        ${['Reporte Consolidado 20 Áreas', 'Reporte por Área (PDF)', 'Hallazgos Críticos', 'Plan de Acción Maestro', 'Tendencia Cumplimiento Q1-Q2', 'Mapa de Calor Ejecutivo'].map(r =>
          `<div class="aud-card" style="cursor:pointer;padding:20px;text-align:center" data-act="reporte" data-name="${r}">
            <div style="font-size:28px;margin-bottom:8px">📄</div><strong style="font-size:12px">${r}</strong></div>`).join('')}
      </div>`;
  },

  _filtros() {
    const allItems = Object.entries(AuditoriaData.data.items).flatMap(([area, items]) => items.map(i => ({ ...i, area_id: area })));
    const filtered = AuditoriaData.filter(allItems, this.filters);
    return `${this._roleBar()}${this._header('Filtros Avanzados', 'Cruce de áreas · severidad · estatus · responsable')}
      <div class="aud-filters">
        <div class="aud-filter"><label>Buscar</label><input data-f="search" value="${this.filters.search}"></div>
        <div class="aud-filter"><label>Área</label><select data-f="area"><option>Todos</option>${AuditoriaData.AREAS.map(a => `<option ${this.filters.area === a.id ? 'selected' : ''} value="${a.id}">${a.label}</option>`).join('')}</select></div>
        <div class="aud-filter"><label>Severidad</label><select data-f="severidad"><option>Todos</option>${AuditoriaData.SEVERIDADES.map(s => `<option>${s}</option>`).join('')}</select></div>
        <div class="aud-filter"><label>Estatus</label><select data-f="estatus"><option>Todos</option>${AuditoriaData.ITEM_ESTADOS.map(s => `<option>${s}</option>`).join('')}</select></div>
      </div>
      <div class="aud-card"><div class="aud-card-head">${filtered.length} ítems encontrados</div>
        <div class="aud-table-wrap"><table class="aud-table"><thead><tr><th>Área</th><th>Ítem</th><th>Estatus</th><th>Severidad</th><th>Responsable</th></tr></thead>
        <tbody>${filtered.slice(0, 40).map(i => `<tr><td>${i.area_id}</td><td>${i.descripcion.slice(0, 60)}</td>
          <td>${this._badge(i.estatus)}</td><td>${this._badge(i.severidad)}</td><td>${i.responsable}</td></tr>`).join('')}</tbody></table></div></div>`;
  },

  _config() {
    const aud = AuditoriaData.data.auditoria_activa;
    return `${this._roleBar()}${this._header('Configuración Auditoría', 'Parámetros de la auditoría activa')}
      <div class="aud-card"><div class="aud-card-body" style="font-size:13px;line-height:1.8">
        <p><strong>ID:</strong> ${aud?.id}</p>
        <p><strong>Título:</strong> ${aud?.titulo}</p>
        <p><strong>Periodo:</strong> ${aud?.periodo}</p>
        <p><strong>Auditor Líder:</strong> ${aud?.auditor_lider}</p>
        <p><strong>Alcance:</strong> ${aud?.alcance}</p>
        <p><strong>Áreas:</strong> 20 checklists × 8 ítems = 160 controles</p>
      </div></div>`;
  },

  _bind(area) {
    area.querySelectorAll('.aud-nav-item').forEach(a => a.addEventListener('click', e => { e.preventDefault(); Router.navigate('auditoria' + (a.dataset.sub === 'dashboard' ? '' : '-' + a.dataset.sub)); }));
    area.querySelector('#aud-rol')?.addEventListener('change', e => { AuditoriaData.CURRENT_USER.rol = e.target.value; this._refresh(); });

    area.querySelectorAll('[data-f]').forEach(el => el.addEventListener('change', () => {
      this.filters[el.dataset.f] = el.value;
      this._refresh();
    }));
    area.querySelectorAll('[data-f="search"]').forEach(el => el.addEventListener('input', () => {
      this.filters.search = el.value;
      clearTimeout(this._searchT);
      this._searchT = setTimeout(() => this._refresh(), 300);
    }));

    area.querySelectorAll('[data-act="estatus"]').forEach(sel => sel.addEventListener('change', () => {
      const r = AuditoriaData.updateItem(sel.dataset.area, sel.dataset.id, { estatus: sel.value });
      if (r.error) Notifications?.toast?.(r.error); else { Notifications?.toast?.('Estatus actualizado'); this._refresh(); }
    }));

    area.querySelectorAll('[data-act]').forEach(btn => {
      if (btn.tagName === 'SELECT') return;
      btn.addEventListener('click', () => this._action(btn.dataset.act, btn.dataset));
    });
  },

  _action(act, ds) {
    if (act === 'hallazgo') this._modalHallazgo(ds.area, ds.id);
    if (act === 'plan') {
      const r = AuditoriaData.crearPlanAccion(ds.area, ds.id, {});
      Notifications?.toast?.(r.error || `Plan ${r.id} creado`);
      if (r.ok) this._refresh();
    }
    if (act === 'clonar' || act === 'clonar-id') {
      const r = AuditoriaData.clonarAuditoria(ds.id || 'AUD-2026-Q1');
      Notifications?.toast?.(r.error || `Auditoría ${r.id} clonada`);
      if (r.ok) this._refresh();
    }
    if (act === 'export-pdf' || act === 'export-excel' || act === 'export-area' || act === 'reporte') {
      const ex = AuditoriaData.exportData('consolidado');
      Notifications?.toast?.(`Exportando: ${act} — ver consola`);
      console.log(ex);
      if (window.jspdf) Notifications?.toast?.('PDF simulado — datos en consola');
    }
  },

  _modalHallazgo(areaId, itemId) {
    const item = AuditoriaData.getItems(areaId).find(i => i.id === itemId);
    if (!item) return;
    const ov = document.createElement('div');
    ov.className = 'aud-modal-overlay';
    ov.innerHTML = `<div class="aud-modal"><h3>Registrar Hallazgo</h3>
      <div class="aud-field"><label>Observaciones</label><textarea id="aud-obs" rows="3">${item.observaciones || ''}</textarea></div>
      <div class="aud-field"><label>Severidad</label><select id="aud-sev">${AuditoriaData.SEVERIDADES.map(s => `<option value="${s}" ${item.severidad === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      <div class="aud-field"><label>Evidencia (URL simulada)</label><input id="aud-ev" value="${item.evidencia || ''}"></div>
      <div class="aud-modal-foot"><button class="aud-btn" id="aud-cancel">Cancelar</button><button class="aud-btn aud-btn-primary" id="aud-save">Guardar</button></div></div>`;
    document.body.appendChild(ov);
    ov.querySelector('#aud-cancel').onclick = () => ov.remove();
    ov.querySelector('#aud-save').onclick = () => {
      AuditoriaData.updateItem(areaId, itemId, {
        observaciones: ov.querySelector('#aud-obs').value,
        severidad: ov.querySelector('#aud-sev').value,
        evidencia: ov.querySelector('#aud-ev').value,
        estatus: item.estatus === 'pendiente' ? 'no_cumplido' : item.estatus,
        fecha_revision: new Date().toISOString().slice(0, 10)
      });
      ov.remove();
      Notifications?.toast?.('Hallazgo registrado');
      this._refresh();
    };
    ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
  },

  _refresh() {
    const main = document.getElementById('aud-main');
    const sidebar = document.querySelector('.aud-sidebar');
    if (sidebar) sidebar.innerHTML = this._nav();
    if (main) { main.innerHTML = this._panel(); this._bind(document.getElementById('content-area')); this._charts(); if (window.lucide) lucide.createIcons(); }
  },

  _charts() {
    if (!window.Chart) return;
    Object.values(this._chartInst).forEach(c => c?.destroy?.());
    this._chartInst = {};
    const res = AuditoriaData.data.resumen_areas || [];

    if (this.subRoute === 'dashboard' && document.getElementById('aud-chart-bars')) {
      this._chartInst.bars = new Chart(document.getElementById('aud-chart-bars'), {
        type: 'bar',
        data: {
          labels: res.map(r => r.label.replace('Auditoría de ', '').replace('Auditoría ', '').slice(0, 12)),
          datasets: [{ label: '% Cumplimiento', data: res.map(r => r.cumplimiento_pct), backgroundColor: '#5856D6' }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { max: 100 } } }
      });
      const sev = { baja: 0, media: 0, alta: 0, critica: 0 };
      Object.values(AuditoriaData.data.items).flat().filter(i => i.estatus === 'no_cumplido').forEach(i => { sev[i.severidad] = (sev[i.severidad] || 0) + 1; });
      this._chartInst.sev = new Chart(document.getElementById('aud-chart-sev'), {
        type: 'doughnut',
        data: { labels: Object.keys(sev), datasets: [{ data: Object.values(sev), backgroundColor: ['#34C759', '#FF9500', '#FF6B00', '#FF3B30'] }] },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }

    if (this.subRoute === 'mapa_calor' && document.getElementById('aud-chart-heat')) {
      const riesgo = { bajo: 0, medio: 0, alto: 0 };
      res.forEach(r => { riesgo[r.riesgo] = (riesgo[r.riesgo] || 0) + 1; });
      this._chartInst.heat = new Chart(document.getElementById('aud-chart-heat'), {
        type: 'pie',
        data: { labels: ['Bajo', 'Medio', 'Alto'], datasets: [{ data: [riesgo.bajo, riesgo.medio, riesgo.alto], backgroundColor: ['#34C759', '#FF9500', '#FF3B30'] }] },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }

    if (this._isAreaRoute() && document.getElementById('aud-chart-area')) {
      const items = AuditoriaData.getItems(this.subRoute);
      const est = {};
      AuditoriaData.ITEM_ESTADOS.forEach(s => { est[s] = items.filter(i => i.estatus === s).length; });
      this._chartInst.area = new Chart(document.getElementById('aud-chart-area'), {
        type: 'bar',
        data: { labels: Object.keys(est).map(s => s.replace(/_/g, ' ')), datasets: [{ data: Object.values(est), backgroundColor: '#5856D6' }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
      });
      const k = AuditoriaData.getAreaKpis(this.subRoute).hallazgos_severidad;
      this._chartInst.areaSev = new Chart(document.getElementById('aud-chart-area-sev'), {
        type: 'doughnut',
        data: { labels: ['Baja', 'Media', 'Alta', 'Crítica'], datasets: [{ data: [k.baja, k.media, k.alta, k.critica], backgroundColor: ['#34C759', '#FF9500', '#FF6B00', '#FF3B30'] }] },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }
  }
};

window.AuditoriaModule = AuditoriaModule;