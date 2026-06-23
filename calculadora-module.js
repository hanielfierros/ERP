/**
 * Calculadora Financiera Inteligente — ERP Eben Ezer Aviation V34
 * FINANZAS → Calculadora · IA asesor · Historial · Exportación
 */
const CalculadoraModule = {
  route: 'calculadora',
  _calcId: null,
  _tab: 'calc',
  _chart: null,
  _lastResult: null,
  _lastInputs: null,
  _expanded: {},
  _iaHistory: [],

  isCalculadoraRoute(r) {
    return r === 'calculadora' || (r && r.startsWith('calculadora'));
  },

  render(route) {
    CalculadoraData.init();
    const area = document.getElementById('content-area');
    if (!area) return;

    const sub = (route || '').replace('calculadora-', '') || '';
    if (sub === 'cientifica') {
      this._renderCientifica(area);
      return;
    }

    if (!this._calcId) {
      const rec = CalculadoraData.getRecientes(1)[0];
      this._calcId = rec?.calcId || CalculadoraCatalog.allImplemented()[0]?.id || 'fv';
    }

    area.innerHTML = `<div class="cfi-module animate-fade-in">
      <aside class="cfi-sidebar" id="cfi-sidebar">${this._sidebarHTML()}</aside>
      <main class="cfi-main">
        <header class="cfi-topbar">
          <div>
            <h1>Calculadora Financiera Inteligente</h1>
            <p>Finanzas · CFO-grade · Asesor IA integrado</p>
          </div>
          <div class="cfi-tabs">
            <button type="button" class="cfi-tab ${this._tab === 'calc' ? 'active' : ''}" data-tab="calc">Calculadora</button>
            <button type="button" class="cfi-tab ${this._tab === 'ia' ? 'active' : ''}" data-tab="ia">Preguntar a la IA</button>
            <button type="button" class="cfi-tab ${this._tab === 'hist' ? 'active' : ''}" data-tab="hist">Historial</button>
          </div>
        </header>
        <div id="cfi-panel-calc" class="cfi-panel-enter ${this._tab === 'calc' ? '' : 'hidden'}">${this._calcPanelHTML()}</div>
        <div id="cfi-panel-ia" class="cfi-panel-enter ${this._tab === 'ia' ? '' : 'hidden'}">${this._iaPanelHTML()}</div>
        <div id="cfi-panel-hist" class="cfi-panel-enter ${this._tab === 'hist' ? '' : 'hidden'}">${this._histPanelHTML()}</div>
      </main>
    </div>`;

    this._bind();
    if (typeof lucide !== 'undefined') lucide.createIcons();
  },

  _sidebarHTML() {
    const q = this._search || '';
    const favs = CalculadoraData.get().favoritos;
    const cats = CalculadoraCatalog.CATEGORIES;
    let html = `<div class="cfi-side-head">
      <h2>Finanzas</h2>
      <span class="cfi-badge">V35</span>
    </div>
    <input type="search" class="cfi-search" id="cfi-search" placeholder="Buscar operación…" value="${q}" aria-label="Buscar">
    <nav class="cfi-nav">`;

    if (favs.length) {
      html += `<div class="cfi-nav-group"><button type="button" class="cfi-cat-btn" data-cat="fav">★ Favoritos</button><div class="cfi-sub">`;
      favs.forEach(id => {
        const c = CalculadoraCatalog.getById(id);
        if (c) html += this._navItem(c);
      });
      html += `</div></div>`;
    }

    const rec = CalculadoraData.getRecientes(6);
    if (rec.length) {
      html += `<div class="cfi-nav-group"><button type="button" class="cfi-cat-btn" data-cat="rec">🕐 Recientes</button><div class="cfi-sub">`;
      rec.forEach(h => {
        const c = CalculadoraCatalog.getById(h.calcId);
        if (c) html += this._navItem(c);
      });
      html += `</div></div>`;
    }

    const list = q ? CalculadoraCatalog.search(q) : null;
    if (list) {
      html += `<div class="cfi-nav-group open"><div class="cfi-sub">${list.map(c => this._navItem(c)).join('')}</div></div>`;
    } else {
      cats.forEach(cat => {
        const items = CalculadoraCatalog.getByCategory(cat.id);
        const open = this._expanded[cat.id] !== false;
        html += `<div class="cfi-nav-group ${open ? 'open' : ''}">
          <button type="button" class="cfi-cat-btn" data-toggle-cat="${cat.id}">
            <i data-lucide="${cat.icon}"></i> ${cat.label}
            <span class="cfi-cat-count">${items.length}</span>
          </button>
          <div class="cfi-sub">${items.map(c => this._navItem(c)).join('')}</div>
        </div>`;
      });
    }

    html += `<a href="#calculadora-cientifica" class="cfi-nav-item cfi-nav-special">∑ Calculadora científica</a>`;
    html += `</nav>`;
    return html;
  },

  _navItem(c) {
    const active = c.id === this._calcId ? ' active' : '';
    const dot = c.implemented ? 'cfi-impl' : 'cfi-soon';
    const fav = CalculadoraData.isFavorito(c.id) ? ' ★' : '';
    return `<button type="button" class="cfi-nav-item${active}" data-calc="${c.id}">
      <span class="${dot}"></span>${c.title}${fav}
    </button>`;
  },

  _calc() {
    return CalculadoraCatalog.getById(this._calcId);
  },

  _calcPanelHTML() {
    const calc = this._calc();
    if (!calc) return '<p>Seleccione una operación.</p>';
    const isFav = CalculadoraData.isFavorito(calc.id);

    return `<div class="cfi-calc-wrap">
      <section class="cfi-card cfi-intro">
        <div class="cfi-intro-head">
          <div>
            <h2>${calc.title}</h2>
            <p>${calc.desc}</p>
          </div>
          <button type="button" class="cfi-icon-btn" id="cfi-fav" title="Favorito">${isFav ? '★' : '☆'}</button>
        </div>
        <div class="cfi-meta-grid">
          <div><strong>Cuándo usarlo</strong><p>${calc.uso}</p></div>
          <div><strong>Ejemplo</strong><p>${calc.ejemplo}</p></div>
        </div>
        ${!calc.implemented ? '<div class="cfi-alert">Esta operación estará disponible pronto. Elija una marcada con indicador verde.</div>' : ''}
      </section>

      <section class="cfi-card">
        <div class="cfi-form-head">
          <h3>Formulario inteligente</h3>
          <button type="button" class="cfi-btn-ghost" id="cfi-ia-guide">ⓘ Explícame qué debo capturar</button>
        </div>
        <form id="cfi-form" class="cfi-form">${this._fieldsHTML(calc)}</form>
        <div class="cfi-form-actions">
          <button type="button" class="cfi-btn-primary" id="cfi-calc-btn"><span class="cfi-spinner" style="display:none"></span><span class="cfi-btn-label">Calcular</span></button>
          <button type="button" class="cfi-btn-ghost" id="cfi-clear-btn">Limpiar</button>
        </div>
        <p class="cfi-kbd-hint">Atajo: <kbd>Ctrl</kbd> + <kbd>Enter</kbd> para calcular · <kbd>Esc</kbd> para limpiar</p>
        <div id="cfi-validation" class="cfi-validation hidden"></div>
      </section>

      <section id="cfi-results" class="cfi-results hidden"></section>
    </div>`;
  },

  _fieldsHTML(calc) {
    const moneda = CalculadoraData.get().meta.moneda || 'MXN';
    return (calc.fields || []).map(f => {
      const def = f.default ?? (f.id === 'moneda' ? moneda : '');
      const req = f.required !== false ? 'required' : '';
      if (f.type === 'select') {
        const opts = (f.options || []).map(o => `<option value="${o}" ${def === o ? 'selected' : ''}>${o}</option>`).join('');
        return `<label class="cfi-field"><span class="cfi-label">${f.label} <button type="button" class="cfi-hint-btn" data-hint="${f.id}" title="Ayuda">ⓘ</button></span>
          <select name="${f.id}" class="cfi-input" ${req}>${opts}</select><span class="cfi-hint-text" id="hint-${f.id}">${f.hint || ''}</span></label>`;
      }
      const type = f.type === 'date' ? 'date' : f.type === 'text' ? 'text' : 'number';
      const step = f.step || (f.type === 'percent' ? '0.01' : 'any');
      return `<label class="cfi-field"><span class="cfi-label">${f.label} <button type="button" class="cfi-hint-btn" data-hint="${f.id}" title="Ayuda">ⓘ</button></span>
        <input type="${type}" name="${f.id}" class="cfi-input" value="${def}" step="${step}" ${req} placeholder="${f.hint || ''}">
        <span class="cfi-hint-text" id="hint-${f.id}">${f.hint || ''}</span></label>`;
    }).join('');
  },

  _histPanelHTML() {
    const rows = CalculadoraData.getHistorial().slice(0, 50);
    if (!rows.length) {
      return `<section class="cfi-card"><h3>Historial de cálculos</h3><p class="cfi-muted">Aún no hay cálculos guardados. Ejecute una operación para ver el historial aquí.</p></section>`;
    }
    const trs = rows.map(r => {
      const fecha = new Date(r.ts).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
      return `<tr>
        <td>${fecha}</td>
        <td>${r.titulo || r.calcId}</td>
        <td><strong>${r.resultadoResumen || '—'}</strong></td>
        <td class="cfi-hist-actions">
          <button type="button" class="cfi-btn-ghost cfi-hist-btn" data-hist-load="${r.id}" title="Editar">Editar</button>
          <button type="button" class="cfi-btn-ghost cfi-hist-btn" data-hist-dup="${r.id}" title="Duplicar">Duplicar</button>
          <button type="button" class="cfi-btn-ghost cfi-hist-btn" data-hist-share="${r.id}" title="Compartir">Compartir</button>
        </td>
      </tr>`;
    }).join('');
    return `<section class="cfi-card">
      <div class="cfi-form-head">
        <h3>Historial de cálculos</h3>
        <button type="button" class="cfi-btn-ghost" id="cfi-hist-export">Exportar historial CSV</button>
      </div>
      <div class="cfi-table-wrap"><table class="cfi-table cfi-hist-table">
        <thead><tr><th>Fecha</th><th>Operación</th><th>Resultado</th><th>Acciones</th></tr></thead>
        <tbody>${trs}</tbody>
      </table></div>
      <p class="cfi-muted">Últimos 50 cálculos · ${CalculadoraData.get().historial.length} total</p>
    </section>`;
  },

  _iaPanelHTML() {
    return `<section class="cfi-card cfi-ia-chat">
      <h3>Asesor financiero virtual</h3>
      <p class="cfi-ia-sub">Pregunte en lenguaje natural. La IA identificará la operación, pedirá datos faltantes y explicará resultados.</p>
      <div class="cfi-ia-examples">
        <button type="button" class="cfi-chip" data-ia-q="¿Cuánto valdrán 500000 invertidos al 12% durante 10 años?">FV $500k al 12% · 10 años</button>
        <button type="button" class="cfi-chip" data-ia-q="Calcula el margen si vendo a 385 y cuesta 118">Margen venta 385/118</button>
        <button type="button" class="cfi-chip" data-ia-q="VAN de inversión 300000 con flujos 80000,95000,110000 al 10%">VAN proyecto</button>
      </div>
      <div id="cfi-ia-messages" class="cfi-ia-messages"></div>
      <div class="cfi-ia-input-row">
        <textarea id="cfi-ia-input" rows="2" placeholder="Escriba su pregunta financiera…"></textarea>
        <button type="button" class="cfi-btn-primary" id="cfi-ia-send">Enviar</button>
      </div>
    </section>`;
  },

  _bind() {
    const root = document.querySelector('.cfi-module');
    if (!root) return;

    root.querySelector('#cfi-search')?.addEventListener('input', e => {
      this._search = e.target.value;
      document.getElementById('cfi-sidebar').innerHTML = this._sidebarHTML();
      this._bindSidebar();
    });

    this._bindSidebar();

    root.querySelectorAll('.cfi-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        this._tab = btn.dataset.tab;
        root.querySelectorAll('.cfi-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === this._tab));
        root.querySelector('#cfi-panel-calc').classList.toggle('hidden', this._tab !== 'calc');
        root.querySelector('#cfi-panel-ia').classList.toggle('hidden', this._tab !== 'ia');
        root.querySelector('#cfi-panel-hist').classList.toggle('hidden', this._tab !== 'hist');
        if (this._tab === 'hist') {
          const panel = root.querySelector('#cfi-panel-hist');
          if (panel) panel.innerHTML = this._histPanelHTML();
          this._bindHistorial();
        }
      });
    });

    root.querySelector('#cfi-calc-btn')?.addEventListener('click', () => this._runCalc());
    root.querySelector('#cfi-clear-btn')?.addEventListener('click', () => this._clearForm());
    this._bindFormUX(root);
    root.querySelector('#cfi-fav')?.addEventListener('click', () => {
      CalculadoraData.toggleFavorito(this._calcId);
      this.render();
    });
    root.querySelector('#cfi-ia-guide')?.addEventListener('click', () => this._iaGuideFields());
    root.querySelectorAll('.cfi-hint-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const el = document.getElementById('hint-' + btn.dataset.hint);
        if (el) el.classList.toggle('cfi-hint-open');
      });
    });

    root.querySelector('#cfi-ia-send')?.addEventListener('click', () => this._iaConversational());
    root.querySelectorAll('[data-ia-q]').forEach(chip => {
      chip.addEventListener('click', () => {
        const inp = root.querySelector('#cfi-ia-input');
        if (inp) inp.value = chip.dataset.iaQ;
        this._tab = 'ia';
        this.render();
        setTimeout(() => this._iaConversational(), 100);
      });
    });
    root.querySelector('#cfi-ia-input')?.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this._iaConversational(); }
    });
    if (this._tab === 'hist') this._bindHistorial();
  },

  _bindHistorial() {
    document.getElementById('cfi-hist-export')?.addEventListener('click', () => {
      const blob = new Blob([CalculadoraData.exportHistorialCSV()], { type: 'text/csv;charset=utf-8' });
      this._download(blob, 'historial-calculadora.csv');
    });
    document.querySelectorAll('[data-hist-load]').forEach(btn => {
      btn.addEventListener('click', () => this._loadHistorial(btn.dataset.histLoad, false));
    });
    document.querySelectorAll('[data-hist-dup]').forEach(btn => {
      btn.addEventListener('click', () => this._loadHistorial(btn.dataset.histDup, true));
    });
    document.querySelectorAll('[data-hist-share]').forEach(btn => {
      btn.addEventListener('click', () => this._shareHistorial(btn.dataset.histShare));
    });
  },

  async _loadHistorial(histId, duplicate) {
    const row = CalculadoraData.getHistorialById(histId);
    if (!row) return;
    this._calcId = row.calcId;
    this._tab = 'calc';
    this.render();
    setTimeout(() => {
      Object.entries(row.inputs || {}).forEach(([k, v]) => {
        const el = document.querySelector(`#cfi-form [name="${k}"]`);
        if (el) el.value = v;
      });
      if (!duplicate) Notifications?.toast?.('Cálculo cargado para editar');
      else Notifications?.toast?.('Cálculo duplicado — modifique y recalcule');
    }, 150);
  },

  _shareHistorial(histId) {
    const row = CalculadoraData.getHistorialById(histId);
    if (!row) return;
    const text = `Calculadora Financiera EEA ERP\n${row.titulo}\nResultado: ${row.resultadoResumen}\nDatos: ${JSON.stringify(row.inputs)}\n${row.ts}`;
    navigator.clipboard?.writeText(text);
    Notifications?.toast?.('Cálculo copiado para compartir');
  },

  _clearForm() {
    document.getElementById('cfi-form')?.reset();
    document.getElementById('cfi-results')?.classList.add('hidden');
    document.getElementById('cfi-validation')?.classList.add('hidden');
    document.querySelectorAll('.cfi-field').forEach(f => f.classList.remove('cfi-field-ok', 'cfi-field-err'));
  },

  _bindFormUX(root) {
    const form = root.querySelector('#cfi-form');
    if (!form) return;
    form.querySelectorAll('.cfi-input').forEach(inp => {
      inp.addEventListener('input', () => {
        const field = inp.closest('.cfi-field');
        if (!field) return;
        field.classList.remove('cfi-field-ok', 'cfi-field-err');
        if (inp.value.trim() !== '') field.classList.add('cfi-field-ok');
      });
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this._runCalc(); }
      });
    });
    if (this._escHandler) document.removeEventListener('keydown', this._escHandler);
    document.addEventListener('keydown', this._escHandler = (e) => {
      if (e.key === 'Escape' && this._tab === 'calc') this._clearForm();
    });
  },

  _setCalcLoading(on) {
    const btn = document.getElementById('cfi-calc-btn');
    if (!btn) return;
    btn.disabled = on;
    btn.classList.toggle('cfi-loading', on);
    const sp = btn.querySelector('.cfi-spinner');
    const lb = btn.querySelector('.cfi-btn-label');
    if (sp) sp.style.display = on ? 'inline-block' : 'none';
    if (lb) lb.textContent = on ? 'Calculando…' : 'Calcular';
  },

  _animateResultValue(el, targetText) {
    if (!el) return;
    const num = parseFloat(String(targetText).replace(/[^0-9.-]/g, ''));
    if (!Number.isFinite(num) || Math.abs(num) > 1e12) { el.textContent = targetText; return; }
    const prefix = String(targetText).match(/^[^\d-]*/)?.[0] || '';
    const suffix = String(targetText).match(/[^\d.,]+$/)?.[0] || '';
    const start = performance.now();
    const from = 0;
    const dur = 600;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = from + (num - from) * eased;
      const dec = String(targetText).includes('.') ? 2 : 0;
      el.textContent = prefix + val.toLocaleString('es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = targetText;
    };
    requestAnimationFrame(tick);
  },

  _bindSidebar() {
    document.querySelectorAll('[data-calc]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._calcId = btn.dataset.calc;
        this._search = '';
        this.render();
      });
    });
    document.querySelectorAll('[data-toggle-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleCat;
        this._expanded[id] = !this._expanded[id];
        btn.closest('.cfi-nav-group')?.classList.toggle('open');
      });
    });
  },

  _getInputs() {
    const form = document.getElementById('cfi-form');
    if (!form) return {};
    const data = {};
    new FormData(form).forEach((v, k) => { data[k] = v; });
    return data;
  },

  async _runCalc() {
    const calc = this._calc();
    if (!calc?.implemented) {
      Notifications?.toast?.('Operación en desarrollo — seleccione otra del menú.');
      return;
    }
    const inputs = this._getInputs();
    const valBox = document.getElementById('cfi-validation');
    const engineId = calc.engineId || calc.id;
    this._setCalcLoading(true);
    let result;
    try {
      result = await CalculadoraEngine.compute(engineId, inputs, calc);
    } finally {
      this._setCalcLoading(false);
    }

    if (!result.ok) {
      valBox.classList.remove('hidden');
      valBox.innerHTML = `<div class="cfi-val-err cfi-panel-enter">${result.error}</div>`;
      document.querySelectorAll('.cfi-field .cfi-input').forEach(inp => {
        const field = inp.closest('.cfi-field');
        if (field && !inp.value.trim() && inp.required) field.classList.add('cfi-field-err');
      });
      return;
    }
    valBox.classList.add('hidden');
    this._lastResult = result;
    this._lastInputs = inputs;
    CalculadoraData.addHistorial({
      calcId: calc.id,
      titulo: calc.title,
      inputs,
      resultadoResumen: result.primary?.formatted,
      engineId
    });
    await this._renderResults(calc, result, inputs);
  },

  async _renderResults(calc, result, inputs) {
    const box = document.getElementById('cfi-results');
    if (!box) return;
    box.classList.remove('hidden');

    const recs = [...(result.recommendations || []), ...CalculadoraEngine.localRecommendations(result, calc)];
    let iaRec = '';
    try {
      iaRec = await this._iaExplainResult(calc, result, inputs);
    } catch (_) {
      iaRec = '<p class="cfi-muted">Conecte la API Dominius para recomendaciones IA automáticas.</p>';
    }

    box.innerHTML = `
      <section class="cfi-card cfi-result-primary">
        <span class="cfi-result-label">${result.primary.label}</span>
        <span class="cfi-result-value">${result.primary.formatted}</span>
        ${(result.secondary || []).map(s => `<div class="cfi-result-sec"><span>${s.label}</span><strong>${s.formatted || s.value}</strong></div>`).join('')}
      </section>
      ${result.formula ? `<section class="cfi-card"><h4>Fórmula</h4><code class="cfi-code">${result.formula}</code>${result.substitution ? `<p class="cfi-sub">${result.substitution}</p>` : ''}</section>` : ''}
      ${result.steps?.length ? `<section class="cfi-card"><h4>Paso a paso</h4><ol class="cfi-steps">${result.steps.map(s => `<li>${s}</li>`).join('')}</ol></section>` : ''}
      ${result.explanation ? `<section class="cfi-card"><h4>Explicación</h4><p>${result.explanation}</p>${result.interpretation ? `<p class="cfi-interp"><strong>Interpretación:</strong> ${result.interpretation}</p>` : ''}</section>` : ''}
      ${recs.length ? `<section class="cfi-card"><h4>Recomendaciones</h4><ul>${recs.map(r => `<li>${r}</li>`).join('')}</ul></section>` : ''}
      <section class="cfi-card"><h4>Recomendaciones IA</h4>${iaRec}</section>
      ${result.table ? `<section class="cfi-card"><h4>Tabla</h4><div class="cfi-table-wrap"><table class="cfi-table"><thead><tr>${result.table.headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${result.table.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>` : ''}
      <section class="cfi-card" id="cfi-chart-wrap"><h4>Visualización</h4><canvas id="cfi-chart" height="220"></canvas></section>
      <section class="cfi-card cfi-export">
        <h4>Exportar</h4>
        <div class="cfi-export-btns">
          <button type="button" class="cfi-btn-ghost" data-export="copy">Copiar</button>
          <button type="button" class="cfi-btn-ghost" data-export="csv">CSV</button>
          <button type="button" class="cfi-btn-ghost" data-export="excel">Excel</button>
          <button type="button" class="cfi-btn-ghost" data-export="pdf">PDF ejecutivo</button>
          <button type="button" class="cfi-btn-ghost" data-export="pdf-tech">PDF técnico</button>
          <button type="button" class="cfi-btn-ghost" data-export="word">Word</button>
        </div>
      </section>`;

    const valEl = box.querySelector('.cfi-result-value');
    if (valEl) this._animateResultValue(valEl, result.primary.formatted);
    this._drawChart(result.chart);
    box.querySelectorAll('[data-export]').forEach(btn => {
      btn.addEventListener('click', () => this._export(btn.dataset.export, calc, result, inputs));
    });
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  _drawChart(chart) {
    if (this._chart) { this._chart.destroy(); this._chart = null; }
    if (!chart || !window.Chart) return;
    const cv = document.getElementById('cfi-chart');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (chart.datasets) {
      this._chart = new Chart(ctx, {
        type: chart.type || 'line',
        data: { labels: chart.labels, datasets: chart.datasets.map(ds => ({ ...ds, borderColor: '#0f766e', backgroundColor: 'rgba(15,118,110,0.15)', tension: 0.3 })) },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: true } } }
      });
    } else {
      this._chart = new Chart(ctx, {
        type: chart.type || 'bar',
        data: { labels: chart.labels, datasets: [{ label: 'Valores', data: chart.data, backgroundColor: 'rgba(15,118,110,0.6)' }] },
        options: { responsive: true, maintainAspectRatio: false }
      });
    }
  },

  _export(type, calc, result, inputData) {
    const inputs = inputData || this._lastInputs || {};
    const text = `${calc.title}\n${result.primary.label}: ${result.primary.formatted}\n${result.formula || ''}\n${result.explanation || ''}`;
    if (type === 'copy') {
      navigator.clipboard?.writeText(text);
      Notifications?.toast?.('Resultado copiado');
    } else if (type === 'csv') {
      const lines = ['Campo,Valor', `"Operación","${calc.title}"`, `"${result.primary.label}","${result.primary.formatted}"`];
      Object.entries(inputs).forEach(([k, v]) => lines.push(`"${k}","${v}"`));
      if (result.table) {
        lines.push('');
        lines.push(result.table.headers.join(','));
        result.table.rows.forEach(r => lines.push(r.map(c => `"${c}"`).join(',')));
      }
      this._download(new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' }), `${calc.id}-resultado.csv`);
    } else if (type === 'excel') {
      let html = '<html><head><meta charset="utf-8"></head><body><table border="1">';
      html += `<tr><th>Operación</th><td>${calc.title}</td></tr>`;
      html += `<tr><th>${result.primary.label}</th><td>${result.primary.formatted}</td></tr>`;
      Object.entries(inputs).forEach(([k, v]) => { html += `<tr><th>${k}</th><td>${v}</td></tr>`; });
      if (result.table) {
        html += '<tr><th colspan="' + result.table.headers.length + '">Tabla</th></tr>';
        html += '<tr>' + result.table.headers.map(h => `<th>${h}</th>`).join('') + '</tr>';
        result.table.rows.forEach(r => { html += '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>'; });
      }
      html += '</table></body></html>';
      this._download(new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel' }), `${calc.id}-resultado.xls`);
    } else if ((type === 'pdf' || type === 'pdf-tech') && window.jspdf) {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();
      let y = 18;
      doc.setFontSize(14);
      doc.text('Calculadora Financiera Inteligente — EEA ERP V34', 14, y); y += 12;
      doc.setFontSize(11);
      doc.text(calc.title, 14, y); y += 8;
      doc.setFontSize(13);
      doc.text(`${result.primary.label}: ${result.primary.formatted}`, 14, y); y += 10;
      doc.setFontSize(10);
      if (type === 'pdf-tech') {
        if (result.formula) { doc.text('Fórmula: ' + result.formula, 14, y); y += 7; }
        if (result.substitution) { doc.text('Sustitución: ' + result.substitution, 14, y); y += 7; }
        (result.steps || []).forEach((s, i) => { doc.text(`${i + 1}. ${s}`, 14, y); y += 6; if (y > 270) { doc.addPage(); y = 18; } });
        Object.entries(inputs).forEach(([k, v]) => { doc.text(`${k}: ${v}`, 14, y); y += 6; });
        if (result.table && y < 240) {
          y += 4;
          doc.text('Tabla de amortización / detalle:', 14, y); y += 6;
          result.table.rows.slice(0, 15).forEach(r => { doc.text(r.join(' | '), 14, y); y += 5; });
        }
      }
      if (result.explanation) { doc.text(result.explanation.substring(0, 120), 14, y); }
      doc.save(`${calc.id}-${type === 'pdf-tech' ? 'tecnico' : 'ejecutivo'}.pdf`);
    } else if (type === 'word') {
      let body = `<h1>${calc.title}</h1><p><strong>${result.primary.label}:</strong> ${result.primary.formatted}</p>`;
      if (result.formula) body += `<p><em>Fórmula:</em> ${result.formula}</p>`;
      if (result.explanation) body += `<p>${result.explanation}</p>`;
      if (result.interpretation) body += `<p><strong>Interpretación:</strong> ${result.interpretation}</p>`;
      if (result.table) {
        body += '<table border="1"><tr>' + result.table.headers.map(h => `<th>${h}</th>`).join('') + '</tr>';
        result.table.rows.forEach(r => { body += '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>'; });
        body += '</table>';
      }
      const docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"></head><body>${body}</body></html>`;
      this._download(new Blob(['\ufeff' + docHtml], { type: 'application/msword' }), `${calc.id}-resultado.doc`);
    } else {
      Notifications?.toast?.('Formato no disponible');
    }
  },

  _download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
  },

  async _callIA(prompt) {
    const res = await fetch('https://dominius-api.onrender.com/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: prompt })
    });
    if (!res.ok) throw new Error('API IA');
    const data = await res.json();
    return data.botResponse || data.response || '';
  },

  async _iaGuideFields() {
    const calc = this._calc();
    const fields = (calc.fields || []).map(f => `${f.label}: ${f.hint}`).join('\n');
    try {
      const reply = await this._callIA(`Eres asesor financiero. Guía al usuario paso a paso para llenar el formulario de "${calc.title}". Campos:\n${fields}\nSé breve y claro en español.`);
      Notifications?.toast?.('Guía IA generada');
      alert(reply);
    } catch (_) {
      alert((calc.fields || []).map(f => `• ${f.label}: ${f.hint}`).join('\n'));
    }
  },

  async _iaExplainResult(calc, result, inputs) {
    const prompt = `Analiza este resultado financiero y da 2-3 recomendaciones breves en HTML <ul><li>:
Operación: ${calc.title}
Resultado: ${result.primary.formatted}
Interpretación: ${result.interpretation || ''}
Datos: ${JSON.stringify(inputs)}`;
    try {
      const reply = await this._callIA(prompt);
      return `<div class="cfi-ia-rec">${reply.replace(/\n/g, '<br>')}</div>`;
    } catch (_) {
      return '<ul>' + CalculadoraEngine.localRecommendations(result, calc).map(r => `<li>${r}</li>`).join('') + '</ul>';
    }
  },

  _parseIAIntent(q) {
    const lower = q.toLowerCase();
    if (/valor futuro|fv|invert/.test(lower) && /\d/.test(lower)) return { id: 'fv', inputs: this._extractNumbers(q) };
    if (/van|vpn|valor actual neto/.test(lower)) return { id: 'van', inputs: this._extractNumbers(q) };
    if (/margen|markup/.test(lower)) return { id: 'margen-venta', inputs: this._extractNumbers(q) };
    if (/iva/.test(lower)) return { id: 'iva-agregado', inputs: { monto: this._extractNumbers(q)[0], tasaIva: 16 } };
    if (/roi/.test(lower)) return { id: 'roi', inputs: {} };
    if (/pmt|mensualidad|crédito|credito/.test(lower)) return { id: 'pmt', inputs: {} };
    if (/usd|eur|divisa|tipo de cambio/.test(lower)) return { id: 'fx-convert', inputs: { monedaOrigen: 'USD', monedaDestino: 'MXN' } };
    return null;
  },

  _extractNumbers(q) {
    const nums = q.match(/[\d,.]+/g)?.map(s => parseFloat(s.replace(/,/g, ''))) || [];
    return nums;
  },

  async _iaConversational() {
    const inp = document.getElementById('cfi-ia-input');
    const box = document.getElementById('cfi-ia-messages');
    const q = inp?.value?.trim();
    if (!q || !box) return;
    box.innerHTML += `<div class="cfi-ia-msg user">${q}</div>`;
    inp.value = '';
    const typingId = 'cfi-ia-typing-' + Date.now();
    box.innerHTML += `<div class="cfi-ia-msg bot cfi-ia-typing" id="${typingId}"><span></span><span></span><span></span></div>`;
    box.scrollTop = box.scrollHeight;

    const intent = this._parseIAIntent(q);
    if (intent) {
      this._calcId = intent.id;
      const calc = this._calc();
      const nums = this._extractNumbers(q);
      let inputs = { moneda: 'MXN' };
      if (intent.id === 'fv' && nums.length >= 2) inputs = { capital: nums[0], tasa: nums[1], periodos: nums[2] || 10 };
      if (intent.id === 'margen-venta' && nums.length >= 2) inputs = { precioVenta: nums[0], costo: nums[1] };
      if (intent.id === 'van' && nums.length >= 2) inputs = { inversion: nums[0], tasa: 10, flujos: nums.slice(1).join(',') };

      const result = await CalculadoraEngine.compute(calc.engineId || calc.id, inputs, calc);
      document.getElementById(typingId)?.remove();
      if (result.ok) {
        box.innerHTML += `<div class="cfi-ia-msg bot">Identifiqué <strong>${calc.title}</strong>. Resultado: <strong>${result.primary.formatted}</strong><br>${result.explanation || ''}</div>`;
        this._tab = 'calc';
        this._lastResult = result;
        this.render();
        setTimeout(() => {
          Object.entries(inputs).forEach(([k, v]) => {
            const el = document.querySelector(`#cfi-form [name="${k}"]`);
            if (el) el.value = v;
          });
          this._renderResults(calc, result, inputs);
        }, 200);
        return;
      }
    }

    try {
      const reply = await this._callIA(`Eres asesor financiero CFO del ERP. Pregunta: ${q}\nResponde en español, sugiere qué calculadora usar del catálogo si aplica.`);
      document.getElementById(typingId)?.remove();
      box.innerHTML += `<div class="cfi-ia-msg bot">${reply.replace(/\n/g, '<br>')}</div>`;
    } catch (_) {
      document.getElementById(typingId)?.remove();
      box.innerHTML += `<div class="cfi-ia-msg bot">No pude conectar con la IA. Pruebe: "¿Cuánto valdrán 100000 al 8% en 5 años?" o use el formulario manual.</div>`;
    }
    box.scrollTop = box.scrollHeight;
  },

  _renderCientifica(area) {
    area.innerHTML = `<div class="calc-module animate-fade-in">
      <div class="calc-header"><h1>∑ Calculadora científica</h1>
        <p>Complemento · <a href="#calculadora">← Volver a Calculadora Financiera</a></p></div>
      <div class="calc-layout">
        <section class="calc-panel">
          <div class="calc-display-wrap"><input type="text" id="calc-display" class="calc-display" readonly value="0"></div>
          <div class="calc-mode-bar"><button type="button" class="calc-mode-btn active" data-mode="deg">DEG</button><button type="button" class="calc-mode-btn" data-mode="rad">RAD</button></div>
          <div class="calc-keypad" id="calc-keypad"></div>
        </section>
        <section class="calc-graph-panel"><h3>Graficador f(x)</h3>
          <div class="calc-graph-controls"><input type="text" id="calc-graph-expr" class="calc-graph-input" value="sin(x)"><button type="button" id="calc-graph-btn" class="calc-graph-btn">Graficar</button></div>
          <canvas id="calc-graph-canvas" width="560" height="320"></canvas></section>
      </div></div>`;
    this._bindCientifica();
  },

  _bindCientifica() {
    const state = { display: '0', angleMode: 'deg', lastResult: 0 };
    const keys = [['(', ')', 'C', '⌫'], ['7', '8', '9', '/'], ['4', '5', '6', '*'], ['1', '2', '3', '-'], ['0', '.', '=', '+'], ['sin(', 'cos(', 'tan(', 'sqrt(']];
    const pad = document.getElementById('calc-keypad');
    if (pad) pad.innerHTML = keys.map(r => `<div class="calc-row">${r.map(k => `<button type="button" class="calc-key" data-key="${k}">${k}</button>`).join('')}</div>`).join('');
    const setD = v => { state.display = v; const d = document.getElementById('calc-display'); if (d) d.value = v; };
    const evalE = expr => {
      let e = expr.replace(/π/g, 'Math.PI').replace(/\be\b/g, 'Math.E').replace(/ln\(/g, 'Math.log(').replace(/log\(/g, 'Math.log10(').replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/sin\(/g, state.angleMode === 'deg' ? 'Math.sin(CALC_DEG(' : 'Math.sin(').replace(/cos\(/g, state.angleMode === 'deg' ? 'Math.cos(CALC_DEG(' : 'Math.cos(')
        .replace(/tan\(/g, state.angleMode === 'deg' ? 'Math.tan(CALC_DEG(' : 'Math.tan(').replace(/\^/g, '**');
      window.CALC_DEG = x => (x * Math.PI) / 180;
      const r = new Function(`return (${e})`)();
      delete window.CALC_DEG;
      return r;
    };
    pad?.addEventListener('click', e => {
      const key = e.target.closest('.calc-key')?.dataset.key;
      if (!key) return;
      if (key === 'C') return setD('0');
      if (key === '⌫') return setD(state.display.length <= 1 ? '0' : state.display.slice(0, -1));
      if (key === '=') { try { const r = evalE(state.display); state.lastResult = r; setD(String(r)); } catch { setD('Error'); } return; }
      setD(state.display === '0' ? key : state.display + key);
    });
  }
};

window.CalculadoraModule = CalculadoraModule;