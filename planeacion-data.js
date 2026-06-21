/* Planeación Estratégica V8 — Sakura Nikkei Sushi */
const PlaneacionData = {
  STORAGE_KEY: 'eea-planeacion-v8',

  VISION_TEXT: 'Ser el restaurante de sushi líder en Sinaloa, reconocido por la excelencia en servicio, innovación gastronómica y experiencia del cliente, consolidándonos como la marca preferida de comida japonesa del noroeste de México para el año 2030.',

  MISION_TEXT: 'Ofrecer experiencias gastronómicas japonesas de alta calidad mediante ingredientes frescos, servicio excepcional e innovación constante, generando satisfacción y fidelidad en nuestros clientes.',

  SECTIONS: [
    { key: 'planeacion-vision', label: 'Visión', icon: '🔭' },
    { key: 'planeacion-mision', label: 'Misión', icon: '🎯' },
    { key: 'planeacion-foda', label: 'Análisis FODA', icon: '📊' },
    { key: 'planeacion-cruzada', label: 'Matriz Cruzada', icon: '🔀' },
    { key: 'planeacion-objetivos', label: 'Objetivos Estratégicos', icon: '🏁' },
    { key: 'planeacion-bsc', label: 'Balanced Scorecard', icon: '⚖️' }
  ],

  MATRIX_ORDER: ['fortalezas', 'oportunidades', 'debilidades', 'amenazas'],

  QUADRANTS: {
    fortalezas:    { label: 'Fortalezas',    short: 'F', icon: '💪', color: '#15803D', bg: '#22C55E', border: '#22C55E' },
    oportunidades: { label: 'Oportunidades', short: 'O', icon: '📈', color: '#1D4ED8', bg: '#3B82F6', border: '#3B82F6' },
    debilidades:   { label: 'Debilidades',   short: 'D', icon: '⚠️', color: '#C2410C', bg: '#F97316', border: '#F97316' },
    amenazas:      { label: 'Amenazas',      short: 'A', icon: '🚨', color: '#B91C1C', bg: '#EF4444', border: '#EF4444' }
  },

  CRUZADA_TYPES: {
    FO: { label: 'FO', title: 'Fortalezas + Oportunidades', subtitle: 'Estrategias ofensivas', color: '#22C55E', icon: '🚀' },
    DO: { label: 'DO', title: 'Debilidades + Oportunidades', subtitle: 'Estrategias de reorientación', color: '#3B82F6', icon: '🔄' },
    FA: { label: 'FA', title: 'Fortalezas + Amenazas', subtitle: 'Estrategias defensivas', color: '#F97316', icon: '🛡️' },
    DA: { label: 'DA', title: 'Debilidades + Amenazas', subtitle: 'Estrategias de supervivencia', color: '#EF4444', icon: '⛔' }
  },

  PRIORIDADES: ['Alta', 'Media-Alta', 'Estratégica'],
  PERSPECTIVAS: ['Financiera', 'Clientes', 'Procesos Internos', 'Aprendizaje y Crecimiento'],

  PERSPECTIVA_COLORS: {
    'Financiera': '#007AFF',
    'Clientes': '#22C55E',
    'Procesos Internos': '#5856D6',
    'Aprendizaje y Crecimiento': '#AF52DE'
  },

  BSC_PERSPECTIVES: {
    financiera: { label: 'Perspectiva Financiera', color: '#007AFF', icon: '💰' },
    clientes: { label: 'Perspectiva de Clientes', color: '#22C55E', icon: '🤝' },
    procesos: { label: 'Procesos Internos', color: '#5856D6', icon: '⚙️' },
    aprendizaje: { label: 'Aprendizaje y Crecimiento', color: '#AF52DE', icon: '🎓' }
  },

  RESPONSABLES: [
    'Carlos García López Hernández', 'Laura Méndez Torres', 'Chef Kenji Yamamoto',
    'Roberto Silva Campos', 'Valeria Rojas Silva', 'Héctor Chávez Medina'
  ],

  state: null,

  mkFoda(id, titulo, detalle, impacto, prioridad, responsable) {
    return { id, titulo, detalle, impacto, prioridad, responsable: responsable || this.RESPONSABLES[0], fecha: '2025-06-01', fechaRevision: '2026-06-15' };
  },

  buildFoda(quadrant, titles, prefix) {
    return titles.map((titulo, i) => this.mkFoda(
      `${quadrant.charAt(0)}${i + 1}`, titulo,
      `${prefix} ${titulo.toLowerCase()} — Sakura Nikkei Sushi, Culiacán Sinaloa.`,
      ['alto', 'medio', 'alto', 'medio', 'bajo'][i % 5],
      ['Alta', 'Media', 'Alta', 'Media', 'Baja'][i % 5],
      this.RESPONSABLES[i % this.RESPONSABLES.length]
    ));
  },

  defaultState() {
    const F = ['Calidad del producto', 'Calidad del servicio', 'Experiencia del personal', 'Ubicación estratégica', 'Reconocimiento de marca', 'Fidelidad de clientes', 'Tecnología utilizada', 'Capacidad operativa', 'Estandarización de procesos', 'Rentabilidad', 'Solidez financiera', 'Cultura organizacional', 'Innovación culinaria', 'Tiempo de entrega', 'Presencia digital', 'Sistemas ERP implementados', 'Relaciones con proveedores', 'Capacitación del personal', 'Infraestructura', 'Diferenciación competitiva'];
    const O = ['Crecimiento del mercado gastronómico', 'Tendencias de comida japonesa', 'Crecimiento del delivery', 'Turismo local', 'Nuevos segmentos de clientes', 'Redes sociales', 'Alianzas estratégicas', 'Expansión territorial', 'Nuevas tecnologías', 'Programas gubernamentales', 'Incremento del consumo', 'Eventos locales', 'Nuevas plataformas digitales', 'Desarrollo económico regional', 'Nuevos canales de venta'];
    const D = ['Dependencia de insumos importados', 'Rotación elevada en Servicio', 'Mermas en barra', 'Capacidad limitada cocina hora pico', 'Marketing digital limitado', 'Costos operativos elevados', 'Dependencia de proveedores únicos', 'Falta de estandarización en turnos', 'Limitada capacidad de almacenamiento', 'Procesos manuales en inventarios', 'Poca diversificación de menú económico', 'Resistencia al cambio tecnológico'];
    const A = ['Competencia de cadenas sushi', 'Inflación en insumos marinos', 'Regulación sanitaria más estricta', 'Inseguridad y percepción de la zona', 'Escasez de mano de obra calificada', 'Volatilidad del tipo de cambio', 'Crisis económica regional', 'Aumento de costos laborales', 'Cambios en hábitos de consumo', 'Saturación del mercado gastronómico local'];

    return {
      meta: { empresa: 'Sakura Nikkei Sushi', sucursal: 'Culiacán, Sinaloa', periodo: 'Plan 2025–2030', ultimaRevision: '2026-06-15', empleados: 38, ingresosAnualesMxn: 23000000 },
      foda: {
        fortalezas: this.buildFoda('fortalezas', F, 'Fortaleza interna:'),
        oportunidades: this.buildFoda('oportunidades', O, 'Oportunidad externa:'),
        debilidades: this.buildFoda('debilidades', D, 'Debilidad interna:'),
        amenazas: this.buildFoda('amenazas', A, 'Amenaza externa:')
      },
      cruzada: {
        FO: [
          { id: 'fo-1', estrategia: 'Expansión delivery premium', descripcion: 'Calidad del producto + crecimiento del delivery.', impacto: 'alto', prioridad: 'Alta', responsable: 'Roberto Silva Campos', variables: 'F: Calidad, Tecnología · O: Delivery, Plataformas' },
          { id: 'fo-2', estrategia: 'Turismo gastronómico nikkei', descripcion: 'Reconocimiento de marca + turismo local.', impacto: 'alto', prioridad: 'Alta', responsable: 'Valeria Rojas Silva', variables: 'F: Marca, Ubicación · O: Turismo, Eventos' },
          { id: 'fo-3', estrategia: 'Alianzas hoteles B2B', descripcion: 'Capacidad operativa + alianzas estratégicas.', impacto: 'medio', prioridad: 'Media', responsable: 'Patricia Hernández Cruz', variables: 'F: Infraestructura · O: Alianzas' },
          { id: 'fo-4', estrategia: 'Innovación digital ERP', descripcion: 'ERP + presencia digital + redes sociales.', impacto: 'alto', prioridad: 'Alta', responsable: 'Roberto Silva Campos', variables: 'F: ERP, Digital · O: Redes' }
        ],
        DO: [
          { id: 'do-1', estrategia: 'Rediseño marketing digital', descripcion: 'Corregir marketing limitado con redes.', impacto: 'alto', prioridad: 'Alta', responsable: 'Valeria Rojas Silva', variables: 'D: Marketing · O: Redes' },
          { id: 'do-2', estrategia: 'Retención Servicio', descripcion: 'Rotación + crecimiento del mercado.', impacto: 'alto', prioridad: 'Alta', responsable: 'Laura Méndez Torres', variables: 'D: Rotación · O: Mercado' },
          { id: 'do-3', estrategia: 'Automatización inventarios', descripcion: 'Procesos manuales + nuevas tecnologías.', impacto: 'medio', prioridad: 'Media', responsable: 'Héctor Chávez Medina', variables: 'D: Inventarios · O: Tecnología' },
          { id: 'do-4', estrategia: 'Menú entrada accesible', descripcion: 'Diversificar para nuevos segmentos.', impacto: 'medio', prioridad: 'Media', responsable: 'Chef Kenji Yamamoto', variables: 'D: Menú · O: Segmentos' }
        ],
        FA: [
          { id: 'fa-1', estrategia: 'Blindaje calidad', descripcion: 'Diferenciación frente a competencia.', impacto: 'alto', prioridad: 'Alta', responsable: 'Chef Kenji Yamamoto', variables: 'F: Diferenciación · A: Competencia' },
          { id: 'fa-2', estrategia: 'Contratos proveedores', descripcion: 'Relaciones vs inflación marinos.', impacto: 'alto', prioridad: 'Alta', responsable: 'Héctor Chávez Medina', variables: 'F: Proveedores · A: Inflación' },
          { id: 'fa-3', estrategia: 'Cumplimiento sanitario', descripcion: 'Estandarización ante COFEPRIS.', impacto: 'medio', prioridad: 'Alta', responsable: 'Ana Sánchez Ramírez', variables: 'F: Procesos · A: Regulación' },
          { id: 'fa-4', estrategia: 'Resiliencia financiera', descripcion: 'Solidez ante crisis regional.', impacto: 'medio', prioridad: 'Media', responsable: 'Carlos García López Hernández', variables: 'F: Finanzas · A: Crisis' }
        ],
        DA: [
          { id: 'da-1', estrategia: 'Reducir importados', descripcion: 'Proveedores nacionales vs tipo de cambio.', impacto: 'alto', prioridad: 'Crítica', responsable: 'Héctor Chávez Medina', variables: 'D: Importados · A: Tipo cambio' },
          { id: 'da-2', estrategia: 'Contingencia seguridad', descripcion: 'Delivery ante inseguridad zona.', impacto: 'medio', prioridad: 'Alta', responsable: 'Carlos García López Hernández', variables: 'D: Capacidad · A: Inseguridad' },
          { id: 'da-3', estrategia: 'Escuela interna sushi', descripcion: 'Capacitación vs escasez laboral.', impacto: 'alto', prioridad: 'Alta', responsable: 'Laura Méndez Torres', variables: 'D: Rotación · A: Mano obra' },
          { id: 'da-4', estrategia: 'Optimización costos', descripcion: 'Costos vs saturación mercado.', impacto: 'alto', prioridad: 'Crítica', responsable: 'Carlos García López Hernández', variables: 'D: Costos · A: Saturación' }
        ]
      },
      objetivos: [
        { id: 'OE-01', nombre: 'Incrementar ingresos anuales a $26M MXN', descripcion: 'Crecer ventas 13% mediante omakase, B2B y delivery premium.', areaResponsable: 'Administración / Finanzas', kpi: 'Ingresos netos anuales', meta: '$26M MXN', prioridad: 'Alta', perspectiva: 'Financiera' },
        { id: 'OE-02', nombre: 'Alcanzar EBITDA ≥ 18%', descripcion: 'Optimizar prime cost y pricing dinámico hacia 2030.', areaResponsable: 'Finanzas / Contabilidad', kpi: 'Margen EBITDA', meta: '18%', prioridad: 'Estratégica', perspectiva: 'Financiera' },
        { id: 'OE-03', nombre: 'Reducir food cost al 32%', descripcion: 'Negociación proveedores y estandarización de recetas.', areaResponsable: 'Compras / Cocina', kpi: 'Costo alimentos / ventas', meta: '≤ 32%', prioridad: 'Media-Alta', perspectiva: 'Financiera' },
        { id: 'OE-04', nombre: 'Flujo de caja operativo $420K/mes', descripcion: 'Tesorería, cobranza y rotación de inventario.', areaResponsable: 'Tesorería', kpi: 'Flujo de caja operativo', meta: '$420K/mes', prioridad: 'Alta', perspectiva: 'Financiera' },
        { id: 'OE-05', nombre: 'Elevar NPS a 75 puntos', descripcion: 'Encuestas QR y capacitación en experiencia premium.', areaResponsable: 'Servicio al Cliente', kpi: 'Net Promoter Score', meta: '≥ 75', prioridad: 'Estratégica', perspectiva: 'Clientes' },
        { id: 'OE-06', nombre: 'Ticket promedio $1,350 MXN', descripcion: 'Upselling omakase y sake pairing.', areaResponsable: 'Servicio / Ventas', kpi: 'Ticket promedio', meta: '$1,350', prioridad: 'Media-Alta', perspectiva: 'Clientes' },
        { id: 'OE-07', nombre: 'Clientes recurrentes al 42%', descripcion: 'Programa Sakura Club y CRM personalizado.', areaResponsable: 'Marketing / CRM', kpi: 'Tasa de recurrencia', meta: '42%', prioridad: 'Alta', perspectiva: 'Clientes' },
        { id: 'OE-08', nombre: 'Rating delivery 4.8 estrellas', descripcion: 'Línea premium, empaque nikkei, SLA 35 min.', areaResponsable: 'Logística / Delivery', kpi: 'Rating apps delivery', meta: '4.8 / 5', prioridad: 'Media-Alta', perspectiva: 'Clientes' },
        { id: 'OE-09', nombre: 'Tiempo de servicio ≤ 25 min pico', descripcion: 'KDS cocina y mis en place estandarizado.', areaResponsable: 'Cocina / Operaciones', kpi: 'Tiempo servicio pico', meta: '≤ 25 min', prioridad: 'Alta', perspectiva: 'Procesos Internos' },
        { id: 'OE-10', nombre: 'Merma global ≤ 3%', descripcion: 'Inventarios cíclicos ERP y control de porciones.', areaResponsable: 'Almacén / Bar', kpi: 'Merma global', meta: '≤ 3%', prioridad: 'Media-Alta', perspectiva: 'Procesos Internos' },
        { id: 'OE-11', nombre: 'Cumplimiento NOM-251 al 100%', descripcion: 'Checklist digital y auditorías trimestrales.', areaResponsable: 'Calidad / Cumplimiento', kpi: 'Cumplimiento sanitario', meta: '100%', prioridad: 'Estratégica', perspectiva: 'Procesos Internos' },
        { id: 'OE-12', nombre: 'Fill rate proveedores 98%', descripcion: 'SLAs y monitoreo de entregas críticas.', areaResponsable: 'Compras', kpi: 'Órdenes completas', meta: '98%', prioridad: 'Alta', perspectiva: 'Procesos Internos' },
        { id: 'OE-13', nombre: 'Capacitar al 90% del personal', descripcion: 'Plan NOM-035, manipulación y sushi avanzado.', areaResponsable: 'Recursos Humanos', kpi: 'Cobertura capacitación', meta: '90%', prioridad: 'Alta', perspectiva: 'Aprendizaje y Crecimiento' },
        { id: 'OE-14', nombre: 'Rotación de personal ≤ 14%', descripcion: 'Retención, bonos y escuela interna sushi.', areaResponsable: 'Recursos Humanos', kpi: 'Rotación anual', meta: '≤ 14%', prioridad: 'Estratégica', perspectiva: 'Aprendizaje y Crecimiento' },
        { id: 'OE-15', nombre: 'Adopción ERP al 95%', descripcion: 'Capacitación continua en módulos ERP.', areaResponsable: 'TI / Administración', kpi: 'Uso módulos ERP', meta: '95%', prioridad: 'Media-Alta', perspectiva: 'Aprendizaje y Crecimiento' }
      ],
      bsc: {
        financiera: { objetivo: 'Maximizar rentabilidad hacia 2030', items: [
          { id: 'bsc-f1', objetivo: 'Ingresos $26M', kpi: 'Ingresos netos', meta: '$26M', actual: '$23.8M', progreso: 62, iniciativa: 'FO delivery', semaforo: 'amarillo' },
          { id: 'bsc-f2', objetivo: 'EBITDA 18%', kpi: 'Margen EBITDA', meta: '18%', actual: '15.4%', progreso: 58, iniciativa: 'DA costos', semaforo: 'amarillo' },
          { id: 'bsc-f3', objetivo: 'Food cost 32%', kpi: 'Costo alimentos', meta: '32%', actual: '33.8%', progreso: 72, iniciativa: 'FA proveedores', semaforo: 'amarillo' },
          { id: 'bsc-f4', objetivo: 'Flujo $420K/mes', kpi: 'Flujo caja', meta: '$420K', actual: '$385K', progreso: 68, iniciativa: 'Tesorería', semaforo: 'verde' }
        ]},
        clientes: { objetivo: 'Experiencia memorable — Visión 2030', items: [
          { id: 'bsc-c1', objetivo: 'NPS 75', kpi: 'NPS', meta: '75', actual: '68', progreso: 78, iniciativa: 'Encuestas QR', semaforo: 'amarillo' },
          { id: 'bsc-c2', objetivo: 'Ticket $1,350', kpi: 'Ticket', meta: '$1,350', actual: '$1,295', progreso: 82, iniciativa: 'Omakase', semaforo: 'verde' },
          { id: 'bsc-c3', objetivo: 'Recurrentes 42%', kpi: 'Recurrencia', meta: '42%', actual: '34%', progreso: 55, iniciativa: 'Sakura Club', semaforo: 'amarillo' },
          { id: 'bsc-c4', objetivo: 'Delivery 4.8', kpi: 'Rating', meta: '4.8', actual: '4.5', progreso: 70, iniciativa: 'FO delivery', semaforo: 'amarillo' }
        ]},
        procesos: { objetivo: 'Excelencia operativa', items: [
          { id: 'bsc-p1', objetivo: 'Servicio 25 min', kpi: 'Tiempo pico', meta: '25 min', actual: '32 min', progreso: 48, iniciativa: 'KDS', semaforo: 'rojo' },
          { id: 'bsc-p2', objetivo: 'Merma 3%', kpi: 'Merma', meta: '3%', actual: '3.6%', progreso: 65, iniciativa: 'ERP inventario', semaforo: 'amarillo' },
          { id: 'bsc-p3', objetivo: 'NOM-251 100%', kpi: 'Sanitario', meta: '100%', actual: '94%', progreso: 70, iniciativa: 'FA cumplimiento', semaforo: 'amarillo' },
          { id: 'bsc-p4', objetivo: 'Fill rate 98%', kpi: 'Órdenes', meta: '98%', actual: '96%', progreso: 88, iniciativa: 'SLA', semaforo: 'verde' }
        ]},
        aprendizaje: { objetivo: 'Talento e innovación', items: [
          { id: 'bsc-a1', objetivo: '90% capacitados', kpi: 'Formación', meta: '90%', actual: '72%', progreso: 72, iniciativa: 'Escuela interna', semaforo: 'amarillo' },
          { id: 'bsc-a2', objetivo: 'Rotación 14%', kpi: 'Rotación', meta: '14%', actual: '16.2%', progreso: 42, iniciativa: 'DO retención', semaforo: 'rojo' },
          { id: 'bsc-a3', objetivo: 'Desempeño 3.8', kpi: 'Evaluación', meta: '3.8', actual: '3.6', progreso: 75, iniciativa: 'Trimestrales', semaforo: 'amarillo' },
          { id: 'bsc-a4', objetivo: 'ERP 95%', kpi: 'Adopción', meta: '95%', actual: '88%', progreso: 80, iniciativa: 'FO digital', semaforo: 'verde' }
        ]}
      }
    };
  },

  init() {
    if (this.state) return;
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      this.state = saved ? JSON.parse(saved) : (window.ERPData?.modulos?.planeacion || this.defaultState());
    } catch { this.state = this.defaultState(); }
    if (!this.state.objetivos?.[0]?.id?.startsWith('OE')) this.state.objetivos = this.defaultState().objetivos;
  },

  save() { try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state)); Notifications?.toast('Guardado'); return true; } catch { return false; } },
  reset() { this.state = this.defaultState(); localStorage.removeItem(this.STORAGE_KEY); Notifications?.toast('Restaurado'); },
  uid(p) { return `${p}-${Date.now().toString(36)}`; },
  getFodaTotalCount() { return Object.values(this.state.foda).reduce((s, a) => s + a.length, 0); },
  moveFodaItem(id, from, to) {
    if (from === to) return false;
    const idx = this.state.foda[from].findIndex(i => i.id === id);
    if (idx < 0) return false;
    const [item] = this.state.foda[from].splice(idx, 1);
    this.state.foda[to].push(item);
    return true;
  },
  getBscPromedio() {
    let t = 0, c = 0;
    Object.values(this.state.bsc).forEach(p => p.items.forEach(i => { t += i.progreso; c++; }));
    return Math.round(t / c);
  },
  esc(s) { const d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; },
  progressBar(pct, color) {
    const c = color || '#007AFF';
    return `<div class="plan-progress"><div class="plan-progress-fill" style="width:${pct}%;background:${c}"></div></div><span class="plan-progress-label">${pct}%</span>`;
  },
  semaforoDot(c) { const m = { verde: '#22C55E', amarillo: '#EAB308', rojo: '#EF4444' }; return `<span class="sem-dot" style="background:${m[c] || '#8E8E93'}"></span>`; }
};

window.PlaneacionData = PlaneacionData;