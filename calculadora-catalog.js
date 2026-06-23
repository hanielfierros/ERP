/**
 * Calculadora Financiera Inteligente V34 — Catálogo de operaciones
 */
const CalculadoraCatalog = (function () {
  'use strict';

  const F = {
    money: (id, label, hint, def = '') => ({ id, label, type: 'number', hint, default: def, step: '0.01', required: true }),
    pct: (id, label, hint, def = '') => ({ id, label, type: 'percent', hint, default: def, step: '0.01', required: true }),
    num: (id, label, hint, def = '') => ({ id, label, type: 'number', hint, default: def, required: true }),
    text: (id, label, hint) => ({ id, label, type: 'text', hint, required: true }),
    date: (id, label, hint) => ({ id, label, type: 'date', hint, required: true }),
    select: (id, label, options, hint) => ({ id, label, type: 'select', options, hint, required: true }),
    moneda: () => ({ id: 'moneda', label: 'Moneda', type: 'select', options: ['MXN', 'USD', 'EUR'], default: 'MXN', hint: 'Moneda del resultado.', required: false })
  };

  function item(id, cat, title, desc, uso, ejemplo, fields, engineId) {
    return { id, category: cat, title, desc, uso, ejemplo, fields: [...fields, F.moneda()], engineId: engineId || id, implemented: !!CalculadoraEngine?.REGISTRY?.[engineId || id] };
  }

  const CATEGORIES = [
    { id: 'matematica', label: 'Matemática Financiera', icon: 'percent' },
    { id: 'anualidades', label: 'Anualidades y Rentas', icon: 'calendar' },
    { id: 'creditos', label: 'Créditos y Financiamiento', icon: 'landmark' },
    { id: 'inversion', label: 'Inversión', icon: 'trending-up' },
    { id: 'divisas', label: 'Conversión de Monedas', icon: 'coins' },
    { id: 'porcentajes', label: 'Porcentajes', icon: 'calculator' },
    { id: 'contabilidad', label: 'Contabilidad Básica', icon: 'book-open' },
    { id: 'indicadores', label: 'Indicadores Financieros', icon: 'gauge' },
    { id: 'flujo', label: 'Flujo de Efectivo', icon: 'waves' },
    { id: 'costos', label: 'Costos y Precios', icon: 'tag' },
    { id: 'nomina', label: 'Nómina y RRHH', icon: 'users' },
    { id: 'planeacion', label: 'Planeación Financiera', icon: 'target' },
    { id: 'herramientas', label: 'Herramientas Complementarias', icon: 'wrench' },
    { id: 'operaciones', label: 'Operaciones Generales', icon: 'sigma' },
    { id: 'cientifica', label: 'Calculadora Científica', icon: 'function-square' }
  ];

  const CALCULATORS = [
    item('int-simple', 'matematica', 'Interés simple', 'Calcula interés y monto final sin capitalización.', 'Préstamos cortos, rendimientos lineales.', '100,000 al 8% por 3 años', [F.money('capital', 'Capital inicial', 'Monto sobre el que se aplica la tasa.'), F.pct('tasa', 'Tasa por período (%)', 'Tasa en porcentaje por período.'), F.num('tiempo', 'Tiempo (períodos)', 'Número de períodos.')]),
    item('int-compuesto', 'matematica', 'Interés compuesto', 'Capitalización periódica del interés.', 'Inversiones, ahorro, deuda larga.', '100,000 al 8% anual, 5 años, mensual', [F.money('capital', 'Capital (PV)', 'Inversión inicial.'), F.pct('tasa', 'Tasa anual (%)', 'Tasa nominal anual.'), F.num('periodos', 'Años / períodos', 'Horizonte total.'), F.num('capitalizaciones', 'Capitalizaciones/año', 'Ej. 12 = mensual.', '12')]),
    item('pv', 'matematica', 'Valor presente (PV)', 'Trae un monto futuro a valor de hoy.', 'Descuento de flujos, valuación.', '146,933 en 5 años al 8%', [F.money('valorFuturo', 'Valor futuro (FV)', 'Monto en fecha futura.'), F.pct('tasa', 'Tasa de descuento (%)', 'Costo de capital.'), F.num('periodos', 'Períodos', 'Plazo.')]),
    item('fv', 'matematica', 'Valor futuro (FV)', 'Proyecta crecimiento con interés compuesto.', 'Metas de ahorro, inversión.', '100,000 al 8% por 5 años', [F.money('capital', 'Capital inicial', 'Monto hoy.'), F.pct('tasa', 'Tasa (%)', 'Rendimiento por período.'), F.num('periodos', 'Períodos', 'Plazo.')]),
    item('tea', 'matematica', 'Tasa efectiva anual (TEA)', 'Convierte TNA a tasa efectiva.', 'Comparar créditos e inversiones.', 'TNA 12% capitalización mensual', [F.pct('tasaNominal', 'TNA (%)', 'Tasa nominal anual.'), F.num('capitalizaciones', 'Capitalizaciones/año', '12 mensual, 4 trimestral.', '12')]),
    item('tna', 'matematica', 'Tasa nominal anual (TNA)', 'Convierte TEA a tasa nominal.', 'Comparar productos financieros.', 'TEA 12.68% capitalización mensual', [F.pct('tea', 'TEA (%)', 'Tasa efectiva anual.'), F.num('capitalizaciones', 'Capitalizaciones/año', '12 mensual.', '12')]),

    item('pmt', 'anualidades', 'Pago periódico (PMT)', 'Cuota de un crédito con pagos constantes.', 'Hipotecas, autos, equipos.', '1,000,000 a 10 años al 12%', [F.money('monto', 'Monto del crédito', 'Principal.'), F.pct('tasa', 'Tasa anual (%)', 'Tasa del crédito.'), F.num('plazo', 'Plazo (años)', 'Duración.')]),
    item('tabla-amort', 'anualidades', 'Tabla de amortización', 'Sistema francés: cuota fija y saldo insoluto.', 'Créditos bancarios.', 'Mismo que PMT + tabla', [F.money('monto', 'Monto', 'Principal.'), F.pct('tasa', 'Tasa anual (%)', 'Interés anual.'), F.num('plazo', 'Plazo (años)', 'Duración.')]),

    item('sistema-frances', 'creditos', 'Sistema Francés', 'Cuota constante; interés sobre saldo.', 'Créditos personales y empresariales.', 'Ver tabla de amortización', [F.money('monto', 'Monto', ''), F.pct('tasa', 'Tasa (%)', ''), F.num('plazo', 'Años', '')], 'tabla-amort'),
    item('sistema-aleman', 'creditos', 'Sistema Alemán', 'Amortización de capital constante; cuota decreciente.', 'Créditos con capital fijo por período.', '1M a 10 años al 12%', [F.money('monto', 'Monto', 'Principal.'), F.pct('tasa', 'Tasa anual (%)', ''), F.num('plazo', 'Plazo (años)', '')]),

    item('roi', 'inversion', 'ROI', 'Retorno sobre inversión.', 'Proyectos y campañas.', 'Ganancia 150k, inversión 100k', [F.money('ganancia', 'Ganancia / retorno total', 'Ingreso o beneficio.'), F.money('inversion', 'Inversión inicial', 'Capital desembolsado.')]),
    item('van', 'inversion', 'VAN / VPN', 'Valor actual neto de flujos.', 'Evaluación de proyectos.', 'Inversión 500k, flujos anuales', [F.money('inversion', 'Inversión inicial', ''), F.pct('tasa', 'Tasa descuento (%)', ''), F.text('flujos', 'Flujos (separados por coma)', 'Ej: 120000,150000,180000')]),
    item('tir', 'inversion', 'TIR', 'Tasa interna de retorno.', 'Comparar alternativas.', 'Mismos flujos que VAN', [F.money('inversion', 'Inversión', ''), F.text('flujos', 'Flujos anuales', 'Separados por coma'), F.pct('tasa', 'Tasa mínima referencia (%)', 'Hurdle rate.', '12')]),
    item('payback', 'inversion', 'Payback simple', 'Tiempo de recuperación.', 'Liquidez de proyectos.', 'Inversión / flujo anual', [F.money('inversion', 'Inversión', ''), F.money('flujoAnual', 'Flujo anual promedio', '')]),

    item('fx-convert', 'divisas', 'Conversión de divisas', 'Tipo de cambio en tiempo real (Frankfurter API).', 'Compras internacionales, reportes.', '1,000 USD a MXN', [F.money('monto', 'Monto', ''), F.select('monedaOrigen', 'Moneda origen', ['USD', 'EUR', 'MXN', 'CAD', 'GBP'], ''), F.select('monedaDestino', 'Moneda destino', ['MXN', 'USD', 'EUR'], ''), F.pct('comision', 'Comisión/spread (%)', 'Opcional.', '0')]),

    item('margen-venta', 'porcentajes', 'Margen sobre venta', 'Utilidad bruta como % del precio.', 'Pricing restaurante/retail.', 'Precio 385, costo 118', [F.money('precioVenta', 'Precio de venta', ''), F.money('costo', 'Costo', '')]),
    item('iva-agregado', 'porcentajes', 'IVA agregado', 'Calcula total con IVA.', 'Facturación México.', 'Base 10,000 + 16%', [F.money('monto', 'Base gravable', ''), F.pct('tasaIva', 'IVA (%)', '16% general.', '16')]),
    item('iva-desglosado', 'porcentajes', 'IVA desglosado', 'Extrae base de total con IVA.', 'Conciliación de tickets.', 'Total 11,600 con IVA', [F.money('total', 'Total con IVA', ''), F.pct('tasaIva', 'IVA (%)', '', '16')]),
    item('variacion-pct', 'porcentajes', 'Variación porcentual', 'Cambio entre dos valores.', 'KPIs, ventas, costos.', 'Ene vs Dic', [F.num('inicial', 'Valor inicial', ''), F.num('final', 'Valor final', '')]),
    item('incremento-pct', 'porcentajes', 'Incremento porcentual', 'Aumenta un valor en X%.', 'Ajustes de precio, inflación.', '1,000 + 15%', [F.money('valor', 'Valor base', ''), F.pct('porcentaje', 'Incremento (%)', '')]),
    item('markup', 'porcentajes', 'Markup sobre costo', 'Margen de utilidad sobre costo.', 'Pricing y restaurante.', 'Costo 118, markup 226%', [F.money('costo', 'Costo', ''), F.pct('markup', 'Markup (%)', 'Sobre costo.')]),
    item('descuento-comercial', 'porcentajes', 'Descuento comercial', 'Precio después de descuento.', 'Promociones.', '10% sobre 500', [F.money('precio', 'Precio lista', ''), F.pct('descuento', 'Descuento (%)', '')]),

    item('dep-lineal', 'contabilidad', 'Depreciación lineal', 'Cargo anual uniforme.', 'Activos fijos.', 'Equipo 120,000, 5 años', [F.money('costo', 'Costo del activo', ''), F.money('valorResidual', 'Valor residual', '0'), F.num('vidaUtil', 'Vida útil (años)', '')]),
    item('punto-equilibrio', 'contabilidad', 'Punto de equilibrio', 'Unidades para cubrir costos fijos.', 'Restaurante, manufactura.', 'CF 820k, precio 385, CV 140', [F.money('costoFijo', 'Costos fijos', ''), F.money('precioVenta', 'Precio unitario', ''), F.money('costoVariable', 'Costo variable unitario', '')]),

    item('liquidez-corriente', 'indicadores', 'Liquidez corriente', 'Capacidad de pagar deuda corto plazo.', 'Análisis financiero.', 'AC / PC', [F.money('activoCirculante', 'Activo circulante', ''), F.money('pasivoCirculante', 'Pasivo circulante', '')]),
    item('prueba-acida', 'indicadores', 'Prueba ácida', 'Liquidez sin inventarios.', 'Crisis de caja.', 'AC / PC', [F.money('activoCirculante', 'Activo circulante (sin inventario)', ''), F.money('pasivoCirculante', 'Pasivo circulante', '')]),
    item('endeudamiento', 'indicadores', 'Endeudamiento', 'Pasivo / Activo.', 'Riesgo financiero.', 'Pasivo total / Activo', [F.money('pasivoTotal', 'Pasivo total', ''), F.money('activoTotal', 'Activo total', '')]),
    item('roe', 'indicadores', 'ROE', 'Rentabilidad sobre capital.', 'Accionistas.', 'UN / Capital', [F.money('utilidadNeta', 'Utilidad neta', ''), F.money('capital', 'Capital contable', '')]),
    item('roa', 'indicadores', 'ROA', 'Rentabilidad sobre activos.', 'Eficiencia operativa.', 'UN / Activo', [F.money('utilidadNeta', 'Utilidad neta', ''), F.money('activoTotal', 'Activo total', '')]),
    item('ebitda', 'indicadores', 'EBITDA', 'Ganancia operativa antes de D&A.', 'Valuación empresas.', 'Ventas − costos + dep', [F.money('ventas', 'Ventas', ''), F.money('costosVariables', 'Costos variables', ''), F.money('costosFijos', 'Costos fijos', ''), F.money('depreciacion', 'Depreciación', '')]),

    item('salario-neto', 'nomina', 'Salario neto estimado', 'Bruto a neto con ISR e IMSS simplificado.', 'Nómina México.', 'Bruto 18,500', [F.money('salarioBruto', 'Salario bruto mensual', ''), F.pct('tasaIsr', 'ISR estimado (%)', 'Referencia.', '12'), F.pct('tasaImss', 'IMSS (%)', '4.5% aprox.', '4.5'), F.money('otrasDed', 'Otras deducciones', '0')]),

    item('regla-tres', 'operaciones', 'Regla de tres', 'Proporción directa.', 'Conversiones, recetas.', 'A→B, C→X', [F.num('a', 'Valor A', ''), F.num('b', 'Valor B', ''), F.num('c', 'Valor C', '')]),
    item('dias-entre', 'operaciones', 'Días entre fechas', 'Diferencia calendario.', 'Plazos, intereses.', '2025-01-01 a 2025-12-31', [F.date('fechaInicio', 'Fecha inicio', ''), F.date('fechaFin', 'Fecha fin', '')]),
    item('media-ponderada', 'operaciones', 'Media ponderada', 'Promedio con pesos.', 'Calificaciones, mezclas.', 'Valores y pesos', [F.text('valores', 'Valores (coma)', ''), F.text('pesos', 'Pesos (coma)', 'Opcional.')])
  ];

  const PLACEHOLDER_TITLES = {
    matematica: ['Tasa periódica', 'Conversión de tasas', 'Descuento simple/compuesto', 'Capitalización continua', 'Equivalencia de tasas'],
    anualidades: ['PV anualidades', 'FV anualidades', 'Vencidas', 'Anticipadas', 'Perpetuidades', 'Saldo insoluto', 'Plazo financiamiento'],
    creditos: ['Sistema Americano', 'Refinanciamiento', 'Comparación créditos', 'Costo total financiero'],
    inversion: ['Rendimiento anualizado', 'Índice rentabilidad', 'Payback descontado', 'Valor terminal', 'Flujo descontado'],
    divisas: ['Conversión histórica', 'Conversión múltiple'],
    porcentajes: ['Decremento porcentual', 'Descuento acumulado', 'Utilidad %', 'Comisión %'],
    contabilidad: ['Depreciación acelerada', 'Amortización intangibles', 'Márgenes bruto/operativo/neto', 'Rotación inventarios/CxC/CxP'],
    indicadores: ['Razón de efectivo', 'Apalancamiento', 'Cobertura intereses', 'Margen EBITDA'],
    flujo: ['Flujo neto', 'Flujo acumulado', 'Flujo proyectado', 'Flujo libre'],
    costos: ['Costo unitario', 'Precio sugerido', 'Margen contribución', 'PE monetario', 'Utilidades'],
    nomina: ['Salario bruto', 'Aguinaldo', 'Prima vacacional', 'Finiquito', 'Horas extras'],
    planeacion: ['Presupuesto ingresos/gastos', 'Variación presupuestal', 'Proyección ventas/costos', 'Escenarios'],
    herramientas: ['Inflación', 'Valor real vs nominal', 'Simulador ahorro/retiro/metas']
  };

  Object.entries(PLACEHOLDER_TITLES).forEach(([cat, titles]) => {
    titles.forEach((title, idx) => {
      const id = `${cat}-ph-${idx}`;
      if (!CALCULATORS.find(c => c.id === id)) {
        CALCULATORS.push({
          id, category: cat, title, desc: `${title} — disponible próximamente.`, uso: 'En roadmap V34.',
          ejemplo: 'Contacte soporte para priorizar.', fields: [F.moneda()], engineId: null, implemented: false
        });
      }
    });
  });

  function getById(id) { return CALCULATORS.find(c => c.id === id); }
  function getByCategory(catId) { return CALCULATORS.filter(c => c.category === catId); }
  function search(q) {
    const s = (q || '').toLowerCase().trim();
    if (!s) return CALCULATORS;
    return CALCULATORS.filter(c =>
      c.title.toLowerCase().includes(s) || c.desc.toLowerCase().includes(s) || c.category.includes(s)
    );
  }
  function allImplemented() { return CALCULATORS.filter(c => c.implemented); }

  return { CATEGORIES, CALCULATORS, getById, getByCategory, search, allImplemented };
})();

window.CalculadoraCatalog = CalculadoraCatalog;