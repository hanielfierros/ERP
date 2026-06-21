/**
 * INDUSTRIAL SYNC V24 — Puente Mantenimiento + Producción + Manufactura
 * Fix V24: guard anti-recursión (_inRecalc) — sin ciclos _recalcAll ↔ recalcAll
 */
const IndustrialSync = {
  _ts() { return new Date().toISOString(); },
  _inRecalc: false,

  recalcAll() {
    if (this._inRecalc) return;
    this._inRecalc = true;
    try {
      if (window.MantenimientoData?.data) MantenimientoData._recalcAll();
      if (window.ProduccionData?.data) ProduccionData._recalcAll();
      if (window.ManufacturaData?.data) ManufacturaData._recalcAll();
      this.propagateManufacturaProduccion();
    } finally {
      this._inRecalc = false;
    }
  },

  /** Propaga OEE línea Manufactura → Producción (sin re-entrar a _recalcAll) */
  propagateManufacturaProduccion() {
    if (!window.ManufacturaData?.data || !window.ProduccionData?.data) return;
    const kpis = ManufacturaData.data.kpis_linea || [];
    ProduccionData.data.lineas_produccion?.forEach(ln => {
      const kl = kpis.find(k => k.linea === ln.nombre);
      if (kl) ln.oee_actual = kl.oee_pct;
    });
  },

  recalcManufactura() {
    this.propagateManufacturaProduccion();
  },

  onOrden(ot) {
    const id = ot.id || 'OT-' + Date.now().toString(36).toUpperCase().slice(-5);
    const row = {
      id, tipo: ot.tipo || 'correctivo', activo_id: ot.activo_id, activo: ot.activo || '—',
      descripcion: ot.descripcion || 'Orden de trabajo', prioridad: ot.prioridad || 'media',
      tecnico: ot.tecnico || 'Técnico asignado', fecha: ot.fecha || new Date().toISOString().slice(0, 10),
      estatus: ot.estatus || 'abierta', costo_estimado: ot.costo_estimado || 0
    };
    if (window.MantenimientoData?.data && !MantenimientoData.data.ordenes_trabajo.some(o => o.id === id)) {
      MantenimientoData.data.ordenes_trabajo.unshift({ ...row, ...MantenimientoData._meta({ estatus: row.estatus }) });
      MantenimientoData.log('ordenes_trabajo', id, 'crear', row.descripcion);
    }
    if (row.activo_id && window.ProduccionData?.data) {
      const paro = {
        id: 'PARO-MT-' + id.slice(-5), linea_id: ot.linea_id || 'LN-001', linea: ot.linea || 'Línea Principal',
        motivo: 'Mantenimiento: ' + row.descripcion, tipo: 'mantenimiento', duracion_min: ot.duracion_min || 45,
        fecha: row.fecha, estatus: row.estatus === 'cerrada' ? 'cerrado' : 'activo', ot_id: id
      };
      if (!ProduccionData.data.paros_linea.some(p => p.ot_id === id)) {
        ProduccionData.data.paros_linea.unshift({ ...paro, ...ProduccionData._meta({ estatus: paro.estatus }) });
        ProduccionData.log('paros_linea', paro.id, 'sync_mantenimiento', paro.motivo);
      }
    }
    this.recalcAll();
    return id;
  },

  onFalla(falla) {
    const id = falla.id || 'FLA-' + Date.now().toString(36).toUpperCase().slice(-5);
    const row = {
      id, activo_id: falla.activo_id, activo: falla.activo || '—', descripcion: falla.descripcion,
      severidad: falla.severidad || 'media', causa_raiz: falla.causa_raiz || 'En investigación',
      fecha: falla.fecha || new Date().toISOString().slice(0, 10), estatus: 'abierta',
      paro_linea: falla.paro_linea || false, linea_id: falla.linea_id
    };
    if (window.MantenimientoData?.data && !MantenimientoData.data.fallas.some(f => f.id === id)) {
      MantenimientoData.data.fallas.unshift({ ...row, ...MantenimientoData._meta({ estatus: 'abierta' }) });
      MantenimientoData.log('fallas', id, 'registrar', row.descripcion);
      this.onOrden({ id: 'OT-' + id.slice(-5), tipo: 'correctivo', activo_id: row.activo_id, activo: row.activo, descripcion: 'Correctivo por falla ' + id, prioridad: row.severidad === 'alta' ? 'alta' : 'media', linea_id: row.linea_id });
    }
    if (row.paro_linea) {
      this.onParoLinea({ id: 'PARO-' + id.slice(-5), linea_id: row.linea_id || 'LN-001', motivo: row.descripcion, tipo: 'falla', severidad: row.severidad });
    }
    if (window.GrcSync && row.severidad === 'alta') {
      GrcSync.onRiesgo({ nombre: 'Falla crítica: ' + row.descripcion.slice(0, 60), categoria: 'Operativo', probabilidad: 4, impacto: 4 });
    }
    this.recalcAll();
    return id;
  },

  onOrdenProduccion(orden) {
    const id = orden.id || 'OP-' + Date.now().toString(36).toUpperCase().slice(-5);
    const row = {
      id, producto: orden.producto || 'Producto', linea_id: orden.linea_id || 'LN-001', linea: orden.linea || 'Línea 1',
      cantidad_plan: orden.cantidad_plan || 1000, cantidad_real: orden.cantidad_real || 0,
      fecha_inicio: orden.fecha_inicio || new Date().toISOString().slice(0, 10), estatus: 'programada',
      prioridad: orden.prioridad || 'normal', scrap_pct: 0, oee: 0
    };
    if (window.ProduccionData?.data && !ProduccionData.data.ordenes_produccion.some(o => o.id === id)) {
      ProduccionData.data.ordenes_produccion.unshift({ ...row, ...ProduccionData._meta({ estatus: row.estatus }) });
      ProduccionData.log('ordenes_produccion', id, 'crear', row.producto);
    }
    if (window.ManufacturaData?.data && !ManufacturaData.data.ordenes_manufactura.some(o => o.op_ref === id)) {
      const ofId = 'OF-' + id.slice(-5);
      ManufacturaData.data.ordenes_manufactura.unshift({
        id: ofId, op_ref: id, producto: row.producto, linea: row.linea, cantidad: row.cantidad_plan,
        estatus: 'programada', ...ManufacturaData._meta({ estatus: 'programada' })
      });
      ManufacturaData.log('ordenes_manufactura', ofId, 'sync_produccion', row.producto);
    }
    this.recalcAll();
    return id;
  },

  onParoLinea(paro) {
    const id = paro.id || 'PARO-' + Date.now().toString(36).toUpperCase().slice(-5);
    const row = {
      id, linea_id: paro.linea_id || 'LN-001', linea: paro.linea || 'Línea 1',
      motivo: paro.motivo || 'Paro no programado', tipo: paro.tipo || 'no_planificado',
      duracion_min: paro.duracion_min || 30, fecha: paro.fecha || new Date().toISOString().slice(0, 10),
      estatus: 'activo', severidad: paro.severidad || 'media'
    };
    if (window.ProduccionData?.data && !ProduccionData.data.paros_linea.some(p => p.id === id)) {
      ProduccionData.data.paros_linea.unshift({ ...row, ...ProduccionData._meta({ estatus: 'activo' }) });
      ProduccionData.log('paros_linea', id, 'registrar', row.motivo);
    }
    if (window.MantenimientoData?.data && paro.tipo === 'falla') {
      const act = MantenimientoData.data.activos?.find(a => a.linea_id === row.linea_id);
      if (act) this.onFalla({ activo_id: act.id, activo: act.nombre, descripcion: row.motivo, severidad: row.severidad, paro_linea: false });
    }
    if (window.ManufacturaData?.data) {
      ManufacturaData.data.alertas_scada = ManufacturaData.data.alertas_scada || [];
      ManufacturaData.data.alertas_scada.unshift({
        id: 'SCADA-' + id.slice(-5), sensor: 'LINEA-' + row.linea_id, valor: 0, umbral: 1,
        mensaje: 'Paro línea: ' + row.motivo, fecha: this._ts(), estatus: 'alerta'
      });
    }
    this.recalcAll();
    return id;
  },

  onOrdenFabricacion(of) {
    const id = of.id || 'OF-' + Date.now().toString(36).toUpperCase().slice(-5);
    const row = {
      id, producto_id: of.producto_id, producto: of.producto || 'Producto', bom_id: of.bom_id,
      cantidad: of.cantidad || 500, linea: of.linea || 'Ensamble A', estatus: 'programada',
      fecha: of.fecha || new Date().toISOString().slice(0, 10), scrap_pct: 0, oee: 0
    };
    if (window.ManufacturaData?.data && !ManufacturaData.data.ordenes_manufactura.some(o => o.id === id)) {
      ManufacturaData.data.ordenes_manufactura.unshift({ ...row, ...ManufacturaData._meta({ estatus: row.estatus }) });
      ManufacturaData.log('ordenes_manufactura', id, 'crear', row.producto);
    }
    if (window.ProduccionData?.data) {
      const opId = of.op_ref || 'OP-' + id.slice(-5);
      if (!ProduccionData.data.ordenes_produccion.some(o => o.id === opId)) {
        this.onOrdenProduccion({ id: opId, producto: row.producto, linea: row.linea, cantidad_plan: row.cantidad });
      }
    }
    this.recalcAll();
    return id;
  },

  onEcoCambio(eco) {
    const id = eco.id || 'ECO-' + Date.now().toString(36).toUpperCase().slice(-5);
    const row = {
      id, titulo: eco.titulo || 'Cambio de ingeniería', producto: eco.producto, bom_afectada: eco.bom_afectada,
      impacto: eco.impacto || 'medio', solicitante: eco.solicitante || 'Ing. Manufactura',
      paso: eco.paso || 1, estatus: 'pendiente', fecha: new Date().toISOString().slice(0, 10)
    };
    if (window.ManufacturaData?.data && !ManufacturaData.data.eco_cambios.some(e => e.id === id)) {
      ManufacturaData.data.eco_cambios.unshift({ ...row, ...ManufacturaData._meta({ estatus: row.estatus }) });
      ManufacturaData.log('eco_cambios', id, 'solicitar', row.titulo);
    }
    this.recalcAll();
    return id;
  },

  onScadaAlert(alert) {
    const id = alert.id || 'IOT-' + Date.now().toString(36).toUpperCase().slice(-5);
    if (window.ManufacturaData?.data) {
      ManufacturaData.data.alertas_scada = ManufacturaData.data.alertas_scada || [];
      ManufacturaData.data.alertas_scada.unshift({ id, ...alert, fecha: this._ts(), estatus: 'alerta' });
    }
    if (window.MantenimientoData?.data && (alert.tipo === 'vibracion' || alert.tipo === 'temperatura')) {
      MantenimientoData.data.sensores_iot?.forEach(s => {
        if (s.id === alert.sensor_id) { s.valor = alert.valor; s.estado = alert.valor > s.umbral ? 'alerta' : 'normal'; }
      });
      if (alert.valor > (alert.umbral || 100)) {
        this.onFalla({ activo_id: alert.activo_id, activo: alert.activo, descripcion: 'Alerta IoT ' + alert.tipo + ': ' + alert.valor, severidad: 'alta', paro_linea: true, linea_id: alert.linea_id });
      }
    }
    this.recalcAll();
    return id;
  },

  onConsumoMaterial(consumo) {
    const id = consumo.id || 'CON-' + Date.now().toString(36).toUpperCase().slice(-5);
    if (window.ProduccionData?.data) {
      ProduccionData.data.consumo_materiales = ProduccionData.data.consumo_materiales || [];
      ProduccionData.data.consumo_materiales.unshift({
        id, material: consumo.material, cantidad: consumo.cantidad, orden_id: consumo.orden_id,
        fecha: new Date().toISOString().slice(0, 10), ...ProduccionData._meta()
      });
      ProduccionData.log('consumo_materiales', id, 'consumir', consumo.material);
    }
    if (window.ManufacturaData?.data) {
      ManufacturaData.data.movimientos_wip = ManufacturaData.data.movimientos_wip || [];
      ManufacturaData.data.movimientos_wip.unshift({
        id: 'WIP-' + id.slice(-5), material: consumo.material, cantidad: consumo.cantidad,
        tipo: 'consumo', fecha: new Date().toISOString().slice(0, 10), ...ManufacturaData._meta()
      });
    }
    this.recalcAll();
    return id;
  }
};

window.IndustrialSync = IndustrialSync;