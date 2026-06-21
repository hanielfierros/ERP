/* Talento Module — RRHH, Nómina, Capacitación, Generación de Reportes */
const TalentoModule = {
  route: 'rrhh',
  rrhhFilters: { search: '', department: 'Todos', status: 'Todos', criticality: 'Todos' },
  nominaFilters: { period: 'Todos', department: 'Todos' },
  capSubTab: 0,
  reportId: 'lista-empleados',
  reportFilters: null,
  _tables: {},

  TALENTO_ROUTES: ['rrhh', 'nomina', 'capacitacion', 'talento-reportes'],

  isTalentoRoute(route) {
    return this.TALENTO_ROUTES.includes(route);
  },

  render(route) {
    TalentoData.init();
    this.route = route || 'rrhh';
    if (!this.reportFilters) this.reportFilters = TalentoData.defaultReportFilters();

    const area = document.getElementById('content-area');
    if (!area) return;

    const tab = TalentoData.TALENTO_TABS.find(t => t.key === this.route) || TalentoData.TALENTO_TABS[0];
    const employees = TalentoData.employees;

    area.innerHTML = `
      <div class="talento-module">
        <div class="talento-module-header">
          <div>
            <h1>👥 Talento — ${tab.label}</h1>
            <p>EBEN EZER AVIATION — Sakura Nikkei Sushi · ${employees.length} empleados · ERP V8</p>
          </div>
        </div>

        <div class="talento-tabs">
          ${TalentoData.TALENTO_TABS.map(t => `
            <a href="#${t.key}" class="talento-tab ${this.route === t.key ? 'active' : ''}" data-route="${t.key}">${t.label}</a>
          `).join('')}
        </div>

        <div id="talento-panel">${this.renderPanel()}</div>
      </div>`;

    this.bindEvents(area);
    this.mountTables();
  },

  renderPanel() {
    switch (this.route) {
      case 'rrhh': return this.renderRrhh();
      case 'nomina': return this.renderNomina();
      case 'capacitacion': return this.renderCapacitacion();
      case 'talento-reportes': return this.renderReportes();
      default: return this.renderRrhh();
    }
  },

  renderKpiDashboard() {
    const kpis = TalentoData.getKpiSummary(TalentoData.employees, TalentoData.courses);
    return `
      <div class="talento-kpi-row">
        ${kpis.map(k => `
          <div class="talento-kpi-card">
            <span class="tk-label">${k.label}</span>
            <div class="tk-value" style="color:${k.color}">${k.value}</div>
            <span class="tk-sub">${k.sub}</span>
          </div>
        `).join('')}
      </div>`;
  },

  renderLegend() {
    return `
      <div class="talento-legend">
        <div class="talento-legend-title">Leyenda de códigos</div>
        <div class="talento-legend-row">
          <span class="talento-legend-label">Estatus:</span>
          ${Object.entries(TalentoData.STATUS_COLORS).map(([, v]) =>
            `<span class="talento-badge" style="background:${v.bg};color:${v.color}">${v.label}</span>`
          ).join('')}
        </div>
        <div class="talento-legend-row">
          <span class="talento-legend-label">Criticidad:</span>
          ${Object.entries(TalentoData.CRITICALITY_COLORS).map(([key, v]) =>
            `<span class="talento-badge" style="background:${v.bg};color:${v.color}">${v.icon} ${key}</span>`
          ).join('')}
        </div>
      </div>`;
  },

  filterEmployees() {
    const f = this.rrhhFilters;
    return TalentoData.employees.filter(e => {
      if (f.department !== 'Todos' && e.department !== f.department) return false;
      if (f.status !== 'Todos' && e.employee_status !== f.status) return false;
      if (f.criticality !== 'Todos' && e.criticality !== f.criticality) return false;
      if (f.search) {
        const q = f.search.toLowerCase();
        return e.full_name.toLowerCase().includes(q) ||
          e.employee_number.toLowerCase().includes(q) ||
          e.position.toLowerCase().includes(q);
      }
      return true;
    });
  },

  renderRrhh() {
    return `
      ${this.renderKpiDashboard()}
      ${this.renderLegend()}
      <div class="talento-filters">
        <div class="talento-filter-group">
          <label>Buscar</label>
          <input type="search" id="talento-rrhh-search" placeholder="Buscar empleado…" value="${this.rrhhFilters.search}">
        </div>
        <div class="talento-filter-group">
          <label>Departamento</label>
          <select id="talento-rrhh-dept">
            <option value="Todos">Todos</option>
            ${TalentoData.DEPARTMENTS.map(d => `<option value="${d}" ${this.rrhhFilters.department === d ? 'selected' : ''}>${d}</option>`).join('')}
          </select>
        </div>
        <div class="talento-filter-group">
          <label>Estatus</label>
          <select id="talento-rrhh-status">
            ${['Todos', 'Activo', 'Prospecto', 'Renuncia', 'Despedido'].map(s =>
              `<option value="${s}" ${this.rrhhFilters.status === s ? 'selected' : ''}>${s}</option>`
            ).join('')}
          </select>
        </div>
        <div class="talento-filter-group">
          <label>Criticidad</label>
          <select id="talento-rrhh-crit">
            ${['Todos', 'Bajo', 'Medio', 'Alto', 'Crítico'].map(s =>
              `<option value="${s}" ${this.rrhhFilters.criticality === s ? 'selected' : ''}>${s}</option>`
            ).join('')}
          </select>
        </div>
      </div>
      <div id="talento-rrhh-table"></div>`;
  },

  filterPayroll() {
    const f = this.nominaFilters;
    return TalentoData.payroll.filter(p => {
      if (f.period !== 'Todos' && p.period !== f.period) return false;
      if (f.department !== 'Todos' && p.department !== f.department) return false;
      return true;
    });
  },

  renderNomina() {
    const periods = [...new Set(TalentoData.payroll.map(p => p.period))];
    const filtered = this.filterPayroll();
    const totalNet = filtered.reduce((s, p) => s + p.net_pay, 0);

    return `
      <p class="talento-summary-line">
        Nómina Sakura Nikkei — Percepciones, deducciones ISR/IMSS/Infonavit · Total neto filtrado:
        <strong>${TalentoData.formatMoney(totalNet)}</strong>
      </p>
      <div class="talento-filters">
        <div class="talento-filter-group">
          <label>Periodo</label>
          <select id="talento-nom-period">
            <option value="Todos">Todos</option>
            ${periods.map(p => `<option value="${p}" ${this.nominaFilters.period === p ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        <div class="talento-filter-group">
          <label>Departamento</label>
          <select id="talento-nom-dept">
            <option value="Todos">Todos</option>
            ${TalentoData.DEPARTMENTS.map(d => `<option value="${d}" ${this.nominaFilters.department === d ? 'selected' : ''}>${d}</option>`).join('')}
          </select>
        </div>
      </div>
      <div id="talento-nomina-table"></div>`;
  },

  renderCapacitacion() {
    return `
      <p class="talento-summary-line">
        Capacitación — Inducción, técnica, seguridad, habilidades blandas y continua (NOM-035, manipulación de alimentos)
      </p>
      <div class="talento-subtabs">
        <button class="talento-subtab ${this.capSubTab === 0 ? 'active' : ''}" data-cap-sub="0">Cursos impartidos</button>
        <button class="talento-subtab ${this.capSubTab === 1 ? 'active' : ''}" data-cap-sub="1">Participación por empleado</button>
      </div>
      <div id="talento-cap-table"></div>`;
  },

  renderReportes() {
    const selected = TalentoData.REPORT_DEFINITIONS.find(r => r.id === this.reportId) || TalentoData.REPORT_DEFINITIONS[0];
    const f = this.reportFilters;
    const show = (field) => selected.filterFields.includes(field);

    return `
      <p class="talento-summary-line">Generación de reportes RH — PDF profesional con encabezado EBEN EZER AVIATION</p>
      <div class="talento-report-layout">
        <div>
          <div class="talento-legend-title" style="margin-bottom:8px">Tipos de reporte</div>
          <div class="talento-report-list">
            ${TalentoData.REPORT_DEFINITIONS.map(r => `
              <div class="talento-report-card ${this.reportId === r.id ? 'selected' : ''}" data-report-id="${r.id}">
                <h4>${r.title}</h4>
                <p>${r.description}</p>
                <span class="talento-report-cat">${r.category}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="talento-report-panel">
          <h3>${selected.title}</h3>
          <p class="tr-desc">${selected.description}</p>
          <div class="talento-report-filters-title">Filtros del reporte</div>
          <div class="talento-report-filters">
            ${show('dateFrom') ? `
              <div class="row-2">
                <div class="talento-filter-group"><label>Desde</label><input type="date" id="tr-date-from" value="${f.dateFrom}"></div>
                <div class="talento-filter-group"><label>Hasta</label><input type="date" id="tr-date-to" value="${f.dateTo}"></div>
              </div>` : ''}
            ${show('employeeStatus') ? `
              <div class="talento-filter-group"><label>Estatus empleado</label>
                <select id="tr-status">${['Todos', 'Activo', 'Prospecto', 'Renuncia', 'Despedido'].map(s =>
                  `<option value="${s}" ${f.employeeStatus === s ? 'selected' : ''}>${s}</option>`
                ).join('')}</select>
              </div>` : ''}
            ${show('department') ? `
              <div class="talento-filter-group"><label>Departamento</label>
                <select id="tr-dept"><option value="Todos">Todos</option>
                  ${TalentoData.DEPARTMENTS.map(d => `<option value="${d}" ${f.department === d ? 'selected' : ''}>${d}</option>`).join('')}
                </select>
              </div>` : ''}
            ${show('criticality') ? `
              <div class="talento-filter-group"><label>Nivel de criticidad</label>
                <select id="tr-crit">${['Todos', 'Bajo', 'Medio', 'Alto', 'Crítico'].map(s =>
                  `<option value="${s}" ${f.criticality === s ? 'selected' : ''}>${s}</option>`
                ).join('')}</select>
              </div>` : ''}
            ${show('payrollType') ? `
              <div class="talento-filter-group"><label>Tipo de nómina</label>
                <select id="tr-payroll">${['Todos', 'Semanal', 'Quincenal', 'Catorcenal', 'Mensual', 'Honorarios'].map(s =>
                  `<option value="${s}" ${f.payrollType === s ? 'selected' : ''}>${s}</option>`
                ).join('')}</select>
              </div>` : ''}
            ${show('employeeIds') ? `
              <div class="talento-filter-group"><label>Empleados específicos (Ctrl+clic)</label>
                <select id="tr-employees" class="talento-employee-select" multiple>
                  ${TalentoData.employees.filter(e => e.employee_status === 'Activo').map(e =>
                    `<option value="${e.id}" ${f.employeeIds.includes(e.id) ? 'selected' : ''}>${e.full_name} (${e.employee_number})</option>`
                  ).join('')}
                </select>
              </div>` : ''}
          </div>
          <div class="talento-report-actions">
            <button class="btn" id="tr-preview">👁 Previsualizar</button>
            <button class="btn btn-primary" id="tr-pdf">📄 Generar Reporte en PDF</button>
          </div>
        </div>
      </div>`;
  },

  mountTables() {
    this._tables = {};
    if (this.route === 'rrhh') this.mountRrhhTable();
    else if (this.route === 'nomina') this.mountNominaTable();
    else if (this.route === 'capacitacion') this.mountCapTable();
  },

  mountRrhhTable() {
    const el = document.getElementById('talento-rrhh-table');
    if (!el) return;
    const data = this.filterEmployees().map(e => ({
      ...e,
      _status: TalentoData.statusBadge(e.employee_status),
      _crit: TalentoData.criticalityBadge(e.criticality),
      _alert: TalentoData.criticalFlag(e.is_critical),
      _salary: TalentoData.formatMoney(e.base_salary_mxn)
    }));
    this._tables.rrhh = new DataTable(el, {
      id: 'talento-rrhh-dt',
      columns: [
        { label: 'No.', field: 'employee_number' },
        { label: 'Nombre completo', field: 'full_name' },
        { label: 'Puesto', field: 'position' },
        { label: 'Departamento', field: 'department' },
        { label: 'Estatus', field: '_status' },
        { label: 'Criticidad', field: '_crit' },
        { label: 'Alerta', field: '_alert' },
        { label: 'Ingreso', field: 'hire_date' },
        { label: 'Contrato', field: 'contract_type' },
        { label: 'Salario', field: '_salary' },
        { label: 'Desempeño', field: 'performance_score' },
        { label: 'Actas', field: 'admin_records' },
        { label: 'Sanciones', field: 'sanctions' },
        { label: 'Faltas', field: 'absences_ytd' },
        { label: 'Retardos', field: 'late_arrivals_ytd' },
        { label: 'Hrs. Cap.', field: 'training_hours' },
        { label: 'Teléfono', field: 'phone' },
        { label: 'Email', field: 'email' },
        { label: 'RFC', field: 'rfc' }
      ],
      data,
      frozenColumns: 2,
      pageSize: 12,
      onRowClick: (row) => Modals.drillDown(row)
    });
  },

  mountNominaTable() {
    const el = document.getElementById('talento-nomina-table');
    if (!el) return;
    const data = this.filterPayroll().map(p => ({
      ...p,
      _base: TalentoData.formatMoney(p.base_salary),
      _ot: TalentoData.formatMoney(p.overtime_pay),
      _bon: TalentoData.formatMoney(p.bonuses),
      _com: TalentoData.formatMoney(p.commissions),
      _ben: TalentoData.formatMoney(p.benefits),
      _gross: TalentoData.formatMoney(p.gross_pay),
      _isr: TalentoData.formatMoney(p.isr),
      _imss: TalentoData.formatMoney(p.imss),
      _inf: TalentoData.formatMoney(p.infonavit),
      _ded: TalentoData.formatMoney(p.other_deductions),
      _net: TalentoData.formatMoney(p.net_pay),
      _status: TalentoData.statusBadge(p.employee_status)
    }));
    this._tables.nomina = new DataTable(el, {
      id: 'talento-nom-dt',
      columns: [
        { label: 'Empleado', field: 'employee_name' },
        { label: 'Periodo', field: 'period' },
        { label: 'Tipo nómina', field: 'payroll_type' },
        { label: 'Depto.', field: 'department' },
        { label: 'Salario base', field: '_base' },
        { label: 'Hrs. extra', field: '_ot' },
        { label: 'Bonos', field: '_bon' },
        { label: 'Comisiones', field: '_com' },
        { label: 'Prestaciones', field: '_ben' },
        { label: 'Percepciones', field: '_gross' },
        { label: 'ISR', field: '_isr' },
        { label: 'IMSS', field: '_imss' },
        { label: 'Infonavit', field: '_inf' },
        { label: 'Otras ded.', field: '_ded' },
        { label: 'Neto', field: '_net' },
        { label: 'Días', field: 'days_worked' },
        { label: 'Faltas', field: 'absences' },
        { label: 'H.E.', field: 'overtime_hours' },
        { label: 'Estatus', field: '_status' }
      ],
      data,
      frozenColumns: 1,
      pageSize: 12
    });
  },

  mountCapTable() {
    const el = document.getElementById('talento-cap-table');
    if (!el) return;
    if (this.capSubTab === 0) {
      const data = TalentoData.courses.map(c => ({
        ...c,
        _rate: `${c.completion_rate}%`
      }));
      this._tables.cap = new DataTable(el, {
        id: 'talento-cap-courses',
        columns: [
          { label: 'Curso', field: 'course_name' },
          { label: 'Categoría', field: 'category' },
          { label: 'Inicio', field: 'start_date' },
          { label: 'Fin', field: 'end_date' },
          { label: 'Instructor', field: 'instructor' },
          { label: 'Área', field: 'department' },
          { label: 'Asistentes', field: 'attendees' },
          { label: 'Horas', field: 'hours' },
          { label: 'Cumplimiento %', field: '_rate' },
          { label: 'Calif. prom.', field: 'avg_score' },
          { label: 'Estado', field: 'status' }
        ],
        data,
        pageSize: 10
      });
    } else {
      const data = TalentoData.enrollments.map(e => ({
        ...e,
        _att: `${e.attendance_pct}%`,
        _cert: e.certified ? 'Sí' : 'No',
        _exp: e.certification_expiry || '—'
      }));
      this._tables.cap = new DataTable(el, {
        id: 'talento-cap-enroll',
        columns: [
          { label: 'Empleado', field: 'employee_name' },
          { label: 'Curso', field: 'course_name' },
          { label: 'Depto.', field: 'department' },
          { label: 'Asistencia %', field: '_att' },
          { label: 'Calificación', field: 'score' },
          { label: 'Horas', field: 'hours' },
          { label: 'Certificado', field: '_cert' },
          { label: 'Vigencia', field: '_exp' }
        ],
        data,
        pageSize: 12
      });
    }
  },

  bindEvents(root) {
    root.querySelectorAll('.talento-tab[data-route]').forEach(tab => {
      tab.addEventListener('click', e => {
        e.preventDefault();
        Router.navigate(tab.dataset.route);
      });
    });

    if (this.route === 'rrhh') {
      let searchTimer;
      root.querySelector('#talento-rrhh-search')?.addEventListener('input', e => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
          this.rrhhFilters.search = e.target.value;
          this.refreshRrhh();
        }, 280);
      });
      ['dept', 'status', 'crit'].forEach(key => {
        root.querySelector(`#talento-rrhh-${key}`)?.addEventListener('change', e => {
          const map = { dept: 'department', status: 'status', crit: 'criticality' };
          this.rrhhFilters[map[key]] = e.target.value;
          this.refreshRrhh();
        });
      });
    }

    if (this.route === 'nomina') {
      root.querySelector('#talento-nom-period')?.addEventListener('change', e => {
        this.nominaFilters.period = e.target.value;
        this.render(this.route);
      });
      root.querySelector('#talento-nom-dept')?.addEventListener('change', e => {
        this.nominaFilters.department = e.target.value;
        this.render(this.route);
      });
    }

    if (this.route === 'capacitacion') {
      root.querySelectorAll('[data-cap-sub]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.capSubTab = parseInt(btn.dataset.capSub);
          document.getElementById('talento-panel').innerHTML = this.renderPanel();
          this.bindCapSubEvents(root);
          this.mountCapTable();
        });
      });
    }

    if (this.route === 'talento-reportes') {
      root.querySelectorAll('[data-report-id]').forEach(card => {
        card.addEventListener('click', () => {
          this.reportId = card.dataset.reportId;
          document.getElementById('talento-panel').innerHTML = this.renderPanel();
          this.bindReportEvents(root);
        });
      });
      this.bindReportEvents(root);
    }
  },

  bindCapSubEvents(root) {
    root.querySelectorAll('[data-cap-sub]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.capSubTab = parseInt(btn.dataset.capSub);
        document.getElementById('talento-panel').innerHTML = this.renderPanel();
        this.bindCapSubEvents(root);
        this.mountCapTable();
      });
    });
  },

  bindReportEvents(root) {
    const update = () => {
      const f = this.reportFilters;
      const elFrom = root.querySelector('#tr-date-from');
      const elTo = root.querySelector('#tr-date-to');
      if (elFrom) f.dateFrom = elFrom.value;
      if (elTo) f.dateTo = elTo.value;
      if (root.querySelector('#tr-status')) f.employeeStatus = root.querySelector('#tr-status').value;
      if (root.querySelector('#tr-dept')) f.department = root.querySelector('#tr-dept').value;
      if (root.querySelector('#tr-crit')) f.criticality = root.querySelector('#tr-crit').value;
      if (root.querySelector('#tr-payroll')) f.payrollType = root.querySelector('#tr-payroll').value;
      const empSel = root.querySelector('#tr-employees');
      if (empSel) f.employeeIds = [...empSel.selectedOptions].map(o => o.value);
    };

    root.querySelector('#tr-preview')?.addEventListener('click', () => {
      update();
      this.showPreview();
    });
    root.querySelector('#tr-pdf')?.addEventListener('click', () => {
      update();
      TalentoData.generatePdfReport(this.buildReportContext());
    });
  },

  refreshRrhh() {
    if (this._tables.rrhh) {
      const data = this.filterEmployees().map(e => ({
        ...e,
        _status: TalentoData.statusBadge(e.employee_status),
        _crit: TalentoData.criticalityBadge(e.criticality),
        _alert: TalentoData.criticalFlag(e.is_critical),
        _salary: TalentoData.formatMoney(e.base_salary_mxn)
      }));
      this._tables.rrhh.updateData(data);
    }
  },

  buildReportContext() {
    return {
      reportId: this.reportId,
      filters: { ...this.reportFilters },
      employees: TalentoData.employees,
      payroll: TalentoData.payroll,
      courses: TalentoData.courses,
      generatedAt: new Date().toLocaleString('es-MX', { dateStyle: 'full', timeStyle: 'medium' })
    };
  },

  showPreview() {
    const ctx = this.buildReportContext();
    const def = TalentoData.REPORT_DEFINITIONS.find(r => r.id === this.reportId);
    const html = TalentoData.buildReportPreviewHtml(ctx);

    document.querySelector('.talento-preview-overlay')?.remove();
    const overlay = document.createElement('div');
    overlay.className = 'talento-preview-overlay';
    overlay.innerHTML = `
      <div class="talento-preview-modal" role="dialog">
        <div class="talento-preview-modal-header">
          <h3>Vista previa — ${def?.title || this.reportId}</h3>
          <button class="btn btn-sm talento-preview-close">✕</button>
        </div>
        <div class="talento-preview-modal-body">${html}</div>
        <div class="talento-preview-modal-footer">
          <button class="btn talento-preview-close">Cerrar</button>
          <button class="btn btn-primary" id="talento-preview-pdf">📄 Descargar PDF</button>
        </div>
      </div>`;

    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    overlay.querySelectorAll('.talento-preview-close').forEach(btn => {
      btn.addEventListener('click', () => overlay.remove());
    });
    overlay.querySelector('#talento-preview-pdf')?.addEventListener('click', () => {
      TalentoData.generatePdfReport(ctx);
      overlay.remove();
    });
    document.body.appendChild(overlay);
  }
};

window.TalentoModule = TalentoModule;