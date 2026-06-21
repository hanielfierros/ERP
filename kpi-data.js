/* KPI Data — Referencia KPI referencia.docx | Sakura Nikkei Sushi */
const KpiData = {
  initialized: false,
  items: [],

  areas: [
    { id: 'ventas', label: 'Ventas', icon: '🛒', color: '#007AFF' },
    { id: 'finanzas', label: 'Finanzas', icon: '💰', color: '#34C759' },
    { id: 'rrhh', label: 'Recursos Humanos', icon: '👥', color: '#AF52DE' },
    { id: 'produccion', label: 'Producción', icon: '⚙️', color: '#FF9500' },
    { id: 'servicio_cliente', label: 'Servicio al Cliente', icon: '🎧', color: '#5AC8FA' },
    { id: 'marketing', label: 'Marketing', icon: '📣', color: '#FF2D55' },
    { id: 'logistica', label: 'Logística e Inventarios', icon: '🚛', color: '#5856D6' },
    { id: 'calidad', label: 'Calidad', icon: '✅', color: '#30B0C7' },
    { id: 'direccion', label: 'Dirección y Gestión', icon: '🏢', color: '#8E8E93' }
  ],

  catalog: {
    ventas: {
      quantitative: {
        'Ventas e ingresos': ['Ventas totales ($)', 'Ingresos totales ($)', 'Crecimiento de ventas (%)', 'Ventas por producto', 'Ventas por vendedor', 'Ventas por sucursal'],
        Clientes: ['Número de clientes nuevos', 'Número total de clientes', 'Tasa de retención de clientes (%)', 'Tasa de pérdida de clientes (%)', 'Frecuencia de compra', 'Valor de vida del cliente (CLV)'],
        Conversión: ['Tasa de conversión (%)', 'Número de prospectos (leads)', 'Prospectos convertidos en clientes', 'Costo de adquisición de clientes (CAC)'],
        Rentabilidad: ['Margen de ganancia (%)', 'Utilidad por venta', 'Retorno sobre la inversión (ROI)', 'Rentabilidad por producto'],
        'Productividad comercial': ['Número de llamadas realizadas', 'Número de cotizaciones enviadas', 'Número de visitas comerciales', 'Pedidos cerrados', 'Tiempo promedio de cierre de venta'],
        'Ticket y volumen': ['Ticket promedio', 'Cantidad de productos vendidos', 'Ventas por transacción', 'Volumen de ventas mensual', 'Participación de mercado (%)']
      },
      qualitative: ['Satisfacción del cliente con el proceso de compra', 'Percepción de la atención del vendedor', 'Confianza en la marca', 'Experiencia de compra', 'Calidad de atención', 'Profesionalismo del vendedor', 'Empatía comercial', 'Imagen de la empresa', 'Relación con clientes', 'Credibilidad de la marca', 'Valor percibido', 'Lealtad del cliente']
    },
    finanzas: {
      quantitative: {
        'Ingresos y rentabilidad': ['Ingresos totales', 'Utilidad bruta', 'Utilidad operativa', 'Utilidad neta', 'Margen de utilidad bruta (%)', 'Margen de utilidad neta (%)', 'Rentabilidad sobre ventas (%)'],
        Liquidez: ['Razón circulante', 'Prueba ácida', 'Capital de trabajo', 'Flujo de efectivo', 'Liquidez inmediata'],
        Endeudamiento: ['Nivel de endeudamiento (%)', 'Relación deuda-capital', 'Cobertura de intereses', 'Deuda total'],
        'Eficiencia financiera': ['Rotación de cuentas por cobrar', 'Rotación de cuentas por pagar', 'Período promedio de cobro', 'Período promedio de pago', 'Rotación de inventarios'],
        'Inversión y crecimiento': ['Retorno sobre la inversión (ROI)', 'Retorno sobre activos (ROA)', 'Retorno sobre capital (ROE)', 'Crecimiento de ingresos (%)', 'Crecimiento de utilidades (%)'],
        'Control de costos': ['Costo operativo total', 'Porcentaje de gastos operativos', 'Costo de ventas', 'Reducción de costos (%)']
      },
      qualitative: ['Percepción de transparencia financiera', 'Confianza de inversionistas', 'Satisfacción de accionistas', 'Transparencia financiera', 'Confianza financiera', 'Credibilidad de informes', 'Calidad de planeación financiera', 'Gestión de riesgos', 'Estabilidad financiera', 'Satisfacción de inversionistas', 'Responsabilidad financiera', 'Calidad de controles internos', 'Toma de decisiones financieras']
    },
    rrhh: {
      quantitative: {
        'Reclutamiento y selección': ['Tiempo promedio de contratación', 'Días que tarda cubrirse una vacante', 'Costo por contratación', 'Número de vacantes cubiertas', 'Tasa de aceptación de ofertas (%)'],
        'Rotación y retención': ['Índice de rotación de personal (%)', 'Tasa de retención de empleados (%)', 'Índice de permanencia'],
        'Asistencia y puntualidad': ['Tasa de ausentismo (%)', 'Índice de puntualidad (%)', 'Horas perdidas por ausencias'],
        Capacitación: ['Horas de capacitación por empleado', 'Porcentaje de empleados capacitados (%)', 'Inversión en capacitación por empleado'],
        'Desempeño y productividad': ['Productividad por empleado', 'Porcentaje de cumplimiento de objetivos (%)', 'Evaluación promedio de desempeño'],
        'Seguridad laboral': ['Tasa de accidentes laborales (%)', 'Días perdidos por accidentes'],
        Compensaciones: ['Costo de nómina sobre ingresos (%)', 'Salario promedio por empleado']
      },
      qualitative: ['Satisfacción laboral', 'Clima organizacional', 'Compromiso de los empleados', 'Percepción del liderazgo', 'Cultura organizacional', 'Motivación laboral', 'Sentido de pertenencia', 'Calidad del liderazgo', 'Comunicación interna', 'Reconocimiento laboral', 'Oportunidades de crecimiento', 'Equilibrio vida-trabajo', 'Inclusión y diversidad', 'Bienestar laboral', 'Confianza en los líderes', 'Justicia organizacional']
    },
    produccion: {
      quantitative: {
        Producción: ['Unidades producidas', 'Producción diaria', 'Producción mensual', 'Producción por turno', 'Producción por empleado'],
        Productividad: ['Productividad laboral', 'Rendimiento de maquinaria (%)', 'Eficiencia de producción (%)', 'Producción por hora', 'Utilización de la capacidad instalada (%)'],
        Calidad: ['Porcentaje de productos defectuosos (%)', 'Número de defectos detectados', 'Tasa de retrabajo (%)', 'Número de devoluciones', 'Índice de calidad (%)'],
        Costos: ['Costo por unidad producida', 'Costo total de producción', 'Costo de materia prima', 'Costo de mano de obra', 'Costo por desperdicio'],
        Tiempo: ['Tiempo de ciclo de producción', 'Tiempo de fabricación por unidad', 'Tiempo de inactividad (horas)', 'Tiempo promedio de reparación', 'Tiempo de entrega de producción'],
        'Desperdicio y materiales': ['Porcentaje de desperdicio (%)', 'Consumo de materia prima', 'Aprovechamiento de materiales (%)', 'Merma de producción (%)', 'Inventario de materias primas'],
        Seguridad: ['Número de accidentes laborales', 'Tasa de accidentes (%)', 'Días perdidos por accidentes', 'Incidentes de seguridad reportados']
      },
      qualitative: ['Percepción de calidad del producto', 'Opinión sobre diseño y funcionalidad', 'Satisfacción con el producto terminado', 'Calidad percibida del producto', 'Seguridad de procesos', 'Organización del trabajo', 'Supervisión', 'Mejora continua', 'Eficiencia operativa percibida', 'Disponibilidad de herramientas', 'Cumplimiento de estándares', 'Ambiente de producción', 'Confianza en los procesos']
    },
    servicio_cliente: {
      quantitative: {
        'Atención al cliente': ['Número de clientes atendidos', 'Número de solicitudes recibidas', 'Número de consultas resueltas', 'Número de quejas recibidas', 'Número de reclamos atendidos'],
        'Tiempo de respuesta': ['Tiempo promedio de respuesta', 'Tiempo promedio de resolución', 'Tiempo de espera del cliente', 'Tiempo promedio por llamada', 'Tiempo de atención por caso'],
        'Calidad del servicio': ['Tasa de resolución en el primer contacto (%)', 'Porcentaje de casos resueltos (%)', 'Porcentaje de quejas resueltas (%)', 'Número de casos reabiertos', 'Tasa de errores en la atención (%)'],
        'Satisfacción del cliente': ['Índice de satisfacción del cliente (CSAT)', 'Net Promoter Score (NPS)', 'Customer Effort Score (CES)', 'Porcentaje de clientes satisfechos (%)', 'Porcentaje de clientes insatisfechos (%)'],
        'Retención y fidelización': ['Tasa de retención de clientes (%)', 'Tasa de abandono de clientes (%)', 'Número de clientes recurrentes', 'Frecuencia de compra', 'Valor de vida del cliente (CLV)'],
        'Productividad del equipo': ['Casos atendidos por agente', 'Llamadas atendidas por agente', 'Chats atendidos por agente', 'Correos respondidos por agente', 'Porcentaje de cumplimiento de objetivos (%)']
      },
      qualitative: ['Satisfacción del cliente', 'Calidad percibida del servicio', 'Facilidad para resolver problemas', 'Recomendación del servicio', 'Amabilidad del personal', 'Empatía', 'Claridad de información', 'Profesionalismo', 'Confianza en el servicio', 'Calidad de solución', 'Facilidad de contacto', 'Experiencia del cliente']
    },
    marketing: {
      quantitative: {
        'Alcance y visibilidad': ['Número de impresiones', 'Alcance total', 'Número de visitas al sitio web', 'Usuarios únicos', 'Crecimiento de audiencia (%)'],
        Leads: ['Número de leads generados', 'Costo por lead (CPL)', 'Tasa de conversión de leads (%)', 'Leads calificados', 'Leads por campaña'],
        'Redes sociales': ['Número de seguidores', 'Crecimiento de seguidores (%)', 'Número de clics', 'Tasa de clics CTR (%)', 'Interacciones totales'],
        'Ventas y conversiones': ['Tasa de conversión (%)', 'Número de ventas generadas', 'Ingresos por campaña', 'Valor promedio de compra', 'Clientes nuevos adquiridos'],
        Rentabilidad: ['Retorno sobre la inversión ROI (%)', 'Retorno sobre gasto publicitario ROAS', 'Costo por adquisición CPA', 'Costo por conversión', 'Ingresos generados por marketing'],
        'Email marketing': ['Tasa de apertura (%)', 'Tasa de clics en correos (%)', 'Tasa de rebote (%)', 'Tasa de cancelación de suscripción (%)', 'Número de correos enviados'],
        'Publicidad digital': ['Costo por clic CPC', 'Costo por mil impresiones CPM', 'Número de conversiones', 'Presupuesto ejecutado', 'Porcentaje de utilización del presupuesto (%)']
      },
      qualitative: ['Reconocimiento de marca', 'Imagen de marca', 'Percepción de campañas publicitarias', 'Reputación de la empresa', 'Reputación corporativa', 'Confianza en la marca', 'Posicionamiento', 'Preferencia de marca', 'Percepción de calidad', 'Impacto publicitario', 'Innovación percibida', 'Lealtad a la marca']
    },
    logistica: {
      quantitative: {
        Inventarios: ['Rotación de inventario', 'Nivel de inventario disponible', 'Valor total del inventario', 'Días de inventario disponible', 'Inventario obsoleto (%)', 'Número de productos en stock', 'Exactitud del inventario (%)', 'Faltantes de inventario', 'Exceso de inventario', 'Costo de almacenamiento'],
        Almacén: ['Número de pedidos preparados', 'Tiempo de preparación de pedidos', 'Productividad del almacén', 'Utilización del espacio de almacenamiento (%)', 'Costo por pedido preparado'],
        'Distribución y transporte': ['Tiempo promedio de entrega', 'Entregas a tiempo (%)', 'Número de entregas realizadas', 'Costo de transporte', 'Costo por entrega', 'Kilómetros recorridos', 'Utilización de vehículos (%)', 'Tiempo promedio de ruta', 'Entregas fallidas', 'Pedidos entregados completos (%)'],
        Pedidos: ['Número de pedidos recibidos', 'Número de pedidos procesados', 'Tasa de cumplimiento de pedidos (%)', 'Tiempo de ciclo del pedido', 'Pedidos pendientes'],
        'Costos logísticos': ['Costo logístico total', 'Costo logístico sobre ventas (%)', 'Costo de almacenamiento por unidad', 'Costo de distribución por producto', 'Costo de devoluciones'],
        'Calidad logística': ['Tasa de devoluciones (%)', 'Pedidos con errores (%)', 'Productos dañados durante transporte (%)', 'Precisión en entregas (%)', 'Nivel de servicio (%)']
      },
      qualitative: ['Satisfacción con las entregas', 'Percepción de puntualidad', 'Opinión sobre el estado de los productos recibidos', 'Satisfacción con entregas', 'Puntualidad percibida', 'Calidad del embalaje', 'Disponibilidad de productos', 'Eficiencia logística', 'Experiencia de recepción', 'Confiabilidad del proveedor', 'Exactitud de pedidos', 'Calidad de distribución', 'Seguridad de transporte']
    },
    calidad: {
      quantitative: {
        Indicadores: ['Porcentaje de productos defectuosos (%)', 'Número de devoluciones', 'Índice de calidad (%)', 'Errores detectados', 'Costos por fallas']
      },
      qualitative: ['Percepción de calidad del producto o servicio', 'Opinión sobre mejoras implementadas', 'Cumplimiento de expectativas del cliente', 'Satisfacción con la calidad', 'Confianza en estándares', 'Percepción de mejora continua']
    },
    direccion: {
      quantitative: {},
      qualitative: ['Calidad de la toma de decisiones', 'Percepción del liderazgo directivo', 'Nivel de comunicación interna', 'Alineación con la visión de la empresa', 'Liderazgo estratégico', 'Visión empresarial', 'Comunicación directiva', 'Transparencia organizacional', 'Toma de decisiones', 'Gestión del cambio', 'Gestión de conflictos', 'Credibilidad de directivos', 'Innovación organizacional', 'Responsabilidad social', 'Inspiración del liderazgo', 'Ética empresarial', 'Alineación estratégica', 'Gobernanza corporativa']
    }
  },

  reportDefinitions: {
    leading: {
      title: 'KPI Predictivos (Leading)',
      subtitle: 'Anticipan resultados futuros',
      items: ['Reporte de candidatos en proceso de contratación', 'Reporte de capacitación programada', 'Reporte de prospectos de ventas (leads)', 'Reporte de intención de compra de clientes', 'Reporte de satisfacción temprana de empleados', 'Reporte de satisfacción temprana de clientes', 'Reporte de demanda proyectada', 'Reporte de tendencias de mercado', 'Reporte de inventario proyectado', 'Reporte de riesgos operativos']
    },
    lagging: {
      title: 'KPI Retrospectivos (Lagging)',
      subtitle: 'Miden resultados que ya ocurrieron',
      items: ['Reporte de ventas mensuales', 'Reporte de utilidades obtenidas', 'Reporte de rotación de personal', 'Reporte de ausentismo', 'Reporte de productividad', 'Reporte de accidentes laborales', 'Reporte de satisfacción del cliente', 'Reporte de cumplimiento de objetivos', 'Reporte de devoluciones de productos', 'Reporte de resultados financieros']
    },
    efficacy: {
      title: 'KPI de Eficacia',
      subtitle: 'Miden si se alcanzó una meta u objetivo',
      items: ['Reporte de cumplimiento de ventas', 'Reporte de cumplimiento de producción', 'Reporte de cumplimiento de capacitación', 'Reporte de cumplimiento de entregas', 'Reporte de cumplimiento de presupuesto', 'Reporte de cumplimiento de proyectos', 'Reporte de cumplimiento de contratación', 'Reporte de cumplimiento de objetivos estratégicos', 'Reporte de cumplimiento de calidad', 'Reporte de cumplimiento de servicio al cliente']
    },
    efficiency: {
      title: 'KPI de Eficiencia',
      subtitle: 'Miden cómo se utilizaron los recursos',
      items: ['Reporte de productividad por empleado', 'Reporte de costo por contratación', 'Reporte de costo por venta', 'Reporte de costo por producción', 'Reporte de utilización de maquinaria', 'Reporte de eficiencia logística', 'Reporte de tiempo de atención al cliente', 'Reporte de tiempo de producción', 'Reporte de rendimiento del personal', 'Reporte de optimización de recursos']
    }
  },

  inverseMetrics: ['costo', 'cac', 'cpl', 'cpa', 'cpc', 'cpm', 'ausentismo', 'rotación', 'pérdida', 'abandono', 'desperdicio', 'merma', 'defectuoso', 'devolución', 'error', 'queja', 'reclamo', 'accidente', 'inactividad', 'fallid', 'insatisfecho', 'obsoleto', 'faltante', 'tiempo de cierre', 'tiempo de contratación', 'días que tarda', 'espera', 'rebote', 'cancelación'],

  init(sakura) {
    if (this.initialized) return this.items;
    const seed = sakura?.company?.trade_name ? 42 : 7;
    let idx = 0;
    this.items = [];

    this.areas.forEach(area => {
      const cat = this.catalog[area.id];
      if (!cat) return;
      Object.entries(cat.quantitative || {}).forEach(([sub, names]) => {
        names.forEach(name => {
          this.items.push(this._buildQuant(name, area, sub, idx++, seed, sakura));
        });
      });
      (cat.qualitative || []).forEach(name => {
        this.items.push(this._buildQual(name, area, idx++, seed));
      });
    });

    this.initialized = true;
    return this.items;
  },

  _slug(s) {
    return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 48);
  },

  _isInverse(name) {
    const n = name.toLowerCase();
    return this.inverseMetrics.some(k => n.includes(k));
  },

  _buildQuant(name, area, subcategory, i, seed, sakura) {
    const pct = name.includes('(%)');
    const money = name.includes('($)') || /costo|ingreso|venta|utilidad|valor|nómina|salario|presupuesto/i.test(name);
    const isInv = this._isInverse(name);
    const rnd = ((i * 17 + seed * 13) % 100) / 100;
    let target, value, unit = '';

    if (pct) { target = 100; value = Math.round((0.68 + rnd * 0.32) * 1000) / 10; unit = '%'; }
    else if (money) {
      const base = sakura?.financial_kpis?.annual_revenue_mxn ? sakura.financial_kpis.annual_revenue_mxn / 12 : 1900000;
      target = Math.round(base * (0.5 + (i % 5) * 0.1));
      value = Math.round(target * (0.72 + rnd * 0.35));
      unit = 'MXN';
    } else if (/tiempo|días|horas|período/i.test(name)) {
      target = 8 + (i % 6);
      value = Math.round((target * (0.7 + rnd * 0.6)) * 10) / 10;
      unit = /días/i.test(name) ? 'días' : 'hrs';
    } else {
      target = 50 + (i % 40) * 5;
      value = Math.round(target * (0.75 + rnd * 0.4));
      unit = 'u.';
    }

    const ratio = isInv ? target / Math.max(value, 0.01) : value / Math.max(target, 0.01);
    const status = ratio >= 0.92 ? 'green' : ratio >= 0.75 ? 'yellow' : 'red';
    const trend = (rnd > 0.55 ? 1 : -1) * Math.round(rnd * 12 * 10) / 10;

    return {
      id: `kpi-q-${area.id}-${this._slug(name)}`,
      name, area: area.id, areaLabel: area.label, type: 'quantitative', subcategory,
      unit, value, target, status, trend,
      description: `Indicador cuantitativo — ${area.label} / ${subcategory}`,
      reports: this._reportTags(name, area.id)
    };
  },

  _buildQual(name, area, i, seed) {
    const rnd = ((i * 23 + seed * 11) % 100) / 100;
    const score = Math.round((2.8 + rnd * 2.1) * 10) / 10;
    const status = score >= 4 ? 'green' : score >= 3 ? 'yellow' : 'red';
    return {
      id: `kpi-l-${area.id}-${this._slug(name)}`,
      name, area: area.id, areaLabel: area.label, type: 'qualitative', subcategory: 'Percepción',
      unit: '/5', value: score, target: 4.5, score, status,
      trend: (rnd > 0.5 ? 1 : -1) * Math.round(rnd * 8) / 10,
      description: `Indicador cualitativo — ${area.label}`,
      reports: ['lagging']
    };
  },

  _reportTags(name, area) {
    const tags = [];
    const n = name.toLowerCase();
    if (/lead|prospecto|candidato|proyectad|tendencia|riesgo|programad|intención|temprana/i.test(n)) tags.push('leading');
    if (/ventas|utilidad|rotación|ausentismo|productividad|accidente|satisfacción|cumplimiento|devolución|financier/i.test(n)) tags.push('lagging');
    if (/cumplimiento|objetivo|meta/i.test(n)) tags.push('efficacy');
    if (/costo|productividad|tiempo|eficiencia|utilización|rendimiento|optimización/i.test(n)) tags.push('efficiency');
    if (!tags.length) tags.push('lagging');
    return tags;
  },

  getAreas() { return this.areas; },

  getKpis(filters = {}) {
    if (!this.initialized) this.init();
    let list = [...this.items];
    if (filters.type && filters.type !== 'all') list = list.filter(k => k.type === filters.type);
    if (filters.area && filters.area !== 'all') list = list.filter(k => k.area === filters.area);
    if (filters.status && filters.status !== 'all') list = list.filter(k => k.status === filters.status);
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(k => k.name.toLowerCase().includes(q) || k.areaLabel.toLowerCase().includes(q) || k.subcategory.toLowerCase().includes(q));
    }
    return list;
  },

  getSummary(kpis) {
    const s = { total: kpis.length, green: 0, yellow: 0, red: 0, quantitative: 0, qualitative: 0 };
    kpis.forEach(k => { s[k.status]++; s[k.type === 'quantitative' ? 'quantitative' : 'qualitative']++; });
    return s;
  },

  getReportData(reportType) {
    if (!this.initialized) this.init();
    const def = this.reportDefinitions[reportType];
    if (!def) return null;
    const related = this.items.filter(k => k.reports?.includes(reportType));
    const now = new Date();
    return {
      ...def,
      type: reportType,
      generatedAt: now.toLocaleString('es-MX', { dateStyle: 'full', timeStyle: 'medium' }),
      isoDate: now.toISOString(),
      company: 'Sakura Nikkei Sushi',
      branch: 'Culiacán HQ',
      erp: 'EBEN EZER AVIATION ERP V3',
      kpis: related,
      summary: this.getSummary(related),
      reportItems: def.items.map((title, i) => ({
        title,
        status: ['green', 'yellow', 'red'][i % 3],
        value: `${78 + (i % 20)}%`,
        detail: `Generado automáticamente — periodo Jun 2026`
      }))
    };
  },

  formatValue(kpi) {
    if (kpi.type === 'qualitative') return `${kpi.score ?? kpi.value} / 5`;
    if (kpi.unit === '%') return `${kpi.value}%`;
    if (kpi.unit === 'MXN') return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(kpi.value);
    return `${kpi.value} ${kpi.unit}`.trim();
  },

  getStatusLabel(status) {
    return { green: 'Óptimo', yellow: 'Atención', red: 'Crítico' }[status] || status;
  },

  getStatusColor(status) {
    return { green: '#34C759', yellow: '#FFCC00', red: '#FF3B30' }[status];
  }
};

window.KpiData = KpiData;