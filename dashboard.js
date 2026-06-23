/* Dashboard Ejecutivo */
const Dashboard = {
  _empresa() {
    return window.ERPData?.empresa || MockData.empresa || {};
  },

  _dash() {
    const core = window.DataCore?.get?.() || window.ERPData || {};
    const d = core.dashboard || {};
    return {
      resumenes: Object.keys(d.resumenes || {}).length ? d.resumenes : (MockData.resumenes || {}),
      kpisEjecutivos: (d.kpisEjecutivos && d.kpisEjecutivos.length) ? d.kpisEjecutivos : (MockData.kpisEjecutivos || []),
      okrs: (d.okrs && d.okrs.length) ? d.okrs : (MockData.okrs || []),
      pipelineStages: (d.pipelineStages && d.pipelineStages.length) ? d.pipelineStages : (MockData.pipelineStages || []),
      ticker: d.ticker || MockData.ticker || [],
      notificaciones: d.notificaciones || MockData.notificaciones || [],
      alertas: d.alertas || MockData.alertas || []
    };
  },

  _resumenCardConfigs() {
    const fmt = (v, f) => MockData.formatValue(v, f);
    return {
      financiero: {
        icon: '💰', label: 'Resumen Financiero', css: 'financial',
        value: d => fmt(d.ingresos, 'currency'),
        detail: d => `Utilidad: ${fmt(d.utilidad, 'currency')}${d.margen != null ? ` | Margen: ${d.margen}%` : ''}`
      },
      academico: {
        icon: '📚', label: 'Resumen Académico', css: 'operational',
        value: d => d.promedio,
        detail: d => `Asistencia: ${d.asistencia}%`
      },
      escolar: {
        icon: '🏫', label: 'Resumen Escolar', css: 'commercial',
        value: d => fmt(d.matricula, 'number'),
        detail: d => `Morosidad: ${d.morosidad}%`
      },
      operativo: {
        icon: '⚙️', label: 'Resumen Operativo', css: 'operational',
        value: d => `${d.eficiencia}%`,
        detail: d => `OEE: ${d.oee}% | Órdenes: ${d.ordenesActivas ?? '—'}`
      },
      comercial: {
        icon: '📈', label: 'Resumen Comercial', css: 'commercial',
        value: d => fmt(d.pipeline, 'currency'),
        detail: d => `Conversión: ${d.conversion}% | NPS: ${d.nps ?? '—'}`
      },
      rrhh: {
        icon: '👥', label: 'Recursos Humanos', css: 'hr',
        value: d => fmt(d.empleados, 'number'),
        detail: d => `Rotación: ${d.rotacion ?? '—'}% | Satisfacción: ${d.satisfaccion ?? '—'}/5`
      },
      compliance: {
        icon: '🛡️', label: 'Compliance', css: 'compliance',
        value: d => `${d.score}%`,
        detail: d => `${d.cumplidas ?? '—'}/${d.normas ?? '—'} normas cumplidas`
      },
      inventario: {
        icon: '📦', label: 'Inventarios', css: 'operational',
        value: d => fmt(d.valor, 'currency'),
        detail: d => `Precisión: ${d.precision}% | Rotación: ${d.rotacion}`
      },
      compras: {
        icon: '🛒', label: 'Compras', css: 'commercial',
        value: d => fmt(d.pendientes, 'currency'),
        detail: d => `Proveedores: ${d.proveedores} | Cumplimiento: ${d.cumplimiento}%`
      }
    };
  },

  _buildSummaryCards(r) {
    const configs = this._resumenCardConfigs();
    const order = ['financiero', 'academico', 'escolar', 'operativo', 'comercial', 'rrhh', 'compliance', 'inventario', 'compras'];
    return order
      .filter(key => r[key] && configs[key])
      .slice(0, 5)
      .map(key => ({ key, cfg: configs[key], data: r[key] }));
  },

  _buildModuleSummaryConfigs() {
    const fmt = (v, f) => MockData.formatValue(v, f);
    return {
      financiero: { id: 'finanzas', icon: '💰', title: 'Finanzas', status: 'green',
        kpis: d => [{ label: 'Ingresos', value: fmt(d.ingresos, 'currency') }, { label: 'Margen', value: (d.margen ?? '—') + (d.margen != null ? '%' : '') }] },
      academico: { id: 'planeacion', icon: '📚', title: 'Académico', status: 'blue',
        kpis: d => [{ label: 'Promedio', value: d.promedio }, { label: 'Asistencia', value: d.asistencia + '%' }] },
      escolar: { id: 'crm', icon: '🏫', title: 'Escolar', status: 'green',
        kpis: d => [{ label: 'Matrícula', value: fmt(d.matricula, 'number') }, { label: 'Morosidad', value: d.morosidad + '%' }] },
      operativo: { id: 'proyectos', icon: '⚙️', title: 'Operaciones', status: 'blue',
        kpis: d => [{ label: 'Eficiencia', value: d.eficiencia + '%' }, { label: 'Proyectos', value: d.proyectosActivos ?? '—' }] },
      comercial: { id: 'ventas', icon: '🛒', title: 'Ventas', status: 'green',
        kpis: d => [{ label: 'Facturación', value: fmt(d.ventas, 'currency') }, { label: 'NPS', value: d.nps ?? '—' }] },
      compras: { id: 'compras', icon: '📦', title: 'Compras', status: 'yellow',
        kpis: d => [{ label: 'Pendientes', value: fmt(d.pendientes, 'currency') }, { label: 'Proveedores', value: d.proveedores }] },
      inventario: { id: 'inventarios', icon: '🏭', title: 'Inventarios', status: 'orange',
        kpis: d => [{ label: 'Valor', value: fmt(d.valor, 'currency') }, { label: 'Precisión', value: d.precision + '%' }] },
      aduanas: { id: 'aduanas', icon: '🚢', title: 'Aduanas', status: 'green',
        kpis: d => [{ label: 'Pedimentos', value: d.pedimentos }, { label: 'Cumplimiento', value: d.cumplimiento + '%' }] },
      logistica: { id: 'logistica', icon: '🚛', title: 'Logística', status: 'green',
        kpis: d => [{ label: 'On-Time', value: d.onTime + '%' }, { label: 'Entregas', value: d.entregas }] },
      rrhh: { id: 'rrhh', icon: '👥', title: 'RRHH', status: 'blue',
        kpis: d => [{ label: 'Empleados', value: d.empleados }, { label: 'Rotación', value: (d.rotacion ?? '—') + '%' }] },
      calidad: { id: 'calidad', icon: '✅', title: 'Calidad', status: 'green',
        kpis: d => [{ label: 'FPY', value: d.fpy + '%' }, { label: 'NC Abiertas', value: d.ncAbiertas }] },
      mantenimiento: { id: 'mantenimiento', icon: '🔧', title: 'Mantenimiento', status: 'blue',
        kpis: d => [{ label: 'Disponibilidad', value: d.disponibilidad + '%' }, { label: 'Órdenes', value: d.ordenes }] },
      riesgos: { id: 'riesgos', icon: '⚠️', title: 'Riesgos', status: 'orange',
        kpis: d => [{ label: 'Críticos', value: d.criticos }, { label: 'Score', value: d.score }] },
      compliance: { id: 'compliance', icon: '🛡️', title: 'Compliance', status: 'green',
        kpis: d => [{ label: 'Cumplimiento', value: d.score + '%' }, { label: 'Pendientes', value: d.pendientes }] }
    };
  },

  render() {
    const area = document.getElementById('content-area');
    if (!area) return;
    const emp = this._empresa();
    const dash = this._dash();
    const r = dash.resumenes;
    const kpis = dash.kpisEjecutivos;
    const summaryCards = this._buildSummaryCards(r);
    const radialCharts = [
      { key: 'inventario', id: 'chart-inventario', title: '📦 Inventarios', label: 'Precisión Inventario', field: 'precision' },
      { key: 'aduanas', id: 'chart-aduanas', title: '🚢 Aduanas', label: 'Cumplimiento Aduanas', field: 'cumplimiento' },
      { key: 'mantenimiento', id: 'chart-mantenimiento', title: '🔧 Mantenimiento', label: 'Disponibilidad', field: 'disponibilidad' }
    ].filter(c => r[c.key]);

    area.innerHTML = `
      <div class="dashboard-executive animate-fade-in">
        <div class="dashboard-header">
          <div>
            <h1>Dashboard Ejecutivo</h1>
            <p class="dashboard-period">${emp.nombre || 'ERP'} — Periodo: ${emp.periodo || ''} | Sucursal: ${emp.sucursal || ''}</p>
          </div>
          <div class="dashboard-filters">
            <button class="btn btn-sm" onclick="Dashboard.refresh()">Actualizar</button>
            <button class="btn btn-sm btn-primary" onclick="Notifications.toast('Reporte generado')">Exportar</button>
          </div>
        </div>

        <div class="dashboard-summary-row stagger-children">
          ${summaryCards.map(({ cfg, data }) => `
          <div class="summary-card ${cfg.css}">
            <div class="summary-icon">${cfg.icon}</div>
            <div class="summary-label">${cfg.label}</div>
            <div class="summary-value">${cfg.value(data)}</div>
            <div class="summary-detail">${cfg.detail(data)}</div>
          </div>`).join('')}
        </div>

        <div class="kpi-grid stagger-children">
          ${kpis.map(k => `
            <div class="kpi-card status-${k.status}" onclick="Modals.drillDown({id:'${k.id}',label:'${k.label}',value:'${MockData.formatValue(k.value,k.format)}',change:'${k.change}%'})">
              <div class="kpi-label">${k.label}</div>
              <div class="kpi-value">${MockData.formatValue(k.value, k.format)}</div>
              <div class="kpi-change ${k.change >= 0 ? 'up' : 'down'}">${k.change >= 0 ? '▲' : '▼'} ${Math.abs(k.change)}%</div>
              <canvas class="kpi-sparkline" id="spark-${k.id}" width="180" height="30"></canvas>
            </div>
          `).join('')}
        </div>

        <div class="grid-2">
          <div class="dashboard-section">
            <div class="dashboard-section-header"><h3>📊 Ingresos vs Egresos</h3></div>
            <div class="dashboard-section-body"><div class="chart-container"><canvas id="chart-financial"></canvas></div></div>
          </div>
          <div class="dashboard-section">
            <div class="dashboard-section-header"><h3>🔮 Forecast Financiero</h3></div>
            <div class="dashboard-section-body"><div class="chart-container" id="chart-forecast"></div></div>
          </div>
        </div>

        <div class="grid-2">
          <div class="dashboard-section">
            <div class="dashboard-section-header"><h3>🎯 Pipeline Comercial</h3></div>
            <div class="dashboard-section-body">
              <div class="pipeline-stages">
                ${dash.pipelineStages.map(s => `
                  <div class="pipeline-stage">
                    <div class="stage-count">${s.count}</div>
                    <div class="stage-label">${s.label}</div>
                    <div style="font-size:9px;color:var(--text-tertiary);margin-top:2px">${MockData.formatValue(s.value,'currency')}</div>
                  </div>
                `).join('')}
              </div>
              <div class="chart-container sm" style="margin-top:12px"><canvas id="chart-pipeline"></canvas></div>
            </div>
          </div>
          <div class="dashboard-section">
            <div class="dashboard-section-header"><h3>📋 OKRs Corporativos</h3></div>
            <div class="dashboard-section-body">
              ${dash.okrs.map(o => `
                <div class="okr-progress">
                  <div class="okr-header"><span>${o.objetivo}</span><span>${o.progreso}%</span></div>
                  <div class="okr-bar"><div class="okr-fill" style="width:${o.progreso}%"></div></div>
                  <div style="font-size:10px;color:var(--text-tertiary);margin-top:2px">${o.kr}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="dashboard-section">
          <div class="dashboard-section-header"><h3>🏢 Resumen por Módulo</h3></div>
          <div class="dashboard-section-body">
            <div class="dashboard-modules-grid">
              ${this.getModuleSummaries().map(m => `
                <div class="module-summary-card" onclick="Router.navigate('${m.id}')">
                  <div class="msc-header">
                    <span class="msc-title">${m.icon} ${m.title}</span>
                    <span class="msc-status" style="background:var(--tl-${m.status})"></span>
                  </div>
                  <div class="msc-kpis">
                    ${m.kpis.map(k => `<div><div class="msc-kpi-label">${k.label}</div><div class="msc-kpi-value">${k.value}</div></div>`).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        ${radialCharts.length ? `<div class="grid-3">
          ${radialCharts.map(c => `
          <div class="dashboard-section">
            <div class="dashboard-section-header"><h3>${c.title}</h3></div>
            <div class="dashboard-section-body"><div id="${c.id}" style="height:200px"></div></div>
          </div>`).join('')}
        </div>` : ''}
      </div>`;

    this.initCharts();
  },

  getModuleSummaries() {
    const r = this._dash().resumenes;
    const configs = this._buildModuleSummaryConfigs();
    const order = Object.keys(configs);
    return order
      .filter(key => r[key])
      .map(key => {
        const cfg = configs[key];
        return { id: cfg.id, icon: cfg.icon, title: cfg.title, status: cfg.status, kpis: cfg.kpis(r[key]) };
      });
  },

  initCharts() {
    const series = MockData.generateFinancialSeries(12);
    Charts.renderLine('chart-financial', {
      labels: series.labels,
      datasets: [
        { label: 'Ingresos', data: series.ingresos, color: Charts.colors.primary },
        { label: 'Egresos', data: series.egresos, color: Charts.colors.red },
        { label: 'Utilidad', data: series.utilidad, color: Charts.colors.green, fill: false }
      ]
    }, { tooltipFormat: v => MockData.formatValue(v, 'currency') });

    Charts.renderForecast('chart-forecast');

    const dash = this._dash();
    Charts.renderBar('chart-pipeline', {
      labels: dash.pipelineStages.map(s => s.label),
      datasets: [{ label: 'Valor', data: dash.pipelineStages.map(s => s.value / 1000000), color: Charts.colors.primary }]
    });

    dash.kpisEjecutivos.forEach(k => {
      const el = document.getElementById(`spark-${k.id}`);
      if (el) Charts.renderSparkline(`spark-${k.id}`, k.sparkline, Charts.colors[k.status === 'green' ? 'green' : k.status === 'red' ? 'red' : 'primary']);
    });

    const r = this._dash().resumenes;
    const radial = [
      { id: 'chart-inventario', key: 'inventario', field: 'precision', label: 'Precisión Inventario', color: Charts.colors.green },
      { id: 'chart-aduanas', key: 'aduanas', field: 'cumplimiento', label: 'Cumplimiento Aduanas', color: Charts.colors.primary },
      { id: 'chart-mantenimiento', key: 'mantenimiento', field: 'disponibilidad', label: 'Disponibilidad', color: Charts.colors.orange }
    ];
    radial.forEach(c => {
      if (r[c.key] && document.getElementById(c.id)) {
        Charts.renderApexRadial(c.id, r[c.key][c.field], c.label, c.color);
      }
    });
  },

  refresh() {
    Notifications.toast('Dashboard actualizado');
    this.render();
  }
};

window.Dashboard = Dashboard;