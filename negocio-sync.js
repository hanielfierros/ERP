/**
 * NEGOCIO SYNC V25 — Propaga NegocioPerfil a todo el ERP
 * Edite únicamente negocio-perfil.js para cambiar de negocio
 */
const NegocioSync = {
  _applied: false,
  STORAGE_FLAG: 'eea-negocio-perfil-aplicado',

  init() {
    const p = NegocioPerfil;
    if (!p) { console.warn('NegocioPerfil no cargado'); return; }

    if (p.migracion?.limpiar_localStorage) {
      this._clearErpStorage();
      p.migracion.limpiar_localStorage = false;
      try { localStorage.setItem('eea-negocio-perfil-limpiado', p.empresa_id + '|' + Date.now()); } catch {}
      console.info('[NegocioSync] localStorage limpiado — datos regenerados con nuevo perfil');
    }

    if (p.migracion?.aplicar_al_iniciar !== false) {
      this.applyIds();
      this.applyDom();
    }
  },

  /**
   * Propaga solo metadatos de empresa desde ERPData importado — sin regenerar semillas.
   * Usar cuando esDatosNegocioImportado() === true.
   */
  propagateDesdeERPData() {
    const p = NegocioPerfil;
    if (!p || !window.ERPData?.empresa) return;

    this.applyIds();
    this.applyDom();
    this._forEachDataModule(mod => {
      if (mod.data) this._patchDataObject(mod.data, p);
      if (mod.empresa && typeof mod.empresa === 'object') this._patchFinanzasEmpresa(mod.empresa, p);
      mod._save?.();
    });

    if (window.ConfiguracionData?.data) {
      ConfiguracionData.data.meta.empresa = p.nombre_comercial;
      ConfiguracionData._save?.();
    }

    if (window.UiApplier) UiApplier.apply();
    this._applied = true;
    console.info('[NegocioSync] Perfil sincronizado desde ERPData:', p.nombre_comercial);
  },

  /** Llamar después de que los módulos hayan hecho init() */
  propagateAll(opts = { initModules: true }) {
    const p = NegocioPerfil;
    if (!p) return;

    if (typeof esDatosNegocioImportado === 'function' && esDatosNegocioImportado()) {
      this.propagateDesdeERPData();
      return;
    }

    if (opts.initModules) {
      this._forEachDataModule(mod => { try { mod.init?.(); } catch (e) { console.warn('[NegocioSync] init', e.message); } });
    }

    this._forEachDataModule(mod => this._patchModule(mod, p));

    if (p.migracion?.reemplazar_en_cache) this._replaceInAllData(p);

    if (window.SakuraData?.data?.company) this._patchSakura(SakuraData.data, p);

    if (window.ConfiguracionData?.data) {
      ConfiguracionData.data.meta.empresa = p.nombre_comercial;
      if (ConfiguracionData.data.system) {
        ConfiguracionData.data.system.company_logo_light = p.erp?.logo || ConfiguracionData.data.system.company_logo_light;
        ConfiguracionData.data.system.company_logo_dark = p.erp?.logo_oscuro || p.erp?.logo;
      }
      ConfiguracionData._save?.();
    }

    if (window.UiApplier) UiApplier.apply();

    this._applied = true;
    try { localStorage.setItem(this.STORAGE_FLAG, JSON.stringify({ id: p.empresa_id, nombre: p.nombre_comercial, ts: Date.now() })); } catch {}
    console.info('[NegocioSync] Perfil aplicado:', p.nombre_comercial);
  },

  applyIds() {
    const p = NegocioPerfil;
    this._forEachDataModule(mod => {
      if ('EMPRESA_ID' in mod) mod.EMPRESA_ID = p.empresa_id;
      if ('SUCURSAL_ID' in mod) mod.SUCURSAL_ID = p.sucursal_id;
      if ('COMPANY_ID' in mod) mod.COMPANY_ID = p.company_id || p.empresa_id;
    });
    if (window.FinanzasData?.empresa) this._patchFinanzasEmpresa(FinanzasData.empresa, p);
  },

  applyDom() {
    const p = NegocioPerfil, e = p.erp || {};
    if (e.titulo_pagina) document.title = e.titulo_pagina;

    const map = {
      '.welcome-subtitle': e.subtitulo_bienvenida,
      '.welcome-tagline': e.tagline_caso,
      '.sidebar-title': e.nombre_plataforma || 'EBEN EZER ERP',
      '.sidebar-version': e.version || 'v25.0.0'
    };
    Object.entries(map).forEach(([sel, text]) => {
      if (!text) return;
      document.querySelectorAll(sel).forEach(el => { el.textContent = text; });
    });

    const logo = document.querySelector('.welcome-logo, .topbar-logo img');
    if (logo && e.logo) logo.src = e.logo;

    const metaEmp = document.getElementById('meta-empresa');
    const metaSuc = document.getElementById('meta-sucursal');
    if (metaEmp) metaEmp.textContent = p.nombre_comercial;
    if (metaSuc) metaSuc.textContent = `${p.ciudad}, ${p.estado}`;
  },

  getMensajeBienvenida() {
    return NegocioPerfil?.erp?.mensaje_toast
      || `Bienvenido — ${NegocioPerfil?.nombre_comercial || 'ERP'}`;
  },

  getResumen() {
    const p = NegocioPerfil;
    return {
      empresa_id: p.empresa_id,
      nombre: p.nombre_comercial,
      razon_social: p.razon_social,
      rfc: p.rfc,
      ubicacion: `${p.ciudad}, ${p.estado}`,
      giro: p.giro,
      periodo: p.periodo?.etiqueta
    };
  },

  /** Forzar re-aplicación (desde consola: NegocioSync.reaplicar()) */
  reaplicar(opciones = {}) {
    if (opciones.limpiarCache) this._clearErpStorage();
    this.applyIds();
    this.applyDom();
    this._forEachDataModule(mod => {
      if (mod.data) this._patchDataObject(mod.data, NegocioPerfil);
      mod._save?.();
    });
    this.propagateAll();
    Notifications?.toast?.('Perfil de negocio reaplicado: ' + NegocioPerfil.nombre_comercial);
    if (opciones.recargar) location.reload();
  },

  _forEachDataModule(fn) {
    Object.keys(window).forEach(key => {
      if (key.endsWith('Data') && window[key] && typeof window[key] === 'object') fn(window[key], key);
    });
  },

  _patchModule(mod, p) {
    if (mod.empresa && typeof mod.empresa === 'object' && mod !== FinanzasData) {
      this._patchFinanzasEmpresa(mod.empresa, p);
    }
    if (mod.data) this._patchDataObject(mod.data, p);
    mod._save?.();
  },

  _patchFinanzasEmpresa(emp, p) {
    emp.nombre = p.nombre_comercial;
    emp.razonSocial = p.razon_social;
    emp.rfc = p.rfc;
    emp.ciudad = p.ciudad;
    emp.estado = p.estado;
    emp.regimen = p.regimen_fiscal;
    emp.moneda = p.moneda;
  },

  _patchDataObject(data, p) {
    if (!data || typeof data !== 'object') return;

    if (data.meta && typeof data.meta === 'object') {
      data.meta.empresa = p.nombre_comercial;
      if (p.sucursal?.nombre) data.meta.sucursal = p.sucursal.nombre;
      if (p.ciudad) data.meta.ciudad = p.ciudad;
    }

    const cfgKeys = ['configuracion', 'config'];
    cfgKeys.forEach(k => {
      if (data[k] && typeof data[k] === 'object') {
        const c = Array.isArray(data[k]) ? data[k][0] : data[k];
        if (c) {
          c.empresa = p.nombre_comercial;
          c.razon_social = p.razon_social;
          c.rfc = p.rfc;
          c.sucursal = p.sucursal?.nombre || `${p.ciudad}, ${p.estado}`;
        }
      }
    });

    if (data.auditoria_activa) {
      data.auditoria_activa.titulo = `Auditoría Interna — ${p.nombre_comercial}`;
      data.auditoria_activa.alcance = data.auditoria_activa.alcance || '20 áreas empresariales';
    }

    if (data.empresas_grupo && Array.isArray(data.empresas_grupo)) {
      const eg = data.empresas_grupo.find(e => e.id === p.empresa_id || e.id === 'EMP-001');
      if (eg) { eg.nombre = p.razon_social; eg.rfc = p.rfc; }
    }

    if (data.entidades_consolidacion && Array.isArray(data.entidades_consolidacion)) {
      data.entidades_consolidacion.forEach(e => {
        if (e.id === p.empresa_id || e.id === 'EMP-001') { e.nombre = p.razon_social; e.rfc = p.rfc; }
      });
    }
  },

  _patchSakura(sakura, p) {
    const c = sakura.company;
    if (!c) return;
    c.trade_name = p.nombre_comercial;
    c.legal_name = p.razon_social;
    c.rfc = p.rfc;
    c.industry = p.giro;
    c.address = p.direccion;
    c.city = p.ciudad;
    c.state = p.estado;
    c.country = p.pais;
    c.postal_code = p.codigo_postal;
    c.phone = p.telefono;
    c.email = p.email;
    c.website = p.sitio_web;
    c.fiscal_regime = p.regimen_fiscal;
    c.currency_default = p.moneda;
    if (sakura.branch) {
      sakura.branch.name = p.sucursal?.nombre;
      sakura.branch.city = p.ciudad;
      sakura.branch.state = p.estado;
      sakura.branch.manager = p.sucursal?.gerente;
    }
    if (sakura.meta) sakura.meta.case_study = `${p.nombre_comercial} - ${p.giro} ${p.ciudad}`;
  },

  _replaceInAllData(p) {
    const m = p.migracion || {};
    const replacements = [
      [m.nombre_negocio_anterior, p.nombre_comercial],
      [m.razon_social_anterior, p.razon_social],
      [m.rfc_anterior, p.rfc],
      ['El Sabor Norteño', p.nombre_comercial.replace('Restaurante ', '')],
      ['El Sabor Norteño, S.A. de C.V.', p.razon_social]
    ].filter(([from]) => from);

    this._forEachDataModule(mod => {
      if (!mod.data) return;
      const json = JSON.stringify(mod.data);
      let next = json;
      replacements.forEach(([from, to]) => {
        if (from && to && from !== to) next = next.split(from).join(to);
      });
      if (next !== json) {
        try { mod.data = JSON.parse(next); mod._save?.(); } catch {}
      }
    });
  },

  _clearErpStorage() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith('eea-') || k.startsWith('ERP-'))) keys.push(k);
    }
    keys.forEach(k => { try { localStorage.removeItem(k); } catch {} });
  }
};

window.NegocioSync = NegocioSync;