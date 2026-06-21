/**
 * UI APPLIER V25 — Aplica configuración UI/UX en tiempo real
 * Solo afecta visualización; no modifica lógica de negocio
 */
const UiApplier = {
  _mediaQuery: null,

  init() {
    if (window.ConfiguracionData) ConfiguracionData.init();
    this.apply();
    this._watchAutoTheme();
    window.addEventListener('resize', () => this._applyResponsive());
  },

  getConfig() {
    return ConfiguracionData?.getEffective?.() || ConfiguracionData?.DEFAULTS || {};
  },

  apply() {
    const cfg = this.getConfig();
    const root = document.documentElement;
    const body = document.body;

    this._applyTheme(cfg, root, body);
    this._applyColors(cfg, root);
    this._applyTypography(cfg, root);
    this._applyLayout(cfg, body);
    this._applyComponents(cfg, root, body);
    this._applyAccessibility(cfg, body);
    this._applyPerformance(cfg, body);
    this._applyBranding(cfg);
    this._applyNavigation(cfg, body);
    this._applyResponsive(cfg, body);

    setTimeout(() => window.Charts?.refreshAll?.(), 150);
  },

  _applyTheme(cfg, root, body) {
    let dark = cfg.theme_mode === 'dark';
    if (cfg.theme_mode === 'auto') {
      dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    if (cfg.high_contrast_mode || cfg.contrast_mode === 'high_contrast') dark = false;

    root.classList.toggle('dark-mode', dark);
    body.classList.toggle('dark-mode', dark);

    if (cfg.theme_mode !== 'auto') {
      try { localStorage.setItem('eea-erp-dark-mode', dark ? 'true' : 'false'); } catch {}
    }

    root.dataset.themePreset = cfg.theme_preset || 'corporate';
    body.dataset.readingMode = cfg.reading_mode ? 'true' : 'false';
  },

  _applyColors(cfg, root) {
    root.style.setProperty('--primary', cfg.primary_color || '#007AFF');
    root.style.setProperty('--primary-hover', this._shade(cfg.primary_color, -15));
    root.style.setProperty('--secondary', cfg.secondary_color || '#0A84FF');
    root.style.setProperty('--accent', cfg.accent_color || '#34C759');
    root.style.setProperty('--brand-primary', cfg.brand_primary_color || cfg.primary_color);
    root.style.setProperty('--brand-bg', cfg.brand_background || '#F5F5F7');

    if (cfg.high_contrast_mode || cfg.contrast_mode === 'high_contrast') {
      root.style.setProperty('--text-primary', '#000000');
      root.style.setProperty('--text-secondary', '#1a1a1a');
      root.style.setProperty('--border', '#000000');
      document.body.classList.add('ui-high-contrast');
    } else {
      document.body.classList.remove('ui-high-contrast');
    }

    const cb = cfg.color_blind_mode;
    document.body.classList.toggle('ui-colorblind-protanopia', cb === 'protanopia');
    document.body.classList.toggle('ui-colorblind-deuteranopia', cb === 'deuteranopia');
    document.body.classList.toggle('ui-colorblind-tritanopia', cb === 'tritanopia');
  },

  _applyTypography(cfg, root) {
    const fam = ConfiguracionData.FONT_MAP[cfg.font_family] || ConfiguracionData.FONT_MAP.inter;
    root.style.setProperty('--font-text', fam);
    root.style.setProperty('--font-display', fam);

    const sizes = { small: '12px', medium: '13px', large: '15px' };
    root.style.fontSize = sizes[cfg.font_size_base] || sizes.medium;

    const spacing = { compact: '1.35', normal: '1.5', wide: '1.7' };
    root.style.lineHeight = spacing[cfg.line_spacing] || spacing.normal;

    document.body.classList.toggle('ui-bold-titles', !!cfg.auto_bold_titles);
    document.body.classList.toggle('ui-large-text', !!cfg.large_text_mode);
    document.documentElement.lang = cfg.language_ui === 'en' ? 'en' : 'es-MX';
  },

  _applyLayout(cfg, body) {
    body.dataset.menuType = cfg.menu_type || 'sidebar_fixed';
    body.dataset.sidebarPosition = cfg.sidebar_position || 'left';
    body.dataset.contentDensity = cfg.content_density || 'normal';
    body.dataset.dashboardLayout = cfg.dashboard_layout || 'grid';

    const sidebar = document.getElementById('sidebar');
    const appBody = document.querySelector('.app-body');
    if (sidebar) {
      sidebar.classList.toggle('sidebar-right', cfg.sidebar_position === 'right');
      sidebar.classList.toggle('sidebar-collapsible', cfg.menu_type === 'sidebar_collapsible');
      sidebar.classList.toggle('sidebar-hidden', cfg.menu_type === 'top_menu');
    }
    if (appBody) {
      appBody.classList.toggle('layout-top-menu', cfg.menu_type === 'top_menu');
      appBody.classList.toggle('layout-hybrid', cfg.menu_type === 'hybrid');
      appBody.classList.toggle('density-compact', cfg.content_density === 'compact');
      appBody.classList.toggle('density-spacious', cfg.content_density === 'spacious');
    }
  },

  _applyComponents(cfg, root, body) {
    const radius = (cfg.border_radius ?? 10) + 'px';
    root.style.setProperty('--radius-sm', Math.max(2, cfg.border_radius - 4) + 'px');
    root.style.setProperty('--radius-md', radius);
    root.style.setProperty('--radius-lg', (cfg.border_radius + 4) + 'px');

    const shadows = {
      low: '0 1px 2px rgba(0,0,0,0.04)',
      medium: '0 4px 12px rgba(0,0,0,0.08)',
      high: '0 8px 30px rgba(0,0,0,0.14)'
    };
    root.style.setProperty('--shadow-md', shadows[cfg.shadow_intensity] || shadows.medium);

    body.dataset.buttonStyle = cfg.button_style || 'rounded';
    body.dataset.cardStyle = cfg.card_style || 'shadow';
    body.dataset.tableStyle = cfg.table_style || 'zebra';
    body.dataset.formStyle = cfg.form_style || 'modal';
    body.dataset.kpiStyle = cfg.kpi_card_style || 'executive';
    body.dataset.chartType = cfg.default_chart_type || 'bar';
    body.dataset.widgetDensity = cfg.widget_density || 'medium';

    const animOff = cfg.disable_animations || cfg.reduce_animations || cfg.low_performance_mode || !cfg.enable_animations;
    body.classList.toggle('ui-no-animations', animOff);
    body.classList.toggle('ui-animations', !animOff && cfg.enable_animations);
  },

  _applyAccessibility(cfg, body) {
    body.classList.toggle('ui-reduce-motion', cfg.reduce_animations || cfg.low_performance_mode);
    body.classList.toggle('ui-keyboard-nav', cfg.keyboard_navigation !== false);
    body.classList.toggle('ui-screen-reader', cfg.screen_reader_support !== false);
    if (cfg.screen_reader_support) body.setAttribute('role', 'application');
  },

  _applyPerformance(cfg, body) {
    body.classList.toggle('ui-low-performance', !!cfg.low_performance_mode);
    body.classList.toggle('ui-lazy-widgets', !!cfg.lazy_load_widgets);
    body.classList.toggle('ui-optimized-charts', !!cfg.optimized_charts);
    body.dataset.realtimeRefresh = cfg.realtime_refresh ? 'true' : 'false';
  },

  _applyBranding(cfg) {
    const logo = document.querySelector('.topbar-logo img, .welcome-logo');
    if (logo && cfg.company_logo_light) {
      const isDark = document.body.classList.contains('dark-mode');
      logo.src = isDark && cfg.company_logo_dark ? cfg.company_logo_dark : cfg.company_logo_light;
    }
    document.body.classList.toggle('ui-watermark', !!cfg.watermark_enabled);
    const welcome = document.querySelector('.welcome-wallpaper');
    if (welcome && cfg.login_background) welcome.style.backgroundImage = `url(${cfg.login_background})`;
  },

  _applyNavigation(cfg, body) {
    const breadcrumb = document.getElementById('breadcrumb-bar');
    const search = document.getElementById('global-search');
    const quick = document.getElementById('btn-quick-access');
    if (breadcrumb) breadcrumb.style.display = cfg.breadcrumbs_enabled !== false ? '' : 'none';
    if (search) search.style.display = cfg.global_search_enabled !== false ? '' : 'none';
    if (quick) quick.style.display = cfg.quick_access_toolbar !== false ? '' : 'none';
    body.dataset.favorites = cfg.favorites_enabled ? 'true' : 'false';
    body.dataset.navHistory = cfg.navigation_history ? 'true' : 'false';
  },

  _applyResponsive(cfg, body) {
    const w = window.innerWidth;
    let mode = cfg.responsive_mode;
    if (mode === 'auto') {
      if (w < 768) mode = 'mobile';
      else if (w < 1024) mode = 'tablet';
      else mode = 'desktop';
    }
    body.dataset.responsiveMode = mode;
    body.classList.toggle('ui-mobile', mode === 'mobile' && cfg.hide_modules_mobile);
    body.classList.toggle('ui-adaptive', cfg.adaptive_layout !== false);
  },

  _watchAutoTheme() {
    if (this._mediaQuery) return;
    this._mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    this._mediaQuery.addEventListener('change', () => {
      if (this.getConfig().theme_mode === 'auto') this.apply();
    });
  },

  _shade(hex, percent) {
    if (!hex || hex[0] !== '#') return hex;
    const num = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + percent));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + percent));
    const b = Math.min(255, Math.max(0, (num & 0xff) + percent));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  },

  onConfigChange() {
    ConfiguracionData._recalcAll();
    this.apply();
    if (window.Sidebar && ConfiguracionData.getEffective().panel_visibility?.length) {
      Sidebar.render();
    }
  }
};

window.UiApplier = UiApplier;