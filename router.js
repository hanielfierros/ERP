/* SPA Router V29 */
const Router = {
  currentRoute: 'dashboard',
  contentArea: null,
  breadcrumb: null,

  init() {
    this.contentArea = document.getElementById('content-area');
    this.breadcrumb = document.getElementById('breadcrumb');
    window.addEventListener('hashchange', () => this.handleHash());
    if (!window.location.hash) window.location.hash = 'dashboard';
    this.handleHash();
  },

  navigate(route, params = {}) {
    const r = route || 'dashboard';
    window.location.hash = r;
    this.currentRoute = r;
    this.render(r, params);
  },

  handleHash() {
    const hash = window.location.hash.slice(1) || 'dashboard';
    this.currentRoute = hash;
    this.render(hash);
  },

  render(route, params = {}) {
    const area = this.contentArea;
    if (!area) return;

    area.style.display = 'block';
    area.style.visibility = 'visible';
    area.style.opacity = '1';
    area.classList.add('page-enter');
    area.innerHTML = '<div class="skeleton" style="height:400px;margin:20px"></div>';

    requestAnimationFrame(() => {
      try {
        if (route === 'dashboard') {
          Dashboard.render();
        } else if (window.FlightWatchModule?.isFlightWatchRoute(route)) {
          FlightWatchModule.render(route);
        } else if (window.KpisModule?.isKpisRoute(route)) {
          KpisModule.render(route);
        } else if (window.OkrsModule?.isOkrsRoute(route)) {
          OkrsModule.render(route);
        } else if (window.BiModule?.isBiRoute(route)) {
          BiModule.render(route);
        } else if (window.AnalyticsModule?.isAnalyticsRoute(route)) {
          AnalyticsModule.render(route);
        } else if (window.TalentoModule?.isTalentoRoute(route)) {
          TalentoModule.render(route);
        } else if (window.PlaneacionModule?.isPlaneacionRoute(route)) {
          PlaneacionModule.render(route);
        } else if (window.FinanzasModule?.isFinanzasRoute(route)) {
          FinanzasModule.render(route);
        } else if (window.ContabilidadModule?.isContabilidadRoute(route)) {
          ContabilidadModule.render(route);
        } else if (window.TesoreriaModule?.isTesoreriaRoute(route)) {
          TesoreriaModule.render(route);
        } else if (window.PresupuestosModule?.isPresupuestosRoute(route)) {
          PresupuestosModule.render(route);
        } else if (window.ComprasModule?.isComprasRoute(route)) {
          ComprasModule.render(route);
        } else if (window.InventariosModule?.isInventariosRoute(route)) {
          InventariosModule.render(route);
        } else if (window.AlmacenesModule?.isAlmacenesRoute(route)) {
          AlmacenesModule.render(route);
        } else if (window.LogisticaModule?.isLogisticaRoute(route)) {
          LogisticaModule.render(route);
        } else if (window.TransporteModule?.isTransporteRoute(route)) {
          TransporteModule.render(route);
        } else if (window.VentasModule?.isVentasRoute(route)) {
          VentasModule.render(route);
        } else if (window.CrmModule?.isCrmRoute(route)) {
          CrmModule.render(route);
        } else if (window.MarketingModule?.isMarketingRoute(route)) {
          MarketingModule.render(route);
        } else if (window.CalidadModule?.isCalidadRoute(route)) {
          CalidadModule.render(route);
        } else if (window.IsoModule?.isIsoRoute(route)) {
          IsoModule.render(route);
        } else if (window.RiesgosModule?.isRiesgosRoute(route)) {
          RiesgosModule.render(route);
        } else if (window.ComplianceModule?.isComplianceRoute(route)) {
          ComplianceModule.render(route);
        } else if (window.MantenimientoModule?.isMantenimientoRoute(route)) {
          MantenimientoModule.render(route);
        } else if (window.ProduccionModule?.isProduccionRoute(route)) {
          ProduccionModule.render(route);
        } else if (window.ManufacturaModule?.isManufacturaRoute(route)) {
          ManufacturaModule.render(route);
        } else if (window.ConfiguracionModule?.isConfiguracionRoute(route)) {
          ConfiguracionModule.render(route);
        } else if (window.AuditoriaModule?.isAuditoriaRoute(route)) {
          AuditoriaModule.render(route);
        } else if (window.ERPModules) {
          ERPModules.renderModule(route);
        } else {
          area.innerHTML = '<p>Error: módulos no cargados</p>';
        }
        this.updateBreadcrumb(route);
        if (window.Sidebar) Sidebar.setActive(route);
      } catch (err) {
        console.error('Router render error:', err);
        area.innerHTML = `<div class="card"><div class="card-body"><h3>Error al cargar módulo</h3><p>${err.message}</p><button class="btn btn-primary" onclick="Router.navigate('dashboard')">Ir al Dashboard</button></div></div>`;
      }
      setTimeout(() => area.classList.remove('page-enter'), 300);
    });
  },

  updateBreadcrumb(route) {
    if (!this.breadcrumb) return;
    const item = ERPModules?.getModuleById(route);
    const crumbs = [{ label: 'Inicio', route: 'dashboard' }];
    if (FinanzasModule?.isFinanzasRoute(route)) {
      crumbs.push({ label: 'Finanzas', route: 'finanzas' });
      const sub = FinanzasData?.SUBMODULES?.find(s => route === 'finanzas' ? s.id === 'dashboard' : route === 'finanzas-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (ContabilidadModule?.isContabilidadRoute(route)) {
      crumbs.push({ label: 'Contabilidad', route: 'contabilidad' });
      const sub = ContabilidadData?.MENUS?.find(s => route === 'contabilidad' ? s.id === 'dashboard' : route === 'contabilidad-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (TesoreriaModule?.isTesoreriaRoute(route)) {
      crumbs.push({ label: 'Tesorería', route: 'tesoreria' });
      const sub = TesoreriaData?.MENUS?.find(s => route === 'tesoreria' ? s.id === 'dashboard' : route === 'tesoreria-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (PresupuestosModule?.isPresupuestosRoute(route)) {
      crumbs.push({ label: 'Presupuestos', route: 'presupuestos' });
      const sub = PresupuestosData?.MENUS?.find(s => route === 'presupuestos' ? s.id === 'dashboard' : route === 'presupuestos-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (ComprasModule?.isComprasRoute(route)) {
      crumbs.push({ label: 'Compras', route: 'compras' });
      const sub = ComprasData?.MENUS?.find(s => route === 'compras' ? s.id === 'dashboard' : route === 'compras-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (InventariosModule?.isInventariosRoute(route)) {
      crumbs.push({ label: 'Inventarios', route: 'inventarios' });
      const sub = InventariosData?.MENUS?.find(s => route === 'inventarios' ? s.id === 'dashboard' : route === 'inventarios-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (AlmacenesModule?.isAlmacenesRoute(route)) {
      crumbs.push({ label: 'Almacenes', route: 'almacenes' });
      const sub = AlmacenesData?.MENUS?.find(s => route === 'almacenes' ? s.id === 'dashboard' : route === 'almacenes-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (LogisticaModule?.isLogisticaRoute(route)) {
      crumbs.push({ label: 'Logística', route: 'logistica' });
      const sub = LogisticaData?.MENUS?.find(s => route === 'logistica' ? s.id === 'dashboard' : route === 'logistica-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (TransporteModule?.isTransporteRoute(route)) {
      crumbs.push({ label: 'Transporte', route: 'transporte' });
      const sub = TransporteData?.MENUS?.find(s => route === 'transporte' ? s.id === 'dashboard' : route === 'transporte-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (VentasModule?.isVentasRoute(route)) {
      crumbs.push({ label: 'Ventas', route: 'ventas' });
      const sub = VentasData?.MENUS?.find(s => route === 'ventas' ? s.id === 'dashboard' : route === 'ventas-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (CrmModule?.isCrmRoute(route)) {
      crumbs.push({ label: 'CRM', route: 'crm' });
      const sub = CrmData?.MENUS?.find(s => route === 'crm' ? s.id === 'dashboard' : route === 'crm-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (MarketingModule?.isMarketingRoute(route)) {
      crumbs.push({ label: 'Marketing', route: 'marketing' });
      const sub = MarketingData?.MENUS?.find(s => route === 'marketing' ? s.id === 'dashboard' : route === 'marketing-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (CalidadModule?.isCalidadRoute(route)) {
      crumbs.push({ label: 'Calidad', route: 'calidad' });
      const sub = CalidadData?.MENUS?.find(s => route === 'calidad' ? s.id === 'dashboard' : route === 'calidad-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (IsoModule?.isIsoRoute(route)) {
      crumbs.push({ label: 'ISO', route: 'iso' });
      const sub = IsoData?.MENUS?.find(s => route === 'iso' ? s.id === 'dashboard' : route === 'iso-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (RiesgosModule?.isRiesgosRoute(route)) {
      crumbs.push({ label: 'Riesgos', route: 'riesgos' });
      const sub = RiesgosData?.MENUS?.find(s => route === 'riesgos' ? s.id === 'dashboard' : route === 'riesgos-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (ComplianceModule?.isComplianceRoute(route)) {
      crumbs.push({ label: 'Compliance', route: 'compliance' });
      const sub = ComplianceData?.MENUS?.find(s => route === 'compliance' ? s.id === 'dashboard' : route === 'compliance-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (MantenimientoModule?.isMantenimientoRoute(route)) {
      crumbs.push({ label: 'Mantenimiento', route: 'mantenimiento' });
      const sub = MantenimientoData?.MENUS?.find(s => route === 'mantenimiento' ? s.id === 'dashboard' : route === 'mantenimiento-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (ProduccionModule?.isProduccionRoute(route)) {
      crumbs.push({ label: 'Producción', route: 'produccion' });
      const sub = ProduccionData?.MENUS?.find(s => route === 'produccion' ? s.id === 'dashboard' : route === 'produccion-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (ManufacturaModule?.isManufacturaRoute(route)) {
      crumbs.push({ label: 'Manufactura', route: 'manufactura' });
      const sub = ManufacturaData?.MENUS?.find(s => route === 'manufactura' ? s.id === 'dashboard' : route === 'manufactura-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (OkrsModule?.isOkrsRoute(route)) {
      crumbs.push({ label: 'OKRs', route: 'okrs' });
      const sub = OkrsData?.MENUS?.find(s => route === 'okrs' ? s.id === 'dashboard' : route === 'okrs-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (KpisModule?.isKpisRoute(route)) {
      crumbs.push({ label: 'KPIs', route: 'kpis' });
      const sub = KpisData?.MENUS?.find(s => route === 'kpis' ? s.id === 'dashboard' : route === 'kpis-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (BiModule?.isBiRoute(route)) {
      crumbs.push({ label: 'BI', route: 'bi' });
      const sub = BiData?.MENUS?.find(s => route === 'bi' ? s.id === 'dashboard' : route === 'bi-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (AnalyticsModule?.isAnalyticsRoute(route)) {
      crumbs.push({ label: 'Analytics', route: 'analytics' });
      const sub = AnalyticsData?.MENUS?.find(s => route === 'analytics' ? s.id === 'dashboard' : route === 'analytics-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (ConfiguracionModule?.isConfiguracionRoute(route)) {
      crumbs.push({ label: 'Configuración', route: 'configuracion' });
      const sub = ConfiguracionData?.MENUS?.find(s => route === 'configuracion' ? s.id === 'dashboard' : route === 'configuracion-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (AuditoriaModule?.isAuditoriaRoute(route)) {
      crumbs.push({ label: 'Auditoría', route: 'auditoria' });
      const sub = AuditoriaData?.MENUS?.find(s => route === 'auditoria' ? s.id === 'dashboard' : route === 'auditoria-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (item) {
      crumbs.push({ label: item.label, route });
    } else if (FlightWatchModule?.isFlightWatchRoute(route)) {
      crumbs.push({ label: 'Flight Watch', route: 'flight-watch' });
      const sub = FlightWatchData?.VISTAS?.find(s => route === 'flight-watch' ? s.id === 'timeline' : route === 'flight-watch-' + s.id);
      if (sub) crumbs.push({ label: sub.label, route });
    } else if (route === 'dashboard') {
      crumbs.push({ label: 'Dashboard Ejecutivo', route: 'dashboard' });
    }
    this.breadcrumb.innerHTML = crumbs.map((c, i) => {
      const isLast = i === crumbs.length - 1;
      return `${i > 0 ? '<span class="sep">›</span>' : ''}${isLast ? `<span class="current">${c.label}</span>` : `<a href="#${c.route}" data-route="${c.route}">${c.label}</a>`}`;
    }).join('');
    this.breadcrumb.querySelectorAll('[data-route]').forEach(a => {
      a.addEventListener('click', e => { e.preventDefault(); this.navigate(a.dataset.route); });
    });
  }
};

window.Router = Router;