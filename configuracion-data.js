/**
 * CONFIGURACIÓN DATA V25 — UI/UX Empresarial
 * Persistencia: Usuario > Rol > Empresa > Sistema Global
 */
const ConfiguracionData = {
  STORAGE_KEY: 'eea-config-v25',
  EMPRESA_ID: 'EMP-001',
  COMPANY_ID: 'EMP-001',
  ROLE_ID: 'ROL-ADMIN',
  USER_ID: 'USR-CFG-001',

  CURRENT_USER: { id: 'USR-CFG-001', nombre: 'Ing. Roberto Vega', rol: 'admin', ip: '192.168.1.5', sesion: 'SES-CFG-' + Date.now() },

  ROLES: {
    admin: { label: 'Administrador Sistema', permisos: ['ver', 'editar', 'aplicar', 'reset', 'empresa', 'rol', 'exportar', 'auditar'] },
    gerente: { label: 'Gerente', permisos: ['ver', 'editar', 'aplicar', 'reset_user', 'exportar'] },
    usuario: { label: 'Usuario', permisos: ['ver', 'editar', 'aplicar', 'reset_user'] },
    consulta: { label: 'Consulta', permisos: ['ver'] }
  },

  MENUS: [
    { id: 'dashboard', label: 'Dashboard UI/UX', icon: 'layout-dashboard', group: 'Resumen' },
    { id: 'theme', label: 'Tema y Colores', icon: 'palette', group: 'Visual' },
    { id: 'layout', label: 'Layout y Menú', icon: 'panel-left', group: 'Visual' },
    { id: 'typography', label: 'Tipografía', icon: 'type', group: 'Visual' },
    { id: 'dashboard_style', label: 'Estilo Dashboard', icon: 'bar-chart-3', group: 'Visual' },
    { id: 'navigation', label: 'Navegación', icon: 'compass', group: 'Experiencia' },
    { id: 'components', label: 'Componentes UI', icon: 'component', group: 'Experiencia' },
    { id: 'responsive', label: 'Responsive', icon: 'smartphone', group: 'Experiencia' },
    { id: 'notifications', label: 'Notificaciones UI', icon: 'bell', group: 'Experiencia' },
    { id: 'personalization', label: 'Personalización', icon: 'user-cog', group: 'Usuario' },
    { id: 'accessibility', label: 'Accesibilidad', icon: 'accessibility', group: 'Usuario' },
    { id: 'performance', label: 'Rendimiento UI', icon: 'zap', group: 'Sistema' },
    { id: 'branding', label: 'Branding', icon: 'image', group: 'Sistema' },
    { id: 'preview', label: 'Vista Previa', icon: 'eye', group: 'Sistema' },
    { id: 'bitacora', label: 'Trazabilidad', icon: 'scroll-text', group: 'Sistema' },
    { id: 'reset', label: 'Reset y Defaults', icon: 'rotate-ccw', group: 'Sistema' }
  ],

  DEFAULTS: {
    theme_mode: 'auto',
    primary_color: '#007AFF',
    secondary_color: '#0A84FF',
    accent_color: '#34C759',
    contrast_mode: 'normal',
    theme_preset: 'corporate',
    menu_type: 'sidebar_fixed',
    sidebar_position: 'left',
    content_density: 'normal',
    dashboard_layout: 'grid',
    widget_resizable: true,
    panel_visibility: [],
    font_family: 'inter',
    font_size_base: 'medium',
    line_spacing: 'normal',
    auto_bold_titles: true,
    language_ui: 'es',
    reading_mode: false,
    default_chart_type: 'bar',
    kpi_card_style: 'executive',
    enable_animations: true,
    realtime_refresh: true,
    widget_density: 'medium',
    global_search_enabled: true,
    breadcrumbs_enabled: true,
    favorites_enabled: true,
    quick_access_toolbar: true,
    menu_auto_collapse: false,
    navigation_history: true,
    button_style: 'rounded',
    card_style: 'shadow',
    table_style: 'zebra',
    form_style: 'modal',
    border_radius: 10,
    shadow_intensity: 'medium',
    responsive_mode: 'auto',
    auto_rearrange_dashboard: true,
    hide_modules_mobile: true,
    adaptive_layout: true,
    notification_type: 'toast',
    notification_colors: 'system_default',
    sound_enabled: false,
    animation_enabled: true,
    notification_duration: 4,
    user_theme_override: true,
    user_dashboard_customization: true,
    favorite_widgets: ['kpi_finanzas', 'kpi_ventas', 'alertas'],
    default_home_screen: 'dashboard',
    high_contrast_mode: false,
    large_text_mode: false,
    reduce_animations: false,
    screen_reader_support: true,
    keyboard_navigation: true,
    color_blind_mode: 'none',
    low_performance_mode: false,
    lazy_load_widgets: true,
    disable_animations: false,
    optimized_charts: false,
    company_logo_light: 'EEA-logo.png',
    company_logo_dark: 'EEA-logo.png',
    login_background: '',
    brand_primary_color: '#007AFF',
    brand_background: '#F5F5F7',
    watermark_enabled: false
  },

  PRESETS: {
    corporate: { primary_color: '#007AFF', secondary_color: '#0A84FF', accent_color: '#34C759', card_style: 'shadow', button_style: 'rounded' },
    minimal: { primary_color: '#1D1D1F', secondary_color: '#6E6E73', accent_color: '#86868B', card_style: 'flat', button_style: 'square' },
    industrial: { primary_color: '#FF9500', secondary_color: '#FF3B30', accent_color: '#FFD60A', card_style: 'elevated', button_style: 'square' }
  },

  FONT_MAP: {
    system: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    roboto: "'Roboto', sans-serif",
    inter: "'Inter', sans-serif",
    open_sans: "'Open Sans', sans-serif",
    custom: "'Inter', sans-serif"
  },

  data: null,

  init() {
    const saved = this._load();
    this.data = saved || window.ERPData?.modulos?.configuracion || this._generateSeed();
    if (!saved) this._save();
    this._recalcAll();
  },

  _load() { try { const r = localStorage.getItem(this.STORAGE_KEY); return r ? JSON.parse(r) : null; } catch { return null; } },
  _save() { try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data)); } catch {} },
  _ts() { return new Date().toISOString(); },
  _uid(p) { return p + '-' + Date.now().toString(36).toUpperCase().slice(-5); },
  can(a) { return (this.ROLES[this.CURRENT_USER.rol]?.permisos || []).includes(a); },

  _generateSeed() {
    const months = this._months();
    return {
      system: { ...this.DEFAULTS },
      company: { company_id: this.COMPANY_ID, overrides: {} },
      roles: {
        admin: { role_id: 'ROL-ADMIN', overrides: { theme_preset: 'corporate', kpi_card_style: 'executive' } },
        gerente: { role_id: 'ROL-GER', overrides: { content_density: 'compact' } },
        usuario: { role_id: 'ROL-USR', overrides: {} }
      },
      users: {
        'USR-CFG-001': { user_id: 'USR-CFG-001', overrides: { theme_mode: 'auto', favorite_widgets: ['kpi_finanzas', 'kpi_ventas'] } }
      },
      bitacora: [{
        id: 'BIT-CFG-INIT', ...this._meta(), usuario: 'Sistema', accion: 'inicializar',
        detalle: 'Seed V25 Configuración UI/UX — El Sabor Norteño', scope: 'system'
      }],
      snapshots: [],
      meta: { months, empresa: 'Restaurante El Sabor Norteño', version: 'V25' }
    };
  },

  _months() {
    const m = []; for (let y = 2025, mo = 6; m.length < 12; mo++) { if (mo > 12) { mo = 1; y++; } m.push(`${y}-${String(mo).padStart(2, '0')}`); }
    return m;
  },

  _meta(extra = {}) {
    const u = this.CURRENT_USER, t = this._ts();
    return { empresa_id: this.EMPRESA_ID, created_at: t, updated_at: t, created_by: u.nombre, updated_by: u.nombre, ...extra };
  },

  _deepMerge(base, over) {
    const out = { ...base };
    Object.keys(over || {}).forEach(k => { if (over[k] !== undefined && over[k] !== null) out[k] = over[k]; });
    return out;
  },

  _sanitize(key, val) {
    const d = this.DEFAULTS;
    const validators = {
      theme_mode: v => ['light', 'dark', 'auto'].includes(v) ? v : d.theme_mode,
      primary_color: v => /^#[0-9A-Fa-f]{6}$/.test(v) ? v : d.primary_color,
      contrast_mode: v => ['normal', 'high_contrast'].includes(v) ? v : d.contrast_mode,
      theme_preset: v => ['corporate', 'minimal', 'industrial', 'custom'].includes(v) ? v : d.theme_preset,
      menu_type: v => ['sidebar_fixed', 'sidebar_collapsible', 'top_menu', 'hybrid'].includes(v) ? v : d.menu_type,
      sidebar_position: v => ['left', 'right'].includes(v) ? v : d.sidebar_position,
      content_density: v => ['compact', 'normal', 'spacious'].includes(v) ? v : d.content_density,
      font_size_base: v => ['small', 'medium', 'large'].includes(v) ? v : d.font_size_base,
      border_radius: v => { const n = parseInt(v, 10); return n >= 0 && n <= 24 ? n : d.border_radius; },
      notification_duration: v => { const n = parseInt(v, 10); return n >= 1 && n <= 30 ? n : d.notification_duration; }
    };
    return validators[key] ? validators[key](val) : (val !== undefined ? val : d[key]);
  },

  getEffective(userId, roleId, companyId) {
    const uid = userId || this.CURRENT_USER.id;
    const rid = roleId || this.CURRENT_USER.rol;
    const cid = companyId || this.COMPANY_ID;
    let cfg = { ...this.data.system };
    if (this.data.company?.overrides) cfg = this._deepMerge(cfg, this.data.company.overrides);
    const roleOv = this.data.roles?.[rid]?.overrides;
    if (roleOv) cfg = this._deepMerge(cfg, roleOv);
    const userOv = this.data.users?.[uid]?.overrides;
    if (userOv) cfg = this._deepMerge(cfg, userOv);
    if (cfg.theme_preset && cfg.theme_preset !== 'custom' && this.PRESETS[cfg.theme_preset]) {
      cfg = this._deepMerge(cfg, this.PRESETS[cfg.theme_preset]);
    }
    Object.keys(this.DEFAULTS).forEach(k => { cfg[k] = this._sanitize(k, cfg[k] ?? this.DEFAULTS[k]); });
    return cfg;
  },

  getScopeLayers() {
    return [
      { id: 'user', label: 'Usuario', desc: this.CURRENT_USER.nombre, canEdit: this.can('editar') },
      { id: 'role', label: 'Rol', desc: this.ROLES[this.CURRENT_USER.rol]?.label, canEdit: this.can('rol') || this.can('editar') },
      { id: 'company', label: 'Empresa', desc: this.data.meta.empresa, canEdit: this.can('empresa') },
      { id: 'system', label: 'Sistema Global', desc: 'Defaults ERP', canEdit: this.can('admin') || this.CURRENT_USER.rol === 'admin' }
    ];
  },

  _getScopeObj(scope) {
    if (scope === 'system') return this.data.system;
    if (scope === 'company') return this.data.company.overrides;
    if (scope === 'role') {
      const r = this.CURRENT_USER.rol;
      if (!this.data.roles[r]) this.data.roles[r] = { role_id: r, overrides: {} };
      return this.data.roles[r].overrides;
    }
    const u = this.CURRENT_USER.id;
    if (!this.data.users[u]) this.data.users[u] = { user_id: u, overrides: {} };
    return this.data.users[u].overrides;
  },

  updateSetting(scope, key, value) {
    if (!this.can('editar') && scope !== 'user') return { error: 'Sin permiso' };
    const val = this._sanitize(key, value);
    const obj = scope === 'system' ? this.data.system : this._getScopeObj(scope);
    const prev = obj[key];
    obj[key] = val;
    this.log('config', key, 'actualizar', `${scope}: ${key} = ${JSON.stringify(val)}`, scope, prev, val);
    this._save();
    this._recalcAll();
    return { ok: true, value: val };
  },

  applyPreset(scope, preset) {
    if (!this.PRESETS[preset]) return { error: 'Preset inválido' };
    const obj = scope === 'system' ? this.data.system : this._getScopeObj(scope);
    Object.assign(obj, this.PRESETS[preset], { theme_preset: preset });
    this.log('config', 'preset', 'aplicar', `Preset ${preset} en ${scope}`, scope);
    this._save();
    this._recalcAll();
    return { ok: true };
  },

  resetScope(scope) {
    if (scope === 'user' && !this.can('reset_user') && !this.can('reset')) return { error: 'Sin permiso' };
    if (scope !== 'user' && !this.can('reset')) return { error: 'Sin permiso' };
    if (scope === 'system') this.data.system = { ...this.DEFAULTS };
    else if (scope === 'company') this.data.company.overrides = {};
    else if (scope === 'role') this.data.roles[this.CURRENT_USER.rol] = { role_id: this.CURRENT_USER.rol, overrides: {} };
    else this.data.users[this.CURRENT_USER.id] = { user_id: this.CURRENT_USER.id, overrides: {} };
    this.log('config', scope, 'reset', `Reset configuración ${scope}`, scope);
    this._save();
    this._recalcAll();
    return { ok: true };
  },

  createSnapshot(label) {
    const snap = {
      id: this._uid('SNAP'), label: label || 'Snapshot ' + new Date().toLocaleString('es-MX'),
      config: this.getEffective(), scope: 'user', ...this._meta()
    };
    this.data.snapshots.unshift(snap);
    if (this.data.snapshots.length > 20) this.data.snapshots.pop();
    this._save();
    return { ok: true, id: snap.id };
  },

  restoreSnapshot(id) {
    const snap = this.data.snapshots.find(s => s.id === id);
    if (!snap) return { error: 'Snapshot no encontrado' };
    this.data.users[this.CURRENT_USER.id].overrides = { ...snap.config };
    this.log('config', id, 'restaurar', snap.label, 'user');
    this._save();
    this._recalcAll();
    return { ok: true };
  },

  log(entidad, registro_id, accion, detalle, scope, prev, next) {
    this.data.bitacora.unshift({
      id: this._uid('BIT'), entidad, registro_id, accion, detalle, scope,
      valor_anterior: prev != null ? String(prev) : null,
      valor_nuevo: next != null ? String(next) : null,
      ...this._meta(), usuario: this.CURRENT_USER.nombre, ip: this.CURRENT_USER.ip
    });
    if (this.data.bitacora.length > 500) this.data.bitacora.length = 500;
  },

  _recalcAll() {
    const cfg = this.getEffective();
    this.data.effective = cfg;
    this.data.kpis = {
      cambios_mes: this.data.bitacora.filter(b => b.created_at?.slice(0, 7) === '2026-05').length,
      snapshots: this.data.snapshots.length,
      preset_activo: cfg.theme_preset,
      modo_tema: cfg.theme_mode,
      accesibilidad_activa: cfg.high_contrast_mode || cfg.large_text_mode || cfg.reduce_animations ? 1 : 0,
      personalizaciones_usuario: Object.keys(this.data.users[this.CURRENT_USER.id]?.overrides || {}).length,
      overrides_empresa: Object.keys(this.data.company?.overrides || {}).length,
      animaciones: cfg.enable_animations && !cfg.disable_animations,
      densidad: cfg.content_density
    };
    this._save();
  },

  getKpis() { return this.data.kpis || {}; },

  filter(rows, f) {
    if (!f) return rows;
    return rows.filter(r => {
      if (f.search && !JSON.stringify(r).toLowerCase().includes(f.search.toLowerCase())) return false;
      if (f.scope && f.scope !== 'Todos' && r.scope !== f.scope) return false;
      if (f.accion && f.accion !== 'Todos' && r.accion !== f.accion) return false;
      return true;
    });
  },

  paginate(rows, page, size) {
    const total = rows.length, pages = Math.max(1, Math.ceil(total / size));
    const p = Math.min(Math.max(1, page), pages);
    return { rows: rows.slice((p - 1) * size, p * size), page: p, pages, total };
  },

  exportConfig() {
    return { ok: true, data: this.getEffective(), exported_at: this._ts(), version: 'V25' };
  }
};

window.ConfiguracionData = ConfiguracionData;