/**
 * Excel Maestro → ERPData JSON
 * Compatible con ERP_EbenEzer_Master_Data_v3 y v3_1 (legacy en navegador).
 * Maestro Escuela v10 → usar xlsx_to_erpdata.py y subir JSON en Configuración.
 * ERP Eben Ezer Aviation V34
 */
const ExcelImport = (function () {
  'use strict';

  const SHEETS = {
    empresa: 'Empresa',
    responsables: 'Responsables',
    objetivos: 'Objetivos_Estrategicos',
    proyectos: 'Proyectos',
    procesos: 'Procesos',
    actividades: 'Actividades',
    tareas: 'Tareas',
    dependencias: 'Dependencias',
    kpisNodo: 'KPIs_Nodo',
    comentarios: 'Comentarios',
    kpis: 'KPIs',
    bsc: 'BSC',
    foda: 'FODA',
    cruzada: 'Matriz_Cruzada',
    riesgos: 'Riesgos',
    auditorias: 'Auditorias',
    dashboardKpis: 'Dashboard_KPIs',
    resumenes: 'Dashboard_Resumenes',
    okrs: 'OKRs',
    alertas: 'Alertas',
    notificaciones: 'Notificaciones',
    ticker: 'Ticker',
    pipeline: 'Pipeline_Comercial',
    historial: 'Historial',
    evidencias: 'Evidencias'
  };

  const BSC_FW_KEY = {
    'Financiera': 'financiera',
    'Clientes': 'clientes',
    'Procesos Internos': 'procesos',
    'Aprendizaje y Crecimiento': 'aprendizaje',
    'Aprendizaje': 'aprendizaje'
  };

  const BSC_PLAN_KEY = {
    financiera: 'financiera',
    clientes: 'clientes',
    procesos: 'procesos',
    aprendizaje: 'aprendizaje'
  };

  const FODA_KEY = {
    Fortaleza: 'fortalezas',
    Fortalezas: 'fortalezas',
    Oportunidad: 'oportunidades',
    Oportunidades: 'oportunidades',
    Debilidad: 'debilidades',
    Debilidades: 'debilidades',
    Amenaza: 'amenazas',
    Amenazas: 'amenazas'
  };

  function num(v) {
    if (v === null || v === undefined || v === '') return 0;
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function bool(v) {
    return v === true || v === 1 || String(v).toLowerCase() === 'si' || String(v).toLowerCase() === 'sí' || String(v).toLowerCase() === 'true';
  }

  function str(v) {
    if (v === null || v === undefined) return '';
    return String(v).trim();
  }

  function fechaISO(v) {
    if (!v) return '';
    if (v instanceof Date && !isNaN(v)) return v.toISOString().slice(0, 10);
    const s = String(v);
    const m = s.match(/(\d{4}-\d{2}-\d{2})/);
    if (m) return m[1];
    return s.slice(0, 10);
  }

  function parseSparkline(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw.map(num);
    return String(raw).split(',').map(s => num(s.trim())).filter(n => Number.isFinite(n));
  }

  /** Convierte hoja a array de objetos { columna: valor } */
  function sheetRows(workbook, sheetName) {
    if (!workbook.Sheets[sheetName]) return [];
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: null, raw: false });
    return rows.filter(r => Object.values(r).some(v => v !== null && v !== ''));
  }

  /** Lee hoja Empresa formato clave-valor (filas desde fila 3) */
  function readEmpresaKV(workbook) {
    const ws = workbook.Sheets[SHEETS.empresa];
    if (!ws) return {};
    const data = {};
    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
    for (let r = 2; r <= range.e.r; r++) {
      const campo = ws[XLSX.utils.encode_cell({ r, c: 0 })]?.v;
      const valor = ws[XLSX.utils.encode_cell({ r, c: 1 })]?.v;
      if (campo) data[String(campo).trim()] = valor;
    }
    return data;
  }

  function buildResponsablesMaps(rows) {
    const slugById = {};
    const nameById = {};
    rows.forEach(r => {
      const id = str(r.ID);
      if (!id) return;
      slugById[id] = str(r.ID_ERP) || id.toLowerCase();
      nameById[id] = str(r.Nombre);
    });
    return { slugById, nameById };
  }

  function respSlug(id, maps) {
    if (!id) return 'haniel';
    return maps.slugById[id] || str(id).toLowerCase();
  }

  function respName(id, maps) {
    if (!id) return '';
    return maps.nameById[id] || id;
  }

  function wbsBase(row, tipo, maps) {
    const estado = str(row.Estado_Semaforo) || 'verde';
    const inicio = fechaISO(row.Fecha_Inicio || row.Inicio);
    const fin = fechaISO(row.Fecha_Fin || row.Fin);
    return {
      tipo,
      id: str(row.ID),
      nombre: str(row.Nombre),
      responsable: respSlug(row.Responsable_ID, maps),
      area: str(row.Area),
      fechaInicio: inicio,
      fechaFin: fin,
      progreso: num(row.Avance),
      estado,
      presupuesto: num(row.Presupuesto_Planeado_MXN),
      presupuestoEjecutado: num(row.Presupuesto_Ejecutado_MXN),
      descripcion: str(row.Descripcion),
      criticidad: num(row.Criticidad) || 3,
      hito: bool(row.Hito),
      kpis: [],
      riesgos: [],
      documentos: [],
      comentarios: [],
      historial: [],
      dependencias: [],
      hijos: []
    };
  }

  function buildWBS(workbook, maps) {
    const byId = {};
    const roots = [];

    sheetRows(workbook, SHEETS.objetivos).forEach(r => {
      const n = wbsBase(r, str(r.Tipo_Nodo) || 'objetivo', maps);
      if (!n.kpis.length && r.KPI_Nombre) {
        n.kpis.push({
          nombre: str(r.KPI_Nombre),
          meta: num(r.KPI_Meta),
          actual: num(r.KPI_Actual),
          unidad: str(r.KPI_Unidad) || '%'
        });
      }
      byId[n.id] = n;
      roots.push(n);
    });

    const link = (rows, tipo, parentKey, childKey) => {
      rows.forEach(r => {
        const n = wbsBase(r, str(r.Tipo_Nodo) || tipo, maps);
        byId[n.id] = n;
        const pid = str(r[parentKey]);
        const parent = byId[pid];
        if (parent) parent.hijos.push(n);
      });
    };

    link(sheetRows(workbook, SHEETS.proyectos), 'proyecto', 'Objetivo_ID');
    link(sheetRows(workbook, SHEETS.procesos), 'proceso', 'Proyecto_ID');
    link(sheetRows(workbook, SHEETS.actividades), 'actividad', 'Proceso_ID');
    link(sheetRows(workbook, SHEETS.tareas), 'tarea', 'Actividad_ID');

    sheetRows(workbook, SHEETS.kpisNodo).forEach(k => {
      const n = byId[str(k.Elemento_ID)];
      if (!n) return;
      n.kpis.push({
        nombre: str(k.Nombre),
        meta: num(k.Meta),
        actual: num(k.Actual),
        unidad: str(k.Unidad) || '%'
      });
    });

    sheetRows(workbook, SHEETS.dependencias).forEach(d => {
      if (!bool(d.Activo) && d.Activo !== null && d.Activo !== undefined && str(d.Activo) !== '') return;
      const n = byId[str(d.Elemento_ID)];
      const dep = str(d.Depende_De_ID);
      if (n && dep) n.dependencias.push(dep);
    });

    sheetRows(workbook, SHEETS.comentarios).forEach(c => {
      const n = byId[str(c.Elemento_ID)];
      if (!n) return;
      n.comentarios.push({
        usuario: str(c.Usuario),
        fecha: str(c.Fecha),
        texto: str(c.Texto),
        tipo: str(c.Tipo) || 'nota'
      });
    });

    sheetRows(workbook, SHEETS.historial).forEach(h => {
      const n = byId[str(h.Elemento_ID)];
      if (!n) return;
      n.historial.push({
        campo: str(h.Campo),
        valorAnterior: h.Valor_Anterior,
        valorNuevo: h.Valor_Nuevo,
        usuario: str(h.Usuario),
        fecha: str(h.Fecha),
        comentario: str(h.Comentario)
      });
    });

    sheetRows(workbook, SHEETS.evidencias).forEach(e => {
      const n = byId[str(e.Elemento_ID)];
      if (!n) return;
      n.documentos.push({
        tipo: str(e.Tipo),
        nombre: str(e.Nombre),
        url: str(e.URL_Ruta),
        fecha: str(e.Fecha),
        estado: str(e.Estado)
      });
    });

    return roots;
  }

  function buildRiesgosFW(workbook, maps) {
    return sheetRows(workbook, SHEETS.riesgos).map(r => ({
      id: str(r.ID),
      titulo: str(r.Titulo) || str(r.Descripcion).slice(0, 80),
      area: str(r.Area),
      impacto: num(r.Impacto_Numerico) || 3,
      probabilidad: num(r.Probabilidad_Numerica) || 3,
      estado: str(r.Estado_Semaforo) || 'amarillo',
      responsable: respSlug(r.Responsable_ID, maps),
      elementoId: str(r.Elemento_ID) || str(r.Proyecto_ID),
      descripcion: str(r.Descripcion),
      planMitigacion: str(r.Plan_Mitigacion)
    }));
  }

  function buildAuditoriasFW(workbook, maps) {
    return sheetRows(workbook, SHEETS.auditorias).map(r => ({
      id: str(r.ID),
      titulo: str(r.Titulo) || str(r.Tipo),
      area: str(r.Area),
      fecha: fechaISO(r.Fecha_Programada),
      estado: str(r.Estado).toLowerCase().replace(/\s+/g, '_') || 'pendiente',
      resultado: r.Resultado ? str(r.Resultado) : null,
      elementoId: str(r.Elemento_ID) || str(r.Proyecto_ID),
      responsable: respSlug(r.Responsable_ID, maps)
    }));
  }

  function buildBscFlightWatch(workbook) {
    const bsc = {
      financiera: { perspectiva: 'Financiera', objetivos: [] },
      clientes: { perspectiva: 'Clientes', objetivos: [] },
      procesos: { perspectiva: 'Procesos Internos', objetivos: [] },
      aprendizaje: { perspectiva: 'Aprendizaje y Crecimiento', objetivos: [] }
    };
    sheetRows(workbook, SHEETS.bsc).forEach(r => {
      const key = BSC_FW_KEY[str(r.Perspectiva)] || 'financiera';
      bsc[key].objetivos.push({
        nombre: str(r.KPI) || str(r.Objetivo),
        meta: r.Meta,
        actual: r.Actual,
        unidad: typeof r.Meta === 'number' ? '' : '%',
        estado: str(r.Estado_Semaforo) || 'verde'
      });
    });
    return bsc;
  }

  function buildBscPlaneacion(workbook) {
    const bsc = {
      financiera: { objetivo: 'Perspectiva Financiera', items: [] },
      clientes: { objetivo: 'Perspectiva de Clientes', items: [] },
      procesos: { objetivo: 'Excelencia operativa', items: [] },
      aprendizaje: { objetivo: 'Talento e innovación', items: [] }
    };
    sheetRows(workbook, SHEETS.bsc).forEach(r => {
      const key = BSC_FW_KEY[str(r.Perspectiva)] || 'financiera';
      bsc[key].items.push({
        id: str(r.ID),
        objetivo: str(r.Objetivo),
        kpi: str(r.KPI),
        meta: r.Meta,
        actual: r.Actual,
        progreso: num(r.Progreso),
        iniciativa: str(r.Iniciativa),
        semaforo: str(r.Estado_Semaforo) || 'verde'
      });
    });
    return bsc;
  }

  function buildPlaneacion(workbook, empresa, maps) {
    const foda = { fortalezas: [], oportunidades: [], debilidades: [], amenazas: [] };
    sheetRows(workbook, SHEETS.foda).forEach(r => {
      const key = FODA_KEY[str(r.Tipo)];
      if (!key) return;
      foda[key].push({
        id: str(r.ID),
        titulo: str(r.Titulo) || str(r.Descripcion).slice(0, 60),
        detalle: str(r.Descripcion),
        impacto: str(r.Impacto) || 'medio',
        prioridad: str(r.Prioridad) || 'Media',
        responsable: respName(r.Responsable_ID, maps),
        fecha: fechaISO(r.Fecha) || '2026-01-01',
        fechaRevision: fechaISO(r.Fecha_Revision) || '2026-06-15'
      });
    });

    const cruzada = { FO: [], DO: [], FA: [], DA: [] };
    sheetRows(workbook, SHEETS.cruzada).forEach(r => {
      const t = str(r.Tipo).toUpperCase();
      if (!cruzada[t]) return;
      cruzada[t].push({
        id: str(r.ID),
        estrategia: str(r.Estrategia),
        descripcion: str(r.Descripcion),
        impacto: str(r.Impacto) || 'medio',
        prioridad: str(r.Prioridad) || 'Media',
        responsable: respName(r.Responsable_ID, maps),
        variables: str(r.Variables)
      });
    });

    const objetivos = sheetRows(workbook, SHEETS.objetivos).map(r => ({
      id: str(r.ID),
      nombre: str(r.Nombre),
      descripcion: str(r.Descripcion),
      areaResponsable: str(r.Area),
      kpi: str(r.KPI_Nombre),
      meta: r.KPI_Meta != null ? `${r.KPI_Meta}${r.KPI_Unidad ? ' ' + r.KPI_Unidad : ''}` : '',
      prioridad: str(r.Prioridad) || 'Alta',
      perspectiva: str(r.Perspectiva_BSC)
    }));

    return {
      meta: {
        empresa: str(empresa.Nombre_Empresa) || 'EBEN EZER AVIATION',
        sucursal: str(empresa.Sucursal) || 'Culiacán HQ',
        periodo: str(empresa.Periodo) || 'Jun 2026',
        ultimaRevision: str(empresa.Ultima_Revision) || new Date().toISOString().slice(0, 10),
        empleados: num(empresa.Empleados) || 0,
        ingresosAnualesMxn: num(empresa.Ingresos_Anuales_MXN) || 0
      },
      foda,
      cruzada,
      objetivos,
      bsc: buildBscPlaneacion(workbook)
    };
  }

  function buildDashboard(workbook) {
    const kpisEjecutivos = sheetRows(workbook, SHEETS.dashboardKpis).map(r => ({
      id: str(r.ID),
      label: str(r.Label),
      value: num(r.Value),
      format: str(r.Format) || 'number',
      change: num(r.Change_Pct),
      status: str(r.Status) || 'blue',
      sparkline: parseSparkline(r.Sparkline)
    }));

    const resumenes = {};
    sheetRows(workbook, SHEETS.resumenes).forEach(r => {
      const dom = str(r.Dominio);
      const met = str(r.Metrica);
      if (!dom || !met) return;
      if (!resumenes[dom]) resumenes[dom] = {};
      resumenes[dom][met] = num(r.Valor);
    });

    const okrs = sheetRows(workbook, SHEETS.okrs).map(r => ({
      objetivo: str(r.Objetivo),
      progreso: num(r.Progreso),
      kr: str(r.Key_Result)
    }));

    const ticker = sheetRows(workbook, SHEETS.ticker).map(r => ({
      symbol: str(r.Symbol),
      value: num(r.Value),
      change: num(r.Change)
    }));

    const notificaciones = sheetRows(workbook, SHEETS.notificaciones).map(r => ({
      id: num(r.ID),
      title: str(r.Title),
      body: str(r.Body),
      time: str(r.Time),
      type: str(r.Type) || 'info'
    }));

    const alertas = sheetRows(workbook, SHEETS.alertas).map(r => ({
      id: num(r.ID),
      level: str(r.Level),
      title: str(r.Title),
      module: str(r.Module)
    }));

    const pipelineStages = sheetRows(workbook, SHEETS.pipeline).map(r => ({
      label: str(r.Label),
      count: num(r.Count),
      value: num(r.Value)
    }));

    return { kpisEjecutivos, resumenes, okrs, ticker, notificaciones, alertas, pipelineStages };
  }

  function buildResponsables(workbook) {
    return sheetRows(workbook, SHEETS.responsables).map(r => ({
      id: str(r.ID_ERP) || str(r.ID),
      nombre: str(r.Nombre),
      cargo: str(r.Puesto),
      area: str(r.Area),
      email: str(r.Email),
      iniciales: str(r.Iniciales)
    }));
  }

  function buildEmpresa(empresaKV, responsables) {
    const ceo = responsables.find(r => r.cargo?.includes('CEO') || r.cargo?.includes('Director General')) || responsables[0];
    return {
      nombre: str(empresaKV.Nombre_Empresa) || 'EBEN EZER AVIATION',
      razonSocial: str(empresaKV.Razon_Social),
      sucursal: str(empresaKV.Sucursal) || 'Culiacán HQ',
      rfc: str(empresaKV.RFC),
      giro: str(empresaKV.Giro),
      periodo: str(empresaKV.Periodo) || 'Jun 2026',
      ejercicio: num(empresaKV.Ejercicio) || 2026,
      moneda: str(empresaKV.Moneda) || 'MXN',
      direccion: str(empresaKV.Direccion),
      sitioWeb: str(empresaKV.Sitio_Web),
      logo: str(empresaKV.Logo) || 'EEA-logo.png',
      slogan: str(empresaKV.Slogan),
      ceo: ceo?.nombre || str(empresaKV.CEO),
      empresa_id: str(empresaKV.Empresa_ID) || 'EMP-001',
      sucursal_id: str(empresaKV.Sucursal_ID) || 'SUC-CUL-01',
      regimen_fiscal: str(empresaKV.Regimen_Fiscal),
      ciudad: str(empresaKV.Ciudad),
      estado: str(empresaKV.Estado),
      pais: str(empresaKV.Pais)
    };
  }

  function buildFlightWatchModule(workbook, empresaKV, maps, responsables) {
    const ceo = responsables[0];
    return {
      version: str(empresaKV.Version_ERP) || '32.0.0',
      empresa: {
        nombre: str(empresaKV.Nombre_Empresa),
        slogan: str(empresaKV.Slogan),
        ubicacion: str(empresaKV.Direccion) || `${str(empresaKV.Ciudad)}, ${str(empresaKV.Estado)}`,
        logo: '✈️'
      },
      usuario: {
        nombre: str(empresaKV.CEO) || ceo?.nombre || 'Usuario ERP',
        cargo: ceo?.cargo || 'Director General',
        iniciales: ceo?.iniciales || 'HF',
        avatar: null
      },
      fechaReferencia: fechaISO(empresaKV.Fecha_Referencia) || new Date().toISOString().slice(0, 10),
      periodoActivo: str(empresaKV.Periodo_Activo) || 'jun-2026',
      objetivos: buildWBS(workbook, maps),
      riesgos: buildRiesgosFW(workbook, maps),
      auditorias: buildAuditoriasFW(workbook, maps),
      bsc: buildBscFlightWatch(workbook),
      ultimoRefresh: new Date().toISOString()
    };
  }

  /**
   * Convierte workbook SheetJS a objeto ERPData parcial.
   * @param {object} workbook — XLSX.read() result
   */
  function convertirExcelAERPData(workbook) {
    if (!workbook || !workbook.Sheets) {
      throw new Error('Archivo Excel inválido o vacío');
    }

    const empresaKV = readEmpresaKV(workbook);
    const respRows = sheetRows(workbook, SHEETS.responsables);
    const maps = buildResponsablesMaps(respRows);
    const responsables = buildResponsables(workbook);
    const dashboard = buildDashboard(workbook);
    const empresa = buildEmpresa(empresaKV, responsables);
    const flightWatch = buildFlightWatchModule(workbook, empresaKV, maps, responsables);
    const planeacion = buildPlaneacion(workbook, empresaKV, maps);

    return {
      meta: {
        version: str(empresaKV.Version_ERP) || '32.0.0',
        fuente: 'excel-maestro-v3.1',
        empresa: empresa.nombre,
        ciudad: empresa.ciudad || 'Culiacán',
        estado: empresa.estado || 'Sinaloa',
        pais: empresa.pais || 'México',
        archivo: 'ERP_EbenEzer_Master_Data',
        importadoEn: new Date().toISOString()
      },
      empresa,
      responsables,
      dashboard,
      planeacion: {
        vision: str(empresaKV.Vision),
        mision: str(empresaKV.Mision)
      },
      modulos: {
        flightWatch,
        planeacion
      }
    };
  }

  function readWorkbookFromArrayBuffer(buffer) {
    if (typeof XLSX === 'undefined') {
      throw new Error('SheetJS (XLSX) no está cargado. Verifique el script en index.html');
    }
    return XLSX.read(buffer, { type: 'array', cellDates: true });
  }

  function esExcelMaestroV10(workbook) {
    const names = workbook?.SheetNames || [];
    return names.some(n => /^00_(Instrucciones|Hojas_Opcionales|Mapas_Datos)/.test(n))
      || names.includes('KPI_Config') || names.includes('AUD_Campanas');
  }

  async function cargarDatosDesdeExcel(file) {
    if (!file) throw new Error('No se proporcionó archivo');
    const buffer = await file.arrayBuffer();
    const wb = readWorkbookFromArrayBuffer(buffer);
    if (esExcelMaestroV10(wb)) {
      throw new Error(
        'Maestro Escuela v10 detectado. Ejecute xlsx_to_erpdata.py y suba el archivo .erpdata.json en Configuración → Subir JSON Maestro.'
      );
    }
    const erpPayload = convertirExcelAERPData(wb);
    if (typeof cargarDatosDesdeJSON !== 'function') {
      throw new Error('cargarDatosDesdeJSON no disponible — cargue erp-data.js primero');
    }
    const result = await cargarDatosDesdeJSON(erpPayload);
    if (typeof Notifications !== 'undefined' && Notifications.toast) {
      Notifications.toast(`Excel importado: ${file.name}`);
    }
    return { nombre: file.name, data: result, payload: erpPayload };
  }

  function abrirSelectorExcel() {
    return new Promise((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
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
          resolve(await cargarDatosDesdeExcel(file));
        } catch (err) {
          reject(err);
        }
      });
      input.click();
    });
  }

  return {
    SHEETS,
    convertirExcelAERPData,
    cargarDatosDesdeExcel,
    abrirSelectorExcel,
    readWorkbookFromArrayBuffer
  };
})();

window.ExcelImport = ExcelImport;
window.cargarDatosDesdeExcel = ExcelImport.cargarDatosDesdeExcel;
window.abrirSelectorExcel = ExcelImport.abrirSelectorExcel;
window.convertirExcelAERPData = ExcelImport.convertirExcelAERPData;