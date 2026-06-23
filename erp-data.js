/**
 * ═══════════════════════════════════════════════════════════════════════════════
 *  ERP DATA — FUENTE CENTRALIZADA DE DATOS ESTÁTICOS Y SEMILLA
 *  ERP EBEN EZER AVIATION V34 (capa legacy — DataCore es la fuente de verdad)
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 *  ¿QUÉ SE CENTRALIZÓ Y POR QUÉ?
 *  ─────────────────────────────
 *  Antes, los datos mock del dashboard (mock-data.js), constantes de Flight Watch
 *  (flight-watch-data.js), planeación estratégica (planeacion-data.js) y las
 *  semillas de cada módulo (*-data.js) vivían dispersos. Eso dificultaba:
 *    · Cambiar el perfil de negocio (Sakura → Eben Ezer Aviation)
 *    · Migrar a un backend JSON (fetch('data.json'))
 *    · Mantener coherencia de responsables, KPIs y alertas entre módulos
 *
 *  Este archivo unifica todo en window.ERPData y expone cargarDatosERP() como
 *  punto de entrada único. Los archivos legacy siguen existiendo por compatibilidad;
 *  _hidratarProxies() sincroniza MockData y las constantes globales FW_* para que
 *  el código existente siga funcionando sin refactor masivo.
 *
 *  USO:
 *    await cargarDatosERP();  // después de cargar los *-data.js en index.html
 * ═══════════════════════════════════════════════════════════════════════════════
 */

/* ── Utilidad: invoca generador de semilla de un módulo de forma segura ── */
function _invocarSemilla(modulo, metodo, nombreModulo) {
  try {
    if (typeof modulo === 'undefined' || typeof modulo[metodo] !== 'function') {
      return null;
    }
    return modulo[metodo].call(modulo);
  } catch (e) {
    console.warn(`ERPData: no se pudo generar semilla de ${nombreModulo}.${metodo}()`, e);
    return null;
  }
}

/**
 * Construye el catálogo KPI centralizado.
 * Prioriza KpiData (kpi-data.js) si ya está cargado; si no, usa copia embebida.
 * La estructura replica areas + catalog + reportDefinitions de kpi-data.js.
 */
function _construirKpiCatalog() {
  if (typeof KpiData !== 'undefined' && KpiData.areas && KpiData.catalog) {
    return {
      fuente: 'KpiData',
      areas: JSON.parse(JSON.stringify(KpiData.areas)),
      catalog: JSON.parse(JSON.stringify(KpiData.catalog)),
      reportDefinitions: JSON.parse(JSON.stringify(KpiData.reportDefinitions || {})),
      inverseMetrics: [...(KpiData.inverseMetrics || [])]
    };
  }

  /* Áreas adaptadas a Eben Ezer Aviation (aviación, MRO, aduanas, formación) */
  const areas = [
    { id: 'ventas', label: 'Ventas & Servicios', icon: '🛒', color: '#007AFF' },
    { id: 'finanzas', label: 'Finanzas', icon: '💰', color: '#34C759' },
    { id: 'rrhh', label: 'Recursos Humanos', icon: '👥', color: '#AF52DE' },
    { id: 'operaciones', label: 'Operaciones Aéreas', icon: '✈️', color: '#FF9500' },
    { id: 'servicio_cliente', label: 'Servicio al Cliente', icon: '🎧', color: '#5AC8FA' },
    { id: 'marketing', label: 'Marketing', icon: '📣', color: '#FF2D55' },
    { id: 'logistica', label: 'Logística e Inventarios', icon: '🚛', color: '#5856D6' },
    { id: 'calidad', label: 'Calidad & SMS', icon: '✅', color: '#30B0C7' },
    { id: 'aduanas', label: 'Aduanas & Comercio Exterior', icon: '🛃', color: '#FF6482' },
    { id: 'direccion', label: 'Dirección y Gestión', icon: '🏢', color: '#8E8E93' }
  ];

  return {
    fuente: 'erp-data-embebido',
    areas,
    catalog: {
      ventas: {
        quantitative: {
          'Ventas e ingresos': ['Ventas totales ($)', 'Ingresos totales ($)', 'Crecimiento de ventas (%)', 'Ventas por línea de servicio', 'Ventas por cliente aeronáutico', 'Contratos MRO activos'],
          Clientes: ['Número de clientes nuevos', 'Tasa de retención de clientes (%)', 'Valor de vida del cliente (CLV)', 'Clientes recurrentes (%)'],
          Conversión: ['Tasa de conversión (%)', 'Prospectos (leads) calificados', 'Costo de adquisición de clientes (CAC)'],
          Rentabilidad: ['Margen de ganancia (%)', 'ROI comercial (%)', 'Rentabilidad por proyecto aeronáutico']
        },
        qualitative: ['Satisfacción del cliente', 'Confianza en la marca EEA', 'Experiencia de servicio aeronáutico', 'Profesionalismo comercial']
      },
      finanzas: KpiData?.catalog?.finanzas || {
        quantitative: {
          'Ingresos y rentabilidad': ['Ingresos totales', 'Utilidad neta', 'EBITDA', 'Margen de utilidad neta (%)'],
          Liquidez: ['Razón circulante', 'Flujo de efectivo', 'Capital de trabajo'],
          Endeudamiento: ['Nivel de endeudamiento (%)', 'Cobertura de intereses'],
          'Eficiencia financiera': ['Rotación de cuentas por cobrar', 'Rotación de inventarios', 'DSO', 'DPO']
        },
        qualitative: ['Transparencia financiera', 'Estabilidad financiera', 'Calidad de controles internos']
      },
      operaciones: {
        quantitative: {
          'Disponibilidad': ['Disponibilidad de flota (%)', 'MTBF (horas)', 'MTTR (horas)', 'Tasa de cumplimiento de vuelos (%)'],
          'Mantenimiento': ['Órdenes MRO abiertas', 'Horas de mantenimiento programado', 'Backlog MRO ($)'],
          'Formación': ['Horas de entrenamiento impartidas', 'Tasa de aprobación AFAC (%)', 'Alumnos certificados']
        },
        qualitative: ['Seguridad operacional (SMS)', 'Cumplimiento procedimientos AFAC', 'Cultura de seguridad']
      },
      aduanas: {
        quantitative: {
          'Pedimentos': ['Pedimentos tramitados', 'Tiempo promedio de despacho (días)', 'Cumplimiento aduanal (%)', 'Costo unitario por pedimento'],
          'OEA': ['Requisitos OEA completados (%)', 'Score de cumplimiento OEA']
        },
        qualitative: ['Confiabilidad en clasificación arancelaria', 'Relación con autoridades aduaneras']
      },
      calidad: {
        quantitative: {
          Indicadores: ['FPY — First Pass Yield (%)', 'No conformidades abiertas', 'Auditorías completadas', 'Cumplimiento AS9100 (%)']
        },
        qualitative: ['Percepción de calidad del servicio', 'Cumplimiento SMS', 'Mejora continua']
      },
      direccion: {
        quantitative: {},
        qualitative: ['Alineación estratégica', 'Liderazgo directivo', 'Gobernanza corporativa', 'Ética empresarial']
      }
    },
    reportDefinitions: {
      leading: { title: 'KPI Predictivos (Leading)', subtitle: 'Anticipan resultados futuros', items: ['Reporte de prospectos comerciales', 'Reporte de capacitación programada AFAC', 'Reporte de riesgos operativos SMS', 'Reporte de inventario proyectado'] },
      lagging: { title: 'KPI Retrospectivos (Lagging)', subtitle: 'Miden resultados que ya ocurrieron', items: ['Reporte de ventas mensuales', 'Reporte de utilidades', 'Reporte de rotación de personal', 'Reporte de pedimentos tramitados', 'Reporte de resultados financieros'] },
      efficacy: { title: 'KPI de Eficacia', subtitle: 'Miden si se alcanzó una meta u objetivo', items: ['Reporte de cumplimiento de ventas', 'Reporte de cumplimiento MRO', 'Reporte de cumplimiento OEA', 'Reporte de cumplimiento de objetivos estratégicos'] },
      efficiency: { title: 'KPI de Eficiencia', subtitle: 'Miden cómo se utilizaron los recursos', items: ['Reporte de productividad por empleado', 'Reporte de eficiencia logística', 'Reporte de utilización de flota', 'Reporte de optimización de recursos'] }
    },
    inverseMetrics: ['costo', 'cac', 'ausentismo', 'rotación', 'merma', 'defectuoso', 'retrabajo', 'accidente', 'retraso', 'nc abierta']
  };
}

