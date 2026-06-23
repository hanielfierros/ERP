/**
 * CEO EEA V35 — Centro de Inteligencia Estratégica Empresarial (CIEE)
 * Complementa ai-executive.js · Solo lectura Data Core · UI independiente
 */
const CeoEeaModule = {
  route: 'ceo-eea',
  _tab: 'dashboard',
  _search: '',
  _analysis: null,
  _charts: [],

  isCeoRoute(r) {
    return r === 'ceo-eea' || (r && r.startsWith('ceo-eea'));
  },

  render(route) {
    CeoEeaData.init();
    this._tab = CeoEeaData.get().preferencias.tab || 'dashboard';
    this._analysis = CeoEeaEngine.buildAnalysis(CeoEeaData.getSimulacion());

    const area = document.getElementById('content-area');
    if (!area) return;

    area.innerHTML = `<div class="ceo-module animate-fade-in">
      <header class="ceo-header">
        <h1>CEO EEA</h1>
        <p class="ceo-subtitle">Centro de Inteligencia Estratégica Empresarial</p>
        <p class="ceo-subtitle" style="font-style:italic;margin-top:4px">"Consejo Directivo Virtual impulsado por Inteligencia Artificial"</p>
        <div class="ceo-legal">
          <p>La información mostrada es generada mediante análisis automatizados utilizando datos internos de Eben Ezer Aviation y fuentes externas autorizadas. Su uso es exclusivamente informativo y de apoyo a la toma de decisiones.</p>
          <p><strong>Información protegida. Uso exclusivo para personal autorizado.</strong></p>
        </div>
      </header>
      <div class="ceo-toolbar">
        <input type="search" class="ceo-search" id="ceo-search" placeholder="Buscar alertas, riesgos, recomendaciones…" value="${this._search}">
        <div class="ceo-tabs" id="ceo-tabs">${this._tabsHTML()}</div>
        <button type="button" class="ceo-btn ceo-btn-primary" id="ceo-refresh"><span class="ceo-spin" style="display:none"></span> Actualizar análisis IA</button>
      </div>
      <div class="ceo-body" id="ceo-body">${this._panelHTML()}</div>
    </div>`;

    this._bind();
    this._renderCharts();
    if (typeof lucide !== 'undefined') lucide.createIcons();
  },

  _tabs() {
    return [
      { id: 'dashboard', label: 'Dashboard' },
      { id: 'consejo', label: 'Consejo Directivo' },
      { id: 'ceo', label: 'CEO Virtual' },
      { id: 'cfo', label: 'CFO' },
      { id: 'alertas', label: 'Alertas' },
      { id: 'riesgos', label: 'Riesgos' },
      { id: 'sim', label: 'Simulaciones' },
      { id: 'mercado', label: 'Mercado' },
      { id: 'recs', label: 'Recomendaciones' },
      { id: 'auditoria', label: 'Auditoría' }
    ];
  },

  _tabsHTML() {
    return this._tabs().map(t =>
      `<button type="button" class="ceo-tab ${this._tab === t.id ? 'active' : ''}" data-ceo-tab="${t.id}">${t.label}</button>`
    ).join('');
  },

  _panelHTML() {
    const a = this._analysis;
    const panels = {
      dashboard: () => this._dashPanel(a),
      consejo: () => this._consejoPanel(a),
      ceo: () => this._ceoPanel(a),
      cfo: () => this._cfoPanel(a),
      alertas: () => this._alertasPanel(a),
      riesgos: () => this._riesgosPanel(a),
      sim: () => this._simPanel(a),
      mercado: () => this._mercadoPanel(a),
      recs: () => this._recsPanel(a),
      auditoria: () => this._auditPanel()
    };
    return `<div class="ceo-panel">${(panels[this._tab] || panels.dashboard)()}</div>`;
  },

  _explainer(ex) {
    if (!ex) return '';
    return `<details class="ceo-explainer"><summary>¿Por qué esta conclusión? · Confianza ${ex.confianza || '—'}%</summary>
      <p><strong>Por qué:</strong> ${ex.porque || '—'}</p>
      <p><strong>Datos:</strong> ${(ex.datos || []).join(', ')}</p>
      <p><strong>Variables:</strong> ${(ex.variables || []).join(' · ') || ex.variables || '—'}</p>
      <p><strong>Riesgos:</strong> ${ex.riesgos || '—'}</p>
    </details>`;
  },

  _dashPanel(a) {
    const g = a.global;
    return `
      <section class="ceo-status-card ceo-panel">
        <div class="ceo-sem-big">${g.icono}</div>
        <div>
          <h2 class="ceo-sem-label">Estado General: ${g.etiqueta}</h2>
          <p>${g.justificacion}</p>
          <p style="font-size:0.8rem;color:var(--ceo-muted);margin-top:8px"><strong>Variables:</strong> ${g.variables.join(' · ') || '—'}</p>
          <div class="ceo-conf-bar"><div class="ceo-conf-fill" style="width:${g.confianza}%"></div></div>
          <span style="font-size:0.72rem;color:var(--ceo-muted)">Nivel de confianza: ${g.confianza}%</span>
          ${this._explainer(g.explicabilidad)}
        </div>
      </section>
      <div class="ceo-grid-2">
        <div class="ceo-card">
          <h3>Resumen ejecutivo automático</h3>
          <p>${a.resumenEjecutivo}</p>
          <p style="font-size:0.75rem;color:var(--ceo-muted);margin-top:10px">Último análisis: ${a.ultimoAnalisis ? new Date(a.ultimoAnalisis).toLocaleString('es-MX') : '—'}</p>
        </div>
        <div class="ceo-card">
          <h3>Riesgos detectados</h3>
          <ul class="ceo-list">${(g.riesgosDetectados.length ? g.riesgosDetectados : ['Sin riesgos críticos']).map(r => `<li>${r}</li>`).join('')}</ul>
          <h3 style="margin-top:14px">Oportunidades</h3>
          <ul class="ceo-list">${g.oportunidades.map(o => `<li>${o}</li>`).join('')}</ul>
        </div>
      </div>
      <div class="ceo-card" style="margin-top:16px">
        <h3>Proyección rápida (simulación actual)</h3>
        <div class="ceo-grid-3">
          <div><span style="color:var(--ceo-muted);font-size:0.75rem">Ingresos simulados</span><br><strong style="font-size:1.2rem">${a.simulacion.ingresos}</strong></div>
          <div><span style="color:var(--ceo-muted);font-size:0.75rem">Utilidad simulada</span><br><strong style="font-size:1.2rem">${a.simulacion.utilidad}</strong></div>
          <div><span style="color:var(--ceo-muted);font-size:0.75rem">Margen</span><br><strong style="font-size:1.2rem">${a.simulacion.margen}</strong></div>
        </div>
        <div class="ceo-chart-box"><canvas id="ceo-chart-dash"></canvas></div>
      </div>`;
  },

  _consejoPanel(a) {
    return `<div class="ceo-grid-3 ceo-stagger">${a.consejo.map(c => `
      <div class="ceo-card ceo-card-role ceo-rol-${c.rol}">
        <h3>${c.titulo}</h3>
        <h4>${c.diagnostico}</h4>
        <p style="font-size:0.78rem;color:var(--ceo-muted)"><strong>Hallazgos</strong></p>
        <ul class="ceo-list">${(c.hallazgos || []).map(h => `<li>${h}</li>`).join('')}</ul>
        ${(c.problemas || []).length ? `<p style="font-size:0.78rem;margin-top:8px"><strong>Problemas</strong></p><ul class="ceo-list">${c.problemas.map(p => `<li>${p}</li>`).join('')}</ul>` : ''}
        <p style="font-size:0.78rem;margin-top:8px"><strong>Oportunidades</strong></p>
        <ul class="ceo-list">${(c.oportunidades || []).map(o => `<li>${o}</li>`).join('')}</ul>
        <p style="font-size:0.78rem;margin-top:8px"><strong>Recomendaciones</strong></p>
        <ul class="ceo-list">${(c.recomendaciones || []).map(r => `<li><span class="ceo-tag ceo-tag-${r.plazo || 'corto'}">${r.plazo || 'corto'}</span> ${r.texto}</li>`).join('')}</ul>
        ${this._explainer(c.explicabilidad)}
      </div>`).join('')}</div>`;
  },

  _ceoPanel(a) {
    const f = a.foda;
    const ceo = a.consejo.find(c => c.rol === 'ceo') || {};
    return `
      <div class="ceo-card"><h3>CEO Virtual — Estado General</h3><p>${a.global.justificacion}</p></div>
      <div class="ceo-card" style="margin-top:16px">
        <h3>Análisis FODA automático</h3>
        <div class="ceo-foda">
          <div class="ceo-foda-quad ceo-foda-f"><strong>Fortalezas</strong><ul class="ceo-list">${f.fortalezas.map(x => `<li>${x}</li>`).join('')}</ul></div>
          <div class="ceo-foda-quad ceo-foda-d"><strong>Debilidades</strong><ul class="ceo-list">${f.debilidades.map(x => `<li>${x}</li>`).join('')}</ul></div>
          <div class="ceo-foda-quad ceo-foda-o"><strong>Oportunidades</strong><ul class="ceo-list">${f.oportunidades.map(x => `<li>${x}</li>`).join('')}</ul></div>
          <div class="ceo-foda-quad ceo-foda-a"><strong>Amenazas</strong><ul class="ceo-list">${f.amenazas.map(x => `<li>${x}</li>`).join('')}</ul></div>
        </div>
      </div>
      <div class="ceo-card" style="margin-top:16px">
        <h3>Recomendaciones por horizonte</h3>
        ${['corto', 'mediano', 'largo'].map(plazo => {
          const recs = (ceo.recomendaciones || []).filter(r => r.plazo === plazo);
          return `<p><span class="ceo-tag ceo-tag-${plazo}">${plazo} plazo</span></p><ul class="ceo-list">${recs.length ? recs.map(r => `<li>${r.texto} — ${r.justificacion || 'Basado en análisis ERP'}</li>`).join('') : '<li>Sin acciones pendientes en este horizonte</li>'}</ul>`;
        }).join('')}
      </div>`;
  },

  _cfoPanel(a) {
    const cfo = a.consejo.find(c => c.rol === 'cfo') || {};
    const esc = cfo.escenarios || {};
    return `
      <div class="ceo-card"><h3>CFO Virtual — Estado Financiero IA</h3>
        <ul class="ceo-list">${(cfo.hallazgos || []).map(h => `<li>${h}</li>`).join('')}</ul>
        ${this._explainer(cfo.explicabilidad)}
      </div>
      <div class="ceo-grid-3" style="margin-top:16px">
        ${Object.entries(esc).map(([k, v]) => `
          <div class="ceo-card"><h4>${k.charAt(0).toUpperCase() + k.slice(1)}</h4>
            <p style="font-size:1.5rem;font-weight:700;color:var(--ceo-green)">${v.utilidad}</p>
            <p style="font-size:0.8rem;color:var(--ceo-muted)">${v.descripcion}</p>
          </div>`).join('')}
      </div>
      <div class="ceo-card" style="margin-top:16px"><h3>Recomendaciones financieras</h3>
        <ul class="ceo-list">${(cfo.recomendaciones || []).map(r => `<li>${r.texto}</li>`).join('')}</ul>
      </div>`;
  },

  _alertasPanel(a) {
    let items = a.alertas;
    const q = this._search.toLowerCase();
    if (q) items = items.filter(x => (x.titulo + x.modulo).toLowerCase().includes(q));
    return `
      <div class="ceo-card">
        <h3>Centro de alertas</h3>
        <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">
          <button type="button" class="ceo-btn" data-alert-filter="todas">Todas</button>
          <button type="button" class="ceo-btn" data-alert-filter="critica">Críticas</button>
          <button type="button" class="ceo-btn" data-alert-filter="importante">Importantes</button>
          <button type="button" class="ceo-btn" data-alert-filter="preventiva">Preventivas</button>
        </div>
        ${items.map(al => `
          <div class="ceo-alert-row" data-alert-id="${al.id}">
            <span class="ceo-tag ceo-tag-${al.tipo}">${al.tipo}</span>
            <div style="flex:1"><strong>${al.titulo}</strong><br><span style="font-size:0.72rem;color:var(--ceo-muted)">${al.modulo}</span></div>
            <button type="button" class="ceo-btn" data-alert-review="${al.id}">Revisar</button>
            <button type="button" class="ceo-btn" data-alert-dismiss="${al.id}">Descartar</button>
          </div>`).join('')}
      </div>`;
  },

  _riesgosPanel(a) {
    return `
      <div class="ceo-card"><h3>Mapa de riesgos interactivo</h3>
        <div class="ceo-risk-matrix ceo-stagger">${a.riesgos.map(r => `
          <div class="ceo-risk-cell" style="background:rgba(${r.impacto > 70 ? '239,68,68' : '59,130,246'},0.08)">
            <span class="ceo-tag">${r.categoria}</span>
            <h4 style="margin:8px 0 4px">${r.titulo}</h4>
            <p style="font-size:0.72rem;color:var(--ceo-muted)">Prob: ${r.probabilidad}% · Impacto: ${r.impacto}%</p>
            <p style="font-size:0.72rem">Mitigación: ${r.mitigacion}</p>
          </div>`).join('')}
        </div>
      </div>
      <div class="ceo-chart-box" style="margin-top:16px"><canvas id="ceo-chart-risk"></canvas></div>`;
  },

  _simPanel(a) {
    const sim = CeoEeaData.getSimulacion();
    const sliders = [
      { key: 'ventas', label: 'Ventas', min: 50, max: 150 },
      { key: 'precios', label: 'Precios', min: 80, max: 130 },
      { key: 'inflacion', label: 'Inflación %', min: 0, max: 15 },
      { key: 'tipoCambio', label: 'Tipo de cambio', min: 85, max: 120 },
      { key: 'costos', label: 'Costos', min: 70, max: 130 },
      { key: 'nomina', label: 'Nómina', min: 80, max: 120 },
      { key: 'inversiones', label: 'Inversiones', min: 50, max: 150 },
      { key: 'tasas', label: 'Tasas de interés', min: 80, max: 130 }
    ];
    return `
      <div class="ceo-grid-2">
        <div class="ceo-card"><h3>Panel de simulaciones</h3>
          ${sliders.map(s => `
            <div class="ceo-slider-row">
              <label><span>${s.label}</span><span id="ceo-sim-val-${s.key}">${sim[s.key]}%</span></label>
              <input type="range" id="ceo-sim-${s.key}" min="${s.min}" max="${s.max}" step="1" value="${sim[s.key]}" data-sim="${s.key}">
            </div>`).join('')}
        </div>
        <div class="ceo-card">
          <h3>Resultado en tiempo real</h3>
          <div id="ceo-sim-result">
            <p>Ingresos: <strong>${a.simulacion.ingresos}</strong></p>
            <p>Utilidad: <strong>${a.simulacion.utilidad}</strong></p>
            <p>Margen: <strong>${a.simulacion.margen}</strong></p>
            <ul class="ceo-list">${a.simulacion.recomendaciones.map(r => `<li>${r}</li>`).join('')}</ul>
          </div>
          <div class="ceo-chart-box"><canvas id="ceo-chart-sim"></canvas></div>
          ${this._explainer(a.simulacion.explicabilidad)}
        </div>
      </div>`;
  },

  _mercadoPanel(a) {
    return `<div class="ceo-card"><h3>Análisis de mercado</h3>
      <table class="ceo-table"><thead><tr><th>Tema</th><th>Sector</th><th>Impacto</th><th>Prob.</th><th>Horizonte</th><th>Justificación</th></tr></thead>
      <tbody>${a.mercado.map(m => `<tr>
        <td>${m.tema}</td><td>${m.sector}</td><td>${m.impacto}</td><td>${m.probabilidad}%</td><td>${m.horizonte}</td><td style="color:var(--ceo-muted)">${m.justificacion}</td>
      </tr>`).join('')}</tbody></table>
      <p style="font-size:0.68rem;color:var(--ceo-muted);margin-top:12px">Fuentes: indicadores económicos, tendencias sectoriales y análisis IA. Verifique con fuentes oficiales antes de decisiones críticas.</p>
    </div>`;
  },

  _recsPanel(a) {
    const groups = { corto: '0-90 días', mediano: '3-12 meses', largo: '1-5 años' };
    return Object.entries(groups).map(([plazo, label]) => {
      const recs = a.recomendaciones.filter(r => r.plazo === plazo);
      return `<div class="ceo-card" style="margin-bottom:16px"><h3><span class="ceo-tag ceo-tag-${plazo}">${label}</span></h3>
        ${recs.map(r => `<div style="padding:12px 0;border-bottom:1px solid var(--ceo-border)">
          <strong>${r.descripcion}</strong>
          <p style="font-size:0.78rem;color:var(--ceo-muted);margin:6px 0">${r.justificacion}</p>
          <span style="font-size:0.68rem">Beneficio: ${r.beneficio} · Costo: ${r.costo} · Riesgo: ${r.riesgo} · Éxito: ${r.probabilidad}% · ${r.indicadores?.join(', ')}</span>
        </div>`).join('') || '<p style="color:var(--ceo-muted)">Sin recomendaciones en este horizonte.</p>'}
      </div>`;
    }).join('');
  },

  _auditPanel() {
    const rows = CeoEeaData.get().auditoria.slice(0, 40);
    return `<div class="ceo-card"><h3>Auditoría CEO EEA</h3>
      <table class="ceo-table"><thead><tr><th>Fecha</th><th>Usuario</th><th>Acción</th><th>Detalle</th></tr></thead>
      <tbody>${rows.length ? rows.map(r => `<tr>
        <td>${new Date(r.ts).toLocaleString('es-MX')}</td><td>${r.usuario}</td><td>${r.accion}</td><td>${r.alertaId || r.detalle || '—'}</td>
      </tr>`).join('') : '<tr><td colspan="4">Sin registros — las acciones se auditan automáticamente.</td></tr>'}
      </tbody></table></div>`;
  },

  _bind() {
    const root = document.querySelector('.ceo-module');
    if (!root) return;

    root.querySelectorAll('[data-ceo-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._tab = btn.dataset.ceoTab;
        CeoEeaData.setPreferencia('tab', this._tab);
        this._destroyCharts();
        root.querySelector('#ceo-body').innerHTML = this._panelHTML();
        this._bindPanel();
        this._renderCharts();
      });
    });

    root.querySelector('#ceo-search')?.addEventListener('input', e => {
      this._search = e.target.value;
      if (this._tab === 'alertas' || this._tab === 'recs') {
        root.querySelector('#ceo-body').innerHTML = this._panelHTML();
        this._bindPanel();
      }
    });

    root.querySelector('#ceo-refresh')?.addEventListener('click', () => this._refresh());

    this._bindPanel();

    window.addEventListener('ai-executive:complete', this._onAIComplete = () => {
      this._analysis = CeoEeaEngine.buildAnalysis(CeoEeaData.getSimulacion());
      if (document.querySelector('.ceo-module')) {
        document.getElementById('ceo-body').innerHTML = this._panelHTML();
        this._bindPanel();
        this._renderCharts();
      }
    });
  },

  _bindPanel() {
    document.querySelectorAll('[data-sim]').forEach(sl => {
      sl.addEventListener('input', () => {
        const key = sl.dataset.sim;
        CeoEeaData.setSimulacion(key, parseFloat(sl.value));
        document.getElementById('ceo-sim-val-' + key).textContent = sl.value + (key === 'inflacion' ? '%' : '%');
        this._updateSimLive();
      });
    });
    document.querySelectorAll('[data-alert-dismiss]').forEach(btn => {
      btn.addEventListener('click', () => {
        CeoEeaData.descartarAlerta(btn.dataset.alertDismiss);
        CeoEeaData.addAuditoria({ accion: 'alerta_descartada', alertaId: btn.dataset.alertDismiss });
        this._analysis = CeoEeaEngine.buildAnalysis(CeoEeaData.getSimulacion());
        document.getElementById('ceo-body').innerHTML = this._panelHTML();
        this._bindPanel();
      });
    });
    document.querySelectorAll('[data-alert-review]').forEach(btn => {
      btn.addEventListener('click', () => {
        CeoEeaData.revisarAlerta(btn.dataset.alertReview);
        Notifications?.toast?.('Alerta marcada como revisada');
        btn.closest('.ceo-alert-row')?.style && (btn.closest('.ceo-alert-row').style.opacity = '0.5');
      });
    });
  },

  _updateSimLive() {
    const sim = CeoEeaEngine.runSimulation(CeoEeaData.getSimulacion());
    const box = document.getElementById('ceo-sim-result');
    if (box) {
      box.innerHTML = `<p>Ingresos: <strong>${sim.ingresos}</strong></p><p>Utilidad: <strong>${sim.utilidad}</strong></p><p>Margen: <strong>${sim.margen}</strong></p>
        <ul class="ceo-list">${sim.recomendaciones.map(r => `<li>${r}</li>`).join('')}</ul>`;
    }
    this._analysis.simulacion = sim;
    this._renderCharts();
    CeoEeaData.addAuditoria({ accion: 'simulacion', detalle: JSON.stringify(CeoEeaData.getSimulacion()) });
  },

  async _refresh() {
    const btn = document.getElementById('ceo-refresh');
    if (btn) { btn.classList.add('loading'); btn.querySelector('.ceo-spin').style.display = 'inline-block'; btn.disabled = true; }
    try {
      this._analysis = await CeoEeaEngine.refreshWithAI();
      CeoEeaData.addAuditoria({ accion: 'analisis_ia', detalle: 'Comité Ejecutivo + CEO EEA' });
      Notifications?.toast?.('CEO EEA — análisis actualizado');
      document.getElementById('ceo-body').innerHTML = this._panelHTML();
      this._bindPanel();
      this._renderCharts();
    } catch (_) {
      Notifications?.toast?.('Análisis local aplicado — API no disponible');
    } finally {
      if (btn) { btn.classList.remove('loading'); btn.querySelector('.ceo-spin').style.display = 'none'; btn.disabled = false; }
    }
  },

  _destroyCharts() {
    this._charts.forEach(c => c.destroy?.());
    this._charts = [];
  },

  _renderCharts() {
    if (!window.Chart) return;
    this._destroyCharts();
    const sim = this._analysis?.simulacion;
    const chartOpts = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#8b93a7' } } },
      scales: {
        x: { ticks: { color: '#8b93a7' }, grid: { color: 'rgba(42,48,64,0.5)' } },
        y: { ticks: { color: '#8b93a7' }, grid: { color: 'rgba(42,48,64,0.5)' } }
      }
    };

    const dash = document.getElementById('ceo-chart-dash');
    if (dash && sim?.chart) {
      this._charts.push(new Chart(dash.getContext('2d'), {
        type: 'bar',
        data: {
          labels: sim.chart.labels,
          datasets: [
            { label: 'Ingresos', data: sim.chart.ingresos, backgroundColor: 'rgba(59,130,246,0.6)' },
            { label: 'Utilidad', data: sim.chart.utilidad, backgroundColor: 'rgba(34,197,94,0.6)' }
          ]
        },
        options: chartOpts
      }));
    }

    const simCv = document.getElementById('ceo-chart-sim');
    if (simCv && sim?.chart) {
      this._charts.push(new Chart(simCv.getContext('2d'), {
        type: 'line',
        data: {
          labels: sim.chart.labels,
          datasets: [{ label: 'Utilidad proyectada', data: sim.chart.utilidad, borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.1)', tension: 0.35, fill: true }]
        },
        options: chartOpts
      }));
    }

    const riskCv = document.getElementById('ceo-chart-risk');
    if (riskCv && this._analysis?.riesgos) {
      this._charts.push(new Chart(riskCv.getContext('2d'), {
        type: 'bubble',
        data: {
          datasets: [{
            label: 'Riesgos',
            data: this._analysis.riesgos.map(r => ({ x: r.probabilidad, y: r.impacto, r: 8 + r.impacto / 10 })),
            backgroundColor: 'rgba(249,115,22,0.5)'
          }]
        },
        options: { ...chartOpts, scales: { x: { title: { display: true, text: 'Probabilidad', color: '#8b93a7' } }, y: { title: { display: true, text: 'Impacto', color: '#8b93a7' } } } }
      }));
    }
  }
};

window.CeoEeaModule = CeoEeaModule;