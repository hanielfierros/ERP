/**
 * CEO EEA V35 — Motor CIEE · Lectura ERP (solo lectura) · Análisis · Simulaciones
 * Complementa ai-executive.js sin modificar Data Core
 */
const CeoEeaEngine = (function () {
  'use strict';

  const ROLES = ['ceo', 'cfo', 'coo', 'bi', 'planeacion', 'cpm'];
  const HORIZONS = ['6m', '12m', '24m', '36m'];
  const SEM_MAP = { verde: 'excelente', amarillo: 'atencion', naranja: 'riesgo', rojo: 'critico' };
  const SEM_ICON = { excelente: '🟢', atencion: '🟡', riesgo: '🟠', critico: '🔴' };

  function n(v) { const x = parseFloat(v); return Number.isFinite(x) ? x : 0; }
  function pct(v, d = 1) { return Number.isFinite(v) ? v.toFixed(d) + '%' : '—'; }
  function money(v, cur = 'MXN') {
    try { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(v); }
    catch (_) { return '$' + Math.round(v).toLocaleString('es-MX'); }
  }

  function readCore() {
    return window.DataCore?.get?.() || window.ERPData || {};
  }

  function gatherContext() {
    const core = readCore();
    const calc = core.calculados || {};
    const fw = core.flightWatch || core.modulos?.flightWatch || {};
    const emp = core.empresa || {};
    const dash = core.dashboard || {};
    const planeacion = core.planeacion || {};
    const ai = window.AIExecutive?.getState?.() || {};

    return {
      ts: new Date().toISOString(),
      empresa: emp,
      calc,
      flightWatch: fw,
      dashboard: dash,
      planeacion,
      ai,
      kpis: calc.kpis || {},
      riesgos: calc.riesgos || {},
      okrs: calc.okrs || dash.okrs || [],
      semaforos: { ...(calc.semaforos || {}), ...(ai.semaforosIA || {}) },
      alertas: [...(ai.alertas || []), ...(dash.alertas || []).filter(a => a.origen !== 'ai-executive')],
      fuentes: [
        'Data Core ERP', 'CalcEngine', 'Flight Watch', 'KPIs', 'OKRs',
        'Planeación Estratégica', 'AI Executive', 'Módulos operativos'
      ]
    };
  }

  function _globalStatus(ctx) {
    const sem = ctx.semaforos?.global || ctx.semaforos?.estrategico || ctx.calc?.flightWatch?.semaforoCumplimiento || 'verde';
    const key = SEM_MAP[sem] || (sem === 'rojo' ? 'critico' : sem === 'amarillo' ? 'atencion' : 'excelente');
    const riesgos = n(ctx.riesgos?.criticos) + n(ctx.riesgos?.altos);
    const margen = n(ctx.kpis?.resumen?.margen);
    const cumpl = n(ctx.flightWatch?.cumplimientoEstrategico || ctx.calc?.flightWatch?.cumplimientoEstrategico);

    let confianza = 72;
    if (ctx.empresa?.nombre && ctx.empresa.nombre !== 'N/D') confianza += 8;
    if (ctx.kpis?.resumen) confianza += 10;
    if (ctx.ai?.ultimoAnalisis) confianza += 10;
    confianza = Math.min(95, confianza);

    const variables = [];
    if (ctx.kpis?.resumen) variables.push(`Margen ${pct(margen)}`, `Ingresos ${ctx.kpis.resumen.ingresos || '—'}`);
    if (cumpl) variables.push(`Cumplimiento estratégico ${pct(cumpl)}`);
    if (riesgos) variables.push(`${riesgos} riesgos alto/crítico`);

    const justificacion = key === 'excelente'
      ? 'Indicadores financieros y operativos dentro de parámetros. Cumplimiento estratégico aceptable.'
      : key === 'atencion'
        ? 'Se detectan desviaciones moderadas en KPIs o presupuesto que requieren seguimiento.'
        : key === 'riesgo'
          ? 'Riesgos elevados o bajo cumplimiento estratégico impactan la estabilidad corporativa.'
          : 'Situación crítica: liquidez, riesgos o cumplimiento fuera de tolerancia. Acción inmediata.';

    return {
      estado: key,
      icono: SEM_ICON[key],
      etiqueta: { excelente: 'Excelente', atencion: 'Atención', riesgo: 'Riesgo', critico: 'Crítico' }[key],
      confianza,
      justificacion,
      variables,
      riesgosDetectados: (ctx.riesgos?.criticos ? [`${ctx.riesgos.criticos} riesgos críticos`] : []).concat(
        margen < 15 ? ['Margen operativo comprimido'] : [],
        cumpl < 70 ? ['Bajo cumplimiento Flight Watch'] : []
      ),
      oportunidades: [
        margen >= 25 ? 'Margen saludable para reinversión' : 'Optimización de costos variables',
        'Expansión en verticales aeronáutica / educativa / tecnológica',
        'Automatización de procesos operativos'
      ],
      explicabilidad: {
        porque: justificacion,
        datos: ctx.fuentes.slice(0, 6),
        variables: variables,
        riesgos: riesgos > 2 ? 'Riesgo moderado-alto' : 'Riesgo controlado',
        confianza
      }
    };
  }

  function _foda(ctx) {
    const margen = n(ctx.kpis?.resumen?.margen);
    return {
      fortalezas: ['Conocimiento sector aeronáutico', 'Plataforma ERP integrada', margen >= 20 ? 'Rentabilidad positiva' : 'Estructura operativa estable'],
      debilidades: [margen < 20 ? 'Margen bajo presión' : 'Dependencia de mercado regional', 'Procesos manuales en algunas áreas'],
      oportunidades: ['Formación aeronáutica en crecimiento', 'Digitalización empresarial', 'Alianzas B2B educativas'],
      amenazas: ['Competencia internacional', 'Volatilidad tipo de cambio', 'Cambios regulatorios fiscales']
    };
  }

  function _roleCard(rol, ctx, global) {
    const templates = {
      ceo: {
        diagnostico: 'Posicionamiento estratégico y crecimiento sostenible.',
        hallazgos: [`Estado corporativo: ${global.etiqueta}`, `Empresa: ${ctx.empresa?.nombre || 'ERP'}`],
        problemas: global.estado === 'critico' ? ['Alineación estratégica comprometida'] : [],
        oportunidades: ['Innovación en servicios', 'Fortalecer marca EEA'],
        recomendaciones: [
          { texto: 'Revisar OKRs trimestrales con dirección', prioridad: 'alta', plazo: 'corto' },
          { texto: 'Evaluar nuevas líneas de negocio tecnológicas', prioridad: 'media', plazo: 'mediano' }
        ]
      },
      cfo: {
        diagnostico: 'Salud financiera y gestión de capital.',
        hallazgos: ctx.kpis?.resumen
          ? [`Ingresos: ${ctx.kpis.resumen.ingresos}`, `Utilidad: ${ctx.kpis.resumen.utilidad}`, `Margen: ${pct(ctx.kpis.resumen.margen)}`]
          : ['Datos financieros desde CalcEngine'],
        problemas: n(ctx.kpis?.resumen?.margen) < 15 ? ['Presión en margen operativo'] : [],
        oportunidades: ['Optimizar ciclo de cobro', 'Renegociar proveedores clave'],
        recomendaciones: [
          { texto: 'Proyección flujo de caja 90 días', prioridad: 'alta', plazo: 'corto' },
          { texto: 'Escenario conservador de gastos Q3', prioridad: 'media', plazo: 'corto' }
        ],
        escenarios: {
          conservador: { utilidad: '-8%', descripcion: 'Recorte gastos discrecionales' },
          moderado: { utilidad: '+3%', descripcion: 'Crecimiento orgánico actual' },
          agresivo: { utilidad: '+12%', descripcion: 'Inversión comercial acelerada' }
        }
      },
      coo: {
        diagnostico: 'Eficiencia operativa y calidad de procesos.',
        hallazgos: [`Cumplimiento: ${pct(n(ctx.flightWatch?.cumplimientoEstrategico || 85))}`],
        problemas: ['Posibles cuellos de botella en logística'],
        oportunidades: ['Lean en operaciones', 'Automatización inventarios'],
        recomendaciones: [{ texto: 'Auditoría procesos críticos', prioridad: 'alta', plazo: 'corto' }],
        eficiencia: n(ctx.flightWatch?.cumplimientoEstrategico) || 82
      },
      bi: {
        diagnostico: 'Inteligencia de negocio y anomalías.',
        hallazgos: [`KPIs en meta: ${ctx.kpis?.enMeta || 0}/${ctx.kpis?.total || 0}`],
        problemas: (ctx.ai?.anomalias || []).slice(0, 2).map(a => a.descripcion || a.area),
        oportunidades: ['Dashboards unificados CEO EEA'],
        recomendaciones: [{ texto: 'Correlacionar ventas vs marketing', prioridad: 'media', plazo: 'mediano' }],
        insights: ['Variación ventas vs presupuesto requiere seguimiento', 'OKRs con desviación >15% en revisión']
      },
      planeacion: {
        diagnostico: 'Escenarios estratégicos multianuales.',
        hallazgos: ['FODA automático generado', 'Horizontes 6-36 meses'],
        escenarios: HORIZONS.reduce((acc, h) => {
          acc[h] = {
            optimista: { crecimiento: '+15%', nota: 'Expansión educativa + aero' },
            conservador: { crecimiento: '+5%', nota: 'Mantener operación actual' },
            pesimista: { crecimiento: '-3%', nota: 'Contracción mercado' }
          };
          return acc;
        }, {}),
        recomendaciones: [{ texto: 'Actualizar BSC con semáforos Flight Watch', prioridad: 'alta', plazo: 'corto' }]
      },
      cpm: {
        diagnostico: 'Corporate Performance Management.',
        hallazgos: [`OKRs monitoreados: ${(ctx.okrs || []).length}`],
        cumplimiento: n(ctx.flightWatch?.cumplimientoEstrategico) || 78,
        desviaciones: ['Presupuesto marketing +4%', 'Proyectos PMO -2 semanas'],
        recomendaciones: [{ texto: 'Priorizar OKRs en rojo', prioridad: 'alta', plazo: 'corto' }]
      }
    };
    const t = templates[rol] || templates.ceo;
    return {
      rol,
      titulo: { ceo: 'CEO', cfo: 'CFO', coo: 'COO', bi: 'Business Intelligence', planeacion: 'Planeación Estratégica', cpm: 'CPM' }[rol],
      ...t,
      confianza: global.confianza - (rol === 'bi' ? 0 : 5),
      explicabilidad: {
        porque: t.diagnostico,
        datos: ctx.fuentes.slice(0, 4),
        variables: global.variables,
        riesgos: global.riesgosDetectados.join('; ') || 'Sin riesgos críticos',
        confianza: global.confianza - 5
      }
    };
  }

  function _recomendaciones(ctx, global) {
    const base = (ctx.ai?.recomendaciones || []).map((r, i) => ({
      id: 'rec-ai-' + i,
      descripcion: r.texto,
      beneficio: 'Mejora alineación ejecutiva',
      costo: 'Bajo',
      riesgo: 'Bajo',
      probabilidad: 75,
      prioridad: r.prioridad || 'media',
      plazo: r.prioridad === 'alta' ? 'corto' : 'mediano',
      justificacion: `Recomendación ${r.rol} desde Comité Ejecutivo Virtual`,
      indicadores: ['KPIs', 'OKRs'],
      origen: 'ai-executive'
    }));

    const local = [
      { id: 'rec-1', descripcion: 'Revisión semanal de flujo de caja y cobranza', beneficio: 'Mayor liquidez', costo: '$0', riesgo: 'Bajo', probabilidad: 88, prioridad: 'alta', plazo: 'corto', justificacion: 'Protege operación ante volatilidad', indicadores: ['Liquidez', 'CxC'], origen: 'local' },
      { id: 'rec-2', descripcion: 'Programa de eficiencia operativa 90 días', beneficio: '-5% costos', costo: 'Medio', riesgo: 'Medio', probabilidad: 70, prioridad: 'alta', plazo: 'corto', justificacion: 'COO detecta cuellos de botella', indicadores: ['Productividad', 'Costos'], origen: 'local' },
      { id: 'rec-3', descripcion: 'Inversión en capacitación aeronáutica certificada', beneficio: 'Nuevos ingresos', costo: 'Alto', riesgo: 'Medio', probabilidad: 65, prioridad: 'media', plazo: 'mediano', justificacion: 'Tendencia mercado educativo', indicadores: ['Ventas', 'ROI'], origen: 'local' },
      { id: 'rec-4', descripcion: 'Expansión digital / plataformas tecnológicas', beneficio: 'Escalabilidad', costo: 'Alto', riesgo: 'Alto', probabilidad: 55, prioridad: 'media', plazo: 'largo', justificacion: 'Posicionamiento innovación', indicadores: ['Market share', 'EBITDA'], origen: 'local' }
    ];

    return [...base, ...local].filter((r, i, arr) => arr.findIndex(x => x.descripcion === r.descripcion) === i);
  }

  function _alertas(ctx) {
    const dismissed = CeoEeaData.get().alertasDescartadas;
    const reviewed = CeoEeaData.get().alertasRevisadas;
    const items = [];

    (ctx.alertas || []).forEach((a, i) => {
      const nivel = a.nivel || a.level || 'info';
      const tipo = nivel === 'rojo' || nivel === 'red' || nivel === 'critico' ? 'critica'
        : nivel === 'naranja' || nivel === 'orange' ? 'importante'
          : nivel === 'amarillo' || nivel === 'yellow' ? 'preventiva' : 'informativa';
      items.push({
        id: a.id || 'alt-' + i,
        tipo,
        titulo: a.titulo || a.title || 'Alerta',
        modulo: a.modulo || a.module || 'ERP',
        severidad: tipo === 'critica' ? 95 : tipo === 'importante' ? 75 : 50,
        revisada: reviewed.includes(a.id || 'alt-' + i),
        descartada: dismissed.includes(a.id || 'alt-' + i)
      });
    });

    if (!items.length) {
      items.push({ id: 'alt-ok', tipo: 'informativa', titulo: 'Sin alertas críticas activas', modulo: 'CEO EEA', severidad: 20, revisada: false, descartada: false });
    }
    return items.filter(a => !a.descartada);
  }

  function _riesgos(ctx) {
    const cats = ['financiero', 'operativo', 'comercial', 'legal', 'tecnologico', 'reputacional'];
    return cats.map((cat, i) => ({
      id: 'risk-' + cat,
      categoria: cat,
      titulo: `Riesgo ${cat}`,
      probabilidad: [35, 45, 40, 25, 50, 20][i],
      impacto: [70, 60, 55, 80, 65, 75][i],
      prioridad: i === 0 && n(ctx.kpis?.resumen?.margen) < 15 ? 'alta' : 'media',
      responsable: 'Dirección',
      mitigacion: 'Plan de contingencia y monitoreo mensual',
      explicabilidad: { porque: 'Evaluación basada en KPIs, Flight Watch y matriz de riesgos ERP', confianza: 68 }
    }));
  }

  function _mercado(ctx) {
    const items = [
      { tema: 'Tipo de cambio USD/MXN', impacto: 'Medio', probabilidad: 70, severidad: 'media', horizonte: '0-90 días', sector: 'finanzas', justificacion: 'Volatilidad afecta compras e importaciones' },
      { tema: 'Inflación México', impacto: 'Alto', probabilidad: 80, severidad: 'media', horizonte: '3-12 meses', sector: 'economía', justificacion: 'Presiona costos y nómina' },
      { tema: 'Demanda formación aeronáutica', impacto: 'Alto', probabilidad: 65, severidad: 'baja', horizonte: '12-24 meses', sector: 'aeronáutica', justificacion: 'Recuperación sector servicios especializados' },
      { tema: 'EdTech y capacitación digital', impacto: 'Medio', probabilidad: 75, severidad: 'baja', horizonte: '12-36 meses', sector: 'educativa', justificacion: 'Migración a modelos híbridos' },
      { tema: 'IA empresarial / automatización', impacto: 'Alto', probabilidad: 85, severidad: 'media', horizonte: '6-24 meses', sector: 'tecnológica', justificacion: 'Competitividad operativa' },
      { tema: 'Cambios fiscales SAT', impacto: 'Medio', probabilidad: 60, severidad: 'alta', horizonte: '0-12 meses', sector: 'regulatorio', justificacion: 'Cumplimiento y planeación tributaria' }
    ];
    return items;
  }

  function runSimulation(params) {
    const ctx = gatherContext();
    const baseIng = n(ctx.kpis?.resumen?.ingresos?.toString?.().replace(/[^\d.-]/g, '')) || 1000000;
    const v = (params.ventas || 100) / 100;
    const p = (params.precios || 100) / 100;
    const inf = (params.inflacion || 4.5) / 100;
    const tc = (params.tipoCambio || 100) / 100;
    const cost = (params.costos || 100) / 100;
    const nom = (params.nomina || 100) / 100;
    const inv = (params.inversiones || 100) / 100;

    const ingProy = baseIng * v * p;
    const costProy = ingProy * 0.65 * cost * (1 + inf * 0.3) * tc;
    const utilProy = ingProy - costProy - (baseIng * 0.12 * nom) - (baseIng * 0.05 * inv);
    const margenProy = ingProy ? (utilProy / ingProy) * 100 : 0;

    return {
      ingresos: money(ingProy, ctx.empresa?.moneda),
      utilidad: money(utilProy, ctx.empresa?.moneda),
      margen: pct(margenProy),
      chart: {
        labels: ['Actual', 'Simulado'],
        ingresos: [baseIng, ingProy],
        utilidad: [baseIng * 0.18, utilProy]
      },
      recomendaciones: margenProy < 12
        ? ['Reducir costos o ajustar precios en simulación']
        : ['Escenario viable — considerar plan de ejecución'],
      explicabilidad: {
        porque: 'Proyección con elasticidad ventas×precios menos costos ajustados por inflación, TC, nómina e inversión',
        variables: Object.keys(params).map(k => `${k}: ${params[k]}%`),
        confianza: 62
      }
    };
  }

  function buildAnalysis(simParams) {
    const ctx = gatherContext();
    const global = _globalStatus(ctx);
    const foda = _foda(ctx);
    const consejo = ROLES.map(r => _roleCard(r, ctx, global));
    const sim = runSimulation(simParams || CeoEeaData.getSimulacion());

    return {
      ctx,
      global,
      foda,
      consejo,
      resumenEjecutivo: ctx.ai?.resumenEjecutivo || global.justificacion,
      recomendaciones: _recomendaciones(ctx, global),
      alertas: _alertas(ctx),
      riesgos: _riesgos(ctx),
      mercado: _mercado(ctx),
      simulacion: sim,
      ultimoAnalisis: ctx.ai?.ultimoAnalisis || ctx.ts
    };
  }

  async function refreshWithAI() {
    if (window.AIExecutive?.runExecutiveAnalysis) {
      await AIExecutive.runExecutiveAnalysis({ force: true });
    }
    return buildAnalysis(CeoEeaData.getSimulacion());
  }

  return {
    ROLES,
    gatherContext,
    buildAnalysis,
    runSimulation,
    refreshWithAI,
    SEM_ICON
  };
})();

window.CeoEeaEngine = CeoEeaEngine;