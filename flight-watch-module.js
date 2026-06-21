/**
 * Flight Watch Module — ERP Eben Ezer Aviation V28
 * Centro de Comando Estratégico · Mapa de Ejecución integrado
 */
const FlightWatchModuleInternal = (function () {
  'use strict';

  const ZOOM_LEVELS = ['hora', 'dia', 'semana', 'mes', 'anio'];

  const App = {
    datos: null,
    vistaActiva: 'timeline',
    zoom: 'mes',
    zoomLevels: ZOOM_LEVELS,
    modoCalor: false,
    filtros: { area: '', responsable: '', estado: '', riesgo: '', objetivo: '' },
    elementoSeleccionado: null,
    arbolExpandido: new Set(),
    dragState: null,
    panDrag: null,
    timelineInicio: new Date('2024-01-01'),
    timelineFin: new Date('2028-12-31'),
    viewCenter: new Date(),
    colWidth: 80,
    timelineFullscreen: false,
    nowLineTimer: null
  };

  const VISTAS = [
    { id: 'timeline',  label: 'Timeline / Gantt',        icon: 'bar-chart-horizontal' },
    { id: 'roadmap',   label: 'Roadmap Estratégico',     icon: 'map' },
    { id: 'calor',     label: 'Mapa de Calor',           icon: 'flame' },
    { id: 'riesgos',   label: 'Riesgos & Auditorías',    icon: 'alert-triangle' },
    { id: 'kpis',      label: 'KPIs & BSC',              icon: 'target' },
    { id: 'presupuesto', label: 'Presupuesto',           icon: 'wallet' },
    { id: 'comando',   label: 'Centro de Comando',       icon: 'zap' }
  ];

  const TIPO_ICONO = {
    objetivo: '🎯', proyecto: '📁', proceso: '⚙️', actividad: '📋', tarea: '✅'
  };

  /* ══════════════════════════════════════
     INICIALIZACIÓN
     ══════════════════════════════════════ */
  function init() {
    App.viewCenter = new Date();
    App.datos = (window.ERPData?.modulos?.flightWatch) || fwCargarDatos();
    fwRecalcularProgreso(App.datos.objetivos);
    fwGuardarDatos(App.datos);

    App.datos.objetivos.forEach(o => App.arbolExpandido.add(o.id));

    renderPeriodos();
    renderFiltros();
    renderFiltrosRapidos();
    renderTabs();
    renderKPIs();
    renderArbol();
    renderVista();
    actualizarRefreshLabel();

    bindEventos();
    iniciarLineaTiempoReal();
    lucide.createIcons();
  }

  function detenerLineaTiempoReal() {
    if (App.nowLineTimer) {
      clearInterval(App.nowLineTimer);
      App.nowLineTimer = null;
    }
  }

  function iniciarLineaTiempoReal() {
    detenerLineaTiempoReal();
    App.nowLineTimer = setInterval(() => {
      if (App.vistaActiva === 'timeline') actualizarLineaTiempoReal();
    }, 1000);
  }

  function actualizarLineaTiempoReal() {
    const line = document.getElementById('gantt-now-line');
    const label = document.getElementById('gantt-now-label');
    if (!line) return;
    const cols = getColumnas();
    const totalWidth = cols.length * App.colWidth;
    const now = new Date();
    const left = fechaAPosicion(now.toISOString().slice(0, 10) + 'T' + now.toTimeString().slice(0, 8), cols, totalWidth);
    line.style.left = `${left}px`;
    line.style.display = (left >= 0 && left <= totalWidth) ? 'block' : 'none';
    if (label) {
      label.textContent = now.toLocaleString('es-MX', {
        weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      });
      label.style.left = `${Math.min(left + 4, totalWidth - 180)}px`;
    }
  }

  function bindEventos() {
    document.getElementById('btn-refresh').addEventListener('click', simularTiempoReal);
    document.getElementById('selector-periodo').addEventListener('change', e => {
      App.datos.periodoActivo = e.target.value;
      fwGuardarDatos(App.datos);
      renderVista();
    });
    document.getElementById('busqueda-arbol').addEventListener('input', renderArbol);
    document.getElementById('btn-limpiar-filtros').addEventListener('click', limpiarFiltros);
    document.getElementById('btn-modo-calor').addEventListener('click', toggleModoCalor);
    document.getElementById('btn-export-csv').addEventListener('click', exportarCSV);
    document.getElementById('btn-export-pdf').addEventListener('click', exportarPDF);
    document.getElementById('modal-detalle-cerrar').addEventListener('click', () => toggleModal('modal-detalle', false));
    document.getElementById('btn-ia-toggle').addEventListener('click', togglePanelIA);
    document.getElementById('btn-analizar-ia').addEventListener('click', analizarIA);

    ['filtro-area', 'filtro-responsable', 'filtro-estado', 'filtro-riesgo', 'filtro-objetivo'].forEach(id => {
      document.getElementById(id).addEventListener('change', e => {
        const key = id.replace('filtro-', '');
        App.filtros[key] = e.target.value;
        renderKPIs();
        renderVista();
        renderArbol();
      });
    });

    document.getElementById('modal-detalle').addEventListener('click', e => {
      if (e.target.id === 'modal-detalle') toggleModal('modal-detalle', false);
    });
  }

  /* ══════════════════════════════════════
     RENDER: Componentes de UI
     ══════════════════════════════════════ */
  function renderPeriodos() {
    const sel = document.getElementById('selector-periodo');
    sel.innerHTML = FW_PERIODOS.map(p =>
      `<option value="${p.id}" ${p.id === App.datos.periodoActivo ? 'selected' : ''}>${p.label}</option>`
    ).join('');
  }

  function renderFiltros() {
    const area = document.getElementById('filtro-area');
    area.innerHTML = '<option value="">Todas las áreas</option>' +
      FW_AREAS.map(a => `<option value="${a}">${a}</option>`).join('');

    const resp = document.getElementById('filtro-responsable');
    resp.innerHTML = '<option value="">Todos los responsables</option>' +
      FW_RESPONSABLES.map(r => `<option value="${r.id}">${r.nombre}</option>`).join('');

    const est = document.getElementById('filtro-estado');
    est.innerHTML = '<option value="">Todos los estados</option>' +
      Object.entries(FW_ESTADOS).map(([k, v]) => `<option value="${k}">${v.icon} ${v.label}</option>`).join('');

    const riesgo = document.getElementById('filtro-riesgo');
    riesgo.innerHTML = '<option value="">Todos los riesgos</option>' +
      '<option value="critico">Solo críticos</option><option value="alto">Impacto alto</option>';

    const obj = document.getElementById('filtro-objetivo');
    obj.innerHTML = '<option value="">Todos los objetivos</option>' +
      App.datos.objetivos.map(o => `<option value="${o.id}">${o.nombre}</option>`).join('');
  }

  function renderFiltrosRapidos() {
    const cont = document.getElementById('filtros-rapidos');
    const chips = [
      { label: '🔴 Retrasados', estado: 'rojo' },
      { label: '🟡 En riesgo', estado: 'amarillo' },
      { label: 'Hitos', hito: true }
    ];
    cont.innerHTML = chips.map(c =>
      `<span class="filtro-rapido" data-estado="${c.estado || ''}" data-hito="${c.hito || ''}">${c.label}</span>`
    ).join('');
    cont.querySelectorAll('.filtro-rapido').forEach(el => {
      el.addEventListener('click', () => {
        if (el.dataset.estado) {
          App.filtros.estado = App.filtros.estado === el.dataset.estado ? '' : el.dataset.estado;
          document.getElementById('filtro-estado').value = App.filtros.estado;
        }
        el.classList.toggle('activo');
        renderVista();
        renderKPIs();
      });
    });
  }

  function renderTabs() {
    const nav = document.getElementById('tabs-vista');
    nav.innerHTML = VISTAS.map(v =>
      `<button class="tab-btn ${v.id === App.vistaActiva ? 'activo' : ''}" data-vista="${v.id}">
        <i data-lucide="${v.icon}" class="w-3.5 h-3.5 inline mr-1"></i>${v.label}
      </button>`
    ).join('');
    nav.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        App.vistaActiva = btn.dataset.vista;
        nav.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('activo'));
        btn.classList.add('activo');
        renderVista();
        lucide.createIcons();
      });
    });
  }

  function renderKPIs() {
    const kpis = fwCalcularKPIsGlobales(App.datos);
    const items = [
      { label: 'Cumplimiento Estratégico', valor: `${kpis.cumplimientoEstrategico}%`, color: kpis.cumplimientoEstrategico >= 60 ? 'text-success' : 'text-warning' },
      { label: 'Proyectos Activos', valor: kpis.proyectosActivos, color: 'text-sky' },
      { label: 'KPIs en Meta', valor: `${kpis.kpisEnMeta}/${kpis.kpisTotal}`, color: 'text-success' },
      { label: 'Riesgos Críticos', valor: kpis.riesgosCriticos, color: kpis.riesgosCriticos > 0 ? 'text-danger' : 'text-success' },
      { label: 'Auditorías Pendientes', valor: kpis.auditoriasPendientes, color: 'text-warning' },
      { label: 'Presupuesto Ejecutado', valor: `${kpis.pctPresupuesto}%`, sub: fwFmtMXN(kpis.presupuestoDisponible) + ' disp.', color: 'text-navy' }
    ];
    document.getElementById('panel-kpis').innerHTML = items.map(i => `
      <div class="kpi-card">
        <p class="kpi-label">${i.label}</p>
        <p class="kpi-valor ${i.color}">${i.valor}</p>
        ${i.sub ? `<p class="text-xs text-slate-400 mt-1">${i.sub}</p>` : ''}
      </div>
    `).join('');
  }

  /* ── Árbol jerárquico ── */
  function renderArbol() {
    const cont = document.getElementById('arbol-jerarquico');
    const busqueda = (document.getElementById('busqueda-arbol').value || '').toLowerCase();
    cont.innerHTML = renderNodosArbol(App.datos.objetivos, 0, busqueda);
    cont.querySelectorAll('.arbol-item').forEach(el => {
      el.addEventListener('click', e => {
        const toggle = e.target.closest('[data-toggle]');
        const id = el.dataset.id;
        if (toggle) {
          e.stopPropagation();
          if (App.arbolExpandido.has(id)) App.arbolExpandido.delete(id);
          else App.arbolExpandido.add(id);
          renderArbol();
          return;
        }
        App.elementoSeleccionado = id;
        const nodo = fwBuscarNodo(App.datos.objetivos, id);
        if (nodo) abrirDetalle(nodo);
        renderArbol();
      });
    });
    lucide.createIcons();
  }

  function renderNodosArbol(nodos, nivel, busqueda) {
    return nodos.map(n => {
      if (busqueda && !n.nombre.toLowerCase().includes(busqueda) && !tieneHijoCoincidente(n, busqueda)) return '';
      if (!pasaFiltros(n)) return '';
      const tieneHijos = n.hijos?.length > 0;
      const expandido = App.arbolExpandido.has(n.id);
      const indent = nivel * 12;
      const sel = App.elementoSeleccionado === n.id ? 'seleccionado' : '';
      let html = `
        <div class="arbol-item ${sel}" data-id="${n.id}" style="padding-left:${8 + indent}px">
          ${tieneHijos ? `<span class="arbol-toggle" data-toggle="1" data-id="${n.id}">
            <i data-lucide="${expandido ? 'chevron-down' : 'chevron-right'}" class="w-3 h-3"></i>
          </span>` : '<span class="w-4"></span>'}
          <span class="semaforo-dot ${n.estado}"></span>
          <span class="nombre flex-1 truncate">${TIPO_ICONO[n.tipo] || ''} ${n.nombre}</span>
          <span class="text-xs opacity-60">${n.progreso}%</span>
        </div>`;
      if (tieneHijos && expandido) {
        html += renderNodosArbol(n.hijos, nivel + 1, busqueda);
      }
      return html;
    }).join('');
  }

  function tieneHijoCoincidente(nodo, busqueda) {
    if (!nodo.hijos) return false;
    return nodo.hijos.some(h => h.nombre.toLowerCase().includes(busqueda) || tieneHijoCoincidente(h, busqueda));
  }

  /* ── Filtros ── */
  function pasaFiltros(n) {
    const f = App.filtros;
    if (f.area && n.area !== f.area) return false;
    if (f.responsable && n.responsable !== f.responsable) return false;
    if (f.estado && n.estado !== f.estado) return false;
    if (f.objetivo) {
      const obj = fwBuscarNodo(App.datos.objetivos, f.objetivo);
      if (obj && !esDescendienteDe(n, obj)) return false;
    }
    if (f.riesgo === 'critico') {
      const riesgoAsoc = App.datos.riesgos.find(r => r.elementoId === n.id);
      if (!riesgoAsoc || riesgoAsoc.impacto < 4) return false;
    }
    return true;
  }

  function esDescendienteDe(nodo, ancestro) {
    if (nodo.id === ancestro.id) return true;
    for (const obj of App.datos.objetivos) {
      if (contieneNodo(obj, nodo.id) && contieneNodo(obj, ancestro.id) && ancestro.id !== nodo.id) {
        return estaDentroDe(obj, nodo.id, ancestro.id);
      }
    }
    return nodo.id === ancestro.id;
  }

  function contieneNodo(padre, id) {
    if (padre.id === id) return true;
    return padre.hijos?.some(h => contieneNodo(h, id)) || false;
  }

  function estaDentroDe(raiz, nodoId, ancestroId) {
    const ancestro = fwBuscarNodo([raiz], ancestroId);
    if (!ancestro) return false;
    return contieneNodo(ancestro, nodoId) || ancestroId === nodoId;
  }

  function obtenerElementosFiltrados() {
    const todos = fwAplanarArbol(App.datos.objetivos);
    return todos.filter(pasaFiltros);
  }

  function limpiarFiltros() {
    App.filtros = { area: '', responsable: '', estado: '', riesgo: '', objetivo: '' };
    ['filtro-area', 'filtro-responsable', 'filtro-estado', 'filtro-riesgo', 'filtro-objetivo'].forEach(id => {
      document.getElementById(id).value = '';
    });
    document.querySelectorAll('.filtro-rapido').forEach(el => el.classList.remove('activo'));
    renderKPIs();
    renderVista();
    renderArbol();
  }

  /* ══════════════════════════════════════
     VISTAS PRINCIPALES
     ══════════════════════════════════════ */
  function renderVista() {
    const cont = document.getElementById('contenido-vista');
    switch (App.vistaActiva) {
      case 'timeline':  cont.innerHTML = renderGantt(); bindGantt(); break;
      case 'roadmap':   cont.innerHTML = renderRoadmap(); break;
      case 'calor':     cont.innerHTML = renderMapaCalor(); break;
      case 'riesgos':   cont.innerHTML = renderRiesgos(); break;
      case 'kpis':      cont.innerHTML = renderBSC(); break;
      case 'presupuesto': cont.innerHTML = renderPresupuesto(); break;
      case 'comando':   cont.innerHTML = renderComando(); break;
    }
    lucide.createIcons();
  }

  /* ── GANTT / TIMELINE interactivo V31 ── */
  function getRangoVisible() {
    const center = new Date(App.viewCenter);
    const spans = {
      hora: 24 * 60 * 60 * 1000,
      dia: 14 * 24 * 60 * 60 * 1000,
      semana: 12 * 7 * 24 * 60 * 60 * 1000,
      mes: 12 * 30 * 24 * 60 * 60 * 1000,
      anio: 6 * 365 * 24 * 60 * 60 * 1000
    };
    const half = (spans[App.zoom] || spans.mes) / 2;
    return {
      inicio: new Date(center.getTime() - half),
      fin: new Date(center.getTime() + half)
    };
  }

  function getColumnas() {
    const cols = [];
    const { inicio, fin } = getRangoVisible();
    const widths = { hora: 48, dia: 56, semana: 72, mes: 88, anio: 140 };
    App.colWidth = widths[App.zoom] || 80;

    if (App.zoom === 'anio') {
      const y0 = inicio.getFullYear();
      const y1 = fin.getFullYear();
      for (let y = y0; y <= y1; y++) {
        cols.push({ label: `${y}`, inicio: new Date(y, 0, 1), fin: new Date(y, 11, 31, 23, 59, 59) });
      }
    } else if (App.zoom === 'mes') {
      let d = new Date(inicio.getFullYear(), inicio.getMonth(), 1);
      while (d <= fin) {
        const mesFin = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
        cols.push({
          label: d.toLocaleDateString('es-MX', { month: 'short', year: '2-digit' }),
          inicio: new Date(d),
          fin: mesFin
        });
        d = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      }
    } else if (App.zoom === 'semana') {
      let d = new Date(inicio);
      d.setDate(d.getDate() - d.getDay());
      while (d <= fin) {
        const wFin = new Date(d);
        wFin.setDate(wFin.getDate() + 6);
        wFin.setHours(23, 59, 59);
        cols.push({
          label: `Sem ${d.getDate()}/${d.getMonth() + 1}`,
          inicio: new Date(d),
          fin: wFin
        });
        d.setDate(d.getDate() + 7);
      }
    } else if (App.zoom === 'dia') {
      let d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
      while (d <= fin) {
        const dFin = new Date(d);
        dFin.setHours(23, 59, 59);
        cols.push({
          label: d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' }),
          inicio: new Date(d),
          fin: dFin
        });
        d.setDate(d.getDate() + 1);
      }
    } else if (App.zoom === 'hora') {
      const day = new Date(App.viewCenter);
      day.setHours(0, 0, 0, 0);
      for (let h = 0; h < 24; h++) {
        const hIni = new Date(day);
        hIni.setHours(h, 0, 0, 0);
        const hFin = new Date(day);
        hFin.setHours(h, 59, 59, 999);
        cols.push({ label: `${String(h).padStart(2, '0')}:00`, inicio: hIni, fin: hFin });
      }
    }
    return cols.length ? cols : [{ label: '—', inicio: inicio, fin: fin }];
  }

  function parseFecha(fecha) {
    if (fecha instanceof Date) return fecha;
    const s = String(fecha);
    if (s.includes('T')) return new Date(s);
    return new Date(s + 'T12:00:00');
  }

  function fechaAPosicion(fecha, cols, totalWidth) {
    const f = parseFecha(fecha);
    const t0 = cols[0].inicio.getTime();
    const t1 = cols[cols.length - 1].fin.getTime();
    if (t1 <= t0) return 0;
    const pct = (f.getTime() - t0) / (t1 - t0);
    return pct * totalWidth;
  }

  function cambiarZoom(delta) {
    const idx = ZOOM_LEVELS.indexOf(App.zoom);
    const next = Math.max(0, Math.min(ZOOM_LEVELS.length - 1, idx + delta));
    if (next !== idx) {
      App.zoom = ZOOM_LEVELS[next];
      renderVista();
    }
  }

  function panTimeline(deltaMs) {
    App.viewCenter = new Date(App.viewCenter.getTime() + deltaMs);
    renderVista();
  }

  function toggleTimelineFullscreen() {
    App.timelineFullscreen = !App.timelineFullscreen;
    const cont = document.querySelector('.gantt-container');
    if (cont) cont.classList.toggle('gantt-fullscreen', App.timelineFullscreen);
    document.body.classList.toggle('fw-timeline-fullscreen', App.timelineFullscreen);
    renderVista();
  }

  function renderGantt() {
    const elementos = obtenerElementosFiltrados();
    const cols = getColumnas();
    const totalWidth = cols.length * App.colWidth;
    const deps = fwObtenerDependencias(App.datos);
    const nodosRetrasados = new Set(
      elementos.filter(e => e.estado === 'rojo').map(e => e.id)
    );

    // Marcar dependientes de retrasados
    const depsAlerta = new Set();
    deps.forEach(d => {
      if (nodosRetrasados.has(d.desde)) depsAlerta.add(d.hacia);
    });

    const headerCols = cols.map(c =>
      `<div class="gantt-col-header" style="width:${App.colWidth}px">${c.label}</div>`
    ).join('');

    const rows = elementos.map(el => {
      const left = fechaAPosicion(el.fechaInicio, cols, totalWidth);
      const right = fechaAPosicion(el.fechaFin, cols, totalWidth);
      const width = Math.max(4, right - left);
      const heatColor = el.criticidad >= 4 ? '#EF4444' : el.criticidad >= 3 ? '#EAB308' : '#22C55E';
      const alertaDep = depsAlerta.has(el.id);
      return `
        <div class="gantt-row" data-id="${el.id}">
          <div class="gantt-row-label" style="padding-left:${8 + el.nivel * 12}px">
            <span class="semaforo-dot ${el.estado}"></span>
            <span class="nombre" title="${el.nombre}">${TIPO_ICONO[el.tipo] || ''} ${el.nombre}</span>
            ${alertaDep ? '<i data-lucide="alert-triangle" class="w-3 h-3 text-danger flex-shrink-0"></i>' : ''}
          </div>
          <div class="gantt-row-timeline" style="width:${totalWidth}px">
            <div class="gantt-bar estado-${el.estado} ${alertaDep ? 'dependencia-alerta' : ''}"
                 data-id="${el.id}"
                 style="left:${left}px;width:${width}px;--bar-color:${FW_ESTADOS[el.estado]?.color};--heat-color:${heatColor}"
                 draggable="true">
              <div class="gantt-bar-bg"></div>
              <div class="gantt-bar-progress" style="width:${el.progreso}%"></div>
              <span class="gantt-bar-text">${el.progreso}%</span>
            </div>
          </div>
        </div>`;
    }).join('');

    const zoomLabels = { hora: 'Hora', dia: 'Día', semana: 'Semana', mes: 'Mes', anio: 'Año' };

    return `
      <div class="gantt-container ${App.modoCalor ? 'gantt-modo-calor' : ''} ${App.timelineFullscreen ? 'gantt-fullscreen' : ''}">
        <div class="gantt-toolbar">
          <span class="text-xs font-semibold text-slate-500 mr-2">Zoom:</span>
          ${ZOOM_LEVELS.map(z =>
            `<button class="zoom-btn ${App.zoom === z ? 'activo' : ''}" data-zoom="${z}">${zoomLabels[z]}</button>`
          ).join('')}
          <span class="gantt-pan-hint">Arrastra para navegar · Scroll para zoom</span>
          <button type="button" class="zoom-btn gantt-fs-btn" id="btn-timeline-fs" title="Pantalla completa">
            ${App.timelineFullscreen ? '⤓ Restaurar' : '⤢ Pantalla completa'}
          </button>
          <span class="ml-2 text-xs text-slate-400">${elementos.length} elementos · ${deps.length} dependencias</span>
        </div>
        <div class="gantt-scroll" id="gantt-scroll">
          <div class="gantt-header">
            <div class="gantt-header-labels">Elemento / Responsable</div>
            <div class="gantt-header-timeline" id="gantt-header-timeline" style="width:${totalWidth}px">${headerCols}</div>
          </div>
          <div class="gantt-body" id="gantt-body" style="position:relative;width:${totalWidth + 200}px">
            <div class="gantt-now-line" id="gantt-now-line" aria-hidden="true"></div>
            <div class="gantt-now-label" id="gantt-now-label"></div>
            ${rows}
            <svg class="gantt-deps-svg" id="gantt-deps" style="width:${totalWidth}px;height:${elementos.length * 36}px"></svg>
          </div>
        </div>
      </div>`;
  }

  function bindGantt() {
    document.querySelectorAll('.zoom-btn[data-zoom]').forEach(btn => {
      btn.addEventListener('click', () => {
        App.zoom = btn.dataset.zoom;
        renderVista();
      });
    });

    document.getElementById('btn-timeline-fs')?.addEventListener('click', toggleTimelineFullscreen);

    const scrollEl = document.getElementById('gantt-scroll');
    if (scrollEl) {
      scrollEl.addEventListener('wheel', (e) => {
        if (App.vistaActiva !== 'timeline') return;
        e.preventDefault();
        /* Scroll = zoom temporal (alejar/acerar escala) */
        cambiarZoom(e.deltaY > 0 ? 1 : -1);
      }, { passive: false });

      scrollEl.addEventListener('mousedown', (e) => {
        if (e.target.closest('.gantt-bar')) return;
        App.panDrag = { startX: e.clientX, center: App.viewCenter.getTime() };
        scrollEl.classList.add('gantt-panning');
        e.preventDefault();
      });
    }

    document.addEventListener('mousemove', (e) => {
      if (!App.panDrag || !scrollEl) return;
      const cols = getColumnas();
      const totalWidth = cols.length * App.colWidth;
      const span = cols[cols.length - 1].fin - cols[0].inicio;
      const dx = e.clientX - App.panDrag.startX;
      const deltaMs = -(dx / totalWidth) * span;
      App.viewCenter = new Date(App.panDrag.center + deltaMs);
      actualizarLineaTiempoReal();
      const header = document.getElementById('gantt-header-timeline');
      const body = document.getElementById('gantt-body');
      if (header && body) {
        document.querySelectorAll('.gantt-row-timeline').forEach(el => {
          /* re-render ligero solo posiciones durante pan */
        });
      }
    });

    document.addEventListener('mouseup', () => {
      if (App.panDrag) {
        App.panDrag = null;
        scrollEl?.classList.remove('gantt-panning');
        renderVista();
      }
    });

    actualizarLineaTiempoReal();

    document.querySelectorAll('.gantt-bar').forEach(bar => {
      bar.addEventListener('mouseenter', e => mostrarTooltip(e, bar.dataset.id));
      bar.addEventListener('mouseleave', ocultarTooltip);
      bar.addEventListener('click', () => {
        const nodo = fwBuscarNodo(App.datos.objetivos, bar.dataset.id);
        if (nodo) abrirDetalle(nodo);
      });

      // Drag & drop para reprogramar
      bar.addEventListener('dragstart', e => {
        App.dragState = { id: bar.dataset.id, startX: e.clientX, origLeft: parseFloat(bar.style.left) };
        e.dataTransfer.effectAllowed = 'move';
      });
      bar.addEventListener('dragend', e => {
        if (!App.dragState) return;
        const delta = e.clientX - App.dragState.startX;
        const cols = getColumnas();
        const totalWidth = cols.length * App.colWidth;
        const t0 = cols[0].inicio.getTime();
        const t1 = cols[cols.length - 1].fin.getTime();
        const msPerPx = (t1 - t0) / totalWidth;
        const deltaMs = delta * msPerPx;

        const nodo = fwBuscarNodo(App.datos.objetivos, App.dragState.id);
        if (nodo) {
          const ini = new Date(nodo.fechaInicio + 'T12:00:00');
          const fin = new Date(nodo.fechaFin + 'T12:00:00');
          const duracion = fin - ini;
          const nuevoIni = new Date(ini.getTime() + deltaMs);
          const nuevoFin = new Date(nuevoIni.getTime() + duracion);
          nodo.fechaInicio = nuevoIni.toISOString().slice(0, 10);
          nodo.fechaFin = nuevoFin.toISOString().slice(0, 10);
          nodo.historial = nodo.historial || [];
          nodo.historial.push({ fecha: new Date().toISOString(), accion: 'Reprogramación drag & drop', usuario: 'Ing. Haniel Fierros' });
          fwRecalcularProgreso(App.datos.objetivos);
          fwGuardarDatos(App.datos);
          renderKPIs();
          renderVista();
          renderArbol();
        }
        App.dragState = null;
      });
    });

    dibujarDependencias();
  }

  function dibujarDependencias() {
    const svg = document.getElementById('gantt-deps');
    if (!svg) return;
    const elementos = obtenerElementosFiltrados();
    const idIndex = {};
    elementos.forEach((el, i) => { idIndex[el.id] = i; });

    const deps = fwObtenerDependencias(App.datos);
    const cols = getColumnas();
    const totalWidth = cols.length * App.colWidth;

    let paths = '';
    deps.forEach(d => {
      const idxDesde = idIndex[d.desde];
      const idxHacia = idIndex[d.hacia];
      if (idxDesde === undefined || idxHacia === undefined) return;

      const elDesde = elementos[idxDesde];
      const elHacia = elementos[idxHacia];
      const x1 = fechaAPosicion(elDesde.fechaFin, cols, totalWidth) + 280;
      const y1 = idxDesde * 36 + 18;
      const x2 = fechaAPosicion(elHacia.fechaInicio, cols, totalWidth) + 280;
      const y2 = idxHacia * 36 + 18;
      const color = elDesde.estado === 'rojo' ? '#EF4444' : '#94a3b8';
      paths += `<path d="M${x1},${y1} C${x1 + 30},${y1} ${x2 - 30},${y2} ${x2},${y2}"
        fill="none" stroke="${color}" stroke-width="1.5" stroke-dasharray="${elDesde.estado === 'rojo' ? '4,3' : 'none'}" />`;
      paths += `<polygon points="${x2},${y2} ${x2 - 6},${y2 - 3} ${x2 - 6},${y2 + 3}" fill="${color}" />`;
    });
    svg.innerHTML = paths;
  }

  function mostrarTooltip(e, id) {
    const nodo = fwBuscarNodo(App.datos.objetivos, id);
    if (!nodo) return;
    const tip = document.getElementById('tooltip-gantt');
    tip.innerHTML = `
      <p class="font-semibold mb-1">${nodo.nombre}</p>
      <p>Responsable: ${fwNombreResponsable(nodo.responsable)}</p>
      <p>Avance: ${nodo.progreso}% · ${FW_ESTADOS[nodo.estado]?.icon} ${FW_ESTADOS[nodo.estado]?.label}</p>
      <p>${fwFmtFecha(nodo.fechaInicio)} → ${fwFmtFecha(nodo.fechaFin)}</p>
      <p>Presupuesto: ${fwFmtMXN(nodo.presupuestoEjecutado)} / ${fwFmtMXN(nodo.presupuesto)}</p>
    `;
    tip.style.left = (e.clientX + 12) + 'px';
    tip.style.top = (e.clientY + 12) + 'px';
    tip.classList.remove('hidden');
  }

  function ocultarTooltip() {
    document.getElementById('tooltip-gantt').classList.add('hidden');
  }

  /* ── ROADMAP ESTRATÉGICO ── */
  function renderRoadmap() {
    const hitos = [];
    fwRecorrerArbol(App.datos.objetivos, n => {
      if (n.hito || n.tipo === 'objetivo') {
        if (pasaFiltros(n)) hitos.push(n);
      }
    });
    hitos.sort((a, b) => new Date(a.fechaFin) - new Date(b.fechaFin));

    const cards = hitos.map(h => `
      <div class="roadmap-hito">
        <div class="roadmap-hito-dot" style="background:${FW_ESTADOS[h.estado]?.color}"></div>
        <p class="text-xs font-semibold text-slate-500">${fwFmtFecha(h.fechaFin)}</p>
        <div class="roadmap-card">
          <p class="text-xs text-sky font-semibold uppercase">${h.tipo}</p>
          <p class="text-sm font-medium mt-1">${h.nombre}</p>
          <div class="flex items-center gap-2 mt-2">
            <div class="flex-1 bsc-bar"><div class="bsc-bar-fill" style="width:${h.progreso}%;background:${FW_ESTADOS[h.estado]?.color}"></div></div>
            <span class="text-xs font-bold">${h.progreso}%</span>
          </div>
          <p class="text-xs text-slate-400 mt-1">${fwNombreResponsable(h.responsable)}</p>
        </div>
      </div>
    `).join('');

    const objetivos = App.datos.objetivos.filter(pasaFiltros);
    const objCards = objetivos.map(o => `
      <div class="bg-white rounded-xl border border-slate-200 p-4 mb-3">
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-navy">${o.nombre}</h3>
          <span class="text-sm font-bold" style="color:${FW_ESTADOS[o.estado]?.color}">${o.progreso}%</span>
        </div>
        <p class="text-xs text-slate-500 mt-1">${o.descripcion || o.area}</p>
        <div class="bsc-bar mt-3"><div class="bsc-bar-fill" style="width:${o.progreso}%;background:${FW_ESTADOS[o.estado]?.color}"></div></div>
      </div>
    `).join('');

    return `
      <div class="mb-6">
        <h2 class="text-lg font-bold text-navy mb-4">Roadmap Estratégico — Hitos 2026</h2>
        <div class="roadmap-track"><div class="roadmap-line"></div><div class="roadmap-hitos">${cards}</div></div>
      </div>
      <div>
        <h2 class="text-lg font-bold text-navy mb-4">Objetivos Estratégicos</h2>
        ${objCards}
      </div>`;
  }

  /* ── MAPA DE CALOR ── */
  function renderMapaCalor() {
    const mapa = fwMapaCalor(App.datos);
    const celdas = mapa.map(m => {
      const r = Math.min(255, 50 + m.intensidad * 2);
      const g = Math.max(0, 180 - m.intensidad * 1.5);
      const b = Math.max(0, 80 - m.intensidad);
      return `
        <div class="calor-celda" style="background:rgb(${r},${g},${b})"
             onclick="document.getElementById('filtro-area').value='${m.area}';document.getElementById('filtro-area').dispatchEvent(new Event('change'))">
          <p class="font-bold text-lg">${m.intensidad}%</p>
          <p class="text-sm opacity-90">${m.area}</p>
          <p class="text-xs opacity-75 mt-2">${m.elementos} elementos · ${m.retrasados} retrasados</p>
        </div>`;
    }).join('');

    return `
      <h2 class="text-lg font-bold text-navy mb-4">Mapa de Calor Organizacional</h2>
      <p class="text-sm text-slate-500 mb-4">Intensidad de criticidad por área. Clic para filtrar.</p>
      <div class="calor-grid">${celdas}</div>`;
  }

  /* ── RIESGOS Y AUDITORÍAS ── */
  function renderRiesgos() {
    const riesgos = App.datos.riesgos;
    const matriz = Array.from({ length: 5 }, (_, prob) =>
      Array.from({ length: 5 }, (_, imp) => {
        const items = riesgos.filter(r => r.probabilidad === 5 - prob && r.impacto === imp + 1);
        return items.map(r =>
          `<span class="riesgo-chip" title="${r.titulo}">${r.id}</span>`
        ).join('') || '';
      })
    );

    const matrizHTML = matriz.map((fila, pi) =>
      `<div class="matriz-cell" style="background:rgba(${pi * 40},${(4 - pi) * 30},0,0.08)">${fila.join('')}</div>`
    ).join('');

    const listaRiesgos = riesgos.map(r => `
      <div class="bg-white rounded-lg border p-3 mb-2 flex items-center gap-3">
        <span class="semaforo-dot ${r.estado}"></span>
        <div class="flex-1">
          <p class="font-medium text-sm">${r.titulo}</p>
          <p class="text-xs text-slate-400">${r.area} · Impacto ${r.impacto} × Prob. ${r.probabilidad}</p>
        </div>
        <span class="text-xs">${fwNombreResponsable(r.responsable)}</span>
      </div>
    `).join('');

    const auditorias = App.datos.auditorias.map(a => `
      <div class="bg-white rounded-lg border p-3 mb-2 flex items-center justify-between">
        <div>
          <p class="font-medium text-sm">${a.titulo}</p>
          <p class="text-xs text-slate-400">${a.area} · ${fwFmtFecha(a.fecha)}</p>
        </div>
        <span class="text-xs px-2 py-1 rounded-full ${
          a.estado === 'completada' ? 'bg-green-100 text-green-700' :
          a.estado === 'en_progreso' ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-600'
        }">${a.estado === 'completada' ? 'Completada' : a.estado === 'en_progreso' ? 'En progreso' : 'Pendiente'}</span>
      </div>
    `).join('');

    return `
      <div class="grid md:grid-cols-2 gap-6">
        <div>
          <h2 class="text-lg font-bold text-navy mb-4">Matriz de Riesgos (Impacto × Probabilidad)</h2>
          <div class="matriz-riesgos">
            <div class="matriz-cell matriz-label-y">Probabilidad ↑</div>
            <div>
              <div class="grid grid-cols-5 mb-1">
                ${[1, 2, 3, 4, 5].map(i => `<div class="text-center text-xs text-slate-400 font-semibold">Imp. ${i}</div>`).join('')}
              </div>
              <div class="grid grid-cols-5">${matrizHTML}</div>
            </div>
          </div>
          <h3 class="font-semibold mt-6 mb-3">Registro de Riesgos</h3>
          ${listaRiesgos}
        </div>
        <div>
          <h2 class="text-lg font-bold text-navy mb-4">Auditorías</h2>
          ${auditorias}
        </div>
      </div>`;
  }

  /* ── BALANCED SCORECARD ── */
  function renderBSC() {
    const bsc = App.datos.bsc;
    const perspectivas = [
      { key: 'financiera', cls: 'financiera' },
      { key: 'clientes', cls: 'clientes' },
      { key: 'procesos', cls: 'procesos' },
      { key: 'aprendizaje', cls: 'aprendizaje' }
    ];

    const cards = perspectivas.map(p => {
      const data = bsc[p.key];
      const objetivos = data.objetivos.map(o => {
        const pct = o.unidad === 'MXN' ? Math.min(100, (o.actual / o.meta) * 100) :
          o.unidad === 'hrs' && o.meta > o.actual ? (o.actual / o.meta) * 100 :
          o.unidad === 'pts' ? (o.actual / o.meta) * 100 :
          (o.actual / o.meta) * 100;
        return `
          <div class="bsc-objetivo">
            <div class="flex justify-between text-sm">
              <span>${o.nombre}</span>
              <span class="font-bold">${o.unidad === 'MXN' ? fwFmtMXN(o.actual) : o.actual}${o.unidad !== 'MXN' ? ' ' + o.unidad : ''}</span>
            </div>
            <div class="bsc-bar"><div class="bsc-bar-fill" style="width:${Math.min(100, pct)}%;background:${FW_ESTADOS[o.estado]?.color}"></div></div>
            <p class="text-xs text-slate-400 mt-1">Meta: ${o.unidad === 'MXN' ? fwFmtMXN(o.meta) : o.meta} ${o.unidad !== 'MXN' && o.unidad !== '%' ? o.unidad : ''}</p>
          </div>`;
      }).join('');
      return `
        <div class="bsc-card">
          <div class="bsc-header ${p.cls}">${data.perspectiva}</div>
          ${objetivos}
        </div>`;
    }).join('');

    return `<h2 class="text-lg font-bold text-navy mb-4">Balanced Scorecard — Eben Ezer Aviation</h2>
      <div class="bsc-grid">${cards}</div>`;
  }

  /* ── PRESUPUESTO ── */
  function renderPresupuesto() {
    const objetivos = App.datos.objetivos.filter(pasaFiltros);
    const rows = objetivos.map(o => {
      const pct = o.presupuesto ? Math.round((o.presupuestoEjecutado / o.presupuesto) * 100) : 0;
      const desv = pct - o.progreso;
      const sem = desv > 15 ? 'rojo' : desv > 5 ? 'amarillo' : 'verde';
      return `
        <div class="presupuesto-row">
          <span class="font-medium truncate">${o.nombre}</span>
          <span>${fwFmtMXN(o.presupuesto)}</span>
          <span>${fwFmtMXN(o.presupuestoEjecutado)}</span>
          <span>${pct}%</span>
          <span class="semaforo-dot ${sem} mx-auto"></span>
        </div>`;
    }).join('');

    const kpis = fwCalcularKPIsGlobales(App.datos);
    return `
      <div class="grid md:grid-cols-3 gap-4 mb-6">
        <div class="kpi-card"><p class="kpi-label">Presupuesto Total</p><p class="kpi-valor">${fwFmtMXN(kpis.presupuestoTotal)}</p></div>
        <div class="kpi-card"><p class="kpi-label">Ejecutado</p><p class="kpi-valor text-sky">${fwFmtMXN(kpis.presupuestoEjecutado)}</p></div>
        <div class="kpi-card"><p class="kpi-label">Disponible</p><p class="kpi-valor text-success">${fwFmtMXN(kpis.presupuestoDisponible)}</p></div>
      </div>
      <div class="bg-white rounded-xl border overflow-hidden">
        <div class="presupuesto-row bg-slate-50 font-semibold text-xs uppercase text-slate-500">
          <span>Objetivo</span><span>Presupuesto</span><span>Ejecutado</span><span>% Ejec.</span><span>Sem.</span>
        </div>
        ${rows}
      </div>`;
  }

  /* ── CENTRO DE COMANDO (10 segundos) ── */
  function renderComando() {
    const kpis = fwCalcularKPIsGlobales(App.datos);
    const retrasados = fwAplanarArbol(App.datos.objetivos).filter(n => n.estado === 'rojo');
    const enRiesgo = fwAplanarArbol(App.datos.objetivos).filter(n => n.estado === 'amarillo');
    const semColor = kpis.cumplimientoEstrategico >= 70 ? 'text-success' : kpis.cumplimientoEstrategico >= 50 ? 'text-warning' : 'text-danger';

    return `
      <div class="bg-navy text-white rounded-2xl p-8 mb-6">
        <h2 class="text-2xl font-bold mb-2">Centro de Comando — Vista Ejecutiva</h2>
        <p class="text-slate-400 text-sm">Estado de la organización · ${new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <div class="comando-grid mt-8">
          <div class="text-center">
            <p class="comando-mega ${semColor}">${kpis.cumplimientoEstrategico}%</p>
            <p class="text-sm text-slate-400 mt-2">Cumplimiento Estratégico</p>
          </div>
          <div class="text-center">
            <p class="comando-mega text-sky">${kpis.proyectosActivos}</p>
            <p class="text-sm text-slate-400 mt-2">Proyectos Activos</p>
          </div>
          <div class="text-center ${kpis.riesgosCriticos > 0 ? 'comando-alerta' : ''}">
            <p class="comando-mega text-danger">${kpis.riesgosCriticos}</p>
            <p class="text-sm text-slate-400 mt-2">Riesgos Críticos</p>
          </div>
          <div class="text-center">
            <p class="comando-mega text-warning">${retrasados.length}</p>
            <p class="text-sm text-slate-400 mt-2">Elementos Retrasados</p>
          </div>
        </div>
      </div>
      <div class="grid md:grid-cols-2 gap-4">
        <div class="bg-white rounded-xl border p-4">
          <h3 class="font-bold text-danger mb-3">🔴 Requiere Atención Inmediata</h3>
          ${retrasados.slice(0, 5).map(r => `<p class="text-sm py-1 border-b border-slate-100">${r.nombre} <span class="text-xs text-slate-400">(${r.progreso}%)</span></p>`).join('') || '<p class="text-sm text-slate-400">Sin retrasos críticos</p>'}
        </div>
        <div class="bg-white rounded-xl border p-4">
          <h3 class="font-bold text-warning mb-3">🟡 En Riesgo de Retraso</h3>
          ${enRiesgo.slice(0, 5).map(r => `<p class="text-sm py-1 border-b border-slate-100">${r.nombre} <span class="text-xs text-slate-400">(${r.progreso}%)</span></p>`).join('') || '<p class="text-sm text-slate-400">Sin alertas</p>'}
        </div>
      </div>`;
  }

  /* ══════════════════════════════════════
     MODAL DETALLE
     ══════════════════════════════════════ */
  function abrirDetalle(nodo) {
    document.getElementById('detalle-tipo').textContent = nodo.tipo;
    document.getElementById('detalle-nombre').textContent = nodo.nombre;
    document.getElementById('detalle-responsable').textContent =
      `${fwNombreResponsable(nodo.responsable)} · ${nodo.area} · ${FW_ESTADOS[nodo.estado]?.icon} ${FW_ESTADOS[nodo.estado]?.label}`;

    const tabs = ['Detalles', 'Presupuesto', 'Riesgos', 'KPIs', 'Documentos', 'Comentarios', 'Historial'];
    const tabsNav = document.getElementById('detalle-tabs');
    tabsNav.innerHTML = tabs.map((t, i) =>
      `<span class="detalle-tab ${i === 0 ? 'activo' : ''}" data-tab="${i}">${t}</span>`
    ).join('');

    const renderTab = (idx) => {
      const cont = document.getElementById('detalle-contenido');
      switch (idx) {
        case 0:
          cont.innerHTML = `
            <div class="space-y-3 text-sm">
              <p><strong>Descripción:</strong> ${nodo.descripcion || 'Sin descripción'}</p>
              <p><strong>Avance:</strong> ${nodo.progreso}%</p>
              <div class="bsc-bar"><div class="bsc-bar-fill" style="width:${nodo.progreso}%;background:${FW_ESTADOS[nodo.estado]?.color}"></div></div>
              <p><strong>Periodo:</strong> ${fwFmtFecha(nodo.fechaInicio)} → ${fwFmtFecha(nodo.fechaFin)}</p>
              <p><strong>Dependencias:</strong> ${(nodo.dependencias || []).join(', ') || 'Ninguna'}</p>
            </div>`;
          break;
        case 1:
          const pctP = nodo.presupuesto ? Math.round((nodo.presupuestoEjecutado / nodo.presupuesto) * 100) : 0;
          cont.innerHTML = `
            <div class="space-y-2 text-sm">
              <p><strong>Presupuesto asignado:</strong> ${fwFmtMXN(nodo.presupuesto)}</p>
              <p><strong>Ejecutado:</strong> ${fwFmtMXN(nodo.presupuestoEjecutado)} (${pctP}%)</p>
              <p><strong>Disponible:</strong> ${fwFmtMXN(nodo.presupuesto - nodo.presupuestoEjecutado)}</p>
              <div class="bsc-bar"><div class="bsc-bar-fill" style="width:${pctP}%;background:var(--sky)"></div></div>
            </div>`;
          break;
        case 2:
          const riesgos = App.datos.riesgos.filter(r => r.elementoId === nodo.id);
          cont.innerHTML = riesgos.length ? riesgos.map(r =>
            `<div class="p-2 border rounded mb-2 text-sm"><strong>${r.titulo}</strong><br>Impacto ${r.impacto} × Prob. ${r.probabilidad}</div>`
          ).join('') : '<p class="text-sm text-slate-400">Sin riesgos asociados</p>';
          break;
        case 3:
          cont.innerHTML = (nodo.kpis || []).length ? (nodo.kpis || []).map(k =>
            `<div class="p-2 border rounded mb-2 text-sm"><strong>${k.nombre}</strong>: ${k.actual}/${k.meta} ${k.unidad}</div>`
          ).join('') : '<p class="text-sm text-slate-400">Sin KPIs directos — ver BSC global</p>';
          break;
        case 4:
          cont.innerHTML = (nodo.documentos || []).length ? nodo.documentos.map(d => `<p class="text-sm">📄 ${d}</p>`).join('')
            : '<p class="text-sm text-slate-400">Sin documentos cargados. Integración documental pendiente.</p>';
          break;
        case 5:
          cont.innerHTML = (nodo.comentarios || []).length ? nodo.comentarios.map(c => `<p class="text-sm p-2 bg-slate-50 rounded mb-1">${c}</p>`).join('')
            : '<p class="text-sm text-slate-400">Sin comentarios. Agregue notas en la integración backend.</p>';
          break;
        case 6:
          cont.innerHTML = (nodo.historial || []).length ? (nodo.historial || []).map(h =>
            `<p class="text-xs p-2 border-b"><strong>${fwFmtFecha(h.fecha?.slice(0, 10))}</strong> — ${h.accion} (${h.usuario})</p>`
          ).join('') : '<p class="text-sm text-slate-400">Sin historial de cambios</p>';
          break;
      }
    };

    renderTab(0);
    tabsNav.querySelectorAll('.detalle-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        tabsNav.querySelectorAll('.detalle-tab').forEach(t => t.classList.remove('activo'));
        tab.classList.add('activo');
        renderTab(parseInt(tab.dataset.tab));
      });
    });

    toggleModal('modal-detalle', true);
  }

  /* ══════════════════════════════════════
     TIEMPO REAL SIMULADO
     ══════════════════════════════════════ */
  function simularTiempoReal() {
    const btn = document.getElementById('btn-refresh');
    btn.classList.add('refreshing');

    fwRecorrerArbol(App.datos.objetivos, n => {
      if (n.tipo === 'tarea' && n.estado !== 'negro' && n.progreso < 100) {
        const delta = Math.floor(Math.random() * 8) - 2;
        n.progreso = Math.max(0, Math.min(100, n.progreso + delta));
        if (n.progreso >= 100) { n.progreso = 100; n.estado = 'azul'; }
        else n.estado = fwCalcularEstado(n);
        if (Math.random() > 0.7) {
          n.presupuestoEjecutado += Math.floor(Math.random() * 20000);
        }
      }
    });

    fwRecalcularProgreso(App.datos.objetivos);
    fwGuardarDatos(App.datos);
    renderKPIs();
    renderVista();
    renderArbol();
    actualizarRefreshLabel();

    setTimeout(() => btn.classList.remove('refreshing'), 800);
  }

  function actualizarRefreshLabel() {
    const d = new Date(App.datos.ultimoRefresh || Date.now());
    document.getElementById('ultimo-refresh').textContent =
      d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  /* ══════════════════════════════════════
     IA ESTRATÉGICA
     ══════════════════════════════════════ */
  function togglePanelIA() {
    const panel = document.getElementById('panel-ia-contenido');
    const chevron = document.getElementById('ia-chevron');
    panel.classList.toggle('hidden');
    chevron.setAttribute('data-lucide', panel.classList.contains('hidden') ? 'chevron-up' : 'chevron-down');
    lucide.createIcons();
  }

  function analizarIA() {
    const recs = fwGenerarRecomendacionesIA(App.datos);
    const cont = document.getElementById('ia-recomendaciones');
    cont.innerHTML = recs.map(r => `
      <div class="ia-rec ${r.prioridad}">
        <p class="font-semibold text-sm">${r.titulo}</p>
        <p class="text-xs mt-1 text-slate-600">${r.texto}</p>
      </div>
    `).join('');
  }

  /* ══════════════════════════════════════
     UTILIDADES
     ══════════════════════════════════════ */
  function toggleModoCalor() {
    App.modoCalor = !App.modoCalor;
    document.getElementById('btn-modo-calor').classList.toggle('bg-sky', App.modoCalor);
    document.getElementById('btn-modo-calor').classList.toggle('text-white', App.modoCalor);
    if (App.vistaActiva === 'timeline') renderVista();
    else { App.vistaActiva = 'timeline'; renderTabs(); renderVista(); }
  }

  function toggleModal(id, show) {
    document.getElementById(id).classList.toggle('hidden', !show);
  }

  function exportarCSV() {
    const elementos = obtenerElementosFiltrados();
    const headers = ['ID', 'Tipo', 'Nombre', 'Responsable', 'Área', 'Inicio', 'Fin', 'Progreso', 'Estado', 'Presupuesto', 'Ejecutado'];
    const rows = elementos.map(e => [
      e.id, e.tipo, `"${e.nombre}"`, fwNombreResponsable(e.responsable), e.area,
      e.fechaInicio, e.fechaFin, e.progreso, e.estado, e.presupuesto, e.presupuestoEjecutado
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    descargarArchivo('flight-watch-export.csv', csv, 'text/csv');
  }

  function exportarPDF() {
    window.print();
  }

  function descargarArchivo(nombre, contenido, tipo) {
    const blob = new Blob([contenido], { type: tipo });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    a.click();
    URL.revokeObjectURL(url);
  }

  return { init, App, setVista: v => { App.vistaActiva = v; } };
})();

const FlightWatchModule = {
  route: 'flight-watch',

  isFlightWatchRoute(r) {
    return r === 'flight-watch' || (r && r.startsWith('flight-watch-'));
  },

  _subId(r) {
    return r === 'flight-watch' ? 'timeline' : r.replace('flight-watch-', '');
  },

  _shell() {
    const emp = window.ERPData?.empresa || {};
    const ubicacion = emp.direccion || `${emp.ciudad || 'Culiacán'}, ${emp.estado || 'Sinaloa'}`;
    return `
    <div id="fw-module-root" class="fw-module animate-fade-in">
      <div class="fw-module-header">
        <div class="fw-module-header-info">
          <h1>🛰️ Flight Watch – Mapa Estratégico de Ejecución</h1>
          <p>Centro de Comando Estratégico · ${emp.nombre || 'ERP'} · ERP V32 · ${ubicacion}</p>
        </div>
        <div class="fw-module-header-actions">
          <select id="selector-periodo" class="fw-select"></select>
          <button id="btn-refresh" class="fw-btn fw-btn-primary">
            <i data-lucide="refresh-cw" class="w-4 h-4"></i> Actualizar en tiempo real
          </button>
          <span class="fw-refresh-label">Último refresh: <strong id="ultimo-refresh">—</strong></span>
        </div>
      </div>
      <div class="fw-layout">
        <aside class="fw-tree-sidebar">
          <p class="fw-tree-title">Árbol Estratégico</p>
          <input id="busqueda-arbol" type="search" placeholder="Buscar elemento…" class="fw-search" />
          <div id="filtros-rapidos" class="fw-filtros-rapidos"></div>
          <div id="arbol-jerarquico" class="fw-arbol"></div>
        </aside>
        <div class="fw-main">
          <section id="panel-kpis" class="fw-kpi-grid"></section>
          <section class="fw-filters-bar">
            <span class="fw-filters-label">Filtros:</span>
            <select id="filtro-area" class="filtro-select"></select>
            <select id="filtro-responsable" class="filtro-select"></select>
            <select id="filtro-estado" class="filtro-select"></select>
            <select id="filtro-riesgo" class="filtro-select"></select>
            <select id="filtro-objetivo" class="filtro-select"></select>
            <button id="btn-limpiar-filtros" class="fw-link-btn">Limpiar filtros</button>
            <div class="fw-filters-actions">
              <button id="btn-modo-calor" class="btn-secundario"><i data-lucide="flame" class="w-3 h-3"></i> Modo Calor</button>
              <button id="btn-export-csv" class="btn-secundario"><i data-lucide="download" class="w-3 h-3"></i> CSV</button>
              <button id="btn-export-pdf" class="btn-secundario"><i data-lucide="file-text" class="w-3 h-3"></i> PDF</button>
            </div>
          </section>
          <nav id="tabs-vista" class="fw-tabs"></nav>
          <div id="contenido-vista" class="fw-vista"></div>
        </div>
      </div>
      <div id="modal-detalle" class="modal-overlay hidden">
        <div class="modal-card modal-detalle-card">
          <div class="flex items-start justify-between mb-4">
            <div>
              <span id="detalle-tipo" class="text-xs font-semibold text-sky uppercase"></span>
              <h3 id="detalle-nombre" class="text-xl font-bold text-navy mt-1"></h3>
              <p id="detalle-responsable" class="text-sm text-slate-500"></p>
            </div>
            <button id="modal-detalle-cerrar" class="p-2 hover:bg-slate-100 rounded-lg"><i data-lucide="x" class="w-5 h-5"></i></button>
          </div>
          <nav id="detalle-tabs" class="flex gap-1 border-b border-slate-200 mb-4"></nav>
          <div id="detalle-contenido" class="max-h-96 overflow-y-auto"></div>
        </div>
      </div>
      <div id="tooltip-gantt" class="tooltip-card hidden"></div>
      <div id="panel-ia" class="fw-ia-panel">
        <button id="btn-ia-toggle" class="fw-ia-toggle">
          <i data-lucide="sparkles" class="w-5 h-5"></i> Asistente IA Estratégica
          <i data-lucide="chevron-up" class="w-4 h-4 ml-auto" id="ia-chevron"></i>
        </button>
        <div id="panel-ia-contenido" class="hidden fw-ia-body">
          <button id="btn-analizar-ia" class="fw-btn fw-btn-primary w-full mb-3">Analizar ahora</button>
          <div id="ia-recomendaciones" class="space-y-2 text-sm"></div>
        </div>
      </div>
    </div>`;
  },

  render(route) {
    const area = document.getElementById('content-area');
    if (!area) return;
    this.route = route || 'flight-watch';
    const vista = this._subId(route);
    const vistasValidas = ['timeline', 'roadmap', 'calor', 'riesgos', 'kpis', 'presupuesto', 'comando'];
    FlightWatchModuleInternal.setVista(vistasValidas.includes(vista) ? vista : 'timeline');
    area.innerHTML = this._shell();
    FlightWatchModuleInternal.init();
    if (window.lucide) lucide.createIcons();
  }
};

window.FlightWatchModule = FlightWatchModule;