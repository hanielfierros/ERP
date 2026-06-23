/* Talento — datos, constantes y utilidades de reportes */
const TalentoData = {
  STATUS_COLORS: {
    Activo: { bg: '#E8F8EC', color: '#1B7A2B', label: 'Activo' },
    Prospecto: { bg: '#E8F2FF', color: '#0066CC', label: 'Prospecto' },
    Renuncia: { bg: '#FFF4E5', color: '#C93400', label: 'Renuncia' },
    Despedido: { bg: '#FFEBE9', color: '#D70015', label: 'Despedido' }
  },

  CRITICALITY_COLORS: {
    Bajo: { bg: '#F5F5F7', color: '#6E6E73', icon: '○' },
    Medio: { bg: '#FFF9E6', color: '#996600', icon: '◐' },
    Alto: { bg: '#FFF0E5', color: '#C93400', icon: '◑' },
    'Crítico': { bg: '#FFEBE9', color: '#D70015', icon: '●' }
  },

  TALENTO_TABS: [
    { key: 'rrhh', label: 'Recursos Humanos', index: 0 },
    { key: 'nomina', label: 'Nómina', index: 1 },
    { key: 'capacitacion', label: 'Capacitación', index: 2 },
    { key: 'talento-reportes', label: 'Generación de Reportes', index: 3 }
  ],

  DEPARTMENTS: ['Cocina', 'Servicio', 'Bar', 'Administración', 'Logística', 'Marketing', 'Recursos Humanos'],

  REPORT_DEFINITIONS: [
    { id: 'lista-empleados', title: 'Lista de Empleados', description: 'Directorio completo con datos personales y laborales', category: 'rrhh', filterFields: ['employeeStatus', 'department', 'criticality'] },
    { id: 'nomina-recibos', title: 'Recibos de Nómina', description: 'Percepciones, deducciones y neto por empleado', category: 'nomina', filterFields: ['dateFrom', 'dateTo', 'payrollType', 'department', 'employeeIds'] },
    { id: 'asistencia-faltas', title: 'Reporte de Asistencia y Faltas', description: 'Entradas, salidas, retardos, faltas y permisos', category: 'rrhh', filterFields: ['dateFrom', 'dateTo', 'department', 'employeeStatus'] },
    { id: 'incidencias', title: 'Reporte de Incidencias', description: 'Retardos, faltas injustificadas e incapacidades', category: 'nomina', filterFields: ['dateFrom', 'dateTo', 'department'] },
    { id: 'rotacion', title: 'Reporte de Rotación de Personal', description: 'Altas, bajas, renuncias y despidos del periodo', category: 'rrhh', filterFields: ['dateFrom', 'dateTo', 'department'] },
    { id: 'actas-admin', title: 'Reporte de Actas Administrativas', description: 'Sanciones, actas y empleados críticos', category: 'rrhh', filterFields: ['criticality', 'department', 'employeeStatus'] },
    { id: 'empleados-estatus', title: 'Reporte de Empleados por Estatus', description: 'Distribución Activo, Prospecto, Renuncia, Despedido', category: 'rrhh', filterFields: ['employeeStatus', 'department'] },
    { id: 'imss', title: 'Reporte de Cumplimiento IMSS', description: 'NSS, cuotas y obligaciones patronales', category: 'nomina', filterFields: ['dateFrom', 'dateTo', 'department'] },
    { id: 'desempeno', title: 'Reporte de Desempeño', description: 'Evaluaciones, objetivos y productividad', category: 'rrhh', filterFields: ['department', 'criticality', 'employeeIds'] },
    { id: 'vacaciones-prestaciones', title: 'Reporte de Vacaciones y Prestaciones', description: 'Vacaciones, aguinaldo, prima vacacional y fondo de ahorro', category: 'nomina', filterFields: ['dateFrom', 'dateTo', 'department'] },
    { id: 'altas-bajas', title: 'Reporte de Altas y Bajas', description: 'Movimientos de personal en el periodo', category: 'rrhh', filterFields: ['dateFrom', 'dateTo', 'department'] },
    { id: 'horas-extras', title: 'Reporte de Horas Extras', description: 'Horas extras trabajadas y pagadas', category: 'nomina', filterFields: ['dateFrom', 'dateTo', 'department'] },
    { id: 'costos-personal', title: 'Reporte de Costos de Personal', description: 'Costo total de nómina y prestaciones', category: 'nomina', filterFields: ['dateFrom', 'dateTo', 'department', 'payrollType'] },
    { id: 'acumulados', title: 'Reporte de Acumulados Anuales', description: 'Percepciones y deducciones acumuladas del ejercicio', category: 'nomina', filterFields: ['dateFrom', 'dateTo', 'department'] },
    { id: 'cursos-impartidos', title: 'Reporte de Cursos Impartidos', description: 'Nombre, fecha, instructor, área y asistentes', category: 'capacitacion', filterFields: ['dateFrom', 'dateTo', 'department'] },
    { id: 'participacion', title: 'Reporte de Participación', description: 'Empleados capacitados, asistencia y horas por persona', category: 'capacitacion', filterFields: ['dateFrom', 'dateTo', 'department', 'employeeIds'] },
    { id: 'evaluacion-cap', title: 'Reporte de Evaluación de Capacitación', description: 'Resultados de exámenes y retroalimentación', category: 'capacitacion', filterFields: ['dateFrom', 'dateTo', 'department'] },
    { id: 'certificaciones', title: 'Reporte de Certificaciones', description: 'Certificaciones obtenidas, vigencia y personal certificado', category: 'capacitacion', filterFields: ['department', 'employeeIds'] },
    { id: 'anual-capacitacion', title: 'Reporte Anual de Capacitación', description: 'Total cursos, participantes, horas e inversión', category: 'capacitacion', filterFields: ['dateFrom', 'dateTo'] }
  ],

  employees: null,
  payroll: null,
  courses: null,
  enrollments: null,

  init() {
    const imported = window.ERPData?.modulos?.talento;
    if (imported?.employees?.length) {
      this.employees = imported.employees;
      this.payroll = imported.payroll || imported.nomina || this.generatePayroll(this.employees);
      this.courses = imported.courses || imported.cursos || this.generateCourses();
      this.enrollments = imported.enrollments || imported.inscripciones || this.generateEnrollments(this.employees, this.courses);
      return;
    }
    if (this.employees) return;
    this.employees = this.generateEmployees();
    this.payroll = this.generatePayroll(this.employees);
    this.courses = this.generateCourses();
    this.enrollments = this.generateEnrollments(this.employees, this.courses);
  },

  pad(n) { return String(n).padStart(3, '0'); },
  date(y, m, d) { return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; },

  generateEmployees() {
    const FIRST = ['Carlos', 'María', 'José', 'Ana', 'Luis', 'Patricia', 'Roberto', 'Laura', 'Miguel', 'Sofía', 'Diego', 'Valeria', 'Fernando', 'Gabriela', 'Ricardo', 'Daniela', 'Alejandro', 'Carmen', 'Jorge', 'Elena', 'Arturo', 'Isabel', 'Raúl', 'Verónica', 'Héctor', 'Adriana', 'Óscar', 'Claudia', 'Sergio', 'Mónica', 'Iván', 'Natalia', 'Eduardo', 'Paola', 'Manuel', 'Rosa', 'Francisco', 'Lucía'];
    const LAST = ['García', 'López', 'Martínez', 'Hernández', 'González', 'Rodríguez', 'Pérez', 'Sánchez', 'Ramírez', 'Torres', 'Flores', 'Rivera', 'Gómez', 'Díaz', 'Cruz', 'Morales', 'Reyes', 'Gutiérrez', 'Ortiz', 'Ruiz', 'Mendoza', 'Vargas', 'Castillo', 'Jiménez', 'Ramos', 'Chávez', 'Medina', 'Aguilar', 'Vega', 'Rojas', 'Silva', 'Campos', 'Guerrero', 'Soto', 'Delgado', 'Peña', 'Contreras', 'Navarro'];
    const POSITIONS = {
      Cocina: ['Chef Ejecutivo', 'Sous Chef', 'Cocinero', 'Ayudante de cocina', 'Preparador de sushi'],
      Servicio: ['Mesero', 'Hostess', 'Capitán de meseros', 'Runner'],
      Bar: ['Bartender', 'Ayudante de bar'],
      Administración: ['Gerente General', 'Contador', 'Asistente administrativo', 'Recepcionista'],
      Logística: ['Encargado de almacén', 'Repartidor', 'Comprador'],
      Marketing: ['Community Manager', 'Diseñador'],
      'Recursos Humanos': ['Coordinador RH', 'Analista de nómina']
    };
    const CONTRACTS = ['Contrato indefinido', 'Temporal', 'Honorarios', 'Contrato eventual', 'Contrato a tiempo parcial', 'Trabajo remoto'];
    const STATUSES = ['Activo', 'Activo', 'Activo', 'Activo', 'Activo', 'Prospecto', 'Renuncia', 'Despedido'];
    const CRIT = ['Bajo', 'Bajo', 'Bajo', 'Medio', 'Alto', 'Crítico'];
    const depts = Object.keys(POSITIONS);

    return Array.from({ length: 38 }, (_, i) => {
      const dept = depts[i % depts.length];
      const pos = POSITIONS[dept][i % POSITIONS[dept].length];
      const status = STATUSES[i % STATUSES.length];
      const crit = CRIT[i % CRIT.length];
      const adminRecords = crit === 'Crítico' ? 2 + (i % 3) : crit === 'Alto' ? 1 : 0;
      const sanctions = crit === 'Crítico' ? 2 : crit === 'Alto' ? 1 : 0;
      const absences = crit === 'Crítico' ? 8 + (i % 5) : crit === 'Alto' ? 4 : i % 3;
      const late = crit === 'Crítico' ? 12 : crit === 'Alto' ? 6 : i % 4;
      const perf = crit === 'Crítico' ? 2.1 + (i % 3) * 0.2 : crit === 'Alto' ? 2.8 : 3.5 + (i % 15) * 0.1;

      return {
        id: `emp-${i + 1}`,
        employee_number: `SNK-${this.pad(i + 1)}`,
        full_name: `${FIRST[i]} ${LAST[i]} ${LAST[(i + 5) % LAST.length]}`,
        birth_date: this.date(1985 + (i % 18), 1 + (i % 12), 1 + (i % 28)),
        marital_status: ['Soltero', 'Casado', 'Unión libre', 'Divorciado'][i % 4],
        address: `Calle ${10 + i} #${100 + i * 3}, Col. Centro, Culiacán, Sinaloa`,
        phone: `667${String(1000000 + i * 12345).slice(0, 7)}`,
        emergency_phone: `667${String(2000000 + i * 9876).slice(0, 7)}`,
        email: `${FIRST[i].toLowerCase()}.${LAST[i].toLowerCase()}@sakuranikkei.mx`,
        rfc: `GARL${String(850101 + i).slice(0, 6)}A${String.fromCharCode(65 + (i % 26))}${String.fromCharCode(65 + ((i + 3) % 26))}`,
        curp: `GARL850101HSR${String.fromCharCode(65 + (i % 26))}${String.fromCharCode(65 + ((i + 2) % 26))}${String(10 + i).padStart(2, '0')}`,
        nss: `${String(10000000000 + i * 111111).slice(0, 11)}`,
        position: pos,
        department: dept,
        hire_date: this.date(2022 + (i % 4), 1 + (i % 12), 1 + (i % 20)),
        base_salary_mxn: 12000 + (i % 10) * 2500 + (dept === 'Cocina' ? 3000 : 0),
        contract_type: CONTRACTS[i % CONTRACTS.length],
        schedule: i % 3 === 0 ? 'Matutino 7:00-15:00' : i % 3 === 1 ? 'Vespertino 15:00-23:00' : 'Mixto',
        employee_status: status,
        criticality: crit,
        is_critical: crit === 'Alto' || crit === 'Crítico',
        performance_score: Math.round(perf * 10) / 10,
        admin_records: adminRecords,
        sanctions,
        absences_ytd: absences,
        late_arrivals_ytd: late,
        training_hours: 8 + (i % 40),
        trainings_completed: 1 + (i % 6),
        vacation_days_used: i % 8,
        vacation_days_total: 12,
        notes: crit === 'Crítico' ? 'Actas administrativas vigentes — seguimiento RH' : status === 'Prospecto' ? 'En proceso de inducción' : ''
      };
    });
  },

  generatePayroll(employees) {
    const periods = ['2026-05-Q1', '2026-05-Q2', '2026-06-Q1', '2026-06-Q2'];
    const types = ['Quincenal', 'Quincenal', 'Semanal', 'Mensual'];
    const records = [];
    employees.filter(e => e.employee_status === 'Activo').forEach((emp, i) => {
      periods.forEach((period, pi) => {
        const overtime = (emp.late_arrivals_ytd > 5 ? 4 : 0) + (i % 3);
        const overtimePay = overtime * 180;
        const bonuses = emp.performance_score >= 4 ? 800 : 0;
        const gross = emp.base_salary_mxn / 2 + overtimePay + bonuses;
        const isr = gross * 0.12;
        const imss = gross * 0.045;
        records.push({
          id: `pay-${emp.id}-${pi}`,
          employee_id: emp.id,
          employee_name: emp.full_name,
          period,
          payroll_type: types[pi % types.length],
          base_salary: emp.base_salary_mxn / 2,
          overtime_pay: overtimePay,
          bonuses,
          commissions: emp.department === 'Servicio' ? 500 + (i % 4) * 100 : 0,
          benefits: 350,
          gross_pay: Math.round(gross),
          isr: Math.round(isr),
          imss: Math.round(imss),
          infonavit: i % 5 === 0 ? 450 : 0,
          other_deductions: emp.sanctions > 0 ? 200 : 0,
          net_pay: Math.round(gross - isr - imss - (i % 5 === 0 ? 450 : 0) - (emp.sanctions > 0 ? 200 : 0)),
          days_worked: 15 - (emp.absences_ytd > 3 ? 1 : 0),
          absences: emp.absences_ytd > 5 ? 1 : 0,
          late_arrivals: emp.late_arrivals_ytd % 4,
          overtime_hours: overtime,
          department: emp.department,
          employee_status: emp.employee_status
        });
      });
    });
    return records;
  },

  generateCourses() {
    const COURSE_NAMES = [
      { name: 'Inducción Sakura Nikkei', cat: 'Inducción de Personal' },
      { name: 'Manipulación de Alimentos NOM-251', cat: 'Capacitación en Seguridad' },
      { name: 'Técnicas de Sushi Avanzado', cat: 'Capacitación Técnica' },
      { name: 'Servicio al Cliente Premium', cat: 'Desarrollo de Habilidades Blandas' },
      { name: 'Primeros Auxilios', cat: 'Capacitación en Seguridad' },
      { name: 'Liderazgo para Supervisores', cat: 'Desarrollo de Habilidades Blandas' },
      { name: 'Sistema ERP Eben Ezer', cat: 'Capacitación Técnica' },
      { name: 'Prevención de Accidentes', cat: 'Capacitación en Seguridad' },
      { name: 'NOM-035 Factores de Riesgo Psicosocial', cat: 'Capacitación Continua' },
      { name: 'Coctelería Nikkei', cat: 'Capacitación Técnica' }
    ];
    return COURSE_NAMES.map((c, i) => ({
      id: `course-${i + 1}`,
      course_name: c.name,
      category: c.cat,
      start_date: this.date(2026, 1 + (i % 6), 5 + i * 2),
      end_date: this.date(2026, 1 + (i % 6), 7 + i * 2),
      instructor: ['Lic. Ana Torres', 'Chef Kenji Yamamoto', 'Psic. Laura Méndez', 'Ing. Roberto Silva'][i % 4],
      department: this.DEPARTMENTS[i % this.DEPARTMENTS.length],
      attendees: 8 + (i % 15),
      hours: 4 + (i % 3) * 4,
      completion_rate: 75 + (i % 20),
      avg_score: 7.5 + (i % 3) * 0.5,
      status: ['Completado', 'Completado', 'En curso', 'Programado'][i % 4]
    }));
  },

  generateEnrollments(employees, courses) {
    const enrollments = [];
    employees.filter(e => e.employee_status === 'Activo').forEach((emp, i) => {
      const course = courses[i % courses.length];
      enrollments.push({
        id: `enr-${emp.id}-${course.id}`,
        employee_id: emp.id,
        employee_name: emp.full_name,
        course_name: course.course_name,
        attendance_pct: 70 + (i % 30),
        score: 6 + (i % 4) * 0.75,
        certified: i % 3 !== 0,
        certification_expiry: i % 3 !== 0 ? this.date(2027, 6, 30) : '',
        hours: course.hours,
        department: emp.department
      });
    });
    return enrollments;
  },

  formatMoney(n) {
    return `$${Number(n).toLocaleString('es-MX')}`;
  },

  statusBadge(status) {
    const s = this.STATUS_COLORS[status] || { bg: '#F5F5F7', color: '#6E6E73', label: status };
    return `<span class="talento-badge" style="background:${s.bg};color:${s.color}">${s.label}</span>`;
  },

  criticalityBadge(crit) {
    const c = this.CRITICALITY_COLORS[crit] || { bg: '#F5F5F7', color: '#6E6E73', icon: '○' };
    return `<span class="talento-badge" style="background:${c.bg};color:${c.color}">${c.icon} ${crit}</span>`;
  },

  criticalFlag(isCritical) {
    return isCritical
      ? '<span class="talento-alert">⚠ Crítico</span>'
      : '<span class="talento-ok">—</span>';
  },

  getKpiSummary(employees, courses) {
    const activos = employees.filter(e => e.employee_status === 'Activo').length;
    const criticos = employees.filter(e => e.is_critical).length;
    const rotacion = employees.filter(e => e.employee_status === 'Renuncia' || e.employee_status === 'Despedido').length;
    const rotacionPct = Math.round((rotacion / employees.length) * 1000) / 10;
    const avgPerf = Math.round((employees.reduce((s, e) => s + e.performance_score, 0) / employees.length) * 10) / 10;
    const trainingCompliance = Math.round((employees.filter(e => e.trainings_completed >= 2).length / Math.max(activos, 1)) * 100);
    const avgTrainingHours = Math.round(employees.reduce((s, e) => s + e.training_hours, 0) / employees.length);
    const coursesCompleted = courses.filter(c => c.status === 'Completado').length;

    return [
      { label: 'Empleados activos', value: String(activos), sub: `de ${employees.length} total`, color: '#34C759' },
      { label: 'Trabajadores críticos', value: String(criticos), sub: 'Actas / sanciones / bajo desempeño', color: criticos > 5 ? '#FF3B30' : '#FF9500' },
      { label: 'Rotación de personal', value: `${rotacionPct}%`, sub: `${rotacion} bajas en plantilla`, color: '#007AFF' },
      { label: 'Desempeño promedio', value: `${avgPerf}/5`, sub: 'Evaluación general', color: avgPerf >= 3.5 ? '#34C759' : '#FF9500' },
      { label: 'Cumplimiento capacitación', value: `${trainingCompliance}%`, sub: '≥2 cursos por empleado activo', color: '#5856D6' },
      { label: 'Horas capacitación prom.', value: String(avgTrainingHours), sub: `${coursesCompleted} cursos completados`, color: '#AF52DE' }
    ];
  },

  filterEmployees(employees, filters) {
    return employees.filter(e => {
      if (filters.employeeStatus !== 'Todos' && e.employee_status !== filters.employeeStatus) return false;
      if (filters.department && filters.department !== 'Todos' && e.department !== filters.department) return false;
      if (filters.criticality !== 'Todos' && e.criticality !== filters.criticality) return false;
      if (filters.employeeIds?.length && !filters.employeeIds.includes(e.id)) return false;
      return true;
    });
  },

  defaultReportFilters() {
    return {
      dateFrom: '2026-01-01',
      dateTo: '2026-06-30',
      employeeStatus: 'Todos',
      department: 'Todos',
      criticality: 'Todos',
      employeeIds: [],
      payrollType: 'Todos'
    };
  },

  buildReportPreviewHtml(ctx) {
    const def = this.REPORT_DEFINITIONS.find(r => r.id === ctx.reportId);
    const filtered = this.filterEmployees(ctx.employees, ctx.filters);
    const rows = filtered.slice(0, 30).map(e => `
      <tr><td>${e.employee_number}</td><td>${e.full_name}</td><td>${e.department}</td><td>${e.position}</td><td>${e.employee_status}</td><td>${e.criticality}</td></tr>
    `).join('');

    return `
      <div class="talento-preview-doc">
        <div class="talento-preview-header">
          <div class="tp-title">EBEN EZER AVIATION</div>
          <div class="tp-sub">Departamento de Ingeniería Aeronáutica Aplicada</div>
          <div class="tp-tag">Sakura Nikkei Sushi — Culiacán HQ</div>
        </div>
        <div class="talento-preview-body">
          <h2>${def?.title || ctx.reportId}</h2>
          <p class="tp-desc">${def?.description || ''}</p>
          <p class="tp-meta"><strong>Generado:</strong> ${ctx.generatedAt}</p>
          <p class="tp-meta"><strong>Registros:</strong> ${filtered.length} empleados · Periodo ${ctx.filters.dateFrom} — ${ctx.filters.dateTo}</p>
          <table class="talento-preview-table">
            <thead><tr><th>No.</th><th>Nombre</th><th>Depto.</th><th>Puesto</th><th>Estatus</th><th>Criticidad</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
          ${filtered.length > 30 ? `<p class="tp-more">… y ${filtered.length - 30} registros adicionales en el PDF completo</p>` : ''}
        </div>
      </div>`;
  },

  generatePdfReport(ctx) {
    const { jsPDF } = window.jspdf || {};
    if (!jsPDF) {
      Notifications?.toast('jsPDF no cargado — use Previsualizar / Imprimir');
      return;
    }
    const def = this.REPORT_DEFINITIONS.find(r => r.id === ctx.reportId);
    const filtered = this.filterEmployees(ctx.employees, ctx.filters);
    const doc = new jsPDF();
    const HEADER_LEGEND = 'Departamento de Ingeniería Aeronáutica Aplicada';

    doc.setFillColor(0, 122, 255);
    doc.rect(0, 0, 210, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.text('EBEN EZER AVIATION', 14, 12);
    doc.setFontSize(9);
    doc.text(HEADER_LEGEND, 14, 18);
    doc.text('Sakura Nikkei Sushi — Culiacán, Sinaloa', 14, 23);
    doc.setFontSize(8);
    doc.text(`Generado: ${ctx.generatedAt}`, 140, 12);
    doc.setTextColor(29, 29, 31);
    doc.setFontSize(16);
    doc.text(def?.title || 'Reporte RH', 14, 40);
    doc.setDrawColor(0, 122, 255);
    doc.line(14, 44, 196, 44);
    doc.setFontSize(10);
    doc.setTextColor(110, 110, 115);
    doc.text(def?.description || '', 14, 52);
    doc.text(`Periodo: ${ctx.filters.dateFrom} — ${ctx.filters.dateTo}`, 14, 58);
    doc.text(`Total registros: ${filtered.length}`, 14, 64);

    const head = [['No.', 'Nombre', 'Depto.', 'Puesto', 'Estatus', 'Criticidad', 'Desempeño']];
    const body = filtered.map(e => [
      e.employee_number, e.full_name, e.department, e.position,
      e.employee_status, e.criticality, String(e.performance_score)
    ]);

    doc.autoTable({
      startY: 72,
      head,
      body,
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [0, 122, 255], textColor: 255 },
      alternateRowStyles: { fillColor: [245, 245, 247] }
    });

    if (ctx.reportId.includes('nomina') || ctx.reportId === 'costos-personal') {
      const y = doc.lastAutoTable?.finalY ?? 120;
      doc.setFontSize(11);
      doc.setTextColor(29, 29, 31);
      doc.text('Resumen de nómina (muestra)', 14, y + 12);
      const payFiltered = ctx.payroll.filter(p => filtered.some(e => e.id === p.employee_id));
      doc.autoTable({
        startY: y + 16,
        head: [['Empleado', 'Periodo', 'Bruto', 'Deducciones', 'Neto']],
        body: payFiltered.slice(0, 20).map(p => [
          p.employee_name, p.period,
          this.formatMoney(p.gross_pay),
          this.formatMoney(p.isr + p.imss + p.other_deductions),
          this.formatMoney(p.net_pay)
        ]),
        styles: { fontSize: 8 },
        headStyles: { fillColor: [52, 199, 89] }
      });
    }

    doc.setFontSize(8);
    doc.setTextColor(142, 142, 147);
    const pageH = doc.internal.pageSize.height;
    doc.text('EBEN EZER AVIATION ERP V8 — Documento generado automáticamente', 14, pageH - 10);
    doc.save(`Reporte-${ctx.reportId}-${new Date().toISOString().slice(0, 10)}.pdf`);
    Notifications?.toast('PDF generado correctamente');
  }
};

window.TalentoData = TalentoData;