/**
 * Lista unificada de responsables — Eben Ezer Aviation (no restaurante).
 * Usada por dashboard, Flight Watch, planeación y bitácoras de módulos.
 */
function _construirResponsables() {
  return [
    { id: 'haniel',   nombre: 'Ing. Haniel Fierros',     cargo: 'CEO / Director General',           area: 'Dirección General',           iniciales: 'HF', email: 'haniel.fierros@ebenezeraviation.com' },
    { id: 'lucia',    nombre: 'Lic. Lucía Mendoza',      cargo: 'Directora de Operaciones',        area: 'Operaciones Aéreas',          iniciales: 'LM' },
    { id: 'carlos',   nombre: 'Cap. Carlos Ríos',        cargo: 'Jefe de Entrenamiento AFAC',      area: 'Formación Aeronáutica',       iniciales: 'CR' },
    { id: 'ana',      nombre: 'Ing. Ana Torres',         cargo: 'Líder RPAS & Agroaviónica',       area: 'Innovación Agroaviónica',     iniciales: 'AT' },
    { id: 'miguel',   nombre: 'Ing. Miguel Sánchez',     cargo: 'Coordinador Cloud Seeding',       area: 'Innovación Agroaviónica',     iniciales: 'MS' },
    { id: 'patricia', nombre: 'Lic. Patricia Vega',      cargo: 'Gerente Calidad & SMS',           area: 'Calidad & SMS',               iniciales: 'PV' },
    { id: 'roberto',  nombre: 'C.P. Roberto Delgado',    cargo: 'Director Financiero',             area: 'Finanzas',                    iniciales: 'RD' },
    { id: 'sofia',    nombre: 'Lic. Sofía Herrera',      cargo: 'Directora de Talento Humano',     area: 'Recursos Humanos',            iniciales: 'SH' },
    { id: 'diego',    nombre: 'Dr. Diego Morales (IPN)', cargo: 'Enlace Académico & Alianzas',     area: 'Alianzas Estratégicas',       iniciales: 'DM' },
    { id: 'hector',   nombre: 'Ing. Héctor Chávez',      cargo: 'Gerente Aduanas & Comercio Ext.', area: 'Aduanas & Logística',         iniciales: 'HC' },
    { id: 'elena',    nombre: 'Ing. Elena Paz',          cargo: 'Gerente TI / ERP V32',            area: 'Dirección General',           iniciales: 'EP' }
  ];
}

/**
 * Constantes de planeación estratégica (antes en planeacion-data.js).
 * Visión/Misión adaptadas al contexto aeronáutico de Eben Ezer Aviation.
 */
function _construirPlaneacion() {
  return {
    storageKey: 'eea-planeacion-v32',
    vision: 'Ser la empresa de aviación y servicios aeronáuticos de referencia en el noroeste de México, reconocida por excelencia operativa, formación aeronáutica certificada AFAC, innovación en agroaviónica y cumplimiento SMS/AS9100 hacia 2030.',
    mision: 'Proveer soluciones integrales de aviación — formación, mantenimiento aeronáutico (MRO), operaciones RPAS, cloud seeding, aduanas y servicios aeronáuticos — con seguridad operacional, cumplimiento normativo mexicano e internacional, y tecnología ERP de vanguardia.',
    sections: [
      { key: 'planeacion-vision', label: 'Visión', icon: '🔭' },
      { key: 'planeacion-mision', label: 'Misión', icon: '🎯' },
      { key: 'planeacion-foda', label: 'Análisis FODA', icon: '📊' },
      { key: 'planeacion-cruzada', label: 'Matriz Cruzada', icon: '🔀' },
      { key: 'planeacion-objetivos', label: 'Objetivos Estratégicos', icon: '🏁' },
      { key: 'planeacion-bsc', label: 'Balanced Scorecard', icon: '⚖️' }
    ],
    matrixOrder: ['fortalezas', 'oportunidades', 'debilidades', 'amenazas'],
    quadrants: {
      fortalezas:    { label: 'Fortalezas',    short: 'F', icon: '💪', color: '#15803D', bg: '#22C55E', border: '#22C55E' },
      oportunidades: { label: 'Oportunidades', short: 'O', icon: '📈', color: '#1D4ED8', bg: '#3B82F6', border: '#3B82F6' },
      debilidades:   { label: 'Debilidades',   short: 'D', icon: '⚠️', color: '#C2410C', bg: '#F97316', border: '#F97316' },
      amenazas:      { label: 'Amenazas',      short: 'A', icon: '🚨', color: '#B91C1C', bg: '#EF4444', border: '#EF4444' }
    },
    cruzadaTypes: {
      FO: { label: 'FO', title: 'Fortalezas + Oportunidades', subtitle: 'Estrategias ofensivas', color: '#22C55E', icon: '🚀' },
      DO: { label: 'DO', title: 'Debilidades + Oportunidades', subtitle: 'Estrategias de reorientación', color: '#3B82F6', icon: '🔄' },
      FA: { label: 'FA', title: 'Fortalezas + Amenazas', subtitle: 'Estrategias defensivas', color: '#F97316', icon: '🛡️' },
      DA: { label: 'DA', title: 'Debilidades + Amenazas', subtitle: 'Estrategias de supervivencia', color: '#EF4444', icon: '⛔' }
    },
    prioridades: ['Alta', 'Media-Alta', 'Estratégica'],
    perspectivas: ['Financiera', 'Clientes', 'Procesos Internos', 'Aprendizaje y Crecimiento'],
    perspectivaColors: {
      'Financiera': '#007AFF',
      'Clientes': '#22C55E',
      'Procesos Internos': '#5856D6',
      'Aprendizaje y Crecimiento': '#AF52DE'
    },
    bscPerspectives: {
      financiera: { label: 'Perspectiva Financiera', color: '#007AFF', icon: '💰' },
      clientes: { label: 'Perspectiva de Clientes', color: '#22C55E', icon: '🤝' },
      procesos: { label: 'Procesos Internos', color: '#5856D6', icon: '⚙️' },
      aprendizaje: { label: 'Aprendizaje y Crecimiento', color: '#AF52DE', icon: '🎓' }
    },
    responsablesNombres: _construirResponsables().map(r => r.nombre)
  };
}

/**
 * Configuración Flight Watch — antes dispersa en flight-watch-data.js (Sakura).
 * Actualizada para Eben Ezer Aviation V32.
 */
