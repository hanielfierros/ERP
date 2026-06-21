/**
 * ═══════════════════════════════════════════════════════════════════════════════
 *  CALC ENGINE V33 — Motor de Cálculos Centralizado
 *  KPIs · Semáforos · Riesgos · Tendencias · Alertas automáticas
 * ═══════════════════════════════════════════════════════════════════════════════
 */
const CalcEngine = (function () {
  'use strict';

  const UMBRALES = {
    kpi: { verde: 0.9, amarillo: 0.7 },
    presupuesto: { verde: 0.95, amarillo: 1.05 },
    riesgo: { critico: 4, alto: 3, medio: 2 }
  };

  function num(v) {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : 0;
  }

  function pct(parte, total) {
    if (!total) return 0;
    return Math.round((parte / total) * 1000) / 10;
  }

  function variacion(actual, anterior) {
    if (!anterior) return actual > 0 ? 100 : 0;
    return Math.round(((actual - anterior) / Math.abs(anterior)) * 1000) / 10;
  }

  function semaforoRatio(ratio, invertir) {
    const r = num(ratio);
    const t = UMBRALES.kpi;
    const val = invertir ? 1 - Math.min(r, 1) : r;
    if (val >= t.verde) return 'verde';
    if (val >= t.amarillo) return 'amarillo';
    return 'rojo';
  }

  function semaforoPresupuesto(ejecutado, planeado) {
    const e = num(ejecutado);
    const p = num(planeado);
    if (!p) return 'verde';
    const ratio = e / p;
    if (ratio <= UMBRALES.presupuesto.verde) return 'verde';
    if (ratio <= UMBRALES.presupuesto.amarillo) return 'amarillo';
    return 'rojo';
  }

  function clasificarRiesgo(riesgo) {
    const impacto = num(riesgo.impacto ?? riesgo.Impacto ?? 3);
    const prob = num(riesgo.probabilidad ?? riesgo.Probabilidad ?? 3);
    const score = impacto * prob;
    let nivel = 'bajo';
    let semaforo = 'verde';
    if (score >= 16) { nivel = 'critico'; semaforo = 'rojo'; }
    else if (score >= 9) { nivel = 'alto'; semaforo = 'rojo'; }
    else if (score >= 4) { nivel = 'medio'; semaforo = 'amarillo'; }
    return { score, nivel, semaforo };
  }

  function sparklineTrend(values) {
    const arr = (values || []).map(num).filter(v => Number.isFinite(v));
    if (arr.length < 2) return { direccion: 'estable', cambio: 0 };
    const first = arr[0];
    const last = arr[arr.length - 1];
    const change = variacion(last, first);
    return {
      direccion: change > 2 ? 'sube' : change < -2 ? 'baja' : 'estable',
      cambio: change,
      promedio: arr.reduce((a, b) => a + b, 0) / arr.length
    };
  }

  function computeKPIs(state) {
    const dash = state.dashboard || {};
    const res = dash.resumenes || {};
    const fin = res.financiero || {};
    const kpis = (dash.kpisEjecutivos || []).map(k => {
      const meta = num(k.meta ?? k.target);
      const valor = num(k.value);
      const ratio = meta ? valor / meta : (valor > 0 ? 1 : 0);
      const trend = sparklineTrend(k.sparkline);
      return {
        id: k.id,
        label: k.label,
        valor,
        meta,
        cumplimiento: meta ? pct(valor, meta) : null,
        semaforo: semaforoRatio(meta ? ratio : 1, k.inverse),
        tendencia: trend.direccion,
        variacionPct: trend.cambio,
        status: k.status || semaforoRatio(meta ? ratio : 1, k.inverse)
      };
    });

    const margen = fin.ingresos ? pct(fin.utilidad || 0, fin.ingresos) : num(fin.margen);
    return {
      items: kpis,
      resumen: {
        ingresos: num(fin.ingresos),
        egresos: num(fin.egresos),
        utilidad: num(fin.utilidad),
        margen,
        margenSemaforo: margen >= 25 ? 'verde' : margen >= 15 ? 'amarillo' : 'rojo'
      },
      enMeta: kpis.filter(k => k.semaforo === 'verde').length,
      total: kpis.length
    };
  }

  function computeOKRs(state) {
    const okrs = state.dashboard?.okrs || [];
    return okrs.map(o => {
      const progreso = num(o.progreso);
      return {
        objetivo: o.objetivo,
        progreso,
        kr: o.kr,
        semaforo: progreso >= 80 ? 'verde' : progreso >= 50 ? 'amarillo' : 'rojo',
        desviacion: 100 - progreso
      };
    });
  }

  function computeFlightWatch(state) {
    const fw = state.flightWatch || state.modulos?.flightWatch || {};
    const objetivos = fw.objetivos || [];
    let totalTareas = 0, tareasVerdes = 0, presupuestoPlan = 0, presupuestoEj = 0;

    const walk = (nodes) => {
      (nodes || []).forEach(n => {
        if (n.tipo === 'tarea' || n.tipo === 'actividad') {
          totalTareas++;
          if (n.estado === 'verde' || num(n.progreso) >= 90) tareasVerdes++;
          presupuestoPlan += num(n.presupuesto);
          presupuestoEj += num(n.presupuestoEjecutado);
        }
        if (n.hijos) walk(n.hijos);
        if (n.proyectos) walk(n.proyectos);
        if (n.procesos) walk(n.procesos);
        if (n.actividades) walk(n.actividades);
        if (n.tareas) walk(n.tareas);
      });
    };
    walk(objetivos);

    const cumplimiento = totalTareas ? pct(tareasVerdes, totalTareas) : num(fw.cumplimiento);
    return {
      cumplimientoEstrategico: cumplimiento,
      semaforoCumplimiento: cumplimiento >= 80 ? 'verde' : cumplimiento >= 60 ? 'amarillo' : 'rojo',
      proyectosActivos: objetivos.length,
      presupuesto: { planeado: presupuestoPlan, ejecutado: presupuestoEj,
        pct: pct(presupuestoEj, presupuestoPlan),
        semaforo: semaforoPresupuesto(presupuestoEj, presupuestoPlan) }
    };
  }

  function computeRiesgos(state) {
    const fw = state.flightWatch || state.modulos?.flightWatch || {};
    const riesgosRaw = fw.riesgos || state.modulos?.riesgos?.items || [];
    const lista = Array.isArray(riesgosRaw) ? riesgosRaw : [];
    const clasificados = lista.map(r => {
      const c = clasificarRiesgo(r);
      return { ...r, ...c };
    });
    return {
      total: clasificados.length,
      criticos: clasificados.filter(r => r.nivel === 'critico').length,
      altos: clasificados.filter(r => r.nivel === 'alto').length,
      items: clasificados,
      scoreGlobal: clasificados.length
        ? Math.round(clasificados.reduce((s, r) => s + r.score, 0) / clasificados.length)
        : 0
    };
  }

  function computeTendencias(state) {
    const kpis = state.dashboard?.kpisEjecutivos || [];
    return kpis.slice(0, 12).map(k => ({
      id: k.id,
      label: k.label,
      ...sparklineTrend(k.sparkline),
      valorActual: num(k.value)
    }));
  }

  function generateAlertas(state, calculados) {
    const alertas = [];
    const kpiRes = calculados.kpis?.resumen;
    if (kpiRes?.margenSemaforo === 'rojo') {
      alertas.push({ nivel: 'rojo', titulo: 'Margen financiero crítico', modulo: 'Finanzas', origen: 'calc-engine' });
    }
    (calculados.okrs || []).filter(o => o.semaforo === 'rojo').forEach(o => {
      alertas.push({ nivel: 'naranja', titulo: `OKR en riesgo: ${o.objetivo}`, modulo: 'Planeación', origen: 'calc-engine' });
    });
    if (calculados.riesgos?.criticos > 0) {
      alertas.push({ nivel: 'rojo', titulo: `${calculados.riesgos.criticos} riesgo(s) crítico(s)`, modulo: 'Riesgos', origen: 'calc-engine' });
    }
    if (calculados.flightWatch?.semaforoCumplimiento === 'rojo') {
      alertas.push({ nivel: 'rojo', titulo: 'Cumplimiento estratégico bajo', modulo: 'Flight Watch', origen: 'calc-engine' });
    }
    const existentes = state.dashboard?.alertas || [];
    return [...alertas, ...existentes.filter(a => a.origen !== 'calc-engine')];
  }

  function applyToDashboard(state, calculados) {
    if (!state.dashboard) state.dashboard = {};
    state.dashboard.alertas = generateAlertas(state, calculados);

    (state.dashboard.kpisEjecutivos || []).forEach((k, i) => {
      const calc = calculados.kpis?.items?.[i];
      if (calc) {
        k._calculado = calc;
        if (!k.status || k.status === 'auto') k.status = calc.semaforo === 'verde' ? 'green' : calc.semaforo === 'amarillo' ? 'yellow' : 'red';
      }
    });

    const fin = state.dashboard.resumenes?.financiero;
    if (fin && calculados.kpis?.resumen) {
      if (!fin.margen && calculados.kpis.resumen.margen) fin.margen = calculados.kpis.resumen.margen;
    }
    return state;
  }

  function recalculateAll(state) {
    if (!state) return state;
    const calculados = {
      timestamp: new Date().toISOString(),
      version: '33.0.0',
      kpis: computeKPIs(state),
      okrs: computeOKRs(state),
      flightWatch: computeFlightWatch(state),
      riesgos: computeRiesgos(state),
      tendencias: computeTendencias(state),
      semaforos: {
        financiero: computeKPIs(state).resumen?.margenSemaforo || 'verde',
        estrategico: computeFlightWatch(state).semaforoCumplimiento || 'verde',
        riesgos: (computeRiesgos(state).criticos > 0 ? 'rojo' : computeRiesgos(state).altos > 0 ? 'amarillo' : 'verde')
      }
    };
    state.calculados = calculados;
    applyToDashboard(state, calculados);

    if (typeof MockData !== 'undefined' && state.dashboard) {
      MockData.kpisEjecutivos = state.dashboard.kpisEjecutivos;
      MockData.resumenes = state.dashboard.resumenes;
      MockData.alertas = state.dashboard.alertas;
    }
    return state;
  }

  return {
    UMBRALES,
    num,
    pct,
    variacion,
    semaforoRatio,
    semaforoPresupuesto,
    clasificarRiesgo,
    sparklineTrend,
    computeKPIs,
    computeOKRs,
    computeFlightWatch,
    computeRiesgos,
    computeTendencias,
    recalculateAll
  };
})();

window.CalcEngine = CalcEngine;