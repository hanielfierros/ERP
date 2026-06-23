/**
 * Calculadora Financiera Inteligente V34 — Motor de cálculos y validación
 */
const CalculadoraEngine = (function () {
  'use strict';

  const n = (v) => { const x = parseFloat(v); return Number.isFinite(x) ? x : NaN; };
  const r2 = (x) => Math.round(x * 100) / 100;
  const r4 = (x) => Math.round(x * 10000) / 10000;

  function fmtMoney(v, cur = 'MXN') {
    if (!Number.isFinite(v)) return '—';
    try {
      return new Intl.NumberFormat('es-MX', { style: 'currency', currency: cur, maximumFractionDigits: 2 }).format(v);
    } catch (_) {
      return '$' + r2(v).toLocaleString('es-MX');
    }
  }

  function fmtPct(v) { return Number.isFinite(v) ? r2(v) + '%' : '—'; }

  function okResult(opts) {
    return { ok: true, warnings: opts.warnings || [], ...opts };
  }

  function errResult(msg, warnings = []) {
    return { ok: false, error: msg, warnings };
  }

  function validateFields(calc, inputs) {
    const errors = [];
    const warnings = [];
    (calc.fields || []).forEach(f => {
      const v = inputs[f.id];
      const empty = v === '' || v === null || v === undefined;
      if (f.required !== false && empty) errors.push(`"${f.label}" es obligatorio.`);
      if (!empty) {
        const num = n(v);
        if (f.type === 'number' && !Number.isFinite(num)) errors.push(`"${f.label}" debe ser numérico.`);
        if (f.type === 'number' && Number.isFinite(num)) {
          if (f.min != null && num < f.min) errors.push(`"${f.label}" no puede ser menor que ${f.min}.`);
          if (f.max != null && num > f.max) warnings.push(`"${f.label}" está fuera del rango habitual (${f.max}).`);
        }
        if (f.type === 'percent' && (num < 0 || num > 1000)) warnings.push(`Tasa en "${f.label}" parece inusual. Verifique si es % o decimal.`);
      }
    });
    return { valid: !errors.length, errors, warnings };
  }

  function buildOutput(primary, extra = {}) {
    return okResult({
      primary: typeof primary === 'object' ? primary : { label: 'Resultado', value: primary, formatted: String(primary) },
      secondary: extra.secondary || [],
      formula: extra.formula || '',
      substitution: extra.substitution || '',
      steps: extra.steps || [],
      explanation: extra.explanation || '',
      interpretation: extra.interpretation || '',
      chart: extra.chart || null,
      table: extra.table || null,
      recommendations: extra.recommendations || [],
      warnings: extra.warnings || []
    });
  }

  /* ── Matemática financiera ── */
  function intSimple(i) {
    const C = n(i.capital), r = n(i.tasa) / 100, t = n(i.tiempo);
    const I = C * r * t, M = C + I;
    return buildOutput(
      { label: 'Monto final', value: M, formatted: fmtMoney(M, i.moneda) },
      {
        secondary: [{ label: 'Interés generado', value: I, formatted: fmtMoney(I, i.moneda) }],
        formula: 'I = C × i × t  ·  M = C + I',
        substitution: `I = ${C} × ${r} × ${t} = ${r2(I)}`,
        steps: ['Identificar capital, tasa periódica y tiempo.', 'Calcular interés simple.', 'Sumar al capital.'],
        explanation: `Capital ${fmtMoney(C)} al ${i.tasa}% por ${t} períodos genera ${fmtMoney(I)} de interés.`,
        interpretation: `Rendimiento total del ${fmtPct(C ? (I / C) * 100 : 0)} sobre el capital.`,
        chart: { type: 'bar', labels: ['Capital', 'Interés', 'Total'], data: [C, I, M] }
      }
    );
  }

  function intCompuesto(i) {
    const PV = n(i.capital), rate = n(i.tasa) / 100, nper = n(i.periodos), m = n(i.capitalizaciones) || 1;
    const FV = PV * Math.pow(1 + rate / m, m * nper);
    const gain = FV - PV;
    return buildOutput(
      { label: 'Valor futuro (FV)', value: FV, formatted: fmtMoney(FV, i.moneda) },
      {
        secondary: [{ label: 'Interés compuesto', value: gain, formatted: fmtMoney(gain, i.moneda) }],
        formula: 'FV = PV × (1 + i/m)^(m×n)',
        substitution: `FV = ${PV} × (1 + ${r4(rate)}/${m})^(${m}×${nper})`,
        steps: ['Convertir tasa a decimal.', 'Aplicar capitalizaciones por período.', 'Elevar a total de períodos.'],
        explanation: `La capitalización ${m} veces por período convierte ${fmtMoney(PV)} en ${fmtMoney(FV)}.`,
        interpretation: `Crecimiento acumulado: ${fmtPct(PV ? (gain / PV) * 100 : 0)}.`,
        chart: { type: 'line', labels: Array.from({ length: Math.min(nper, 24) }, (_, k) => `P${k + 1}`),
          data: Array.from({ length: Math.min(nper, 24) }, (_, k) => PV * Math.pow(1 + rate / m, m * (k + 1))) }
      }
    );
  }

  function valorPresente(i) {
    const FV = n(i.valorFuturo), rate = n(i.tasa) / 100, nper = n(i.periodos);
    const PV = FV / Math.pow(1 + rate, nper);
    return buildOutput(
      { label: 'Valor presente (PV)', value: PV, formatted: fmtMoney(PV, i.moneda) },
      {
        formula: 'PV = FV / (1+i)^n',
        substitution: `PV = ${FV} / (1+${r4(rate)})^${nper}`,
        steps: ['Descontar cada período a valor presente.', 'Aplicar tasa y número de períodos.'],
        explanation: `${fmtMoney(FV)} dentro de ${nper} períodos equivale hoy a ${fmtMoney(PV)} al ${i.tasa}%.`,
        interpretation: 'Útil para comparar flujos en distintas fechas.'
      }
    );
  }

  function valorFuturo(i) {
    const PV = n(i.capital), rate = n(i.tasa) / 100, nper = n(i.periodos);
    const FV = PV * Math.pow(1 + rate, nper);
    return buildOutput(
      { label: 'Valor futuro (FV)', value: FV, formatted: fmtMoney(FV, i.moneda) },
      {
        formula: 'FV = PV × (1+i)^n',
        substitution: `FV = ${PV} × (1+${r4(rate)})^${nper}`,
        explanation: `Inversión de ${fmtMoney(PV)} al ${i.tasa}% por ${nper} períodos → ${fmtMoney(FV)}.`,
        interpretation: `Incremento de ${fmtPct(PV ? ((FV - PV) / PV) * 100 : 0)}.`,
        chart: { type: 'line', labels: Array.from({ length: Math.min(nper, 20) }, (_, k) => `Año ${k + 1}`),
          data: Array.from({ length: Math.min(nper, 20) }, (_, k) => PV * Math.pow(1 + rate, k + 1)) }
      }
    );
  }

  function tea(i) {
    const nominal = n(i.tasaNominal) / 100, m = n(i.capitalizaciones) || 12;
    const teaVal = (Math.pow(1 + nominal / m, m) - 1) * 100;
    return buildOutput(
      { label: 'TEA', value: teaVal, formatted: fmtPct(teaVal) },
      {
        secondary: [{ label: 'TNA', value: n(i.tasaNominal), formatted: fmtPct(n(i.tasaNominal)) }],
        formula: 'TEA = (1 + TNA/m)^m − 1',
        substitution: `TEA = (1 + ${r4(nominal)}/${m})^${m} − 1`,
        explanation: `TNA ${i.tasaNominal}% con ${m} capitalizaciones → TEA ${fmtPct(teaVal)}.`,
        interpretation: 'La TEA refleja el costo/rendimiento real anual con interés compuesto.'
      }
    );
  }

  function tna(i) {
    const teaVal = n(i.tea) / 100, m = n(i.capitalizaciones) || 12;
    const nominal = m * (Math.pow(1 + teaVal, 1 / m) - 1) * 100;
    return buildOutput(
      { label: 'TNA', value: nominal, formatted: fmtPct(nominal) },
      {
        secondary: [{ label: 'TEA', value: n(i.tea), formatted: fmtPct(n(i.tea)) }],
        formula: 'TNA = m × [(1 + TEA)^(1/m) − 1]',
        substitution: `TNA = ${m} × [(1 + ${r4(teaVal)})^(1/${m}) − 1]`,
        explanation: `TEA ${i.tea}% con ${m} capitalizaciones → TNA ${fmtPct(nominal)}.`,
        interpretation: 'Útil para comparar productos que cotizan en TNA.'
      }
    );
  }

  function pmt(i) {
    const PV = n(i.monto), rate = n(i.tasa) / 100 / 12, nper = n(i.plazo) * 12;
    let pmtVal;
    if (rate === 0) pmtVal = PV / nper;
    else pmtVal = PV * (rate * Math.pow(1 + rate, nper)) / (Math.pow(1 + rate, nper) - 1);
    return buildOutput(
      { label: 'Pago mensual (PMT)', value: pmtVal, formatted: fmtMoney(pmtVal, i.moneda) },
      {
        formula: 'PMT = PV × [i(1+i)^n] / [(1+i)^n − 1]',
        substitution: `PMT con PV=${PV}, i mensual=${r4(rate * 100)}%, n=${nper}`,
        explanation: `Crédito de ${fmtMoney(PV)} a ${i.plazo} años → cuota ${fmtMoney(pmtVal)}/mes.`,
        interpretation: `Pago total estimado: ${fmtMoney(pmtVal * nper)}.`,
        chart: { type: 'bar', labels: ['Cuota mensual', 'Total pagos'], data: [pmtVal, pmtVal * nper] }
      }
    );
  }

  function sistemaAleman(i) {
    const PV = n(i.monto), annual = n(i.tasa) / 100, years = n(i.plazo);
    const rate = annual / 12, nper = years * 12;
    const capitalFijo = PV / nper;
    let saldo = PV, totalInt = 0, primeraCuota = 0;
    const rows = [];
    for (let p = 1; p <= nper; p++) {
      const interes = saldo * rate;
      const cuota = capitalFijo + interes;
      if (p === 1) primeraCuota = cuota;
      saldo = Math.max(0, saldo - capitalFijo);
      totalInt += interes;
      if (p <= 12 || p % 12 === 0 || p === nper)
        rows.push([p, fmtMoney(cuota, i.moneda), fmtMoney(interes, i.moneda), fmtMoney(capitalFijo, i.moneda), fmtMoney(saldo, i.moneda)]);
    }
    return buildOutput(
      { label: 'Primera cuota (Sistema Alemán)', value: primeraCuota, formatted: fmtMoney(primeraCuota, i.moneda) },
      {
        secondary: [
          { label: 'Capital por período', value: capitalFijo, formatted: fmtMoney(capitalFijo, i.moneda) },
          { label: 'Intereses totales', value: totalInt, formatted: fmtMoney(totalInt, i.moneda) },
          { label: 'Costo total', value: PV + totalInt, formatted: fmtMoney(PV + totalInt, i.moneda) }
        ],
        formula: 'Capital fijo = Principal / n  ·  Cuota = Capital fijo + Interés sobre saldo',
        table: { headers: ['Período', 'Cuota', 'Interés', 'Capital', 'Saldo'], rows },
        chart: { type: 'line', labels: rows.map(r => 'P' + r[0]), data: rows.map(r => parseFloat(String(r[1]).replace(/[^0-9.-]/g, '')) || 0) },
        explanation: `Amortización alemana de ${fmtMoney(PV)} al ${i.tasa}% — cuotas decrecientes.`,
        interpretation: `Intereses totales menores que sistema francés: ${fmtMoney(totalInt, i.moneda)}.`
      }
    );
  }

  function tablaAmortizacion(i) {
    const PV = n(i.monto), annual = n(i.tasa) / 100, years = n(i.plazo);
    const rate = annual / 12, nper = years * 12;
    let pmt = rate === 0 ? PV / nper : PV * (rate * Math.pow(1 + rate, nper)) / (Math.pow(1 + rate, nper) - 1);
    let saldo = PV, totalInt = 0;
    const rows = [];
    for (let p = 1; p <= nper; p++) {
      const interes = saldo * rate;
      const capital = pmt - interes;
      saldo = Math.max(0, saldo - capital);
      totalInt += interes;
      if (p <= 12 || p % 12 === 0 || p === nper)
        rows.push([p, fmtMoney(pmt, i.moneda), fmtMoney(interes, i.moneda), fmtMoney(capital, i.moneda), fmtMoney(saldo, i.moneda)]);
    }
    return buildOutput(
      { label: 'Cuota fija (Sistema Francés)', value: pmt, formatted: fmtMoney(pmt, i.moneda) },
      {
        secondary: [
          { label: 'Intereses totales', value: totalInt, formatted: fmtMoney(totalInt, i.moneda) },
          { label: 'Costo total', value: PV + totalInt, formatted: fmtMoney(PV + totalInt, i.moneda) }
        ],
        formula: 'Cuota constante; interés sobre saldo insoluto',
        table: { headers: ['Período', 'Cuota', 'Interés', 'Capital', 'Saldo'], rows },
        chart: { type: 'line', labels: rows.map(r => 'P' + r[0]), datasets: [
          { label: 'Saldo', data: rows.map(r => parseFloat(String(r[4]).replace(/[^0-9.-]/g, '')) || 0) }
        ]},
        explanation: `Amortización francesa de ${fmtMoney(PV)} al ${i.tasa}% anual.`,
        interpretation: `El ${fmtPct(PV ? (totalInt / PV) * 100 : 0)} del capital se paga en intereses.`
      }
    );
  }

  function van(i) {
    const rate = n(i.tasa) / 100;
    const flujos = String(i.flujos || '').split(',').map(s => n(s.trim())).filter(x => Number.isFinite(x));
    if (!flujos.length) return errResult('Ingrese flujos separados por coma.');
    const inv = n(i.inversion);
    let npv = -inv;
    flujos.forEach((cf, idx) => { npv += cf / Math.pow(1 + rate, idx + 1); });
    return buildOutput(
      { label: 'VAN / VPN', value: npv, formatted: fmtMoney(npv, i.moneda) },
      {
        formula: 'VAN = Σ [Ft / (1+i)^t] − Inversión inicial',
        substitution: `${flujos.length} flujos descontados al ${i.tasa}%`,
        explanation: npv >= 0 ? 'Proyecto viable: VAN positivo.' : 'Proyecto no recupera el costo de capital.',
        interpretation: npv >= 0 ? 'Aceptar si política es maximizar valor.' : 'Revisar supuestos o tasa.',
        chart: { type: 'bar', labels: flujos.map((_, i) => `F${i + 1}`), data: flujos },
        recommendations: npv < 0 ? ['Evaluar reducción de CAPEX', 'Revisar incremento de ingresos'] : ['Considerar escenario optimista']
      }
    );
  }

  function tir(i) {
    const flujos = String(i.flujos || '').split(',').map(s => n(s.trim())).filter(x => Number.isFinite(x));
    if (!flujos.length) return errResult('Ingrese flujos separados por coma.');
    const inv = n(i.inversion);
    const cfs = [-inv, ...flujos];
    let rate = 0.1;
    for (let iter = 0; iter < 100; iter++) {
      let npv = 0, dnpv = 0;
      cfs.forEach((cf, t) => {
        const div = Math.pow(1 + rate, t);
        npv += cf / div;
        if (t > 0) dnpv -= t * cf / Math.pow(1 + rate, t + 1);
      });
      if (Math.abs(npv) < 0.01) break;
      if (!dnpv) break;
      rate -= npv / dnpv;
      if (rate < -0.99) rate = -0.99;
    }
    const tirPct = rate * 100;
    return buildOutput(
      { label: 'TIR', value: tirPct, formatted: fmtPct(tirPct) },
      {
        formula: 'Σ [Ft / (1+TIR)^t] = 0',
        explanation: `Tasa que iguala flujos con inversión ${fmtMoney(inv, i.moneda)}.`,
        interpretation: tirPct > n(i.tasa) ? 'TIR supera tasa mínima — atractivo.' : 'TIR por debajo del hurdle rate.'
      }
    );
  }

  function roi(i) {
    const gain = n(i.ganancia), inv = n(i.inversion);
    const roi = inv ? ((gain - inv) / inv) * 100 : 0;
    return buildOutput(
      { label: 'ROI', value: roi, formatted: fmtPct(roi) },
      {
        formula: 'ROI = (Ganancia − Inversión) / Inversión × 100',
        substitution: `(${gain} − ${inv}) / ${inv}`,
        explanation: `Por cada peso invertido recupera ${fmtPct(roi)} neto.`,
        interpretation: roi > 0 ? 'Retorno positivo.' : 'Pérdida sobre capital.'
      }
    );
  }

  function margenVenta(i) {
    const venta = n(i.precioVenta), costo = n(i.costo);
    const margen = venta ? ((venta - costo) / venta) * 100 : 0;
    const markup = costo ? ((venta - costo) / costo) * 100 : 0;
    return buildOutput(
      { label: 'Margen sobre venta', value: margen, formatted: fmtPct(margen) },
      {
        secondary: [{ label: 'Markup sobre costo', value: markup, formatted: fmtPct(markup) }],
        formula: 'Margen % = (Precio − Costo) / Precio',
        explanation: `Precio ${fmtMoney(venta)} con costo ${fmtMoney(costo)}.`,
        interpretation: margen >= 30 ? 'Margen saludable en retail/restaurante.' : 'Margen ajustado — revisar costos.'
      }
    );
  }

  function ivaAgregado(i) {
    const base = n(i.monto), pct = n(i.tasaIva) || 16;
    const iva = base * (pct / 100), total = base + iva;
    return buildOutput(
      { label: 'Total con IVA', value: total, formatted: fmtMoney(total, i.moneda) },
      {
        secondary: [{ label: 'IVA', value: iva, formatted: fmtMoney(iva, i.moneda) }],
        formula: 'IVA = Base × tasa  ·  Total = Base + IVA',
        explanation: `Base ${fmtMoney(base)} + IVA ${pct}% = ${fmtMoney(total)}.`
      }
    );
  }

  function ivaDesglosado(i) {
    const total = n(i.total), pct = n(i.tasaIva) || 16;
    const base = total / (1 + pct / 100), iva = total - base;
    return buildOutput(
      { label: 'Base gravable', value: base, formatted: fmtMoney(base, i.moneda) },
      {
        secondary: [{ label: 'IVA incluido', value: iva, formatted: fmtMoney(iva, i.moneda) }],
        formula: 'Base = Total / (1 + IVA%)',
        explanation: `De ${fmtMoney(total)} el ${pct}% corresponde a ${fmtMoney(iva)} de IVA.`
      }
    );
  }

  function depreciacionLineal(i) {
    const costo = n(i.costo), residual = n(i.valorResidual), vida = n(i.vidaUtil);
    const dep = vida ? (costo - residual) / vida : 0;
    return buildOutput(
      { label: 'Depreciación anual', value: dep, formatted: fmtMoney(dep, i.moneda) },
      {
        formula: 'Dep = (Costo − Valor residual) / Vida útil',
        substitution: `(${costo} − ${residual}) / ${vida}`,
        explanation: `Activo de ${fmtMoney(costo)} se deprecia ${fmtMoney(dep)} por año.`,
        chart: { type: 'line', labels: Array.from({ length: vida }, (_, k) => `Año ${k + 1}`),
          data: Array.from({ length: vida }, (_, k) => costo - dep * (k + 1)) }
      }
    );
  }

  function puntoEquilibrio(i) {
    const cf = n(i.costoFijo), pv = n(i.precioVenta), cv = n(i.costoVariable);
    const contrib = pv - cv;
    const pe = contrib > 0 ? cf / contrib : 0;
    const peM = pe * pv;
    return buildOutput(
      { label: 'Punto de equilibrio (unidades)', value: pe, formatted: r2(pe) + ' uds' },
      {
        secondary: [{ label: 'PE en pesos', value: peM, formatted: fmtMoney(peM, i.moneda) }],
        formula: 'PE = Costos fijos / (Precio − Costo variable)',
        explanation: `Debe vender ${r2(pe)} unidades para cubrir costos fijos de ${fmtMoney(cf, i.moneda)}.`,
        interpretation: contrib <= 0 ? 'Margen de contribución negativo — revisar precio.' : 'Meta mínima de ventas.'
      }
    );
  }

  function liquidezCorriente(i) {
    const ac = n(i.activoCirculante), pc = n(i.pasivoCirculante);
    const ratio = pc ? ac / pc : 0;
    return buildOutput(
      { label: 'Liquidez corriente', value: ratio, formatted: r2(ratio) + 'x' },
      {
        formula: 'AC / PC',
        interpretation: ratio >= 1.5 ? 'Liquidez adecuada.' : ratio < 1 ? 'Riesgo de liquidez.' : 'Liquidez moderada.'
      }
    );
  }

  function roe(i) {
    const util = n(i.utilidadNeta), cap = n(i.capital);
    const roeVal = cap ? (util / cap) * 100 : 0;
    return buildOutput(
      { label: 'ROE', value: roeVal, formatted: fmtPct(roeVal) },
      { formula: 'ROE = Utilidad neta / Capital × 100', interpretation: 'Rentabilidad para accionistas.' }
    );
  }

  function ebitda(i) {
    const ventas = n(i.ventas), cv = n(i.costosVariables), cf = n(i.costosFijos), dep = n(i.depreciacion);
    const ebitdaVal = ventas - cv - cf + dep;
    const margen = ventas ? (ebitdaVal / ventas) * 100 : 0;
    return buildOutput(
      { label: 'EBITDA', value: ebitdaVal, formatted: fmtMoney(ebitdaVal, i.moneda) },
      {
        secondary: [{ label: 'Margen EBITDA', value: margen, formatted: fmtPct(margen) }],
        formula: 'EBITDA = Ventas − CV − CF + Depreciación'
      }
    );
  }

  function salarioNeto(i) {
    const bruto = n(i.salarioBruto);
    const isr = bruto * (n(i.tasaIsr) || 12) / 100;
    const imss = bruto * (n(i.tasaImss) || 4.5) / 100;
    const neto = bruto - isr - imss - n(i.otrasDed);
    return buildOutput(
      { label: 'Salario neto estimado', value: neto, formatted: fmtMoney(neto, i.moneda) },
      {
        secondary: [
          { label: 'ISR estimado', value: isr, formatted: fmtMoney(isr, i.moneda) },
          { label: 'IMSS estimado', value: imss, formatted: fmtMoney(imss, i.moneda) }
        ],
        formula: 'Neto = Bruto − ISR − IMSS − Deducciones',
        warnings: ['Estimación simplificada; usar tablas ISR reales para nómina oficial.']
      }
    );
  }

  function variacionPct(i) {
    const ini = n(i.inicial), fin = n(i.final);
    const varPct = ini ? ((fin - ini) / Math.abs(ini)) * 100 : 0;
    return buildOutput(
      { label: 'Variación %', value: varPct, formatted: fmtPct(varPct) },
      { formula: '((Final − Inicial) / Inicial) × 100' }
    );
  }

  function incrementoPct(i) {
    const base = n(i.valor), pct = n(i.porcentaje) / 100;
    const result = base * (1 + pct);
    return buildOutput(
      { label: 'Valor incrementado', value: result, formatted: fmtMoney(result, i.moneda) },
      {
        secondary: [{ label: 'Incremento absoluto', value: result - base, formatted: fmtMoney(result - base, i.moneda) }],
        formula: 'Nuevo = Base × (1 + %/100)',
        substitution: `${base} × (1 + ${i.porcentaje}/100)`,
        explanation: `${fmtMoney(base)} aumentado ${i.porcentaje}% → ${fmtMoney(result, i.moneda)}.`
      }
    );
  }

  function markupCalc(i) {
    const costo = n(i.costo), mk = n(i.markup) / 100;
    const precio = costo * (1 + mk);
    const margen = precio ? ((precio - costo) / precio) * 100 : 0;
    return buildOutput(
      { label: 'Precio sugerido', value: precio, formatted: fmtMoney(precio, i.moneda) },
      {
        secondary: [{ label: 'Margen sobre venta', value: margen, formatted: fmtPct(margen) }],
        formula: 'Precio = Costo × (1 + Markup%)',
        explanation: `Costo ${fmtMoney(costo)} con markup ${i.markup}% → precio ${fmtMoney(precio, i.moneda)}.`
      }
    );
  }

  function reglaTres(i) {
    const a = n(i.a), b = n(i.b), c = n(i.c);
    const x = a ? (b * c) / a : 0;
    return buildOutput(
      { label: 'Valor X', value: x, formatted: r4(x) },
      { formula: 'A → B  entonces  C → X  ·  X = (B×C)/A' }
    );
  }

  function diasEntre(i) {
    const d1 = new Date(i.fechaInicio), d2 = new Date(i.fechaFin);
    if (isNaN(d1) || isNaN(d2)) return errResult('Fechas inválidas.');
    const diff = Math.round((d2 - d1) / 86400000);
    return buildOutput(
      { label: 'Días entre fechas', value: diff, formatted: diff + ' días' },
      { explanation: `De ${i.fechaInicio} a ${i.fechaFin}.` }
    );
  }

  async function conversionDivisas(i) {
    const monto = n(i.monto), from = (i.monedaOrigen || 'USD').toUpperCase(), to = (i.monedaDestino || 'MXN').toUpperCase();
    const comision = n(i.comision) || 0;
    try {
      const fx = await CalculadoraData.fetchFxRate(from, to);
      const bruto = monto * fx.rate;
      const neto = bruto * (1 - comision / 100);
      return buildOutput(
        { label: 'Monto convertido', value: neto, formatted: fmtMoney(neto, to) },
        {
          secondary: [
            { label: 'Tipo de cambio', value: fx.rate, formatted: `1 ${from} = ${r4(fx.rate)} ${to}` },
            { label: 'Fecha TC', value: fx.date, formatted: fx.date }
          ],
          formula: 'Monto destino = Monto × TC × (1 − comisión%)',
          explanation: `${fmtMoney(monto, from)} → ${fmtMoney(neto, to)} (TC ${fx.date}).`,
          recommendations: comision > 2 ? ['Comisión elevada; compare casas de cambio.'] : []
        }
      );
    } catch (e) {
      return errResult('No se pudo obtener tipo de cambio. Verifique conexión.');
    }
  }

  function genericoRatio(i, label, numKey, denKey, fmtFn, goodFn) {
    const num = n(i[numKey]), den = n(i[denKey]);
    const val = den ? num / den : 0;
    return buildOutput(
      { label, value: val, formatted: fmtFn(val) },
      { formula: `${label} = ${numKey} / ${denKey}`, interpretation: goodFn ? goodFn(val) : '' }
    );
  }

  const REGISTRY = {
    'int-simple': intSimple,
    'int-compuesto': intCompuesto,
    'pv': valorPresente,
    'fv': valorFuturo,
    'tea': tea,
    'tna': tna,
    'pmt': pmt,
    'tabla-amort': tablaAmortizacion,
    'sistema-aleman': sistemaAleman,
    'van': van,
    'tir': tir,
    'roi': roi,
    'margen-venta': margenVenta,
    'iva-agregado': ivaAgregado,
    'iva-desglosado': ivaDesglosado,
    'dep-lineal': depreciacionLineal,
    'punto-equilibrio': puntoEquilibrio,
    'liquidez-corriente': liquidezCorriente,
    'roe': roe,
    'ebitda': ebitda,
    'salario-neto': salarioNeto,
    'variacion-pct': variacionPct,
    'incremento-pct': incrementoPct,
    'markup': markupCalc,
    'regla-tres': reglaTres,
    'dias-entre': diasEntre,
    'fx-convert': conversionDivisas,
    'prueba-acida': (i) => genericoRatio(i, 'Prueba ácida', 'activoCirculante', 'pasivoCirculante', v => r2(v) + 'x', v => v >= 1 ? 'Liquidez inmediata aceptable.' : 'Dependencia de inventario.'),
    'endeudamiento': (i) => genericoRatio(i, 'Endeudamiento', 'pasivoTotal', 'activoTotal', v => fmtPct(v * 100), v => v < 0.6 ? 'Estructura conservadora.' : 'Apalancamiento elevado.'),
    'roa': (i) => genericoRatio(i, 'ROA', 'utilidadNeta', 'activoTotal', v => fmtPct(v * 100), () => 'Eficiencia en uso de activos.'),
    'payback': (i) => {
      const inv = n(i.inversion), flujo = n(i.flujoAnual);
      const pb = flujo > 0 ? inv / flujo : 0;
      return buildOutput({ label: 'Payback', value: pb, formatted: r2(pb) + ' años' }, { formula: 'Inversión / Flujo anual' });
    },
    'descuento-comercial': (i) => {
      const precio = n(i.precio), desc = n(i.descuento) / 100;
      const final = precio * (1 - desc);
      return buildOutput({ label: 'Precio con descuento', value: final, formatted: fmtMoney(final, i.moneda) });
    },
    'media-ponderada': (i) => {
      const vals = String(i.valores || '').split(',').map(n).filter(Number.isFinite);
      const pesos = String(i.pesos || '').split(',').map(n).filter(Number.isFinite);
      if (!vals.length) return errResult('Ingrese valores.');
      let sum = 0, w = 0;
      vals.forEach((v, idx) => { const p = pesos[idx] ?? 1; sum += v * p; w += p; });
      const mp = w ? sum / w : 0;
      return buildOutput({ label: 'Media ponderada', value: mp, formatted: r4(mp) });
    }
  };

  async function compute(calcId, inputs, calc) {
    const fn = REGISTRY[calcId];
    if (!fn) {
      return errResult('Calculadora en desarrollo. Use una operación del catálogo implementada.');
    }
    const val = validateFields(calc, inputs);
    if (!val.valid) return errResult(val.errors.join(' '), val.warnings);
    try {
      const result = await fn(inputs);
      if (result.ok && val.warnings.length) result.warnings = (result.warnings || []).concat(val.warnings);
      return result;
    } catch (e) {
      return errResult(e.message || 'Error en cálculo');
    }
  }

  function localRecommendations(result, calc) {
    const recs = result.recommendations || [];
    if (result.primary?.value < 0 && calc.category !== 'inversion') {
      recs.push('Resultado negativo: valide supuestos y escenarios alternativos.');
    }
    return recs;
  }

  return {
    n, r2, r4, fmtMoney, fmtPct,
    validateFields,
    compute,
    localRecommendations,
    REGISTRY
  };
})();

window.CalculadoraEngine = CalculadoraEngine;