function _construirFlightWatch() {
  return {
    storageKey: 'eea-flight-watch-v32',
    estados: {
      verde:    { label: 'En tiempo',         icon: '🟢', color: '#22C55E', clase: 'estado-verde' },
      amarillo: { label: 'Riesgo de retraso', icon: '🟡', color: '#EAB308', clase: 'estado-amarillo' },
      rojo:     { label: 'Retrasado',         icon: '🔴', color: '#EF4444', clase: 'estado-rojo' },
      negro:    { label: 'Suspendido',        icon: '⚫', color: '#64748B', clase: 'estado-negro' },
      azul:     { label: 'Finalizado',        icon: '🔵', color: '#0284C8', clase: 'estado-azul' }
    },
    periodos: [
      { id: '2026',      label: '2026' },
      { id: 'q2-2026',   label: 'Q2 2026' },
      { id: 'jun-2026',  label: 'Junio 2026' },
      { id: 'q3-2026',   label: 'Q3 2026' },
      { id: 'h2-2026',   label: 'H2 2026' }
    ],
    areas: [
      'Dirección General',
      'Operaciones Aéreas',
      'Formación Aeronáutica',
      'Innovación Agroaviónica',
      'Calidad & SMS',
      'Finanzas',
      'Recursos Humanos',
      'Aduanas & Logística',
      'Alianzas Estratégicas'
    ],
    modulos: [
      { id: 'dashboard',     label: 'Dashboard Ejecutivo',      icon: 'layout-dashboard', activo: false },
      { id: 'flight-watch',  label: 'Flight Watch',             icon: 'radar',            activo: true },
      { id: 'planeacion',    label: 'Planeación Estratégica',   icon: 'target',           activo: false },
      { id: 'finanzas',      label: 'Finanzas',                 icon: 'wallet',           activo: false },
      { id: 'contabilidad',  label: 'Contabilidad',             icon: 'book-open',        activo: false },
      { id: 'ventas',        label: 'Ventas & Servicios',       icon: 'shopping-cart',    activo: false },
      { id: 'crm',           label: 'CRM Aeronáutico',          icon: 'users',            activo: false },
      { id: 'compras',       label: 'Compras & Aduanas',        icon: 'package',          activo: false },
      { id: 'inventarios',   label: 'Inventarios & Partes',     icon: 'warehouse',        activo: false },
      { id: 'logistica',     label: 'Logística',                icon: 'truck',            activo: false },
      { id: 'mantenimiento', label: 'Mantenimiento Aeronáutico', icon: 'wrench',          activo: false },
      { id: 'calidad',       label: 'Calidad & SMS',            icon: 'shield-check',     activo: false },
      { id: 'talento',       label: 'Talento Humano',           icon: 'user-check',       activo: false },
      { id: 'bi',            label: 'Business Intelligence',    icon: 'bar-chart-3',      activo: false }
    ],
    responsables: _construirResponsables(),
    vistas: [
      { id: 'timeline',    label: 'Timeline / Gantt' },
      { id: 'roadmap',     label: 'Roadmap Estratégico' },
      { id: 'calor',       label: 'Mapa de Calor' },
      { id: 'riesgos',     label: 'Riesgos & Auditorías' },
      { id: 'kpis',        label: 'KPIs & BSC' },
      { id: 'presupuesto', label: 'Presupuesto' },
      { id: 'comando',     label: 'Centro de Comando' }
    ]
  };
}

/**
 * Dashboard ejecutivo — datos estáticos migrados desde mock-data.js (líneas 3-88).
 * Incluye KPIs, resúmenes, OKRs, ticker, notificaciones, alertas y pipeline.
 */
function _construirDashboard() {
  return {
    kpisEjecutivos: [
      { id: 'ingresos', label: 'Ingresos', value: 48500000, format: 'currency', change: 12.4, status: 'green', sparkline: [38,42,40,45,43,48,47,49] },
      { id: 'egresos', label: 'Egresos', value: 32100000, format: 'currency', change: 8.2, status: 'yellow', sparkline: [28,30,29,31,30,32,31,32] },
      { id: 'utilidad', label: 'Utilidad Neta', value: 16400000, format: 'currency', change: 18.7, status: 'green', sparkline: [10,12,11,14,13,16,15,16.4] },
      { id: 'ebitda', label: 'EBITDA', value: 19200000, format: 'currency', change: 15.3, status: 'green', sparkline: [14,15,16,17,16,18,19,19.2] },
      { id: 'roi', label: 'ROI', value: 24.8, format: 'percent', change: 3.2, status: 'green', sparkline: [18,20,21,22,23,24,24.5,24.8] },
      { id: 'roa', label: 'ROA', value: 14.2, format: 'percent', change: 1.8, status: 'blue', sparkline: [10,11,12,12.5,13,13.5,14,14.2] },
      { id: 'roe', label: 'ROE', value: 28.5, format: 'percent', change: 4.1, status: 'green', sparkline: [20,22,24,25,26,27,28,28.5] },
      { id: 'liquidez', label: 'Liquidez Corriente', value: 2.34, format: 'ratio', change: 0.12, status: 'green', sparkline: [1.8,1.9,2.0,2.1,2.2,2.25,2.3,2.34] },
      { id: 'endeudamiento', label: 'Endeudamiento', value: 0.42, format: 'ratio', change: -0.05, status: 'green', sparkline: [0.55,0.52,0.50,0.48,0.46,0.44,0.43,0.42] },
      { id: 'rotacion', label: 'Rotación Inventario', value: 6.8, format: 'ratio', change: 0.4, status: 'blue', sparkline: [5.5,5.8,6.0,6.2,6.4,6.5,6.7,6.8] },
      { id: 'margen', label: 'Margen Bruto', value: 38.5, format: 'percent', change: 2.1, status: 'green', sparkline: [32,33,34,35,36,37,38,38.5] },
      { id: 'productividad', label: 'Productividad', value: 92.3, format: 'percent', change: 5.6, status: 'green', sparkline: [80,82,85,87,88,90,91,92.3] },
      { id: 'cumplimiento', label: 'Cumplimiento', value: 96.8, format: 'percent', change: 1.2, status: 'green', sparkline: [90,91,92,93,94,95,96,96.8] },
      { id: 'satisfaccion', label: 'Satisfacción Cliente', value: 4.6, format: 'score', change: 0.3, status: 'green', sparkline: [4.0,4.1,4.2,4.3,4.4,4.5,4.5,4.6] },
      { id: 'calidad', label: 'Calidad (FPY)', value: 97.2, format: 'percent', change: 0.8, status: 'green', sparkline: [94,95,95.5,96,96.5,97,97.1,97.2] },
      { id: 'eficiencia', label: 'Eficiencia Operativa', value: 88.4, format: 'percent', change: 3.5, status: 'blue', sparkline: [78,80,82,84,85,86,87,88.4] },
      { id: 'oee', label: 'OEE', value: 82.5, format: 'percent', change: 2.8, status: 'blue', sparkline: [72,74,76,78,79,80,81,82.5] },
      { id: 'cashflow', label: 'Cash Flow Operativo', value: 12800000, format: 'currency', change: 14.2, status: 'green', sparkline: [8,9,10,11,11.5,12,12.5,12.8] },
      { id: 'forecast', label: 'Forecast Q3', value: 52000000, format: 'currency', change: 7.2, status: 'blue', sparkline: [40,42,44,46,48,50,51,52] },
      { id: 'pipeline', label: 'Pipeline Comercial', value: 38500000, format: 'currency', change: 22.1, status: 'green', sparkline: [20,22,25,28,30,33,36,38.5] },
      { id: 'backlog', label: 'Backlog', value: 15200000, format: 'currency', change: 8.5, status: 'yellow', sparkline: [10,11,12,12.5,13,14,14.5,15.2] },
      { id: 'proyectos', label: 'Proyectos Activos', value: 18, format: 'number', change: 2, status: 'blue', sparkline: [12,13,14,15,15,16,17,18] },
      { id: 'ordenes', label: 'Órdenes Abiertas', value: 247, format: 'number', change: -12, status: 'yellow', sparkline: [280,270,260,255,250,248,247,247] },
      { id: 'inventario', label: 'Inventario Disponible', value: 8950000, format: 'currency', change: -3.2, status: 'orange', sparkline: [10,9.8,9.5,9.3,9.1,9.0,8.95,8.95] },
      { id: 'compras', label: 'Compras Pendientes', value: 4200000, format: 'currency', change: 15.0, status: 'yellow', sparkline: [2.5,2.8,3.0,3.2,3.5,3.8,4.0,4.2] },
      { id: 'facturacion', label: 'Facturación Mes', value: 4120000, format: 'currency', change: 9.8, status: 'green', sparkline: [3.2,3.4,3.5,3.7,3.8,3.9,4.0,4.12] },
      { id: 'cobranza', label: 'Cobranza Pendiente', value: 6800000, format: 'currency', change: -5.4, status: 'orange', sparkline: [8,7.5,7.2,7.0,6.9,6.85,6.8,6.8] }
    ],
    resumenes: {
      financiero: { ingresos: 48500000, egresos: 32100000, utilidad: 16400000, margen: 33.8 },
      operativo: { eficiencia: 88.4, oee: 82.5, ordenesActivas: 247, proyectosActivos: 18 },
      comercial: { ventas: 4120000, pipeline: 38500000, conversion: 34.2, nps: 72 },
      rrhh: { empleados: 156, rotacion: 8.2, satisfaccion: 4.3, capacitacion: 42 },
      inventario: { valor: 8950000, rotacion: 6.8, precision: 98.5, stockouts: 2.1 },
      compras: { pendientes: 4200000, proveedores: 89, cumplimiento: 94.2, ahorro: 1250000 },
      aduanas: { pedimentos: 34, tiempoDespacho: 2.8, cumplimiento: 97.5, costoUnitario: 48500 },
      logistica: { entregas: 189, onTime: 96.2, costoEnvio: 890000, rutas: 24 },
      calidad: { fpy: 97.2, ncAbiertas: 3, auditorias: 8, cumplimiento: 96.8 },
      mantenimiento: { ordenes: 45, mtbf: 720, mttr: 4.2, disponibilidad: 94.5 },
      riesgos: { activos: 12, criticos: 2, mitigados: 8, score: 72 },
      compliance: { normas: 28, cumplidas: 26, pendientes: 2, score: 96.8 }
    },
    okrs: [
      { objetivo: 'Incrementar ingresos 15% anual', progreso: 72, kr: 'Ingresos Q2: $48.5M vs meta $50M' },
      { objetivo: 'Reducir costos operativos 8%', progreso: 58, kr: 'Ahorro acumulado: $2.1M de $3.6M' },
      { objetivo: 'Mejorar satisfacción cliente a 4.8', progreso: 85, kr: 'NPS actual: 72, CSAT: 4.6' },
      { objetivo: 'Certificación OEA nivel AAA', progreso: 45, kr: '12 de 28 requisitos completados' },
      { objetivo: 'Digitalizar 80% procesos', progreso: 62, kr: '34 de 55 procesos digitalizados' }
    ],
    ticker: [
      { symbol: 'USD/MXN', value: 17.24, change: 0.12 },
      { symbol: 'IPC BMV', value: 54280, change: -185 },
      { symbol: 'EUR/MXN', value: 18.65, change: 0.08 },
      { symbol: 'Oro', value: 2345, change: 12.5 },
      { symbol: 'Petróleo WTI', value: 78.42, change: -1.2 },
      { symbol: 'S&P 500', value: 5280, change: 35 },
      { symbol: 'NASDAQ', value: 16850, change: 120 }
    ],
    notificaciones: [
      { id: 1, title: 'Pedimento pendiente de validación', body: 'Pedimento 24 48 3420 8001234 requiere revisión', time: 'Hace 15 min', type: 'alert' },
      { id: 2, title: 'Factura CFDI timbrada', body: 'Factura F-2026-0458 por $285,400 MXN', time: 'Hace 32 min', type: 'info' },
      { id: 3, title: 'Orden de compra aprobada', body: 'OC-2026-1123 por $1,250,000 MXN', time: 'Hace 1 hr', type: 'success' },
      { id: 4, title: 'Alerta de inventario bajo', body: 'SKU AERO-4521 bajo punto de reorden', time: 'Hace 2 hr', type: 'warning' },
      { id: 5, title: 'Proyecto hito completado', body: 'Proyecto MRO-XA-2026 alcanzó hito 3', time: 'Hace 3 hr', type: 'success' },
      { id: 6, title: 'Nómina procesada', body: 'Nómina quincenal Jun-2 procesada correctamente', time: 'Hace 5 hr', type: 'info' },
      { id: 7, title: 'Auditoría programada', body: 'Auditoría ISO 9001 programada para 20-Jun', time: 'Hace 1 día', type: 'info' }
    ],
    alertas: [
      { id: 1, level: 'red', title: 'Pedimento con error de clasificación', module: 'Aduanas' },
      { id: 2, level: 'orange', title: 'Cobranza vencida > 90 días: $1.2M', module: 'Finanzas' },
      { id: 3, level: 'yellow', title: 'Stock bajo en 5 SKUs críticos', module: 'Inventarios' }
    ],
    pipelineStages: [
      { label: 'Prospección', count: 45, value: 8500000 },
      { label: 'Calificación', count: 28, value: 6200000 },
      { label: 'Propuesta', count: 15, value: 9800000 },
      { label: 'Negociación', count: 8, value: 7500000 },
      { label: 'Cierre', count: 4, value: 6500000 }
    ]
  };
}

