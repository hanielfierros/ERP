/**
 * GRC SYNC V20 — Puente Calidad + ISO + Riesgos + Compliance
 */
const GrcSync = {
  _ts() { return new Date().toISOString(); },

  recalcAll() {
    if (window.CalidadData?.data) CalidadData._recalcAll();
    if (window.IsoData?.data) IsoData._recalcAll();
    if (window.RiesgosData?.data) RiesgosData._recalcAll();
    if (window.ComplianceData?.data) ComplianceData._recalcAll();
  },

  onNoConformidad(nc) {
    const id = nc.id || 'NC-' + Date.now().toString(36).toUpperCase().slice(-5);
    const base = { id, fecha: nc.fecha || new Date().toISOString().slice(0, 10), severidad: nc.severidad || 'media', descripcion: nc.descripcion, origen: nc.origen || 'Calidad', estatus: 'abierta' };
    if (window.CalidadData?.data && !CalidadData.data.no_conformidades.some(n => n.id === id)) {
      CalidadData.data.no_conformidades.unshift({ ...base, clasificacion: nc.clasificacion || 'Proceso', ...CalidadData._meta({ estatus: 'abierta' }) });
      CalidadData.log('no_conformidades', id, 'registrar', nc.descripcion);
    }
    if (window.IsoData?.data && !IsoData.data.no_conformidades_iso.some(n => n.id === id)) {
      IsoData.data.no_conformidades_iso.unshift({ ...base, norma: nc.norma || 'ISO 9001', ...IsoData._meta({ estatus: 'abierta' }) });
      IsoData.log('no_conformidades_iso', id, 'sync_calidad', nc.descripcion);
    }
    if (window.ComplianceData?.data && nc.regulatorio && !ComplianceData.data.no_conformidades_reg.some(n => n.id === id)) {
      ComplianceData.data.no_conformidades_reg.unshift({ ...base, marco: nc.marco || 'Legal', ...ComplianceData._meta({ estatus: 'abierta' }) });
      ComplianceData.log('no_conformidades_reg', id, 'sync_grc', nc.descripcion);
    }
    this.recalcAll();
    return id;
  },

  onCapa(capa) {
    const id = capa.id || 'CAPA-' + Date.now().toString(36).toUpperCase().slice(-5);
    const row = { id, nc_id: capa.nc_id, tipo: capa.tipo || 'correctiva', responsable: capa.responsable || 'Responsable SGC', fecha_compromiso: capa.fecha_compromiso || new Date().toISOString().slice(0, 10), estatus: 'abierta', descripcion: capa.descripcion };
    if (window.CalidadData?.data) {
      const arr = capa.tipo === 'preventiva' ? CalidadData.data.acciones_preventivas : CalidadData.data.acciones_correctivas;
      if (!arr.some(c => c.id === id)) { arr.unshift({ ...row, ...CalidadData._meta({ estatus: 'abierta' }) }); CalidadData.log('capa', id, 'crear', capa.descripcion); }
    }
    if (window.IsoData?.data && !IsoData.data.capa.some(c => c.id === id)) {
      IsoData.data.capa.unshift({ ...row, ...IsoData._meta({ estatus: 'abierta' }) });
      IsoData.log('capa', id, 'sync_calidad', capa.descripcion);
    }
    if (window.ComplianceData?.data && !ComplianceData.data.capa_compliance.some(c => c.id === id)) {
      ComplianceData.data.capa_compliance.unshift({ ...row, ...ComplianceData._meta({ estatus: 'abierta' }) });
      ComplianceData.log('capa_compliance', id, 'sync_grc', capa.descripcion);
    }
    this.recalcAll();
    return id;
  },

  onRiesgo(riesgo) {
    const id = riesgo.id || 'RSK-' + Date.now().toString(36).toUpperCase().slice(-5);
    const row = {
      id, codigo: id, nombre: riesgo.nombre, categoria: riesgo.categoria || 'Operativo',
      probabilidad: riesgo.probabilidad || 3, impacto: riesgo.impacto || 3, nivel: 0,
      tratamiento: riesgo.tratamiento || 'reducir', estatus: 'activo', fecha: new Date().toISOString().slice(0, 10)
    };
    row.nivel = row.probabilidad * row.impacto;
    if (window.RiesgosData?.data && !RiesgosData.data.riesgos.some(r => r.id === id)) {
      RiesgosData.data.riesgos.unshift({ ...row, ...RiesgosData._meta({ estatus: 'activo' }) });
      RiesgosData.log('riesgos', id, 'identificar', riesgo.nombre);
    }
    if (window.CalidadData?.data && !CalidadData.data.riesgos_calidad.some(r => r.id === id)) {
      CalidadData.data.riesgos_calidad.unshift({ ...row, ...CalidadData._meta({ estatus: 'activo' }) });
    }
    if (window.IsoData?.data && !IsoData.data.riesgos_iso.some(r => r.id === id)) {
      IsoData.data.riesgos_iso.unshift({ ...row, ...IsoData._meta({ estatus: 'activo' }) });
    }
    if (window.ComplianceData?.data && !ComplianceData.data.riesgos_compliance.some(r => r.id === id)) {
      ComplianceData.data.riesgos_compliance.unshift({ ...row, ...ComplianceData._meta({ estatus: 'activo' }) });
    }
    this.recalcAll();
    return id;
  },

  onHallazgoAuditoria(h) {
    const id = h.id || 'HAL-' + Date.now().toString(36).toUpperCase().slice(-5);
    if (window.CalidadData?.data) {
      CalidadData.data.auditorias.forEach(a => { if (a.id === h.auditoria_id) a.hallazgos = (a.hallazgos || 0) + 1; });
      CalidadData.log('auditorias', h.auditoria_id, 'hallazgo', h.descripcion);
    }
    const ncId = this.onNoConformidad({ id: 'NC-' + id, descripcion: h.descripcion, severidad: h.severidad || 'media', origen: 'Auditoría', norma: h.norma });
    if (h.crear_capa) this.onCapa({ nc_id: ncId, descripcion: 'CAPA por hallazgo ' + id, responsable: h.responsable });
    this.recalcAll();
    return id;
  },

  onIncidenteCompliance(inc) {
    const id = inc.id || 'INC-CMP-' + Date.now().toString(36).toUpperCase().slice(-5);
    if (window.ComplianceData?.data) {
      ComplianceData.data.incidentes_compliance.unshift({ id, ...inc, estatus: 'abierto', fecha: new Date().toISOString().slice(0, 10), ...ComplianceData._meta({ estatus: 'abierto' }) });
      ComplianceData.log('incidentes', id, 'registrar', inc.descripcion);
    }
    if (inc.riesgo) this.onRiesgo({ nombre: inc.descripcion, categoria: 'Legal/Regulatorio', probabilidad: 4, impacto: 4 });
    this.recalcAll();
    return id;
  }
};

window.GrcSync = GrcSync;