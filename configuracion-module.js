/**
 * CONFIGURACIÓN MODULE V34 — Data Core · RESET · Carga JSON · Comité Ejecutivo IA
 */
const ConfiguracionModule = {
  route: 'configuracion', subRoute: 'dashboard', activeScope: 'user', _chartInst: {},

  _subId(r) { return r === 'configuracion' ? 'dashboard' : r.replace('configuracion-', ''); },
  isConfiguracionRoute(r) { return r === 'configuracion' || (r && r.startsWith('configuracion-')); },

  render(route) {
    ConfiguracionData.init();
    this.route = route || 'configuracion';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="cfg-module">
      <aside class="cfg-sidebar">${this._nav()}</aside>
      <div class="cfg-main" id="cfg-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    ConfiguracionData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="cfg-sidebar-header"><h2>⚙️ Configuración UI/UX</h2><p>${ConfiguracionData.data.meta.empresa} · V34</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="cfg-nav-group"><div class="cfg-nav-title">${gr}</div>
        ${items.map(s => `<a href="#configuracion${s.id === 'dashboard' ? '' : '-' + s.id}" class="cfg-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _scopeBar() {
    return `<div class="cfg-scope-bar">${ConfiguracionData.getScopeLayers().map(s =>
      `<button class="cfg-scope-btn ${this.activeScope === s.id ? 'active' : ''}" data-scope="${s.id}" ${!s.canEdit ? 'title="Solo lectura"' : ''}>${s.label}</button>`
    ).join('')}</div><p style="font-size:11px;color:var(--text-tertiary);margin-bottom:12px">Prioridad: Usuario › Rol › Empresa › Sistema · Scope activo: <strong>${this.activeScope}</strong></p>`;
  },

  _roleBar() {
    const u = ConfiguracionData.CURRENT_USER;
    return `<div class="cfg-role-bar"><span>Rol:</span><select id="cfg-rol">${Object.entries(ConfiguracionData.ROLES).map(([k, v]) =>
      `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--text-tertiary)">${u.nombre}</span></div>`;
  },

  _header(t, d, a = '') {
    return `<div class="cfg-header"><div><h1>${t}</h1><p>${d}</p></div><div class="cfg-actions">${a}</div></div>`;
  },

  _kpis(c) {
    return `<div class="cfg-kpi-grid">${c.map(k => `<div class="cfg-kpi"><div class="cfg-kpi-label">${k.label}</div><div class="cfg-kpi-value">${k.value}</div></div>`).join('')}</div>`;
  },

  _field(key, label, type, cfg, opts) {
    const v = cfg[key];
    if (type === 'select') {
      return `<div class="cfg-field" data-key="${key}"><label>${label}</label><select class="cfg-input" data-key="${key}">
        ${opts.map(o => `<option value="${o.v}" ${v === o.v ? 'selected' : ''}>${o.l}</option>`).join('')}</select></div>`;
    }
    if (type === 'toggle') {
      return `<div class="cfg-field cfg-toggle" data-key="${key}"><input type="checkbox" class="cfg-input" data-key="${key}" data-type="toggle" ${v ? 'checked' : ''}><label>${label}</label></div>`;
    }
    if (type === 'color') {
      return `<div class="cfg-field" data-key="${key}"><label>${label}</label><input type="color" class="cfg-input" data-key="${key}" value="${v || '#007AFF'}"></div>`;
    }
    return `<div class="cfg-field" data-key="${key}"><label>${label}</label><input type="${type}" class="cfg-input" data-key="${key}" value="${v ?? ''}"></div>`;
  },

  _panel() {
    const p = this.subRoute, cfg = ConfiguracionData.getEffective(), k = ConfiguracionData.getKpis();
    const panels = {
      dashboard: () => this._dashboard(k, cfg),
      theme: () => this._theme(cfg),
      layout: () => this._layout(cfg),
      typography: () => this._typography(cfg),
      dashboard_style: () => this._dashboardStyle(cfg),
      navigation: () => this._navigation(cfg),
      components: () => this._components(cfg),
      responsive: () => this._responsive(cfg),
      notifications: () => this._notifications(cfg),
      personalization: () => this._personalization(cfg),
      accessibility: () => this._accessibility(cfg),
      performance: () => this._performance(cfg),
      branding: () => this._branding(cfg),
      preview: () => this._preview(cfg),
      bitacora: () => this._bitacora(),
      reset: () => this._reset()
    };
    return (panels[p] || panels.dashboard)();
  },

  _dashboard(k, cfg) {
    const core = window.DataCore?.get?.() || window.ERPData || {};
    const erpFuente = core.meta?.fuente || 'local';
    const erpVersion = core.meta?.version || '34.0.0';
    const calc = core.calculados || {};
    const aiPanel = window.AIExecutive?.renderPanelHTML?.() || '';
    return `${this._roleBar()}${this._header('Configuración ERP V34', 'Data Core · Motor de Cálculos · Comité Ejecutivo Virtual',
      `<button class="cfg-btn cfg-btn-json" data-act="subir-json" title="Cargar JSON maestro">
         <i data-lucide="file-json"></i> Cargar JSON
       </button>
       <button class="cfg-btn cfg-btn-reset" data-act="reset-total" title="Borrar toda la información del ERP">
         <i data-lucide="trash-2"></i> RESET
       </button>
       <button class="cfg-btn cfg-btn-primary" data-act="aplicar">↻ Aplicar Ahora</button>
       <button class="cfg-btn" data-act="export-core">Exportar Data Core</button>`)}

      <div class="cfg-card cfg-card-json">
        <div class="cfg-card-head">📂 Data Core — Fuente Única de Verdad (JSON Maestro)</div>
        <div class="cfg-card-body">
          <p style="font-size:13px;line-height:1.7;margin:0 0 16px">
            Fuente activa: <strong>${erpFuente}</strong> · Versión: <strong>${erpVersion}</strong><br>
            Un archivo <code>.erpdata.json</code> (generado con <code>xlsx_to_erpdata.py</code> desde Maestro Escuela v10) actualiza <strong>todo el ERP</strong>.
            Excel directo en navegador solo aplica a maestros legacy v3.1. El <strong>Motor de Cálculos</strong> recalcula KPIs, semáforos y riesgos tras cada carga.
          </p>
          <div class="cfg-import-actions">
            <button type="button" class="cfg-btn cfg-btn-json cfg-btn-json-lg" data-act="subir-json">
              <i data-lucide="upload"></i> Subir JSON Maestro
            </button>
            <button type="button" class="cfg-btn cfg-btn-excel cfg-btn-json-lg" data-act="subir-excel">
              <i data-lucide="file-spreadsheet"></i> Subir Excel Maestro
            </button>
          </div>
          <input type="file" id="cfg-json-input" accept=".json,application/json" class="cfg-json-input-hidden" aria-hidden="true">
          <input type="file" id="cfg-excel-input" accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" class="cfg-json-input-hidden" aria-hidden="true">
        </div>
      </div>

      <div class="cfg-card cfg-card-reset">
        <div class="cfg-card-head">🗑️ RESET — Borrar Toda la Información del ERP</div>
        <div class="cfg-card-body">
          <p style="font-size:13px;line-height:1.7;margin:0 0 16px;color:var(--text-secondary)">
            Elimina <strong>todos</strong> los datos guardados: Data Core, módulos, Flight Watch, configuración UI y cachés.
            Esta acción es irreversible. Se restaurarán las semillas mínimas del sistema.
          </p>
          <button type="button" class="cfg-btn cfg-btn-reset cfg-btn-reset-lg" data-act="reset-total">
            <i data-lucide="alert-triangle"></i> RESET
          </button>
        </div>
      </div>

      <div class="cfg-card">
        <div class="cfg-card-head">⚡ Motor de Cálculos Centralizado</div>
        <div class="cfg-card-body">
          ${this._kpis([
            { label: 'KPIs en Meta', value: `${calc.kpis?.enMeta ?? '—'}/${calc.kpis?.total ?? '—'}` },
            { label: 'Margen', value: calc.kpis?.resumen?.margen != null ? calc.kpis.resumen.margen + '%' : '—' },
            { label: 'Semáforo Financiero', value: calc.semaforos?.financiero || '—' },
            { label: 'Semáforo Estratégico', value: calc.semaforos?.estrategico || '—' },
            { label: 'Riesgos Críticos', value: calc.riesgos?.criticos ?? 0 },
            { label: 'Último Cálculo', value: calc.timestamp ? new Date(calc.timestamp).toLocaleTimeString('es-MX') : '—' }
          ])}
        </div>
      </div>

      <div class="cfg-card">
        <div class="cfg-card-head">🧠 Comité Ejecutivo Virtual (Grok)</div>
        <div class="cfg-card-body" id="ai-exec-container">${aiPanel}</div>
      </div>
      ${this._kpis([
        { label: 'Preset Activo', value: cfg.theme_preset },
        { label: 'Modo Tema', value: cfg.theme_mode },
        { label: 'Densidad', value: cfg.content_density },
        { label: 'Cambios Mes', value: k.cambios_mes || 0 },
        { label: 'Snapshots', value: k.snapshots || 0 },
        { label: 'Accesibilidad', value: k.accesibilidad_activa ? 'Activa' : 'Off' }
      ])}
      <div class="cfg-card"><div class="cfg-card-head">Presets Rápidos</div><div class="cfg-card-body"><div class="cfg-preset-grid">
        ${['corporate', 'minimal', 'industrial'].map(pr => `<div class="cfg-preset-card ${cfg.theme_preset === pr ? 'active' : ''}" data-preset="${pr}">
          <strong>${pr.charAt(0).toUpperCase() + pr.slice(1)}</strong>
          <div class="cfg-preset-swatch" style="background:linear-gradient(90deg,${ConfiguracionData.PRESETS[pr].primary_color},${ConfiguracionData.PRESETS[pr].accent_color})"></div>
          <button class="cfg-btn cfg-btn-sm" data-act="preset" data-preset="${pr}">Aplicar</button></div>`).join('')}
      </div></div></div>
      ${window.NegocioSync ? (() => { const r = NegocioSync.getResumen(); return `<div class="cfg-card"><div class="cfg-card-head">📋 Perfil de Negocio (negocio-perfil.js)</div><div class="cfg-card-body" style="font-size:13px;line-height:1.7">
        <p><strong>${r.nombre}</strong> · ${r.razon_social}<br>RFC ${r.rfc} · ${r.ubicacion}<br>Giro: ${r.giro} · ${r.periodo}</p>
        <p style="margin-top:10px;color:var(--text-secondary)">Para cambiar de negocio, edite <code>negocio-perfil.js</code> y recargue. Si persisten datos viejos, active <code>migracion.limpiar_localStorage: true</code> una vez.</p>
        <button class="cfg-btn cfg-btn-sm" data-act="reaplicar-negocio" style="margin-top:8px">↻ Reaplicar perfil ahora</button>
      </div></div>`; })() : ''}
      <div class="cfg-card"><div class="cfg-card-head">Configuración Efectiva (resumen)</div><div class="cfg-card-body cfg-table-wrap"><table class="cfg-table"><tbody>
        ${Object.entries(cfg).slice(0, 16).map(([key, val]) => `<tr><td><strong>${key}</strong></td><td>${Array.isArray(val) ? val.join(', ') : val}</td></tr>`).join('')}
      </tbody></table></div></div>`;
  },

  _theme(cfg) {
    return `${this._roleBar()}${this._scopeBar()}${this._header('Tema y Colores', 'theme_mode · colores · contraste · presets')}
      <div class="cfg-card"><div class="cfg-card-body cfg-form-grid">
        ${this._field('theme_mode', 'Modo de Tema', 'select', cfg, [{ v: 'light', l: 'Claro' }, { v: 'dark', l: 'Oscuro' }, { v: 'auto', l: 'Automático' }])}
        ${this._field('theme_preset', 'Preset', 'select', cfg, [{ v: 'corporate', l: 'Corporate' }, { v: 'minimal', l: 'Minimal' }, { v: 'industrial', l: 'Industrial' }, { v: 'custom', l: 'Custom' }])}
        ${this._field('primary_color', 'Color Primario', 'color', cfg)}
        ${this._field('secondary_color', 'Color Secundario', 'color', cfg)}
        ${this._field('accent_color', 'Color Acento', 'color', cfg)}
        ${this._field('contrast_mode', 'Contraste', 'select', cfg, [{ v: 'normal', l: 'Normal' }, { v: 'high_contrast', l: 'Alto Contraste' }])}
      </div></div>`;
  },

  _layout(cfg) {
    return `${this._roleBar()}${this._scopeBar()}${this._header('Layout y Menú', 'menu_type · sidebar · densidad · dashboard layout')}
      <div class="cfg-card"><div class="cfg-card-body cfg-form-grid">
        ${this._field('menu_type', 'Tipo de Menú', 'select', cfg, [{ v: 'sidebar_fixed', l: 'Sidebar Fijo' }, { v: 'sidebar_collapsible', l: 'Sidebar Colapsable' }, { v: 'top_menu', l: 'Menú Superior' }, { v: 'hybrid', l: 'Híbrido' }])}
        ${this._field('sidebar_position', 'Posición Sidebar', 'select', cfg, [{ v: 'left', l: 'Izquierda' }, { v: 'right', l: 'Derecha' }])}
        ${this._field('content_density', 'Densidad Contenido', 'select', cfg, [{ v: 'compact', l: 'Compacto' }, { v: 'normal', l: 'Normal' }, { v: 'spacious', l: 'Espacioso' }])}
        ${this._field('dashboard_layout', 'Layout Dashboard', 'select', cfg, [{ v: 'grid', l: 'Grid' }, { v: 'cards', l: 'Cards' }, { v: 'modular', l: 'Modular' }])}
        ${this._field('widget_resizable', 'Widgets Redimensionables', 'toggle', cfg)}
      </div></div>`;
  },

  _typography(cfg) {
    return `${this._roleBar()}${this._scopeBar()}${this._header('Tipografía', 'font_family · tamaño · espaciado · idioma')}
      <div class="cfg-card"><div class="cfg-card-body cfg-form-grid">
        ${this._field('font_family', 'Familia Tipográfica', 'select', cfg, [{ v: 'system', l: 'Sistema' }, { v: 'inter', l: 'Inter' }, { v: 'roboto', l: 'Roboto' }, { v: 'open_sans', l: 'Open Sans' }])}
        ${this._field('font_size_base', 'Tamaño Base', 'select', cfg, [{ v: 'small', l: 'Pequeño' }, { v: 'medium', l: 'Mediano' }, { v: 'large', l: 'Grande' }])}
        ${this._field('line_spacing', 'Interlineado', 'select', cfg, [{ v: 'compact', l: 'Compacto' }, { v: 'normal', l: 'Normal' }, { v: 'wide', l: 'Amplio' }])}
        ${this._field('language_ui', 'Idioma UI', 'select', cfg, [{ v: 'es', l: 'Español' }, { v: 'en', l: 'English' }])}
        ${this._field('auto_bold_titles', 'Títulos en Negrita', 'toggle', cfg)}
        ${this._field('reading_mode', 'Modo Lectura', 'toggle', cfg)}
      </div></div>`;
  },

  _dashboardStyle(cfg) {
    return `${this._roleBar()}${this._scopeBar()}${this._header('Estilo Dashboard', 'gráficas · KPI cards · animaciones')}
      <div class="cfg-card"><div class="cfg-card-body cfg-form-grid">
        ${this._field('default_chart_type', 'Gráfica Default', 'select', cfg, [{ v: 'bar', l: 'Barras' }, { v: 'line', l: 'Líneas' }, { v: 'pie', l: 'Pastel' }, { v: 'KPI_cards', l: 'KPI Cards' }])}
        ${this._field('kpi_card_style', 'Estilo KPI', 'select', cfg, [{ v: 'minimal', l: 'Minimal' }, { v: 'executive', l: 'Executive' }, { v: 'detailed', l: 'Detailed' }])}
        ${this._field('widget_density', 'Densidad Widgets', 'select', cfg, [{ v: 'low', l: 'Baja' }, { v: 'medium', l: 'Media' }, { v: 'high', l: 'Alta' }])}
        ${this._field('enable_animations', 'Animaciones', 'toggle', cfg)}
        ${this._field('realtime_refresh', 'Refresh Tiempo Real', 'toggle', cfg)}
      </div></div>`;
  },

  _navigation(cfg) {
    return `${this._roleBar()}${this._scopeBar()}${this._header('Navegación', 'búsqueda · breadcrumbs · favoritos · historial')}
      <div class="cfg-card"><div class="cfg-card-body cfg-form-grid">
        ${this._field('global_search_enabled', 'Búsqueda Global', 'toggle', cfg)}
        ${this._field('breadcrumbs_enabled', 'Breadcrumbs', 'toggle', cfg)}
        ${this._field('favorites_enabled', 'Favoritos', 'toggle', cfg)}
        ${this._field('quick_access_toolbar', 'Barra Acceso Rápido', 'toggle', cfg)}
        ${this._field('menu_auto_collapse', 'Auto-colapsar Menú', 'toggle', cfg)}
        ${this._field('navigation_history', 'Historial Navegación', 'toggle', cfg)}
      </div></div>`;
  },

  _components(cfg) {
    return `${this._roleBar()}${this._scopeBar()}${this._header('Componentes UI', 'botones · cards · tablas · formularios')}
      <div class="cfg-card"><div class="cfg-card-body cfg-form-grid">
        ${this._field('button_style', 'Estilo Botones', 'select', cfg, [{ v: 'rounded', l: 'Redondeado' }, { v: 'square', l: 'Cuadrado' }, { v: 'neumorphism', l: 'Neumorphism' }])}
        ${this._field('card_style', 'Estilo Cards', 'select', cfg, [{ v: 'flat', l: 'Flat' }, { v: 'shadow', l: 'Shadow' }, { v: 'elevated', l: 'Elevated' }])}
        ${this._field('table_style', 'Estilo Tablas', 'select', cfg, [{ v: 'compact', l: 'Compact' }, { v: 'zebra', l: 'Zebra' }, { v: 'minimal', l: 'Minimal' }])}
        ${this._field('form_style', 'Estilo Formularios', 'select', cfg, [{ v: 'inline', l: 'Inline' }, { v: 'modal', l: 'Modal' }, { v: 'full_page', l: 'Página Completa' }])}
        ${this._field('border_radius', 'Border Radius (px)', 'number', cfg)}
        ${this._field('shadow_intensity', 'Intensidad Sombra', 'select', cfg, [{ v: 'low', l: 'Baja' }, { v: 'medium', l: 'Media' }, { v: 'high', l: 'Alta' }])}
      </div></div>`;
  },

  _responsive(cfg) {
    return `${this._roleBar()}${this._scopeBar()}${this._header('Responsive', 'modo responsive · dashboard adaptativo')}
      <div class="cfg-card"><div class="cfg-card-body cfg-form-grid">
        ${this._field('responsive_mode', 'Modo Responsive', 'select', cfg, [{ v: 'auto', l: 'Automático' }, { v: 'desktop', l: 'Desktop' }, { v: 'tablet', l: 'Tablet' }, { v: 'mobile', l: 'Mobile' }])}
        ${this._field('auto_rearrange_dashboard', 'Reordenar Dashboard', 'toggle', cfg)}
        ${this._field('hide_modules_mobile', 'Ocultar Módulos Mobile', 'toggle', cfg)}
        ${this._field('adaptive_layout', 'Layout Adaptativo', 'toggle', cfg)}
      </div></div>`;
  },

  _notifications(cfg) {
    return `${this._roleBar()}${this._scopeBar()}${this._header('Notificaciones UI', 'toast · banner · duración · sonido')}
      <div class="cfg-card"><div class="cfg-card-body cfg-form-grid">
        ${this._field('notification_type', 'Tipo', 'select', cfg, [{ v: 'toast', l: 'Toast' }, { v: 'banner', l: 'Banner' }, { v: 'modal', l: 'Modal' }])}
        ${this._field('notification_duration', 'Duración (seg)', 'number', cfg)}
        ${this._field('sound_enabled', 'Sonido', 'toggle', cfg)}
        ${this._field('animation_enabled', 'Animación', 'toggle', cfg)}
      </div></div>`;
  },

  _personalization(cfg) {
    return `${this._roleBar()}${this._scopeBar()}${this._header('Personalización Usuario', 'home screen · widgets favoritos · override')}
      <div class="cfg-card"><div class="cfg-card-body cfg-form-grid">
        ${this._field('user_theme_override', 'Override Tema Usuario', 'toggle', cfg)}
        ${this._field('user_dashboard_customization', 'Custom Dashboard', 'toggle', cfg)}
        ${this._field('default_home_screen', 'Pantalla Inicio', 'select', cfg, [{ v: 'dashboard', l: 'Dashboard' }, { v: 'finanzas', l: 'Finanzas' }, { v: 'okrs', l: 'OKRs' }])}
      </div></div>
      <div class="cfg-card"><div class="cfg-card-head">Snapshots</div><div class="cfg-card-body">
        <button class="cfg-btn cfg-btn-primary" data-act="snapshot">Crear Snapshot</button>
        ${(ConfiguracionData.data.snapshots || []).slice(0, 5).map(s => `<div style="margin-top:8px;font-size:12px">${s.label} <button class="cfg-btn cfg-btn-sm" data-act="restore" data-id="${s.id}">Restaurar</button></div>`).join('') || '<p style="font-size:12px;color:var(--text-tertiary)">Sin snapshots</p>'}
      </div></div>`;
  },

  _accessibility(cfg) {
    return `${this._roleBar()}${this._scopeBar()}${this._header('Accesibilidad', 'contraste · texto grande · daltonismo · teclado')}
      <div class="cfg-card"><div class="cfg-card-body cfg-form-grid">
        ${this._field('high_contrast_mode', 'Alto Contraste', 'toggle', cfg)}
        ${this._field('large_text_mode', 'Texto Grande', 'toggle', cfg)}
        ${this._field('reduce_animations', 'Reducir Animaciones', 'toggle', cfg)}
        ${this._field('screen_reader_support', 'Screen Reader', 'toggle', cfg)}
        ${this._field('keyboard_navigation', 'Navegación Teclado', 'toggle', cfg)}
        ${this._field('color_blind_mode', 'Modo Daltonismo', 'select', cfg, [{ v: 'none', l: 'Ninguno' }, { v: 'protanopia', l: 'Protanopia' }, { v: 'deuteranopia', l: 'Deuteranopia' }, { v: 'tritanopia', l: 'Tritanopia' }])}
      </div></div>`;
  },

  _performance(cfg) {
    return `${this._roleBar()}${this._scopeBar()}${this._header('Rendimiento UI', 'modo bajo rendimiento · lazy load · charts optimizados')}
      <div class="cfg-card"><div class="cfg-card-body cfg-form-grid">
        ${this._field('low_performance_mode', 'Modo Bajo Rendimiento', 'toggle', cfg)}
        ${this._field('lazy_load_widgets', 'Lazy Load Widgets', 'toggle', cfg)}
        ${this._field('disable_animations', 'Desactivar Animaciones', 'toggle', cfg)}
        ${this._field('optimized_charts', 'Charts Optimizados', 'toggle', cfg)}
      </div></div>`;
  },

  _branding(cfg) {
    return `${this._roleBar()}${this._scopeBar()}${this._header('Branding', 'logos · colores marca · watermark')}
      <div class="cfg-card"><div class="cfg-card-body cfg-form-grid">
        ${this._field('company_logo_light', 'Logo Claro (ruta)', 'text', cfg)}
        ${this._field('company_logo_dark', 'Logo Oscuro (ruta)', 'text', cfg)}
        ${this._field('brand_primary_color', 'Color Marca', 'color', cfg)}
        ${this._field('brand_background', 'Fondo Marca', 'color', cfg)}
        ${this._field('watermark_enabled', 'Watermark', 'toggle', cfg)}
      </div></div>`;
  },

  _preview(cfg) {
    return `${this._roleBar()}${this._header('Vista Previa en Vivo', 'Los cambios se aplican al editar — esta vista muestra el resultado')}
      <div class="cfg-preview-box">
        <h2 style="color:var(--primary)">Título de Ejemplo — ${cfg.theme_preset}</h2>
        <p style="margin:12px 0">Texto de cuerpo con densidad <strong>${cfg.content_density}</strong> y fuente <strong>${cfg.font_family}</strong>.</p>
        <div class="cfg-preview-kpi">KPI Ejecutivo — 87.5%</div>
        <button class="cfg-btn cfg-btn-primary" style="margin-top:12px">Botón Primario</button>
        <button class="cfg-btn" style="margin-top:12px;margin-left:8px">Botón Secundario</button>
      </div>`;
  },

  _bitacora() {
    const rows = ConfiguracionData.data.bitacora.slice(0, 50);
    return `${this._roleBar()}${this._header('Trazabilidad de Cambios', 'Auditoría de modificaciones UI/UX')}
      <div class="cfg-card"><div class="cfg-table-wrap"><table class="cfg-table"><thead><tr>
        <th>Fecha</th><th>Usuario</th><th>Scope</th><th>Acción</th><th>Detalle</th>
      </tr></thead><tbody>${rows.map(r => `<tr><td>${(r.created_at || '').slice(0, 16).replace('T', ' ')}</td><td>${r.usuario}</td>
        <td>${r.scope || '—'}</td><td>${r.accion}</td><td>${r.detalle}</td></tr>`).join('')}</tbody></table></div></div>`;
  },

  _reset() {
    return `${this._roleBar()}${this._header('Reset y Valores por Defecto', 'Restaurar configuración por scope — reversible',
      `<button class="cfg-btn cfg-btn-primary" data-act="reset" data-scope="user">Reset Usuario</button>
       <button class="cfg-btn" data-act="reset" data-scope="role">Reset Rol</button>
       <button class="cfg-btn" data-act="reset" data-scope="company">Reset Empresa</button>
       <button class="cfg-btn" data-act="reset" data-scope="system">Reset Sistema</button>`)}
      <div class="cfg-card"><div class="cfg-card-body"><p style="font-size:13px;line-height:1.6">
        El reset afecta únicamente el scope seleccionado. La configuración efectiva se recalcula con prioridad:
        <strong>Usuario › Rol › Empresa › Sistema Global</strong>. Los cambios de UI/UX no afectan la lógica de negocio del ERP.
      </p></div></div>`;
  },

  _bind(area) {
    area.querySelectorAll('.cfg-nav-item').forEach(a => a.addEventListener('click', e => { e.preventDefault(); Router.navigate('configuracion' + (a.dataset.sub === 'dashboard' ? '' : '-' + a.dataset.sub)); }));
    area.querySelectorAll('[data-scope]').forEach(b => b.addEventListener('click', () => { this.activeScope = b.dataset.scope; this._refresh(); }));
    area.querySelector('#cfg-rol')?.addEventListener('change', e => { ConfiguracionData.CURRENT_USER.rol = e.target.value; this._refresh(); });

    area.querySelectorAll('.cfg-input').forEach(inp => {
      const apply = () => {
        const key = inp.dataset.key, type = inp.dataset.type;
        let val = type === 'toggle' ? inp.checked : (inp.type === 'number' ? parseInt(inp.value, 10) : inp.value);
        ConfiguracionData.updateSetting(this.activeScope, key, val);
        UiApplier.onConfigChange();
        Notifications?.toast?.(`Actualizado: ${key}`);
      };
      inp.addEventListener('change', apply);
      if (inp.type === 'color') inp.addEventListener('input', apply);
    });

    area.querySelectorAll('[data-act]').forEach(btn => btn.addEventListener('click', () => {
      const act = btn.dataset.act;
      if (act === 'aplicar') { UiApplier.onConfigChange(); Notifications?.toast?.('Configuración aplicada'); }
      if (act === 'export') { const ex = ConfiguracionData.exportConfig(); Notifications?.toast?.('Config exportada — ver consola'); console.log(ex); }
      if (act === 'preset') { ConfiguracionData.applyPreset(this.activeScope, btn.dataset.preset); UiApplier.onConfigChange(); this._refresh(); }
      if (act === 'reset') { if (confirm('¿Resetear scope ' + btn.dataset.scope + '?')) { ConfiguracionData.resetScope(btn.dataset.scope); UiApplier.onConfigChange(); this._refresh(); } }
      if (act === 'snapshot') { ConfiguracionData.createSnapshot(); Notifications?.toast?.('Snapshot creado'); this._refresh(); }
      if (act === 'restore') { ConfiguracionData.restoreSnapshot(btn.dataset.id); UiApplier.onConfigChange(); this._refresh(); }
      if (act === 'reaplicar-negocio') { NegocioSync?.reaplicar?.({ recargar: true }); }
      if (act === 'subir-json') { this._subirJSON(); }
      if (act === 'subir-excel') { this._subirExcel(); }
      if (act === 'reset-total') { this._resetTotal(); }
      if (act === 'export-core') {
        const json = window.DataCore?.exportJSON?.() || JSON.stringify(window.ERPData, null, 2);
        console.log(json);
        Notifications?.toast?.('Data Core exportado — ver consola (F12)');
      }
      if (act === 'restaurar-erp') {
        if (confirm('¿Restaurar datos ERP por defecto? Se eliminará el JSON guardado en localStorage.')) {
          restaurarDatosERPDefecto?.().then(() => this._refresh()).catch(e => Notifications?.toast?.('Error: ' + e.message));
        }
      }
    }));

    const aiContainer = area.querySelector('#ai-exec-container');
    if (aiContainer && window.AIExecutive?.bindPanel) AIExecutive.bindPanel(aiContainer);

    area.querySelector('#cfg-json-input')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const texto = await file.text();
        if (window.DataCore?.loadFromJSON) {
          await DataCore.loadFromJSON(texto);
        } else {
          await cargarDatosDesdeJSON(texto);
        }
        ConfiguracionData.logChange?.('data-core', 'Carga JSON Maestro', `Archivo: ${file.name}`);
        this._refresh();
      } catch (err) {
        Notifications?.toast?.('Error al leer JSON: ' + (err.message || err));
      }
      e.target.value = '';
    });

    area.querySelector('#cfg-excel-input')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        if (typeof cargarDatosDesdeExcel !== 'function') {
          throw new Error('Importador Excel no disponible — recargue la página');
        }
        await cargarDatosDesdeExcel(file);
        ConfiguracionData.logChange?.('erp-data', 'Carga Excel Maestro', `Archivo: ${file.name}`);
        this._refresh();
      } catch (err) {
        Notifications?.toast?.('Error al importar Excel: ' + (err.message || err));
      }
      e.target.value = '';
    });
  },

  _resetTotal() {
    if (!confirm('¿Estás seguro de que deseas borrar toda la información del ERP?')) return;
    if (!confirm('CONFIRMACIÓN FINAL: Esta acción eliminará TODOS los datos. ¿Continuar?')) return;
    try {
      if (window.DataCore?.resetAll) {
        DataCore.resetAll();
      } else if (typeof restaurarDatosERPDefecto === 'function') {
        restaurarDatosERPDefecto();
      }
      if (window.NegocioSync) NegocioSync.applyDom?.();
      if (typeof refrescarVistasERP === 'function') refrescarVistasERP();
      ConfiguracionData.logChange?.('data-core', 'RESET TOTAL', 'Sistema reiniciado');
      Notifications?.toast?.('RESET completado — ERP reiniciado');
      this._refresh();
    } catch (err) {
      Notifications?.toast?.('Error en RESET: ' + (err.message || err));
    }
  },

  async _subirJSON() {
    try {
      document.getElementById('cfg-json-input')?.click();
    } catch (err) {
      Notifications?.toast?.('Error: ' + (err.message || err));
    }
  },

  async _subirExcel() {
    try {
      if (typeof abrirSelectorExcel === 'function') {
        const { nombre } = await abrirSelectorExcel();
        ConfiguracionData.logChange?.('erp-data', 'Carga Excel Maestro', `Archivo: ${nombre}`);
        this._refresh();
        return;
      }
      document.getElementById('cfg-excel-input')?.click();
    } catch (err) {
      if (err.message !== 'No se seleccionó archivo') {
        Notifications?.toast?.('Error: ' + (err.message || err));
      }
    }
  },

  _refresh() {
    const main = document.getElementById('cfg-main');
    if (main) { main.innerHTML = this._panel(); this._bind(document.getElementById('content-area')); if (window.lucide) lucide.createIcons(); }
  },

  _charts() {
    if (this.subRoute !== 'dashboard' || !window.Chart) return;
    Object.values(this._chartInst).forEach(c => c?.destroy?.());
    this._chartInst = {};
  }
};

window.ConfiguracionModule = ConfiguracionModule;