/**
 * Carga local de datos — reemplazable en el futuro por fetch('data.json').
 * Retorna la estructura completa de ERPData sin semillas de módulos (esas van en _registrarModulosERP).
 */
function _cargarDatosLocales() {
  const responsables = _construirResponsables();
  const flightWatch = _construirFlightWatch();
  const planeacion = _construirPlaneacion();
  const dashboard = _construirDashboard();

  return {
    meta: {
      version: '34.0.0',
      erp: 'ERP Eben Ezer Aviation',
      empresa: 'EBEN EZER AVIATION',
      ciudad: 'Culiacán',
      estado: 'Sinaloa',
      pais: 'México',
      fechaReferencia: '2026-06-19',
      cargadoEn: new Date().toISOString(),
      fuente: 'local'
    },

    empresa: {
      nombre: 'EBEN EZER AVIATION',
      razonSocial: 'Eben Ezer Aviation, S.A. de C.V.',
      sucursal: 'Culiacán HQ',
      rfc: 'EEA010101ABC',
      giro: 'Aviación · Formación AFAC · MRO · Agroaviónica · Aduanas',
      periodo: 'Jun 2026',
      ejercicio: 2026,
      moneda: 'MXN',
      direccion: 'Culiacán, Sinaloa, México',
      sitioWeb: 'www.ebenezeraviation.com',
      logo: 'EEA-logo.png',
      slogan: 'Excelencia en aviación y servicios aeronáuticos',
      ceo: responsables.find(r => r.id === 'haniel')?.nombre || 'Ing. Haniel Fierros'
    },

    responsables,

    dashboard,

    flightWatch,

    planeacion,

    kpiCatalog: _construirKpiCatalog(),

    /* Contenedor de semillas por módulo — poblado por _registrarModulosERP() */
    modulos: {}
  };
}

/**
 * Registra semillas de todos los módulos *-data.js en ERPData.modulos.
 * Invoca _generateSeed() o defaultState() según corresponda a cada módulo.
 */
