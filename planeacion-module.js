/* Planeación Estratégica V8 */
const PlaneacionModule = {
  route: 'planeacion-foda',
  objFilters: { search: '', prioridad: 'Todas', perspectiva: 'Todas' },
  expandedObj: new Set(),
  dragFoda: { id: null, from: null },
  _tooltip: null,

  ROUTES: ['planeacion-vision', 'planeacion-mision', 'planeacion-foda', 'planeacion-cruzada', 'planeacion-objetivos', 'planeacion-bsc'],
  isPlaneacionRoute(r) { return this.ROUTES.includes(r); },

  isMinimalRoute() { return this.route === 'planeacion-vision' || this.route === 'planeacion-mision'; },

  render(route) {
    PlaneacionData.init();
    this.route = route || 'planeacion-foda';
    const area = document.getElementById('content-area');
    if (!area) return;

    if (this.isMinimalRoute()) {
      area.innerHTML = `<div class="planeacion-module plan-minimal">${this.renderPanel()}</div>`;
      return;
    }

    const tab = PlaneacionData.SECTIONS.find(s => s.key === this.route) || PlaneacionData.SECTIONS[2];
    const meta = PlaneacionData.state.meta;
    area.innerHTML = `
      <div class="planeacion-module">
        <div class="plan-header">
          <div><h1>${tab.icon} Planeación Estratégica — ${tab.label}</h1><p>${meta.empresa} · ${meta.sucursal}</p></div>
          <div class="plan-header-actions">
            <button class="btn btn-sm" id="plan-btn-save">💾 Guardar</button>
            <button class="btn btn-sm" id="plan-btn-reset">↺ Restaurar</button>
          </div>
        </div>
        <div class="plan-tabs">${PlaneacionData.SECTIONS.map(s => `
          <a href="#${s.key}" class="plan-tab ${this.route === s.key ? 'active' : ''}" data-route="${s.key}">${s.icon} ${s.label}</a>`).join('')}
        </div>
        <div id="plan-panel">${this.renderPanel()}</div>
      </div>`;
    this.bindEvents(area);
    this.hideTooltip();
  },

  renderPanel() {
    const m = {
      'planeacion-vision': () => this.renderVision(),
      'planeacion-mision': () => this.renderMision(),
      'planeacion-foda': () => this.renderFodaPage(),
      'planeacion-cruzada': () => this.renderCruzada(true),
      'planeacion-objetivos': () => this.renderObjetivos(),
      'planeacion-bsc': () => this.renderBsc()
    };
    return (m[this.route] || m['planeacion-foda'])();
  },

  renderVision() {
    return `<div class="plan-hero-only"><p class="plan-hero-text">${PlaneacionData.VISION_TEXT}</p></div>`;
  },

  renderMision() {
    return `<div class="plan-hero-only"><p class="plan-hero-text plan-hero-mision">${PlaneacionData.MISION_TEXT}</p></div>`;
  },

  renderFodaPage() {
    return `
      <div class="foda-page-title">📊 Matriz FODA 2×2 <span>— ${PlaneacionData.getFodaTotalCount()} elementos</span></div>
      <div class="foda-matrix-container">
        <div class="foda-matrix-2x2" id="foda-matrix">
          ${PlaneacionData.MATRIX_ORDER.map(q => this.renderQuadrant(q)).join('')}
        </div>
      </div>
      <div class="cruzada-preview">${this.renderCruzada(false)}</div>`;
  },

  renderQuadrant(q) {
    const meta = PlaneacionData.QUADRANTS[q];
    const items = PlaneacionData.state.foda[q];
    return `
      <div class="foda-quadrant" data-q="${q}" data-drop-zone="${q}">
        <div class="foda-q-head" style="border-bottom-color:${meta.border}">
          <div class="foda-q-head-left">
            <span class="foda-q-icon">${meta.icon}</span>
            <div class="foda-q-titles" style="color:${meta.color}"><h2>${meta.label}</h2><div class="foda-q-letter">(${meta.short})</div></div>
          </div>
          <span class="foda-q-count" style="background:${meta.bg}">${items.length}</span>
        </div>
        <div class="foda-q-body" data-drop-body="${q}">
          ${items.length ? items.map(it => this.renderFodaItem(q, it)).join('') : '<div class="foda-empty">Agregar o arrastrar aquí</div>'}
        </div>
        <div class="foda-q-foot"><button class="foda-add-btn" data-add-foda="${q}">+ Agregar en ${meta.label}</button></div>
      </div>`;
  },

  renderFodaItem(q, item) {
    return `<div class="foda-item" draggable="true" data-foda-id="${item.id}" data-quadrant="${q}">
      <span class="plan-impact ${item.impacto}">${item.impacto}</span>
      <span class="foda-item-title">${PlaneacionData.esc(item.titulo)}</span>
    </div>`;
  },

  renderCruzada(full) {
    const types = ['FO', 'DO', 'FA', 'DA'];
    const title = full
      ? '<div class="cruzada-section"><div class="cruzada-title">🔀 Matriz Estratégica Cruzada</div>'
      : '<div class="cruzada-section"><div class="cruzada-title">🔀 Matriz Cruzada</div><div class="cruzada-sub"><a href="#planeacion-cruzada" class="cruzada-link">Ver completa →</a></div>';
    const arrows = full ? `<div class="cruzada-arrows"><span>💪F+📈O→FO</span><span>⚠️D+📈O→DO</span><span>💪F+🚨A→FA</span><span>⚠️D+🚨A→DA</span></div>` : '';
    return `${title}${arrows}<div class="cruzada-grid">${types.map(t => {
      const m = PlaneacionData.CRUZADA_TYPES[t];
      const list = (PlaneacionData.state.cruzada[t] || []).slice(0, full ? 99 : 2);
      return `<div class="cruzada-quad"><div class="cruzada-q-head" style="background:${m.color}">${m.icon} <strong>${m.label}</strong> — ${m.title}</div>
        <div class="cruzada-q-body">${list.map(s => `<div class="cruzada-strategy" style="border-left-color:${m.color}">
          <h4>${PlaneacionData.esc(s.estrategia)}</h4><p>${PlaneacionData.esc(s.descripcion)}</p>
          <div class="cruzada-strategy-meta"><span class="cruzada-tag">${s.impacto}</span><span class="cruzada-tag">${s.prioridad}</span></div>
        </div>`).join('')}</div></div>`;
    }).join('')}</div></div>`;
  },

  renderObjetivos() {
    const filtered = this.filterObjetivos();
    const group = this.objFilters.perspectiva === 'Todas';
    const groups = group ? PlaneacionData.PERSPECTIVAS.map(p => ({
      p, items: filtered.filter(o => o.perspectiva === p)
    })).filter(g => g.items.length) : [{ p: this.objFilters.perspectiva, items: filtered }];

    return `
      <div class="oe-toolbar">
        <input type="search" id="oe-search" placeholder="Buscar por nombre, descripción o ID…" value="${this.objFilters.search}">
        <select id="oe-prioridad"><option value="Todas">Todas las prioridades</option>
          ${PlaneacionData.PRIORIDADES.map(p => `<option value="${p}" ${this.objFilters.prioridad===p?'selected':''}>${p}</option>`).join('')}
        </select>
        <select id="oe-perspectiva"><option value="Todas">Todas las perspectivas BSC</option>
          ${PlaneacionData.PERSPECTIVAS.map(p => `<option value="${p}" ${this.objFilters.perspectiva===p?'selected':''}>${p}</option>`).join('')}
        </select>
      </div>
      <p class="oe-count">${filtered.length} de 15 objetivos estratégicos</p>
      ${groups.map(g => `
        <div class="oe-group">
          <h3 class="oe-group-title" style="color:${PlaneacionData.PERSPECTIVA_COLORS[g.p]}">${g.p} <span>${g.items.length}</span></h3>
          <div class="oe-grid">${g.items.map(o => this.renderObjCard(o)).join('')}</div>
        </div>`).join('')}
      ${!filtered.length ? '<p class="oe-empty">Sin resultados para los filtros seleccionados.</p>' : ''}`;
  },

  renderObjCard(o) {
    const exp = this.expandedObj.has(o.id);
    const pColor = { Alta: '#EF4444', 'Media-Alta': '#F97316', Estratégica: '#007AFF' }[o.prioridad] || '#8E8E93';
    const perspColor = PlaneacionData.PERSPECTIVA_COLORS[o.perspectiva];
    return `
      <div class="oe-card ${exp ? 'expanded' : ''}" data-oe-id="${o.id}">
        <div class="oe-card-head" data-toggle-oe="${o.id}">
          <div class="oe-badges">
            <span class="oe-id">${o.id}</span>
            <span class="oe-priority" style="background:${pColor}22;color:${pColor};border:1px solid ${pColor}">${o.prioridad}</span>
            <span class="oe-persp" style="background:${perspColor}18;color:${perspColor}">${o.perspectiva}</span>
          </div>
          <h4>${PlaneacionData.esc(o.nombre)}</h4>
          ${!exp ? `<p class="oe-preview">${PlaneacionData.esc(o.descripcion).slice(0, 90)}…</p>` : ''}
          <span class="oe-chevron">${exp ? '▲' : '▼'}</span>
        </div>
        <div class="oe-card-body" style="display:${exp?'block':'none'}">
          <div class="oe-field"><label>Descripción</label><p>${PlaneacionData.esc(o.descripcion)}</p></div>
          <div class="oe-field"><label>Área responsable</label><p>${PlaneacionData.esc(o.areaResponsable)}</p></div>
          <div class="oe-field"><label>KPI</label><p>${PlaneacionData.esc(o.kpi)}</p></div>
          <div class="oe-field"><label>Meta</label><span class="oe-meta-chip">${PlaneacionData.esc(o.meta)}</span></div>
        </div>
      </div>`;
  },

  renderBsc() {
    return `<p class="plan-bsc-intro">Balanced Scorecard — 4 perspectivas</p>
      <div class="plan-bsc-grid">${Object.entries(PlaneacionData.state.bsc).map(([key, p]) => {
        const meta = PlaneacionData.BSC_PERSPECTIVES[key];
        return `<div class="plan-bsc-perspective"><div class="plan-bsc-head" style="background:${meta.color}">${meta.icon} ${meta.label}</div>
          <div class="plan-bsc-objetivo">${p.objetivo}</div><div class="plan-bsc-items">${p.items.map(it => `
            <div class="plan-bsc-item"><h5>${PlaneacionData.semaforoDot(it.semaforo)} ${it.objetivo}</h5>
              <div class="plan-bsc-kpi-row"><span>KPI</span><strong>${it.kpi}</strong></div>
              <div class="plan-bsc-kpi-row"><span>Meta / Actual</span><strong>${it.meta} / ${it.actual}</strong></div>
              <div class="plan-progress-wrap">${PlaneacionData.progressBar(it.progreso, meta.color)}</div>
              <input type="range" min="0" max="100" value="${it.progreso}" data-bsc="${it.id}" data-persp="${key}" class="plan-progress-slider">
            </div>`).join('')}</div></div>`;
      }).join('')}</div>`;
  },

  filterObjetivos() {
    const f = this.objFilters;
    const q = f.search.trim().toLowerCase();
    return PlaneacionData.state.objetivos.filter(o => {
      if (f.prioridad !== 'Todas' && o.prioridad !== f.prioridad) return false;
      if (f.perspectiva !== 'Todas' && o.perspectiva !== f.perspectiva) return false;
      if (q) return o.nombre.toLowerCase().includes(q) || o.descripcion.toLowerCase().includes(q) || o.id.toLowerCase().includes(q);
      return true;
    });
  },

  bindEvents(root) {
    root.querySelectorAll('.plan-tab[data-route]').forEach(t => {
      t.addEventListener('click', e => { e.preventDefault(); Router.navigate(t.dataset.route); });
    });
    root.querySelector('#plan-btn-save')?.addEventListener('click', () => { PlaneacionData.save(); });
    root.querySelector('#plan-btn-reset')?.addEventListener('click', () => {
      if (confirm('¿Restaurar datos?')) { PlaneacionData.reset(); this.render(this.route); }
    });
    if (this.route === 'planeacion-foda') this.bindFoda(root);
    if (this.route === 'planeacion-objetivos') this.bindObjetivos(root);
    if (this.route === 'planeacion-bsc') this.bindBsc(root);
    root.querySelector('.cruzada-link')?.addEventListener('click', e => { e.preventDefault(); Router.navigate('planeacion-cruzada'); });
  },

  bindFoda(root) {
    root.querySelectorAll('[data-add-foda]').forEach(b => b.addEventListener('click', () => this.showFodaForm(b.dataset.addFoda)));
    root.querySelectorAll('.foda-item').forEach(el => {
      el.addEventListener('mouseenter', e => this.showTooltip(e, el));
      el.addEventListener('mouseleave', () => this.hideTooltip());
      el.addEventListener('mousemove', e => this.moveTooltip(e));
      el.addEventListener('dragstart', e => { this.dragFoda = { id: el.dataset.fodaId, from: el.dataset.quadrant }; el.classList.add('dragging'); this.hideTooltip(); });
      el.addEventListener('dragend', () => { el.classList.remove('dragging'); this.dragFoda = { id: null, from: null }; });
      el.addEventListener('click', () => {
        const item = PlaneacionData.state.foda[el.dataset.quadrant]?.find(i => i.id === el.dataset.fodaId);
        if (item) this.showFodaModal(el.dataset.quadrant, item);
      });
    });
    root.querySelectorAll('.foda-quadrant').forEach(zone => {
      const q = zone.dataset.dropZone;
      zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-over'); });
      zone.addEventListener('dragleave', e => { if (!zone.contains(e.relatedTarget)) zone.classList.remove('drag-over'); });
      zone.addEventListener('drop', e => {
        e.preventDefault(); zone.classList.remove('drag-over');
        const { id, from } = this.dragFoda;
        if (id && from && PlaneacionData.moveFodaItem(id, from, q)) this.refreshFoda();
      });
    });
  },

  bindObjetivos(root) {
    const refresh = () => { document.getElementById('plan-panel').innerHTML = this.renderObjetivos(); this.bindObjetivos(root); };
    root.querySelector('#oe-search')?.addEventListener('input', e => { this.objFilters.search = e.target.value; refresh(); });
    root.querySelector('#oe-prioridad')?.addEventListener('change', e => { this.objFilters.prioridad = e.target.value; refresh(); });
    root.querySelector('#oe-perspectiva')?.addEventListener('change', e => { this.objFilters.perspectiva = e.target.value; refresh(); });
    root.querySelectorAll('[data-toggle-oe]').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.dataset.toggleOe;
        if (this.expandedObj.has(id)) this.expandedObj.delete(id); else this.expandedObj.add(id);
        refresh();
      });
    });
  },

  bindBsc(root) {
    root.querySelectorAll('[data-bsc]').forEach(sl => sl.addEventListener('input', e => {
      const it = PlaneacionData.state.bsc[e.target.dataset.persp]?.items.find(i => i.id === e.target.dataset.bsc);
      if (it) { it.progreso = +e.target.value; e.target.closest('.plan-bsc-item')?.querySelector('.plan-progress-fill')?.style.setProperty('width', it.progreso + '%'); }
    }));
  },

  showTooltip(e, el) {
    const q = el.dataset.quadrant;
    const item = PlaneacionData.state.foda[q]?.find(i => i.id === el.dataset.fodaId);
    if (!item) return;
    this.hideTooltip();
    const tip = document.createElement('div');
    tip.className = 'foda-tooltip';
    tip.innerHTML = `<strong>${PlaneacionData.esc(item.titulo)}</strong><div>${PlaneacionData.esc(item.detalle).slice(0,120)}…</div>
      <div class="tt-row"><span>Impacto</span><span>${item.impacto}</span></div>
      <div class="tt-row"><span>Prioridad</span><span>${item.prioridad}</span></div>
      <div class="tt-row"><span>Responsable</span><span>${PlaneacionData.esc(item.responsable)}</span></div>`;
    document.body.appendChild(tip);
    this._tooltip = tip;
    this.moveTooltip(e);
  },
  moveTooltip(e) { if (this._tooltip) { this._tooltip.style.left = Math.min(e.clientX + 14, innerWidth - 300) + 'px'; this._tooltip.style.top = Math.min(e.clientY + 14, innerHeight - 180) + 'px'; } },
  hideTooltip() { this._tooltip?.remove(); this._tooltip = null; },

  showFodaModal(q, item) {
    document.querySelector('.foda-modal-overlay')?.remove();
    const meta = PlaneacionData.QUADRANTS[q];
    const ov = document.createElement('div');
    ov.className = 'foda-modal-overlay';
    ov.innerHTML = `<div class="foda-modal"><div class="foda-modal-head" style="border-top:4px solid ${meta.border}">
      <h3>${PlaneacionData.esc(item.titulo)}</h3></div><div class="foda-modal-body"><p>${PlaneacionData.esc(item.detalle)}</p>
      <p><strong>Impacto:</strong> ${item.impacto} · <strong>Prioridad:</strong> ${item.prioridad}<br><strong>Responsable:</strong> ${PlaneacionData.esc(item.responsable)}</p></div>
      <div class="foda-modal-foot"><button class="btn" id="fm-x">Cerrar</button><button class="btn" id="fm-e">Editar</button><button class="btn" id="fm-d">Eliminar</button></div></div>`;
    ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
    ov.querySelector('#fm-x')?.addEventListener('click', () => ov.remove());
    ov.querySelector('#fm-e')?.addEventListener('click', () => { ov.remove(); this.showFodaForm(q, item); });
    ov.querySelector('#fm-d')?.addEventListener('click', () => {
      if (confirm('¿Eliminar?')) { PlaneacionData.state.foda[q] = PlaneacionData.state.foda[q].filter(i => i.id !== item.id); ov.remove(); this.refreshFoda(); }
    });
    document.body.appendChild(ov);
  },

  showFodaForm(q, item = null) {
    document.querySelector('.foda-modal-overlay')?.remove();
    const edit = !!item;
    const ov = document.createElement('div');
    ov.className = 'foda-modal-overlay';
    ov.innerHTML = `<div class="foda-modal"><h3>${edit?'Editar':'Agregar'} — ${PlaneacionData.QUADRANTS[q].label}</h3>
      <div class="plan-form-group"><label>Título</label><input id="ff-t" value="${item?PlaneacionData.esc(item.titulo):''}"></div>
      <div class="plan-form-group"><label>Descripción</label><textarea id="ff-d">${item?PlaneacionData.esc(item.detalle):''}</textarea></div>
      <div class="foda-modal-foot"><button class="btn" id="ff-c">Cancelar</button><button class="btn btn-primary" id="ff-s">Guardar</button></div></div>`;
    ov.querySelector('#ff-c')?.addEventListener('click', () => ov.remove());
    ov.querySelector('#ff-s')?.addEventListener('click', () => {
      const titulo = ov.querySelector('#ff-t').value.trim();
      if (!titulo) return;
      const data = { titulo, detalle: ov.querySelector('#ff-d').value.trim(), impacto: 'medio', prioridad: 'Media', responsable: PlaneacionData.RESPONSABLES[0], fechaRevision: '2026-06-15' };
      if (edit) Object.assign(item, data);
      else PlaneacionData.state.foda[q].push({ id: PlaneacionData.uid('f'), ...data, fecha: new Date().toISOString().slice(0,10) });
      ov.remove(); this.refreshFoda();
    });
    document.body.appendChild(ov);
  },

  refreshFoda() {
    const panel = document.getElementById('plan-panel');
    if (panel && this.route === 'planeacion-foda') { panel.innerHTML = this.renderFodaPage(); this.bindFoda(document.querySelector('.planeacion-module')); }
    else this.render(this.route);
  }
};

window.PlaneacionModule = PlaneacionModule;