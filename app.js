/* EBEN EZER AVIATION ERP V35 — Data Core + CalcEngine + AI Executive + CEO EEA */
const App = {
  clockInterval: null,
  sakuraData: null,

  async init() {
    try {
      if (window.NegocioSync) NegocioSync.init();
      await SakuraData.load();
      this.sakuraData = SakuraData.data;

      /* V34: Data Core como única fuente de verdad */
      if (typeof DataCore !== 'undefined') {
        await DataCore.init();
      } else if (typeof cargarDatosERP === 'function') {
        await cargarDatosERP();
      }

      const datosImportados = typeof esDatosNegocioImportado === 'function' && esDatosNegocioImportado();
      if (this.sakuraData && !datosImportados) MockData.hydrateFromSakura(this.sakuraData);

      await ERPModules.init();

      if (window.NegocioSync) {
        if (datosImportados) NegocioSync.propagateDesdeERPData();
        else NegocioSync.propagateAll();
      }

      if (window.ConfiguracionData) ConfiguracionData.init();
      if (window.UiApplier) UiApplier.init();
      else DarkMode.init();
      Welcome.init();
      DarkMode.init();
      Notifications.init();
      Sidebar.init();
      Router.init();

      /* V35: Comité Ejecutivo Virtual + CEO EEA (independientes del chat ia-asistente.js) */
      if (typeof AIExecutive !== 'undefined') AIExecutive.init();
      if (typeof CeoEeaData !== 'undefined') CeoEeaData.init();

      /* Recalcular y propagar en tiempo real ante cambios del Data Core */
      if (typeof DataCore !== 'undefined') {
        DataCore.subscribe(() => {
          if (typeof CalcEngine !== 'undefined' && window.ERPData) {
            CalcEngine.recalculateAll(window.ERPData);
            DataCore.persist();
          }
        });
      }

      this.bindGlobalEvents();
      this.startClock();
      this.updateMetaFromSakura();
    } catch (e) {
      console.error('App init error:', e);
      Welcome.init();
      Router.init();
      Notifications?.toast?.('Modo offline — datos de demostración');
    }
  },

  onEnter() {
    Sidebar.render();
    const route = window.location.hash.slice(1) || 'dashboard';
    Router.navigate(route);
    if (window.IaAsistente) IaAsistente.init();
    const msg = window.NegocioSync?.getMensajeBienvenida?.() || 'Bienvenido — EBEN EZER ERP V35';
    Notifications.toast(msg + ' · Data Core V35 · CEO EEA · Comité Ejecutivo IA');
  },

  updateMetaFromSakura() {
    if (typeof esDatosNegocioImportado === 'function' && esDatosNegocioImportado()) {
      const emp = window.ERPData?.empresa;
      const metaEmp = document.getElementById('meta-empresa');
      const metaSuc = document.getElementById('meta-sucursal');
      if (metaEmp && emp?.nombre) metaEmp.textContent = emp.nombre;
      if (metaSuc && emp) metaSuc.textContent = `${emp.ciudad || ''}, ${emp.estado || ''}`.replace(/^, |, $/g, '').trim() || emp.sucursal || '';
      return;
    }
    const company = this.sakuraData?.company;
    if (!company) return;
    const empresa = document.getElementById('meta-empresa');
    const sucursal = document.getElementById('meta-sucursal');
    if (empresa && company.trade_name) empresa.textContent = company.trade_name;
    if (sucursal && company.city) sucursal.textContent = `${company.city} HQ`;
  },

  bindGlobalEvents() {
    document.getElementById('btn-notifications')?.addEventListener('click', () => Notifications.toggle());
    document.getElementById('btn-alerts')?.addEventListener('click', () => Notifications.showAlerts());
    document.getElementById('btn-quick-access')?.addEventListener('click', () => Modals.quickAccess());
    document.getElementById('btn-settings')?.addEventListener('click', () => Router.navigate('configuracion'));
    document.getElementById('sidebar-toggle')?.addEventListener('click', () => Sidebar.toggle());
    document.getElementById('global-search')?.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.value) {
        const q = e.target.value.toLowerCase();
        const match = ERPModules.menuItems.find(m => m.label.toLowerCase().includes(q));
        if (match) { Router.navigate(match.id); e.target.value = ''; }
        else Notifications.toast('Sin resultados: ' + e.target.value);
      }
    });
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('global-search')?.focus();
      }
      if (e.key === 'Escape') {
        if (window.IaAsistente) IaAsistente.close();
        Modals.close();
        Notifications.close();
      }
    });
  },

  startClock() {
    const update = () => {
      const now = new Date();
      const d = document.getElementById('meta-date');
      const t = document.getElementById('meta-time');
      if (d) d.textContent = now.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
      if (t) t.textContent = now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };
    update();
    this.clockInterval = setInterval(update, 1000);
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
window.App = App;