function _registrarModulosERP(ERPData) {
  if (!ERPData.modulos) ERPData.modulos = {};

  const registros = [
    { clave: 'finanzas',      ref: typeof FinanzasData !== 'undefined' ? FinanzasData : null,      metodo: '_generateSeed' },
    { clave: 'contabilidad',  ref: typeof ContabilidadData !== 'undefined' ? ContabilidadData : null, metodo: '_generateSeed' },
    { clave: 'tesoreria',     ref: typeof TesoreriaData !== 'undefined' ? TesoreriaData : null,     metodo: '_generateSeed' },
    { clave: 'presupuestos',  ref: typeof PresupuestosData !== 'undefined' ? PresupuestosData : null, metodo: '_generateSeed' },
    { clave: 'compras',       ref: typeof ComprasData !== 'undefined' ? ComprasData : null,       metodo: '_generateSeed' },
    { clave: 'inventarios',   ref: typeof InventariosData !== 'undefined' ? InventariosData : null, metodo: '_generateSeed' },
    { clave: 'almacenes',     ref: typeof AlmacenesData !== 'undefined' ? AlmacenesData : null,     metodo: '_generateSeed' },
    { clave: 'logistica',     ref: typeof LogisticaData !== 'undefined' ? LogisticaData : null,     metodo: '_generateSeed' },
    { clave: 'transporte',    ref: typeof TransporteData !== 'undefined' ? TransporteData : null,    metodo: '_generateSeed' },
    { clave: 'ventas',        ref: typeof VentasData !== 'undefined' ? VentasData : null,        metodo: '_generateSeed' },
    { clave: 'crm',           ref: typeof CrmData !== 'undefined' ? CrmData : null,           metodo: '_generateSeed' },
    { clave: 'marketing',     ref: typeof MarketingData !== 'undefined' ? MarketingData : null,     metodo: '_generateSeed' },
    { clave: 'calidad',       ref: typeof CalidadData !== 'undefined' ? CalidadData : null,       metodo: '_generateSeed' },
    { clave: 'iso',           ref: typeof IsoData !== 'undefined' ? IsoData : null,           metodo: '_generateSeed' },
    { clave: 'riesgos',       ref: typeof RiesgosData !== 'undefined' ? RiesgosData : null,       metodo: '_generateSeed' },
    { clave: 'compliance',    ref: typeof ComplianceData !== 'undefined' ? ComplianceData : null,    metodo: '_generateSeed' },
    { clave: 'mantenimiento', ref: typeof MantenimientoData !== 'undefined' ? MantenimientoData : null, metodo: '_generateSeed' },
    { clave: 'produccion',    ref: typeof ProduccionData !== 'undefined' ? ProduccionData : null,    metodo: '_generateSeed' },
    { clave: 'manufactura',   ref: typeof ManufacturaData !== 'undefined' ? ManufacturaData : null,   metodo: '_generateSeed' },
    { clave: 'okrs',          ref: typeof OkrsData !== 'undefined' ? OkrsData : null,          metodo: '_generateSeed' },
    { clave: 'kpis',          ref: typeof KpisData !== 'undefined' ? KpisData : null,          metodo: '_generateSeed' },
    { clave: 'bi',            ref: typeof BiData !== 'undefined' ? BiData : null,            metodo: '_generateSeed' },
    { clave: 'analytics',     ref: typeof AnalyticsData !== 'undefined' ? AnalyticsData : null,     metodo: '_generateSeed' },
    { clave: 'configuracion', ref: typeof ConfiguracionData !== 'undefined' ? ConfiguracionData : null, metodo: '_generateSeed' },
    { clave: 'auditoria',     ref: typeof AuditoriaData !== 'undefined' ? AuditoriaData : null,     metodo: '_generateSeed' },
    { clave: 'planeacion',    ref: typeof PlaneacionData !== 'undefined' ? PlaneacionData : null,    metodo: 'defaultState' }
  ];

  registros.forEach(({ clave, ref, metodo }) => {
    const semilla = _invocarSemilla(ref, metodo, clave);
    if (semilla !== null) {
      ERPData.modulos[clave] = semilla;
    }
  });

  /* Talento Humano — no tiene _generateSeed; usa init() + generadores propios */
  if (typeof TalentoData !== 'undefined') {
    try {
      TalentoData.init();
      ERPData.modulos.talento = {
        employees: TalentoData.employees,
        payroll: TalentoData.payroll,
        courses: TalentoData.courses,
        enrollments: TalentoData.enrollments,
        tabs: TalentoData.TALENTO_TABS,
        departments: TalentoData.DEPARTMENTS,
        reportDefinitions: TalentoData.REPORT_DEFINITIONS
      };
    } catch (e) {
      console.warn('ERPData: error al registrar TalentoData', e);
    }
  }

  /* Flight Watch — semilla jerárquica Objetivo→Proyecto→Tarea */
  if (typeof fwGenerarDatosSemilla === 'function') {
    try {
      const fwSeed = fwGenerarDatosSemilla();
      /* Sobrescribir metadatos de empresa con perfil Eben Ezer Aviation */
      if (fwSeed && ERPData.empresa) {
        fwSeed.empresa = {
          nombre: ERPData.empresa.nombre,
          slogan: ERPData.empresa.slogan,
          ubicacion: ERPData.empresa.direccion || 'Culiacán, Sinaloa, México',
          logo: '✈️'
        };
        fwSeed.usuario = {
          nombre: ERPData.empresa.ceo,
          cargo: 'CEO / Director General',
          iniciales: 'HF',
          avatar: null
        };
        fwSeed.version = ERPData.meta.version;
      }
      ERPData.modulos.flightWatch = fwSeed;
    } catch (e) {
      console.warn('ERPData: error al registrar fwGenerarDatosSemilla()', e);
    }
  }

  /* Catálogo KPI instanciado (items calculados) si KpiData está disponible */
  if (typeof KpiData !== 'undefined' && typeof KpiData.init === 'function') {
    try {
      ERPData.modulos.kpiCatalog = {
        items: KpiData.init(),
        areas: KpiData.areas,
        catalog: KpiData.catalog
      };
    } catch (e) {
      console.warn('ERPData: error al instanciar KpiData.init()', e);
    }
  }

  ERPData.meta.modulosRegistrados = Object.keys(ERPData.modulos).length;
  ERPData.meta.modulosLista = Object.keys(ERPData.modulos);
}

/**
 * Sincroniza proxies legacy para compatibilidad con código existente:
 *  · MockData (dashboard.js, ia-asistente.js, etc.)
 *  · Constantes globales FW_* (flight-watch-data.js)
 */
function _hidratarProxies(ERPData) {
  /* ── MockData: copiar dashboard y empresa ── */
  if (typeof MockData !== 'undefined') {
    if (ERPData.empresa) {
      MockData.empresa = { ...MockData.empresa, ...ERPData.empresa };
    }
    const d = ERPData.dashboard || {};
    const imported = typeof esDatosNegocioImportado === 'function' && esDatosNegocioImportado(ERPData);
    const copyDash = (key, mockKey) => {
      if (imported || d[key] !== undefined) {
        MockData[mockKey || key] = JSON.parse(JSON.stringify(d[key] ?? (Array.isArray(MockData[mockKey || key]) ? [] : {})));
      }
    };
    copyDash('kpisEjecutivos');
    copyDash('resumenes');
    copyDash('okrs');
    copyDash('ticker');
    copyDash('notificaciones');
    copyDash('alertas');
    copyDash('pipelineStages');
  }

  /* ── Flight Watch: actualizar globales FW_* in-place (conserva referencias) ── */
  const fw = ERPData.flightWatch || ERPData.modulos?.flightWatch;
  if (!fw) return;

  try {
    if (typeof FW_ESTADOS !== 'undefined' && fw.estados) {
      Object.keys(FW_ESTADOS).forEach(k => { delete FW_ESTADOS[k]; });
      Object.assign(FW_ESTADOS, fw.estados);
    }
    if (typeof FW_PERIODOS !== 'undefined' && Array.isArray(fw.periodos)) {
      FW_PERIODOS.length = 0;
      fw.periodos.forEach(p => FW_PERIODOS.push(p));
    }
    if (typeof FW_AREAS !== 'undefined' && Array.isArray(fw.areas)) {
      FW_AREAS.length = 0;
      fw.areas.forEach(a => FW_AREAS.push(a));
    }
    if (typeof FW_RESPONSABLES !== 'undefined' && Array.isArray(fw.responsables)) {
      FW_RESPONSABLES.length = 0;
      fw.responsables.forEach(r => FW_RESPONSABLES.push(r));
    }
    if (typeof FW_MODULOS_ERP !== 'undefined' && Array.isArray(fw.modulos)) {
      FW_MODULOS_ERP.length = 0;
      fw.modulos.forEach(m => FW_MODULOS_ERP.push(m));
    }
    if (typeof FW_STORAGE_KEY !== 'undefined' && fw.storageKey) {
      /* FW_STORAGE_KEY es const string — no se puede reasignar; exponer en window */
      window.FW_STORAGE_KEY = fw.storageKey;
    }
  } catch (e) {
    console.warn('ERPData: no se pudieron mutar constantes FW_* globales', e);
  }

  /* Exponer también en window para scripts que lean desde ahí */
  if (typeof window !== 'undefined' && fw) {
    window.FW_ESTADOS = fw.estados;
    window.FW_PERIODOS = fw.periodos;
    window.FW_AREAS = fw.areas;
    window.FW_RESPONSABLES = fw.responsables;
    window.FW_MODULOS_ERP = fw.modulos;
    if (fw.storageKey) window.FW_STORAGE_KEY = fw.storageKey;
  }

  /* FlightWatchData namespace — actualizar referencias si el objeto ya existe */
  if (typeof FlightWatchData !== 'undefined') {
    if (fw.storageKey)  FlightWatchData.STORAGE_KEY = fw.storageKey;
    if (fw.estados)     FlightWatchData.ESTADOS = typeof FW_ESTADOS !== 'undefined' ? FW_ESTADOS : fw.estados;
    if (fw.periodos)    FlightWatchData.PERIODOS = typeof FW_PERIODOS !== 'undefined' ? FW_PERIODOS : fw.periodos;
    if (fw.areas)       FlightWatchData.AREAS = typeof FW_AREAS !== 'undefined' ? FW_AREAS : fw.areas;
    if (fw.responsables) FlightWatchData.RESPONSABLES = typeof FW_RESPONSABLES !== 'undefined' ? FW_RESPONSABLES : fw.responsables;
    if (fw.vistas)      FlightWatchData.VISTAS = fw.vistas;
  }

  /* PlaneacionData — sincronizar visión/misión centralizadas */
  if (typeof PlaneacionData !== 'undefined' && ERPData.planeacion) {
    PlaneacionData.VISION_TEXT = ERPData.planeacion.vision;
    PlaneacionData.MISION_TEXT = ERPData.planeacion.mision;
    if (ERPData.planeacion.sections)     PlaneacionData.SECTIONS = ERPData.planeacion.sections;
    if (ERPData.planeacion.responsablesNombres) PlaneacionData.RESPONSABLES = ERPData.planeacion.responsablesNombres;
  }
}

