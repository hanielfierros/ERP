/* KPI Module — Panel de control interactivo */
const KpiModule = {
  filters: { type: 'all', area: 'all', status: 'all', search: '' },
  view: 'dashboard',
  selectedReport: 'leading',
  collapsedAreas: new Set(),

  render() {
    const area = document.getElementById('content-area');
    if (!area) return;
    const sakura = window.App?.sakuraData || window.SakuraData?.data;
    KpiData.init(sakura);
    const kpis = KpiData.getKpis(this.filters);
    const summary = KpiData.getSummary(kpis);
    const areas = KpiData.getAreas().filter(a => a.id !== 'direccion' || this.filters.type !== 'quantitative');

    area.innerHTML = `
      <div class="kpi-module">
        <div class="kpi-module-header">
          <div>
            <h1>🎯 Centro de KPIs</h1>
            <p>EBEN EZER AVIATION — Sakura Nikkei Sushi | Panel de indicadores cuantitativos y cualitativos</p>
          </div>
          <div class="kpi-legend">
            <span><i class="kpi-dot green"></i> Óptimo — dentro de meta</span>
            <span><i class="kpi-dot yellow"></i> Atención — requiere seguimiento</span>
            <span><i class="kpi-dot red"></i> Crítico — acción inmediata</span>
          </div>
        </div>

        <div class="kpi-control-panel">
          <div class="kpi-control-title">Panel de control</div>
          <div class="kpi-control-grid">
            <div class="kpi-control-group">
              <label>Tipo de KPI</label>
              <select id="kpi-filter-type">
                <option value="all">Todos</option>
                <option value="quantitative">Cuantitativos</option>
                <option value="qualitative">Cualitativos</option>
              </select>
            </div>
            <div class="kpi-control-group">
              <label>Área</label>
              <select id="kpi-filter-area">
                <option value="all">Todas las áreas</option>
                ${KpiData.getAreas().map(a => `<option value="${a.id}">${a.icon} ${a.label}</option>`).join('')}
              </select>
            </div>
            <div class="kpi-control-group">
              <label>Estado (semáforo)</label>
              <select id="kpi-filter-status">
                <option value="all">Todos</option>
                <option value="green">Verde — Óptimo</option>
                <option value="yellow">Amarillo — Atención</option>
                <option value="red">Rojo — Crítico</option>
              </select>
            </div>
            <div class="kpi-control-group">
              <label>Buscar KPI</label>
              <input type="search" id="kpi-filter-search" placeholder="Nombre, área, categoría…">
            </div>
          </div>
        </div>

        <div class="kpi-view-tabs">
          <button class="kpi-view-tab ${this.view === 'dashboard' ? 'active' : ''}" data-view="dashboard">📊 Indicadores</button>
          <button class="kpi-view-tab ${this.view === 'reports' ? 'active' : ''}" data-view="reports">📄 Reportes KPI</button>
        </div>

        <div class="kpi-dashboard-panel ${this.view !== 'dashboard' ? 'hidden' : ''}" id="kpi-dashboard-panel">
          <div class="kpi-summary-row">
            <div class="kpi-summary-card blue"><div class="ks-value">${summary.total}</div><div class="ks-label">KPIs visibles</div></div>
            <div class="kpi-summary-card green"><div class="ks-value">${summary.green}</div><div class="ks-label">Óptimos</div></div>
            <div class="kpi-summary-card yellow"><div class="ks-value">${summary.yellow}</div><div class="ks-label">Atención</div></div>
            <div class="kpi-summary-card red"><div class="ks-value">${summary.red}</div><div class="ks-label">Críticos</div></div>
            <div class="kpi-summary-card blue"><div class="ks-value">${summary.quantitative}</div><div class="ks-label">Cuantitativos</div></div>
            <div class="kpi-summary-card blue"><div class="ks-value">${summary.qualitative}</div><div class="ks-label">Cualitativos</div></div>
          </div>
          <div id="kpi-sections-container">${this.renderSections(kpis, areas)}</div>
        </div>

        <div class="kpi-reports-panel ${this.view === 'reports' ? 'active' : ''}" id="kpi-reports-panel">
          ${this.renderReportsPanel()}
        </div>
      </div>`;

    this.bindEvents(area);
  },

  renderSections(kpis, areas) {
    if (!kpis.length) return '<p style="padding:20px;color:var(--text-secondary)">No hay KPIs con los filtros seleccionados.</p>';

    const grouped = {};
    kpis.forEach(k => {
      if (!grouped[k.area]) grouped[k.area] = [];
      grouped[k.area].push(k);
    });

    const areaOrder = this.filters.area !== 'all'
      ? [this.filters.area]
      : areas.map(a => a.id).filter(id => grouped[id]);

    return areaOrder.map(areaId => {
      const areaMeta = KpiData.getAreas().find(a => a.id === areaId);
      const items = grouped[areaId] || [];
      const collapsed = this.collapsedAreas.has(areaId);
      const counts = { green: 0, yellow: 0, red: 0 };
      items.forEach(k => counts[k.status]++);

      return `
        <div class="kpi-area-section ${collapsed ? 'collapsed' : ''}" data-area="${areaId}">
          <div class="kpi-area-header" data-toggle-area="${areaId}">
            <span style="font-size:20px">${areaMeta?.icon || '📋'}</span>
            <h3>${areaMeta?.label || areaId}</h3>
            <span class="kpi-area-badge">${items.length} KPIs</span>
            <span class="kpi-area-badge"><i class="kpi-dot green"></i>${counts.green}</span>
            <span class="kpi-area-badge"><i class="kpi-dot yellow"></i>${counts.yellow}</span>
            <span class="kpi-area-badge"><i class="kpi-dot red"></i>${counts.red}</span>
            <span class="kpi-area-chevron">▼</span>
          </div>
          <div class="kpi-cards-grid">
            ${items.map(k => this.renderCard(k)).join('')}
          </div>
        </div>`;
    }).join('');
  },

  renderCard(k) {
    const typeLabel = k.type === 'quantitative' ? 'Cuantitativo' : 'Cualitativo';
    const trendIcon = k.trend >= 0 ? '▲' : '▼';
    const trendClass = k.trend >= 0 ? 'up' : 'down';
    const targetStr = k.type === 'qualitative' ? 'Meta 4.5/5' : `Meta: ${KpiData.formatValue({ ...k, value: k.target })}`;

    return `
      <div class="kpi-card status-${k.status}" data-kpi-id="${k.id}" role="button" tabindex="0">
        <div class="kpi-card-top">
          <div class="kpi-card-name">${k.name}</div>
          <div class="kpi-status-ring ${k.status}" title="${KpiData.getStatusLabel(k.status)}">${KpiData.getStatusLabel(k.status).charAt(0)}</div>
        </div>
        <div class="kpi-card-value">${KpiData.formatValue(k)}</div>
        <div class="kpi-card-meta">
          <span>${typeLabel} · ${k.subcategory}</span>
          <span class="kpi-card-trend ${trendClass}">${trendIcon} ${Math.abs(k.trend)}%</span>
        </div>
        <div class="kpi-card-sub">${targetStr}</div>
      </div>`;
  },

  renderReportsPanel() {
    const types = Object.entries(KpiData.reportDefinitions);
    const report = KpiData.getReportData(this.selectedReport);

    return `
      <div class="kpi-report-types">
        ${types.map(([key, def]) => `
          <div class="kpi-report-type-card ${this.selectedReport === key ? 'selected' : ''}" data-report-type="${key}">
            <h4>${def.title}</h4>
            <p>${def.subtitle}</p>
          </div>
        `).join('')}
      </div>
      <div class="kpi-report-preview" id="kpi-report-preview">
        ${report ? this.renderReportDocument(report) : ''}
      </div>`;
  },

  renderReportDocument(report) {
    return `
      <div class="kpi-report-doc-header">
        <h2>${report.title}</h2>
        <div class="kpi-report-doc-meta">
          <strong>${report.erp}</strong><br>
          Empresa: ${report.company} · Sucursal: ${report.branch}<br>
          Generado: ${report.generatedAt}<br>
          Periodo: Jun 2026 · Ejercicio fiscal 2026
        </div>
      </div>
      <p style="font-size:12px;color:var(--text-secondary);margin-bottom:12px">${report.subtitle}</p>
      <div class="kpi-summary-row" style="margin-bottom:16px">
        <div class="kpi-summary-card green"><div class="ks-value">${report.summary.green}</div><div class="ks-label">Óptimos</div></div>
        <div class="kpi-summary-card yellow"><div class="ks-value">${report.summary.yellow}</div><div class="ks-label">Atención</div></div>
        <div class="kpi-summary-card red"><div class="ks-value">${report.summary.red}</div><div class="ks-label">Críticos</div></div>
        <div class="kpi-summary-card blue"><div class="ks-value">${report.kpis.length}</div><div class="ks-label">KPIs en reporte</div></div>
      </div>
      <h4 style="font-size:13px;font-weight:600;margin-bottom:8px">Reportes incluidos</h4>
      <table class="kpi-report-table">
        <thead><tr><th>Reporte</th><th>Resultado</th><th>Estado</th><th>Detalle</th></tr></thead>
        <tbody>
          ${report.reportItems.map(r => `
            <tr>
              <td>${r.title}</td>
              <td><strong>${r.value}</strong></td>
              <td><span class="kpi-dot ${r.status}"></span> ${KpiData.getStatusLabel(r.status)}</td>
              <td>${r.detail}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <h4 style="font-size:13px;font-weight:600;margin:16px 0 8px">KPIs relacionados (${report.kpis.length})</h4>
      <table class="kpi-report-table">
        <thead><tr><th>KPI</th><th>Área</th><th>Valor</th><th>Estado</th></tr></thead>
        <tbody>
          ${report.kpis.slice(0, 25).map(k => `
            <tr>
              <td>${k.name}</td>
              <td>${k.areaLabel}</td>
              <td>${KpiData.formatValue(k)}</td>
              <td><span class="kpi-dot ${k.status}"></span> ${KpiData.getStatusLabel(k.status)}</td>
            </tr>
          `).join('')}
          ${report.kpis.length > 25 ? `<tr><td colspan="4" style="color:var(--text-tertiary)">… y ${report.kpis.length - 25} indicadores adicionales</td></tr>` : ''}
        </tbody>
      </table>
      <div class="kpi-report-actions">
        <button class="btn btn-primary" id="kpi-btn-print">🖨️ Imprimir / PDF</button>
        <button class="btn" id="kpi-btn-export">📥 Exportar JSON</button>
        <button class="btn" onclick="Notifications.toast('Reporte enviado por correo (simulado)')">📧 Enviar</button>
      </div>`;
  },

  bindEvents(root) {
    const setFilter = (key, val) => { this.filters[key] = val; this.render(); };

    root.querySelector('#kpi-filter-type')?.addEventListener('change', e => setFilter('type', e.target.value));
    root.querySelector('#kpi-filter-area')?.addEventListener('change', e => setFilter('area', e.target.value));
    root.querySelector('#kpi-filter-status')?.addEventListener('change', e => setFilter('status', e.target.value));

    let searchTimer;
    root.querySelector('#kpi-filter-search')?.addEventListener('input', e => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => setFilter('search', e.target.value), 280);
    });

    if (this.filters.search) {
      const si = root.querySelector('#kpi-filter-search');
      if (si) si.value = this.filters.search;
    }
    ['type', 'area', 'status'].forEach(k => {
      const el = root.querySelector(`#kpi-filter-${k}`);
      if (el) el.value = this.filters[k];
    });

    root.querySelectorAll('.kpi-view-tab').forEach(tab => {
      tab.addEventListener('click', () => { this.view = tab.dataset.view; this.render(); });
    });

    root.querySelectorAll('[data-toggle-area]').forEach(h => {
      h.addEventListener('click', () => {
        const id = h.dataset.toggleArea;
        if (this.collapsedAreas.has(id)) this.collapsedAreas.delete(id);
        else this.collapsedAreas.add(id);
        const section = root.querySelector(`[data-area="${id}"]`);
        section?.classList.toggle('collapsed');
      });
    });

    root.querySelectorAll('.kpi-card').forEach(card => {
      const open = () => this.showDetail(card.dataset.kpiId);
      card.addEventListener('click', open);
      card.addEventListener('keydown', e => { if (e.key === 'Enter') open(); });
    });

    root.querySelectorAll('[data-report-type]').forEach(card => {
      card.addEventListener('click', () => {
        this.selectedReport = card.dataset.reportType;
        this.render();
      });
    });

    root.querySelector('#kpi-btn-print')?.addEventListener('click', () => this.printReport());
    root.querySelector('#kpi-btn-export')?.addEventListener('click', () => this.exportReport());
  },

  showDetail(kpiId) {
    const kpi = KpiData.items.find(k => k.id === kpiId);
    if (!kpi) return;

    document.querySelector('.kpi-detail-overlay')?.remove();
    const overlay = document.createElement('div');
    overlay.className = 'kpi-detail-overlay';
    overlay.innerHTML = `
      <div class="kpi-detail-modal" role="dialog">
        <h3>${kpi.name}</h3>
        <div class="kd-area">${kpi.areaLabel} · ${kpi.subcategory} · ${kpi.type === 'quantitative' ? 'Cuantitativo' : 'Cualitativo'}</div>
        <div class="kpi-detail-gauge ${kpi.status}" style="background:${KpiData.getStatusColor(kpi.status)}">${KpiData.formatValue(kpi)}</div>
        <div class="kpi-detail-row"><span>Estado</span><span><i class="kpi-dot ${kpi.status}"></i> ${KpiData.getStatusLabel(kpi.status)}</span></div>
        <div class="kpi-detail-row"><span>Meta objetivo</span><span>${kpi.type === 'qualitative' ? '4.5 / 5' : KpiData.formatValue({ ...kpi, value: kpi.target })}</span></div>
        <div class="kpi-detail-row"><span>Tendencia</span><span class="${kpi.trend >= 0 ? 'kpi-card-trend up' : 'kpi-card-trend down'}">${kpi.trend >= 0 ? '▲' : '▼'} ${Math.abs(kpi.trend)}%</span></div>
        <div class="kpi-detail-row"><span>Descripción</span><span style="max-width:55%;text-align:right">${kpi.description}</span></div>
        <div class="kpi-detail-row"><span>Reportes</span><span>${(kpi.reports || []).map(r => KpiData.reportDefinitions[r]?.title.split('(')[0].trim()).join(', ')}</span></div>
        <button class="kpi-detail-close">Cerrar</button>
      </div>`;

    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    overlay.querySelector('.kpi-detail-close')?.addEventListener('click', () => overlay.remove());
    document.body.appendChild(overlay);
  },

  printReport() {
    const report = KpiData.getReportData(this.selectedReport);
    if (!report) return;
    const win = window.open('', '_blank');
    win.document.write(`<!DOCTYPE html><html><head><title>${report.title}</title>
      <style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:40px;color:#1D1D1F}
      h1{font-size:22px;border-bottom:2px solid #007AFF;padding-bottom:12px}
      .meta{font-size:12px;color:#6E6E73;margin:12px 0 24px;line-height:1.6}
      table{width:100%;border-collapse:collapse;font-size:11px;margin-top:12px}
      th,td{padding:8px;border-bottom:1px solid #E5E5EA;text-align:left}
      th{background:#F5F5F7;font-weight:600}
      .dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:4px}
      .green{background:#34C759}.yellow{background:#FFCC00}.red{background:#FF3B30}</style></head><body>
      <h1>${report.title}</h1>
      <div class="meta"><strong>${report.erp}</strong><br>Empresa: ${report.company} · ${report.branch}<br>Generado: ${report.generatedAt}<br>${report.subtitle}</div>
      <table><thead><tr><th>Reporte</th><th>Resultado</th><th>Estado</th></tr></thead><tbody>
      ${report.reportItems.map(r => `<tr><td>${r.title}</td><td>${r.value}</td><td><span class="dot ${r.status}"></span>${KpiData.getStatusLabel(r.status)}</td></tr>`).join('')}
      </tbody></table>
      <h3 style="margin-top:24px;font-size:14px">KPIs relacionados</h3>
      <table><thead><tr><th>KPI</th><th>Área</th><th>Valor</th><th>Estado</th></tr></thead><tbody>
      ${report.kpis.map(k => `<tr><td>${k.name}</td><td>${k.areaLabel}</td><td>${KpiData.formatValue(k)}</td><td><span class="dot ${k.status}"></span>${KpiData.getStatusLabel(k.status)}</td></tr>`).join('')}
      </tbody></table></body></html>`);
    win.document.close();
    win.print();
    Notifications.toast('Reporte listo para imprimir');
  },

  exportReport() {
    const report = KpiData.getReportData(this.selectedReport);
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `KPI-Reporte-${this.selectedReport}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    Notifications.toast('Reporte exportado');
  }
};

window.KpiModule = KpiModule;