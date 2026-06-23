/* ERP Modules - Dynamic from JSON Spec */
const ERPModules = {
  spec: null,
  menuItems: [],
  moduleMap: {},

  async init() {
    try {
      const res = await fetch('ERP_Eben_Ezer_Aviation_Especificacion.json');
      this.spec = await res.json();
    } catch (e) {
      console.warn('Spec JSON not loaded, using built-in modules');
      this.spec = null;
    }
    this.buildModuleRegistry();
  },

  buildModuleRegistry() {
    const icons = {
      finanzas: '💰', contabilidad: '📒', tesoreria: '🏦', presupuestos: '📊',
      compras: '📦', ventas: '🛒', crm: '🤝', marketing: '📣',
      inventarios: '🏭', almacenes: '🏬', logistica: '🚛', transporte: '🚚',
      rrhh: '👥', nomina: '💵', capacitacion: '🎓', 'talento-reportes': '📑',
      calidad: '✅', iso: '🏅', riesgos: '⚠️', compliance: '🛡️',
      mantenimiento: '🔧', produccion: '⚙️', manufactura: '🏗️',
      bi: '📈', analytics: '🔍', kpis: '🎯', okrs: '🏆',
      configuracion: '⚙️', seguridad: '🔒', auditoria: '🔎', admin: '🏢',
      proyectos: '📁', pmi: '📐', pmo: '📋',
      'planeacion-vision': '🔭', 'planeacion-mision': '🎯', 'planeacion-foda': '📊',
      'planeacion-cruzada': '🔀', 'planeacion-objetivos': '🏁', 'planeacion-bsc': '⚖️',
      dashboard: '📊', 'flight-watch': '🛰️', 'ceo-eea': '👔'
    };

    const extraModules = [
      { id: 'dashboard', label: 'Dashboard Ejecutivo', icon: '📊', group: 'Principal' },
      { id: 'flight-watch', label: 'Flight Watch', icon: '🛰️', group: 'Principal', submodules: ['Timeline Gantt', 'Roadmap Estratégico', 'Mapa de Calor', 'Riesgos & Auditorías', 'KPIs & BSC', 'Presupuesto', 'Centro de Comando', 'CEO EEA'] },
      { id: 'ceo-eea', label: 'CEO EEA', icon: '👔', group: 'Principal', submodules: ['CIEE', 'Consejo Directivo', 'Simulaciones', 'Alertas', 'Mercado'] },
      { id: 'planeacion-vision', label: 'Visión', icon: '🔭', group: 'Estrategia' },
      { id: 'planeacion-mision', label: 'Misión', icon: '🎯', group: 'Estrategia' },
      { id: 'planeacion-foda', label: 'Análisis FODA', icon: '📊', group: 'Estrategia' },
      { id: 'planeacion-cruzada', label: 'Matriz Cruzada', icon: '🔀', group: 'Estrategia' },
      { id: 'planeacion-objetivos', label: 'Objetivos Estratégicos', icon: '🏁', group: 'Estrategia' },
      { id: 'planeacion-bsc', label: 'Balanced Scorecard', icon: '⚖️', group: 'Estrategia' },
      { id: 'calculadora', label: 'Calculadora Financiera Inteligente', icon: '🧮', group: 'Finanzas' },
      { id: 'finanzas', label: 'Finanzas', icon: '💰', group: 'Finanzas' },
      { id: 'contabilidad', label: 'Contabilidad', icon: '📒', group: 'Finanzas' },
      { id: 'tesoreria', label: 'Tesorería', icon: '🏦', group: 'Finanzas' },
      { id: 'presupuestos', label: 'Presupuestos', icon: '📊', group: 'Finanzas' },
      { id: 'compras', label: 'Compras', icon: '📦', group: 'Operaciones' },
      { id: 'ventas', label: 'Ventas', icon: '🛒', group: 'Comercial' },
      { id: 'crm', label: 'CRM', icon: '🤝', group: 'Comercial' },
      { id: 'marketing', label: 'Marketing', icon: '📣', group: 'Comercial' },
      { id: 'inventarios', label: 'Inventarios', icon: '🏭', group: 'Operaciones' },
      { id: 'almacenes', label: 'Almacenes', icon: '🏬', group: 'Operaciones' },
      { id: 'logistica', label: 'Logística', icon: '🚛', group: 'Operaciones' },
      { id: 'transporte', label: 'Transporte', icon: '🚚', group: 'Operaciones' },
      { id: 'rrhh', label: 'Recursos Humanos', icon: '👥', group: 'Talento' },
      { id: 'nomina', label: 'Nómina', icon: '💵', group: 'Talento' },
      { id: 'capacitacion', label: 'Capacitación', icon: '🎓', group: 'Talento' },
      { id: 'talento-reportes', label: 'Generación de Reportes', icon: '📑', group: 'Talento' },
      { id: 'calidad', label: 'Calidad', icon: '✅', group: 'Calidad y Riesgo' },
      { id: 'iso', label: 'ISO', icon: '🏅', group: 'Calidad y Riesgo' },
      { id: 'riesgos', label: 'Riesgos', icon: '⚠️', group: 'Calidad y Riesgo' },
      { id: 'compliance', label: 'Compliance', icon: '🛡️', group: 'Calidad y Riesgo' },
      { id: 'mantenimiento', label: 'Mantenimiento', icon: '🔧', group: 'Producción' },
      { id: 'produccion', label: 'Producción', icon: '⚙️', group: 'Producción' },
      { id: 'manufactura', label: 'Manufactura', icon: '🏗️', group: 'Producción' },
      { id: 'bi', label: 'BI', icon: '📈', group: 'Inteligencia' },
      { id: 'analytics', label: 'Analytics', icon: '🔍', group: 'Inteligencia' },
      { id: 'kpis', label: 'KPIs', icon: '🎯', group: 'Inteligencia' },
      { id: 'okrs', label: 'OKRs', icon: '🏆', group: 'Inteligencia' },
      { id: 'configuracion', label: 'Configuración', icon: '⚙️', group: 'Administración' },
      { id: 'seguridad', label: 'Seguridad', icon: '🔒', group: 'Administración' },
      { id: 'auditoria', label: 'Auditoría', icon: '🔎', group: 'Administración' }
    ];

    if (this.spec) {
      this.spec.modulos_erp_estandar?.forEach(m => {
        const id = this.slugify(m.modulo);
        const existing = extraModules.find(e => e.id === id);
        if (existing) {
          existing.variables = m.variables;
          existing.kpis = m.kpis;
          existing.normas = m.normas_aplicables;
          existing.submodules = m.submodulos;
        }
      });
      if (this.spec.modulo_kpi_dashboard) {
        const kpiMod = extraModules.find(e => e.id === 'kpis');
        if (kpiMod) {
          kpiMod.kpis = this.spec.modulo_kpi_dashboard.kpis_generales;
          kpiMod.variables = this.spec.modulo_kpi_dashboard.variables;
        }
      }
      this.spec.metodologias_mckinsey && (this.mckinsey = this.spec.metodologias_mckinsey);
      this.spec.normas_mexicanas && (this.normas = this.spec.normas_mexicanas);
      this.spec.indicadores_financieros_valuacion && (this.indicadoresFin = this.spec.indicadores_financieros_valuacion);
    }

    extraModules.forEach(m => {
      m.icon = m.icon || icons[m.id] || '📋';
      this.moduleMap[m.id] = m;
      this.menuItems.push(m);
    });
  },

  slugify(text) {
    const map = {
      'Finanzas y Contabilidad': 'finanzas',
      'Recursos Humanos y Nómina': 'rrhh',
      'Gestión de Inventarios y Almacenes': 'inventarios',
      'Compras y Gestión de Proveedores': 'compras',
      'Ventas, CRM y Pedidos': 'ventas',
      'Producción / Operaciones y Mantenimiento (Aviación)': 'mantenimiento',
      'Gestión de Proyectos y Servicios': 'proyectos',
      'Calidad, Seguridad y Cumplimiento': 'compliance'
    };
    return map[text] || text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  },

  getMenuItems() { return this.menuItems; },

  getMenuGroups() {
    const groups = {};
    this.menuItems.forEach(item => {
      const g = item.group || 'General';
      if (!groups[g]) groups[g] = { title: g, items: [] };
      groups[g].items.push(item);
    });
    return Object.values(groups);
  },

  getModuleById(id) {
    const m = this.moduleMap[id];
    if (!m) return null;
    return { id: m.id, label: m.label, parent: m.group, parentId: null, ...m };
  },

  renderModule(moduleId) {
    const area = document.getElementById('content-area');
    if (window.FlightWatchModule?.isFlightWatchRoute(moduleId)) {
      return FlightWatchModule.render(moduleId);
    }
    if (window.CeoEeaModule?.isCeoRoute(moduleId)) {
      return CeoEeaModule.render(moduleId || 'ceo-eea');
    }
    if (window.KpisModule?.isKpisRoute(moduleId)) {
      return KpisModule.render(moduleId);
    }
    if (window.OkrsModule?.isOkrsRoute(moduleId)) {
      return OkrsModule.render(moduleId);
    }
    if (window.BiModule?.isBiRoute(moduleId)) {
      return BiModule.render(moduleId);
    }
    if (window.AnalyticsModule?.isAnalyticsRoute(moduleId)) {
      return AnalyticsModule.render(moduleId);
    }
    if (window.TalentoModule?.isTalentoRoute(moduleId)) {
      return TalentoModule.render(moduleId);
    }
    if (window.PlaneacionModule?.isPlaneacionRoute(moduleId)) {
      return PlaneacionModule.render(moduleId);
    }
    if (window.FinanzasModule?.isFinanzasRoute(moduleId)) {
      return FinanzasModule.render(moduleId);
    }
    if (window.ContabilidadModule?.isContabilidadRoute(moduleId)) {
      return ContabilidadModule.render(moduleId);
    }
    if (window.TesoreriaModule?.isTesoreriaRoute(moduleId)) {
      return TesoreriaModule.render(moduleId);
    }
    if (window.PresupuestosModule?.isPresupuestosRoute(moduleId)) {
      return PresupuestosModule.render(moduleId);
    }
    if (window.ComprasModule?.isComprasRoute(moduleId)) {
      return ComprasModule.render(moduleId);
    }
    if (window.InventariosModule?.isInventariosRoute(moduleId)) {
      return InventariosModule.render(moduleId);
    }
    if (window.AlmacenesModule?.isAlmacenesRoute(moduleId)) {
      return AlmacenesModule.render(moduleId);
    }
    if (window.LogisticaModule?.isLogisticaRoute(moduleId)) {
      return LogisticaModule.render(moduleId);
    }
    if (window.TransporteModule?.isTransporteRoute(moduleId)) {
      return TransporteModule.render(moduleId);
    }
    if (window.VentasModule?.isVentasRoute(moduleId)) {
      return VentasModule.render(moduleId);
    }
    if (window.CrmModule?.isCrmRoute(moduleId)) {
      return CrmModule.render(moduleId);
    }
    if (window.MarketingModule?.isMarketingRoute(moduleId)) {
      return MarketingModule.render(moduleId);
    }
    if (window.CalidadModule?.isCalidadRoute(moduleId)) {
      return CalidadModule.render(moduleId);
    }
    if (window.IsoModule?.isIsoRoute(moduleId)) {
      return IsoModule.render(moduleId);
    }
    if (window.RiesgosModule?.isRiesgosRoute(moduleId)) {
      return RiesgosModule.render(moduleId);
    }
    if (window.ComplianceModule?.isComplianceRoute(moduleId)) {
      return ComplianceModule.render(moduleId);
    }
    if (window.MantenimientoModule?.isMantenimientoRoute(moduleId)) {
      return MantenimientoModule.render(moduleId);
    }
    if (window.ProduccionModule?.isProduccionRoute(moduleId)) {
      return ProduccionModule.render(moduleId);
    }
    if (window.ManufacturaModule?.isManufacturaRoute(moduleId)) {
      return ManufacturaModule.render(moduleId);
    }
    if (window.ConfiguracionModule?.isConfiguracionRoute(moduleId)) {
      return ConfiguracionModule.render(moduleId);
    }
    if (window.AuditoriaModule?.isAuditoriaRoute(moduleId)) {
      return AuditoriaModule.render(moduleId);
    }
    if (window.CalculadoraModule?.isCalculadoraRoute(moduleId)) {
      return CalculadoraModule.render(moduleId || 'calculadora');
    }
    const mod = this.moduleMap[moduleId];
    if (!mod || !area) {
      if (moduleId === 'dashboard') return Dashboard.render();
      area.innerHTML = '<p>Módulo no encontrado</p>';
      return;
    }

    const kpis = mod.kpis || MockData.kpisEjecutivos.slice(0, 4).map(k => k.label);
    const variables = mod.variables || ['id', 'fecha', 'descripcion', 'monto', 'estado', 'responsable'];
    const submodules = mod.submodules || ['Registros', 'Reportes', 'Configuración'];
    const normas = mod.normas || [];
    const tableData = MockData.generateTableData(moduleId, 30);
    const moduleKpis = kpis.slice(0, 4).map((k, i) => {
      const kpiData = MockData.kpisEjecutivos[i] || MockData.kpisEjecutivos[0];
      return { label: typeof k === 'string' ? k : k.label || k, value: MockData.formatValue(kpiData.value * (0.5 + Math.random()), kpiData.format), status: ['green','blue','yellow','green'][i] };
    });

    area.innerHTML = `
      <div class="module-view animate-fade-in">
        <div class="module-header">
          <div class="module-header-info">
            <h1>${mod.icon} ${mod.label}</h1>
            <p class="module-desc">${(window.ERPData?.empresa || MockData.empresa || {}).nombre || 'ERP'} — ${mod.group || 'Módulo ERP'} | Periodo ${(window.ERPData?.empresa || MockData.empresa || {}).periodo || ''}</p>
          </div>
          <div class="module-header-actions">
            <button class="btn btn-sm" onclick="ERPModules.renderModule('${moduleId}')">Actualizar</button>
            <button class="btn btn-sm btn-primary" onclick="Notifications.toast('Nuevo registro')">+ Nuevo</button>
          </div>
        </div>

        <div class="module-kpi-row stagger-children">
          ${moduleKpis.map(k => `
            <div class="kpi-card status-${k.status}">
              <div class="kpi-label">${k.label}</div>
              <div class="kpi-value">${k.value}</div>
            </div>
          `).join('')}
        </div>

        <div class="tabs" id="module-tabs">
          <button class="tab active" data-tab="registros">Registros</button>
          <button class="tab" data-tab="dashboard">Dashboard</button>
          <button class="tab" data-tab="procesos">Procesos</button>
          <button class="tab" data-tab="reportes">Reportes</button>
          <button class="tab" data-tab="permisos">Permisos</button>
        </div>

        <div class="module-tabs-content" id="tab-registros">
          <div id="module-filters"></div>
          <div id="module-table"></div>
        </div>
        <div class="module-tabs-content hidden" id="tab-dashboard">
          <div class="grid-2">
            <div class="card"><div class="card-header"><span class="card-title">Tendencia</span></div><div class="card-body"><div class="chart-container sm"><canvas id="mod-chart-line"></canvas></div></div></div>
            <div class="card"><div class="card-header"><span class="card-title">Distribución</span></div><div class="card-body"><div class="chart-container sm"><canvas id="mod-chart-doughnut"></canvas></div></div></div>
          </div>
          <div class="card" style="margin-top:16px"><div class="card-header"><span class="card-title">KPIs del Módulo</span></div><div class="card-body"><div id="mod-chart-apex" style="height:280px"></div></div></div>
        </div>
        <div class="module-tabs-content hidden" id="tab-procesos">
          <div class="process-flow">
            ${submodules.map((s, i) => `
              ${i > 0 ? '<div class="process-connector' + (i <= 2 ? ' completed' : '') + '"></div>' : ''}
              <div class="process-step ${i <= 2 ? 'completed' : i === 3 ? 'active' : ''}">
                <div class="step-circle">${i + 1}</div>
                <div class="step-label">${s}</div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="module-tabs-content hidden" id="tab-reportes">
          <div class="grid-3">
            ${['Reporte Mensual', 'Reporte Anual', 'Análisis de Tendencias', 'Exportación SAT', 'Dashboard PDF', 'KPI Scorecard'].map(r => `
              <div class="report-card" onclick="Notifications.toast('Generando: ${r}')">
                <span class="report-icon">📄</span>
                <div class="report-info"><h4>${r}</h4><p>${mod.label}</p></div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="module-tabs-content hidden" id="tab-permisos">
          <table class="permission-matrix">
            <thead><tr><th>Permiso</th><th>Admin</th><th>Gerente</th><th>Supervisor</th><th>Operador</th><th>Consulta</th></tr></thead>
            <tbody>
              ${['Ver registros', 'Crear', 'Editar', 'Eliminar', 'Aprobar', 'Exportar', 'Configurar'].map(p => `
                <tr><td>${p}</td>
                  ${[true,true,true,p!=='Configurar',p==='Ver registros'||p==='Exportar',p==='Ver registros'].map((v,i) => `<td class="${v?'perm-check':'perm-deny'}">${v?'✓':'—'}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="module-detail-grid" style="margin-top:16px">
          <div class="card">
            <div class="card-header"><span class="card-title">Variables del Módulo</span><span style="font-size:10px;color:var(--text-tertiary)">${variables.length} variables</span></div>
            <div class="card-body"><ul class="variable-list">${variables.map(v => `<li>${v}</li>`).join('')}</ul></div>
          </div>
          <div>
            ${normas.length ? `<div class="module-sidebar-panel"><h4>Normas Aplicables</h4>${normas.map(n => `<div class="norma-card"><div class="norma-name">${n}</div></div>`).join('')}</div>` : ''}
            <div class="module-sidebar-panel" style="margin-top:12px">
              <h4>Submódulos</h4>
              <ul class="variable-list">${submodules.map(s => `<li>${s}</li>`).join('')}</ul>
            </div>
          </div>
        </div>
      </div>`;

    Filters.create(document.getElementById('module-filters'), Filters.defaultFilters(), (f) => {
      const filtered = Filters.applyToData(tableData, f);
      if (this._currentTable) this._currentTable.updateData(filtered);
      else this._currentTable = new DataTable(document.getElementById('module-table'), {
        id: `table-${moduleId}`,
        columns: [
          { label: 'ID', field: 'id', drillDown: true },
          { label: 'Fecha', field: 'fecha' },
          { label: 'Descripción', field: 'descripcion', editable: true },
          { label: 'Monto', field: 'monto', type: 'currency', totalColumns: true },
          { label: 'Responsable', field: 'responsable' },
          { label: 'Estado', field: 'estado', type: 'status' },
          { label: 'Prioridad', field: 'prioridad' },
          { label: 'Departamento', field: 'departamento' }
        ],
        data: filtered,
        frozenColumns: 1,
        editable: true,
        showTotals: true,
        totalColumns: ['monto'],
        importable: true,
        onDrillDown: (id) => Modals.drillDown(tableData.find(r => r.id === id) || { id }),
        onRowClick: (row) => Modals.drillDown(row)
      });
    });

    this._currentTable = new DataTable(document.getElementById('module-table'), {
      id: `table-${moduleId}`,
      columns: [
        { label: 'ID', field: 'id', drillDown: true },
        { label: 'Fecha', field: 'fecha' },
        { label: 'Descripción', field: 'descripcion', editable: true },
        { label: 'Monto', field: 'monto', type: 'currency' },
        { label: 'Responsable', field: 'responsable' },
        { label: 'Estado', field: 'estado', type: 'status' },
        { label: 'Prioridad', field: 'prioridad' },
        { label: 'Departamento', field: 'departamento' }
      ],
      data: tableData,
      frozenColumns: 1,
      editable: true,
      showTotals: true,
      totalColumns: ['monto'],
      importable: true,
      onDrillDown: (id) => Modals.drillDown(tableData.find(r => r.id === id) || { id }),
      onRowClick: (row) => Modals.drillDown(row)
    });

    area.querySelectorAll('#module-tabs .tab').forEach(tab => {
      tab.addEventListener('click', () => {
        area.querySelectorAll('#module-tabs .tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        area.querySelectorAll('.module-tabs-content').forEach(c => c.classList.add('hidden'));
        const target = area.querySelector(`#tab-${tab.dataset.tab}`);
        target?.classList.remove('hidden');
        if (tab.dataset.tab === 'dashboard') this.renderModuleCharts(moduleId);
      });
    });
  },

  renderModuleCharts(moduleId) {
    const series = MockData.generateFinancialSeries(8);
    Charts.renderLine('mod-chart-line', {
      labels: series.labels,
      datasets: [{ label: 'Actividad', data: series.ingresos.map(v => v * 0.3), color: Charts.colors.primary }]
    });
    Charts.renderDoughnut('mod-chart-doughnut', {
      labels: ['Activo', 'Pendiente', 'En Proceso', 'Completado'],
      values: [45, 20, 18, 17]
    });
    Charts.renderApexArea('mod-chart-apex', {
      categories: series.labels,
      series: [
        { name: 'Ingresos', data: series.ingresos.map(v => v * 0.2) },
        { name: 'Costos', data: series.egresos.map(v => v * 0.2) }
      ]
    });
  }
};

window.ERPModules = ERPModules;