/* ═══════════════════════════════════════════════════════════════════════════════
   V32 — Persistencia, carga JSON y refresco de vistas
   ═══════════════════════════════════════════════════════════════════════════════ */

/** Clave localStorage para datos ERP subidos o guardados */
const ERP_DATA_STORAGE_KEY = 'eea-erp-data-v34';

/** Claves cuyos objetos hijos se reemplazan por completo (no fusionan sub-claves) */
const _ERP_REPLACE_OBJECT_KEYS = new Set([
  'empresa', 'dashboard', 'resumenes', 'modulos', 'planeacion', 'flightWatch', 'meta'
]);

/**
 * Detecta si el payload proviene de un negocio importado (Excel/JSON maestro).
 */
function _esImportacionNegocio(parsed) {
  if (!parsed || typeof parsed !== 'object') return false;
  const fuente = String(parsed.meta?.fuente || '');
  if (/excel-maestro|erpdata|json-upload|data\.json/i.test(fuente)) {
    return !!(parsed.empresa?.nombre);
  }
  return !!(parsed.empresa?.nombre && (parsed.dashboard || parsed.modulos?.flightWatch));
}

/**
 * Detecta si ERPData activo corresponde a un negocio importado (no semilla aviación).
 */
function esDatosNegocioImportado(data) {
  const d = data || window.ERPData;
  if (!d?.empresa?.nombre) return false;
  const fuente = String(d.meta?.fuente || '');
  if (['local', 'local-fallback'].includes(fuente)) return false;
  if (/excel-maestro|json-upload|data\.json|aplicado/i.test(fuente)) return true;
  if (fuente === 'localStorage' && d.empresa.nombre !== 'EBEN EZER AVIATION') return true;
  return d.empresa.nombre !== 'EBEN EZER AVIATION';
}

/**
 * Normaliza estructura dual tras importación: modulos.flightWatch ↔ flightWatch top-level,
 * planeacion en modulos, responsables FW, etc.
 */
function _normalizarEstructuraImportada(ERPData) {
  if (!ERPData) return;

  const fwSemilla = _construirFlightWatch();
  const fwImport = ERPData.modulos?.flightWatch || ERPData.flightWatch;

  if (fwImport) {
    ERPData.flightWatch = {
      ...fwSemilla,
      ...fwImport,
      estados: fwImport.estados || fwSemilla.estados,
      periodos: fwImport.periodos || fwSemilla.periodos,
      areas: fwImport.areas || fwSemilla.areas,
      modulos: fwImport.modulos || fwSemilla.modulos,
      vistas: fwImport.vistas || fwSemilla.vistas,
      responsables: ERPData.responsables?.length
        ? ERPData.responsables
        : (fwImport.responsables || fwSemilla.responsables)
    };
    ERPData.modulos = ERPData.modulos || {};
    ERPData.modulos.flightWatch = ERPData.flightWatch;
  } else if (!ERPData.flightWatch) {
    ERPData.flightWatch = fwSemilla;
  }

  const planeacionBase = _construirPlaneacion();
  const planeacionMod = ERPData.modulos?.planeacion || {};
  const planeacionTop = ERPData.planeacion || {};
  ERPData.planeacion = {
    ...planeacionBase,
    ...planeacionMod,
    ...planeacionTop,
    vision: planeacionTop.vision || planeacionMod.vision || planeacionBase.vision,
    mision: planeacionTop.mision || planeacionMod.mision || planeacionBase.mision
  };
  if (ERPData.responsables?.length) {
    ERPData.planeacion.responsablesNombres = ERPData.responsables.map(r => r.nombre);
  }
  ERPData.modulos = ERPData.modulos || {};
  ERPData.modulos.planeacion = ERPData.planeacion;

  if (ERPData.dashboard?.resumenes) {
    ERPData.dashboard.resumenes = JSON.parse(JSON.stringify(ERPData.dashboard.resumenes));
  }
}

/**
 * Prepara importación de negocio completo: reemplaza semillas aviación en lugar de fusionar.
 */
function _prepararImportacionNegocio(parsed) {
  const local = _cargarDatosLocales();
  const out = {
    meta: {
      ...local.meta,
      ...(parsed.meta || {}),
      version: parsed.meta?.version || '34.0.0',
      erp: 'ERP Eben Ezer Aviation V34',
      fuente: parsed.meta?.fuente || 'json-upload',
      plantilla: parsed.meta?.plantilla || '',
      importadoEn: parsed.meta?.importadoEn || new Date().toISOString(),
      cargadoEn: new Date().toISOString()
    },
    empresa: JSON.parse(JSON.stringify(parsed.empresa || local.empresa)),
    responsables: JSON.parse(JSON.stringify(parsed.responsables || local.responsables)),
    dashboard: JSON.parse(JSON.stringify(parsed.dashboard || local.dashboard)),
    planeacion: parsed.planeacion || parsed.modulos?.planeacion || {},
    kpiCatalog: parsed.kpiCatalog || local.kpiCatalog,
    modulos: JSON.parse(JSON.stringify(parsed.modulos || {})),
    _rawSheets: parsed._rawSheets ? JSON.parse(JSON.stringify(parsed._rawSheets)) : undefined
  };
  _normalizarEstructuraImportada(out);
  return out;
}

/**
 * Sincroniza NegocioPerfil desde ERPData para que NegocioSync no sobrescriba con Sakura.
 */
function _sincronizarNegocioDesdeERPData(ERPData) {
  const emp = ERPData?.empresa;
  if (!emp?.nombre || typeof NegocioPerfil === 'undefined') return;

  NegocioPerfil.empresa_id = emp.empresa_id || NegocioPerfil.empresa_id;
  NegocioPerfil.sucursal_id = emp.sucursal_id || NegocioPerfil.sucursal_id;
  NegocioPerfil.company_id = emp.empresa_id || NegocioPerfil.company_id;
  NegocioPerfil.nombre_comercial = emp.nombre;
  NegocioPerfil.razon_social = emp.razonSocial || emp.razon_social || NegocioPerfil.razon_social;
  NegocioPerfil.rfc = emp.rfc || NegocioPerfil.rfc;
  NegocioPerfil.regimen_fiscal = emp.regimen_fiscal || NegocioPerfil.regimen_fiscal;
  NegocioPerfil.giro = emp.giro || NegocioPerfil.giro;
  NegocioPerfil.moneda = emp.moneda || NegocioPerfil.moneda;
  NegocioPerfil.direccion = emp.direccion || NegocioPerfil.direccion;
  NegocioPerfil.ciudad = emp.ciudad || NegocioPerfil.ciudad;
  NegocioPerfil.estado = emp.estado || NegocioPerfil.estado;
  NegocioPerfil.pais = emp.pais || NegocioPerfil.pais;
  NegocioPerfil.sitio_web = emp.sitioWeb || emp.sitio_web || NegocioPerfil.sitio_web;

  if (NegocioPerfil.sucursal) {
    NegocioPerfil.sucursal.nombre = emp.sucursal || NegocioPerfil.sucursal.nombre;
  }
  if (NegocioPerfil.periodo) {
    NegocioPerfil.periodo.etiqueta = emp.periodo || NegocioPerfil.periodo.etiqueta;
  }
  if (NegocioPerfil.erp) {
    NegocioPerfil.erp.titulo_pagina = `${emp.nombre} | EBEN EZER ERP V34`;
    NegocioPerfil.erp.subtitulo_bienvenida = emp.giro || NegocioPerfil.erp.subtitulo_bienvenida;
    NegocioPerfil.erp.tagline_caso = `${emp.nombre} — ${emp.giro || ''} · ${emp.ciudad || ''}, ${emp.estado || ''}`.trim();
    NegocioPerfil.erp.mensaje_toast = `Bienvenido — ${emp.nombre}`;
    NegocioPerfil.erp.logo = emp.logo || NegocioPerfil.erp.logo;
    NegocioPerfil.erp.version = 'v34.0.0';
  }
}

