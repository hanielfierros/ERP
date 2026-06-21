/**
 * INTELLIGENCE SYNC V23 — Puente OKRs + KPIs + BI + Analytics
 * Fix V23: guard anti-recursión (_inRecalc) — sin ciclos _recalcAll ↔ recalcAll
 */
const IntelligenceSync = {
  _ts() { return new Date().toISOString(); },
  _inRecalc: false,

  recalcAll() {
    if (this._inRecalc) return;
    this._inRecalc = true;
    try {
      if (window.OkrsData?.data) OkrsData._recalcAll();
      if (window.KpisData?.data) KpisData._recalcAll();
      if (window.BiData?.data) BiData._recalcAll();
      if (window.AnalyticsData?.data) AnalyticsData._recalcAll();
    } finally {
      this._inRecalc = false;
    }
  },

  recalcFromErp() {
    if (this._inRecalc) return { ok: true, ts: this._ts() };
    this._inRecalc = true;
    try {
      ['Finanzas', 'Ventas', 'Crm', 'Marketing', 'Produccion', 'Manufactura', 'Mantenimiento',
        'Calidad', 'Riesgos', 'Compliance', 'Compras', 'Inventarios'].forEach(m => {
        const mod = window[m + 'Data'];
        if (mod?.data) mod._recalcAll?.();
      });
      if (window.OkrsData?.data) OkrsData._recalcAll();
      if (window.KpisData?.data) KpisData._recalcAll();
      if (window.BiData?.data) BiData._recalcAll();
      if (window.AnalyticsData?.data) AnalyticsData._recalcAll();
    } finally {
      this._inRecalc = false;
    }
    return { ok: true, ts: this._ts() };
  },

  /** Propaga avance OKR → KPI estratégico (sin re-entrar a OkrsData._recalcAll) */
  propagateOkrsKpis(kpis) {
    if (!kpis || !window.KpisData?.data) return;
    const avance = kpis.avance_global_pct;
    if (avance == null) return;
    const k = KpisData.data.kpis_catalog?.find(x => x.codigo === 'KPI-EST-OKR' || x.categoria === 'Estratégicos');
    if (!k) return;
    k.valor_actual = avance;
    const umb = KpisData.data.umbrales.find(u => u.kpi_id === k.id);
    k.semaforo = KpisData._semaforo(k.valor_actual, k.meta, umb ? { verde: 0.95, amarillo: 0.85 } : null, k.invertido);
    k.updated_at = KpisData._ts();
  },

  onOkrUpdate(obj) {
    const id = obj.id || 'OBJ-' + Date.now().toString(36).toUpperCase().slice(-5);
    if (window.OkrsData?.data) {
      let row = OkrsData.data.objetivos.find(o => o.id === id);
      if (!row && !obj.id) {
        row = {
          id, codigo: id, titulo: obj.titulo, descripcion: obj.descripcion || obj.titulo,
          nivel: obj.nivel || 'area', area: obj.area || 'Operaciones', owner: obj.owner || 'Director',
          avance_pct: 0, semaforo: 'amarillo', estatus: obj.estatus || 'borrador',
          periodo: new Date().toISOString().slice(0, 7), ...OkrsData._meta({ estatus: obj.estatus || 'borrador' })
        };
        OkrsData.data.objetivos.unshift(row);
        if (obj.parent_id) {
          OkrsData.data.alineacion_map.push({
            id: OkrsData._uid('ALN'), parent_id: obj.parent_id, child_id: id,
            nivel: row.nivel, area: row.area, peso_alineacion: 70, estatus: 'activo', ...OkrsData._meta()
          });
        }
        OkrsData.log('objetivos', id, 'sync_crear', row.titulo);
      } else if (row) {
        Object.assign(row, obj, { updated_at: OkrsData._ts() });
        OkrsData.log('objetivos', id, 'sync_update', row.titulo);
      }
      if (!this._inRecalc) OkrsData._recalcAll();
      else this.propagateOkrsKpis(OkrsData.data.kpis);
    }
    if (window.BiData?.data) {
      BiData.data.alertas_bi = BiData.data.alertas_bi || [];
      BiData.data.alertas_bi.unshift({
        id: 'ALR-OKR-' + id.slice(-5), modulo: 'OKRs', severidad: 'info',
        mensaje: `OKR actualizado: ${obj.titulo || id}`, fecha: this._ts()
      });
    }
    return id;
  },

  onKrProgress(payload) {
    if (!payload?.id) return null;
    if (window.OkrsData?.data) {
      const kr = OkrsData.data.key_results.find(k => k.id === payload.id);
      if (kr) {
        kr.actual_valor = payload.actual_valor ?? kr.actual_valor;
        if (payload.confianza) kr.confianza = payload.confianza;
        kr.avance_pct = kr.meta_valor ? Math.min(100, Math.round((kr.actual_valor / kr.meta_valor) * 100)) : kr.avance_pct;
        kr.updated_at = OkrsData._ts();
        OkrsData.log('key_results', payload.id, 'sync_progress', `Avance ${kr.avance_pct}%`);
        if (!this._inRecalc) OkrsData._recalcAll();
      }
    }
    if (window.KpisData?.data) {
      const kpi = KpisData.data.kpis_catalog.find(k => k.kr_id === payload.id || k.codigo === 'KR-' + payload.id);
      if (kpi) this._patchKpiRow(kpi, { valor_actual: payload.actual_valor, modulo: 'OKRs' });
    }
    return payload.id;
  },

  _patchKpiRow(row, kpi) {
    if (!row) return;
    Object.assign(row, kpi, { updated_at: KpisData._ts() });
    const umb = KpisData.data.umbrales.find(u => u.kpi_id === row.id);
    row.semaforo = KpisData._semaforo(row.valor_actual, row.meta, umb ? { verde: 0.95, amarillo: 0.85 } : null, row.invertido);
    if (window.BiData?.data) {
      BiData.data.kpis_tiempo_real = BiData.data.kpis_tiempo_real || [];
      const ex = BiData.data.kpis_tiempo_real.find(k => k.kpi_id === row.id);
      if (ex) ex.valor = row.valor_actual;
      else BiData.data.kpis_tiempo_real.unshift({ kpi_id: row.id, nombre: row.nombre, valor: row.valor_actual, ts: this._ts() });
    }
  },

  onKpiUpdate(kpi) {
    if (!kpi) return null;
    const id = kpi.id || 'KPI-' + Date.now().toString(36).toUpperCase().slice(-5);
    let patched = null;
    if (window.KpisData?.data) {
      const row = KpisData.data.kpis_catalog.find(k => k.id === id);
      if (row) {
        this._patchKpiRow(row, kpi);
        patched = row;
        KpisData.log('kpis_catalog', id, 'sync_update', row.nombre);
        if (!this._inRecalc) KpisData._recalcAll();
      }
    }
    if (window.AnalyticsData?.data && (kpi.semaforo === 'rojo' || patched?.semaforo === 'rojo')) {
      AnalyticsData.data.anomalias = AnalyticsData.data.anomalias || [];
      AnalyticsData.data.anomalias.unshift({
        id: 'ANO-' + Date.now().toString(36).slice(-5), fuente: kpi.modulo || 'KPIs',
        metrica: kpi.nombre || id, severidad: 'alta', fecha: this._ts(), estatus: 'abierta'
      });
    }
    if ((kpi.semaforo === 'rojo') && window.GrcSync?.onRiesgo) {
      GrcSync.onRiesgo({ nombre: 'KPI crítico: ' + (kpi.nombre || id), categoria: 'Estratégico', probabilidad: 3, impacto: 4 });
    }
    return id;
  },

  onEtlJob(job) {
    if (window.BiData?.data && job?.id) {
      const j = BiData.data.etl_jobs.find(e => e.id === job.id);
      if (j) Object.assign(j, job, { ultima_ejecucion: this._ts() });
      BiData.log('etl_jobs', job.id, 'sync_etl', job.nombre || job.id);
      if (!this._inRecalc) BiData._recalcAll();
    }
    return job?.id;
  },

  onSelfServiceReport(row) {
    if (window.BiData?.data) {
      BiData.data.reportes_self_service = BiData.data.reportes_self_service || [];
      const id = row.id || 'SSR-' + Date.now().toString(36).toUpperCase().slice(-5);
      BiData.data.reportes_self_service.unshift({ id, ...row, fecha: this._ts(), ...BiData._meta() });
      BiData.log('self_service', id, 'crear', row.nombre || 'Reporte');
    }
    return row?.id;
  },

  onWhatIf(scenario) {
    if (window.AnalyticsData?.data) {
      AnalyticsData.data.what_if_runs = AnalyticsData.data.what_if_runs || [];
      const id = scenario.id || 'WIF-' + Date.now().toString(36).toUpperCase().slice(-5);
      AnalyticsData.data.what_if_runs.unshift({
        id, variables: scenario.variables, resultado: scenario.resultado || Math.round(85 + Math.random() * 12),
        impacto_financiero: scenario.impacto || Math.round(50000 + Math.random() * 200000),
        fecha: this._ts(), ...AnalyticsData._meta()
      });
      AnalyticsData.log('what_if', id, 'simular', 'Escenario what-if');
    }
    if (window.BiData?.data) {
      BiData.data.escenarios = BiData.data.escenarios || [];
      BiData.data.escenarios.unshift({ id: 'ESC-' + Date.now().toString(36).slice(-5), tipo: 'what-if', ...scenario, fecha: this._ts() });
    }
    return scenario?.id;
  },

  onMonteCarlo(sim) {
    if (window.AnalyticsData?.data) {
      const id = sim.id || 'MC-' + Date.now().toString(36).toUpperCase().slice(-5);
      AnalyticsData.data.monte_carlo_runs = AnalyticsData.data.monte_carlo_runs || [];
      AnalyticsData.data.monte_carlo_runs.unshift({
        id, iteraciones: sim.iteraciones || 10000, p10: sim.p10 || 0.72, p50: sim.p50 || 0.85, p90: sim.p90 || 0.94,
        variable: sim.variable || 'Ingresos', fecha: this._ts(), ...AnalyticsData._meta()
      });
      AnalyticsData.log('monte_carlo', id, 'ejecutar', `${sim.iteraciones || 10000} iteraciones`);
    }
    return sim?.id;
  },

  onExperimento(exp) {
    if (window.AnalyticsData?.data) {
      const id = exp.id || 'EXP-' + Date.now().toString(36).toUpperCase().slice(-5);
      AnalyticsData.data.experimentos = AnalyticsData.data.experimentos || [];
      AnalyticsData.data.experimentos.unshift({
        id, nombre: exp.nombre || 'Experimento', modelo: exp.modelo || 'ML-001',
        metrica: exp.metrica || 'accuracy', valor: exp.valor || 0.87, estatus: 'completado',
        fecha: this._ts(), ...AnalyticsData._meta({ estatus: 'completado' })
      });
      AnalyticsData.log('experimentos', id, 'completar', exp.nombre);
    }
    return exp?.id;
  },

  onModelDeployed(model) {
    if (window.AnalyticsData?.data && model?.id) {
      const m = AnalyticsData.data.modelos_ml.find(x => x.id === model.id);
      if (m) { m.estatus = 'produccion'; m.deployed_at = this._ts(); m.accuracy = model.accuracy || m.accuracy; }
      AnalyticsData.log('modelos_ml', model.id, 'deploy', model.nombre || model.id);
    }
    if (window.BiData?.data) {
      BiData.data.modelos_activos = BiData.data.modelos_activos || [];
      BiData.data.modelos_activos.unshift({ model_id: model.id, nombre: model.nombre, fecha: this._ts() });
    }
    return model?.id;
  }
};

window.IntelligenceSync = IntelligenceSync;