/**
 * Fusión profunda: el JSON externo sobrescribe el base sin perder secciones faltantes.
 * Permite subir archivos parciales (solo dashboard, solo flightWatch, etc.).
 */
function _fusionarProfundo(base, externo) {
  if (!externo || typeof externo !== 'object') return base;
  const out = JSON.parse(JSON.stringify(base));
  const merge = (t, s, parentKey) => {
    if (!s || typeof s !== 'object' || Array.isArray(s)) return;
    Object.keys(s).forEach(k => {
      const replaceWhole = _ERP_REPLACE_OBJECT_KEYS.has(k) || (parentKey === 'dashboard' && k === 'resumenes');
      if (
        !replaceWhole &&
        s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) &&
        t[k] && typeof t[k] === 'object' && !Array.isArray(t[k])
      ) {
        merge(t[k], s[k], k);
      } else {
        t[k] = JSON.parse(JSON.stringify(s[k]));
      }
    });
  };
  merge(out, externo);
  return out;
}

/** Guarda ERPData completo en localStorage para persistir entre recargas */
function _guardarERPDataLocal(ERPData) {
  try {
    localStorage.setItem(ERP_DATA_STORAGE_KEY, JSON.stringify(ERPData));
    return true;
  } catch (e) {
    console.warn('ERPData: no se pudo guardar en localStorage', e);
    return false;
  }
}

/** Recupera ERPData previamente guardado (subida JSON o sesión anterior) */
function _cargarERPDataLocal() {
  try {
    const raw = localStorage.getItem(ERP_DATA_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.warn('ERPData: error al leer localStorage', e);
    return null;
  }
}

/**
 * Borra cachés por módulo en localStorage al importar un negocio nuevo.
 * Sin esto, Finanzas/Ventas/CRM siguen mostrando la semilla anterior (ej. sushi/restaurante).
 */
function _limpiarCachesModulosImportacion() {
  const preserve = new Set(['eea-data-core-v34', 'eea-data-core-v33', 'eea-erp-data-v34', 'eea-erp-data-v32', ERP_DATA_STORAGE_KEY]);
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('eea-') && !preserve.has(k)) keys.push(k);
  }
  keys.forEach(k => {
    try { localStorage.removeItem(k); } catch (_) {}
  });
}

/**
 * Reinicia *-Data.js tras importación para que lean ERPData.modulos y no la semilla en memoria.
 */
function _reiniciarModulosTrasImportacion() {
  Object.keys(window).forEach(key => {
    if (!key.endsWith('Data') || !window[key] || typeof window[key] !== 'object') return;
    const mod = window[key];
    if (typeof mod.init !== 'function') return;
    try {
      if ('data' in mod) mod.data = null;
      mod.init();
      if (typeof mod._recalcAll === 'function') mod._recalcAll();
      if (typeof mod._recalcSaldos === 'function') mod._recalcSaldos();
    } catch (e) {
      console.warn('ERPData: reinicio módulo', key, e.message);
    }
  });
}

/**
 * Propaga ERPData.modulos hacia cada *-Data.js para que módulos lean datos actualizados.
 * También persiste Flight Watch y Planeación en sus storage keys.
 */
function _sincronizarModulosDesdeERPData(ERPData) {
  const m = ERPData.modulos || {};
  const pares = [
    ['finanzas', typeof FinanzasData !== 'undefined' ? FinanzasData : null],
    ['contabilidad', typeof ContabilidadData !== 'undefined' ? ContabilidadData : null],
    ['tesoreria', typeof TesoreriaData !== 'undefined' ? TesoreriaData : null],
    ['presupuestos', typeof PresupuestosData !== 'undefined' ? PresupuestosData : null],
    ['compras', typeof ComprasData !== 'undefined' ? ComprasData : null],
    ['inventarios', typeof InventariosData !== 'undefined' ? InventariosData : null],
    ['almacenes', typeof AlmacenesData !== 'undefined' ? AlmacenesData : null],
    ['logistica', typeof LogisticaData !== 'undefined' ? LogisticaData : null],
    ['transporte', typeof TransporteData !== 'undefined' ? TransporteData : null],
    ['ventas', typeof VentasData !== 'undefined' ? VentasData : null],
    ['crm', typeof CrmData !== 'undefined' ? CrmData : null],
    ['marketing', typeof MarketingData !== 'undefined' ? MarketingData : null],
    ['calidad', typeof CalidadData !== 'undefined' ? CalidadData : null],
    ['iso', typeof IsoData !== 'undefined' ? IsoData : null],
    ['riesgos', typeof RiesgosData !== 'undefined' ? RiesgosData : null],
    ['compliance', typeof ComplianceData !== 'undefined' ? ComplianceData : null],
    ['mantenimiento', typeof MantenimientoData !== 'undefined' ? MantenimientoData : null],
    ['produccion', typeof ProduccionData !== 'undefined' ? ProduccionData : null],
    ['manufactura', typeof ManufacturaData !== 'undefined' ? ManufacturaData : null],
    ['okrs', typeof OkrsData !== 'undefined' ? OkrsData : null],
    ['kpis', typeof KpisData !== 'undefined' ? KpisData : null],
    ['bi', typeof BiData !== 'undefined' ? BiData : null],
    ['analytics', typeof AnalyticsData !== 'undefined' ? AnalyticsData : null],
    ['configuracion', typeof ConfiguracionData !== 'undefined' ? ConfiguracionData : null],
    ['auditoria', typeof AuditoriaData !== 'undefined' ? AuditoriaData : null]
  ];

  pares.forEach(([clave, mod]) => {
    if (!mod || !m[clave]) return;
    mod.data = JSON.parse(JSON.stringify(m[clave]));
    if (typeof mod._save === 'function') mod._save();
    if (typeof mod._recalcAll === 'function') mod._recalcAll();
    if (typeof mod._recalcSaldos === 'function') mod._recalcSaldos();
  });

  if (typeof PlaneacionData !== 'undefined' && m.planeacion) {
    PlaneacionData.state = JSON.parse(JSON.stringify(m.planeacion));
    try { localStorage.setItem(PlaneacionData.STORAGE_KEY, JSON.stringify(PlaneacionData.state)); } catch (_) {}
  }

  if (typeof TalentoData !== 'undefined' && m.talento) {
    const t = m.talento;
    if (t.employees) TalentoData.employees = t.employees;
    if (t.payroll) TalentoData.payroll = t.payroll;
    if (t.courses) TalentoData.courses = t.courses;
    if (t.enrollments) TalentoData.enrollments = t.enrollments;
  }

  if (m.flightWatch && typeof fwGuardarDatos === 'function') {
    fwGuardarDatos(JSON.parse(JSON.stringify(m.flightWatch)));
  }
}

/**
 * Post-importación negocio: limpia cachés por módulo, hidrata proxies y reinicia *-Data.js.
 */
function _postImportacionNegocio(ERPData) {
  _normalizarEstructuraImportada(ERPData);
  _limpiarCachesModulosImportacion();
  window.ERPData = ERPData;
  _sincronizarNegocioDesdeERPData(ERPData);
  _hidratarProxies(ERPData);
  _sincronizarModulosDesdeERPData(ERPData);
  _reiniciarModulosTrasImportacion();
  if (typeof IntelligenceSync !== 'undefined' && IntelligenceSync.recalcFromErp) {
    IntelligenceSync.recalcFromErp();
  }
}

/**
 * Aplica un objeto ERPData al sistema: hidrata proxies, sincroniza módulos y persiste.
 * @param {object} ERPData — estructura completa o parcial fusionada
 * @param {{ fuente?: string, persist?: boolean }} opts
 */
async function aplicarDatosERP(ERPData, opts = {}) {
  const esImport = opts.esImportacion || _esImportacionNegocio(ERPData) || esDatosNegocioImportado(ERPData);

  if (esImport) {
    _normalizarEstructuraImportada(ERPData);
  } else if (!ERPData.modulos || Object.keys(ERPData.modulos).length === 0) {
    _registrarModulosERP(ERPData);
  }

  ERPData.meta = ERPData.meta || {};
  ERPData.meta.cargadoEn = new Date().toISOString();
  ERPData.meta.fuente = opts.fuente || ERPData.meta.fuente || 'aplicado';
  if (!ERPData.meta.version) ERPData.meta.version = '34.0.0';
  ERPData.meta.erp = ERPData.meta.erp || 'ERP Eben Ezer Aviation V34';

  if (typeof CalcEngine !== 'undefined') CalcEngine.recalculateAll(ERPData);

  if (esImport) {
    _postImportacionNegocio(ERPData);
  } else {
    _sincronizarNegocioDesdeERPData(ERPData);
    _hidratarProxies(ERPData);
    _sincronizarModulosDesdeERPData(ERPData);
  }

  window.ERPData = ERPData;
  if (typeof DataCore !== 'undefined' && DataCore.get() !== ERPData) {
    try { localStorage.setItem(DataCore.STORAGE_KEY || 'eea-data-core-v34', JSON.stringify(ERPData)); } catch (_) {}
  }

  if (opts.persist !== false) {
    _guardarERPDataLocal(ERPData);
  }

  return ERPData;
}

/**
 * Refresca vistas principales tras cargar JSON (Dashboard, Flight Watch, ruta actual).
 */
function refrescarVistasERP() {
  const route = (typeof Router !== 'undefined' && Router.currentRoute) ? Router.currentRoute : 'dashboard';

  if (typeof NegocioSync !== 'undefined') {
    NegocioSync.applyDom?.();
    if (esDatosNegocioImportado()) NegocioSync.propagateDesdeERPData?.();
  }

  if (route === 'dashboard' && typeof Dashboard !== 'undefined' && Dashboard.render) {
    Dashboard.render();
  } else if (typeof FlightWatchModule !== 'undefined' && FlightWatchModule.isFlightWatchRoute?.(route)) {
    FlightWatchModule.render(route);
  } else if (typeof ERPModules !== 'undefined' && ERPModules.renderModule) {
    ERPModules.renderModule(route);
  }

  if (typeof Sidebar !== 'undefined' && Sidebar.render) Sidebar.render();
  if (typeof Welcome !== 'undefined' && Welcome.render) Welcome.render?.();

  if (typeof Notifications !== 'undefined' && Notifications.toast) {
    Notifications.toast('Datos ERP actualizados correctamente');
  }
}

/**
 * Carga datos desde texto/objeto JSON, fusiona con estructura base y aplica al sistema.
 */
async function cargarDatosDesdeJSON(entrada) {
  if (typeof DataCore !== 'undefined' && DataCore.loadFromJSON) {
    return DataCore.loadFromJSON(entrada);
  }
  const parsed = typeof entrada === 'string' ? JSON.parse(entrada) : entrada;
  const esImport = _esImportacionNegocio(parsed);

  let fusionado;
  if (esImport) {
    fusionado = _prepararImportacionNegocio(parsed);
  } else {
    const base = _cargarDatosLocales();
    fusionado = _fusionarProfundo(base, parsed);
    if (!fusionado.modulos || Object.keys(fusionado.modulos).length === 0) {
      _registrarModulosERP(fusionado);
      if (parsed.modulos) {
        fusionado.modulos = _fusionarProfundo(fusionado.modulos, parsed.modulos);
      }
    }
    _normalizarEstructuraImportada(fusionado);
  }

  const fuente = parsed.meta?.fuente || 'json-upload';
  await aplicarDatosERP(fusionado, { fuente, persist: true, esImportacion: esImport });
  refrescarVistasERP();
  return fusionado;
}

/**
 * Abre el explorador de archivos para seleccionar un .json y cargarlo en ERPData.
 * @returns {Promise<{ nombre: string, data: object }>}
 */
function abrirSelectorJSON() {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.style.display = 'none';
    document.body.appendChild(input);

    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      document.body.removeChild(input);
      if (!file) {
        reject(new Error('No se seleccionó archivo'));
        return;
      }
      try {
        const texto = await file.text();
        const data = await cargarDatosDesdeJSON(texto);
        resolve({ nombre: file.name, data });
      } catch (err) {
        reject(err);
      }
    });

    input.click();
  });
}

/** Elimina datos guardados en localStorage y recarga semillas locales */
async function restaurarDatosERPDefecto() {
  try { localStorage.removeItem(ERP_DATA_STORAGE_KEY); } catch (_) {}
  const ERPData = _cargarDatosLocales();
  _registrarModulosERP(ERPData);
  await aplicarDatosERP(ERPData, { fuente: 'local', persist: false });
  refrescarVistasERP();
  return ERPData;
}

/**
 * Punto de entrada principal — carga y centraliza todos los datos del ERP.
 * Orden: localStorage guardado → fetch('data.json') → semillas locales.
 */
async function cargarDatosERP() {
  let ERPData;

  try {
    const guardado = _cargarERPDataLocal();
    if (guardado && (guardado.dashboard || guardado.modulos || guardado.empresa)) {
      ERPData = guardado;
      const esImport = esDatosNegocioImportado(ERPData);
      if (esImport) {
        _normalizarEstructuraImportada(ERPData);
      } else if (!ERPData.modulos || Object.keys(ERPData.modulos).length === 0) {
        _registrarModulosERP(ERPData);
      }
      await aplicarDatosERP(ERPData, { fuente: 'localStorage', persist: false, esImportacion: esImport });
      return ERPData;
    }

    try {
      const res = await fetch('data.json');
      if (res.ok) {
        const json = await res.json();
        ERPData = _fusionarProfundo(_cargarDatosLocales(), json);
        if (!ERPData.modulos || Object.keys(ERPData.modulos).length === 0) {
          _registrarModulosERP(ERPData);
        }
        await aplicarDatosERP(ERPData, { fuente: 'data.json', persist: true });
        return ERPData;
      }
    } catch (_) { /* data.json opcional */ }

    ERPData = _cargarDatosLocales();
    _registrarModulosERP(ERPData);
    await aplicarDatosERP(ERPData, { fuente: 'local', persist: false });
    return ERPData;
  } catch (e) {
    console.warn('ERPData: error en carga, usando datos locales', e);
    ERPData = _cargarDatosLocales();
    _registrarModulosERP(ERPData);
    await aplicarDatosERP(ERPData, { fuente: 'local-fallback', persist: false });
    return ERPData;
  }
}

window.cargarDatosERP = cargarDatosERP;
window.aplicarDatosERP = aplicarDatosERP;
window.cargarDatosDesdeJSON = cargarDatosDesdeJSON;
window.abrirSelectorJSON = abrirSelectorJSON;
window.refrescarVistasERP = refrescarVistasERP;
window.restaurarDatosERPDefecto = restaurarDatosERPDefecto;
window.esDatosNegocioImportado = esDatosNegocioImportado;
window.ERP_DATA_STORAGE_KEY = ERP_DATA_STORAGE_KEY;
window.ERPData = window.ERPData || null;