/**
 * COMERCIAL SYNC V18 — Puente unificado Ventas + CRM + Marketing
 * Sincroniza leads, oportunidades, pedidos y campañas en tiempo real.
 */
const ComercialSync = {
  _ts() { return new Date().toISOString(); },

  recalcAll() {
    if (window.VentasData?.data) VentasData._recalcAll();
    if (window.CrmData?.data) CrmData._recalcAll();
    if (window.MarketingData?.data) MarketingData._recalcAll();
  },

  onLeadCreated(lead) {
    if (window.CrmData?.data) {
      const exists = CrmData.data.leads.some(l => l.id === lead.id);
      if (!exists) CrmData.data.leads.unshift({ ...lead, origen: lead.origen || 'Marketing', estatus: 'nuevo', ...CrmData._meta({ estatus: 'nuevo' }) });
      CrmData.log('leads', lead.id, 'sync_marketing', 'Lead desde campaña ' + (lead.campana_id || ''));
    }
    if (window.MarketingData?.data && lead.campana_id) {
      const camp = MarketingData.data.campanas.find(c => c.id === lead.campana_id);
      if (camp) { camp.leads_generados = (camp.leads_generados || 0) + 1; MarketingData._save(); }
    }
    this.recalcAll();
  },

  onLeadConverted(leadId, clienteNombre) {
    if (window.CrmData?.data) {
      const lead = CrmData.data.leads.find(l => l.id === leadId);
      if (lead) { lead.estatus = 'convertido'; lead.updated_at = this._ts(); }
      const oppId = 'OPP-' + leadId;
      if (!CrmData.data.oportunidades.some(o => o.lead_id === leadId)) {
        CrmData.data.oportunidades.unshift({
          id: oppId, lead_id: leadId, cliente: clienteNombre || lead?.nombre || 'Cliente',
          valor: lead?.valor_estimado || 45000, etapa: 'calificacion', probabilidad: 35,
          fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7),
          vendedor: 'Equipo Comercial', estatus: 'abierta', ...CrmData._meta({ estatus: 'abierta' })
        });
      }
      CrmData.log('leads', leadId, 'convertir', clienteNombre);
    }
    if (window.VentasData?.data) {
      const cliId = 'CLI-' + leadId.replace('LEAD-', '');
      if (!VentasData.data.clientes.some(c => c.lead_id === leadId)) {
        VentasData.data.clientes.unshift({
          id: cliId, lead_id: leadId, nombre: clienteNombre, tipo: 'Potencial', segmento: 'Nuevo',
          credito_limite: 50000, credito_usado: 0, contacto: clienteNombre, email: 'contacto@cliente.mx',
          ciudad: 'Culiacán', estatus: 'activo', ...VentasData._meta()
        });
      }
      VentasData.log('clientes', cliId, 'sync_crm', 'Cliente desde lead ' + leadId);
    }
    this.recalcAll();
  },

  onOportunidadGanada(oppId) {
    if (window.CrmData?.data) {
      const opp = CrmData.data.oportunidades.find(o => o.id === oppId);
      if (opp) { opp.etapa = 'cierre'; opp.estatus = 'ganada'; opp.probabilidad = 100; opp.updated_at = this._ts(); }
      CrmData.log('oportunidades', oppId, 'ganar', opp?.cliente);
    }
    if (window.VentasData?.data && window.CrmData?.data) {
      const opp = CrmData.data.oportunidades.find(o => o.id === oppId);
      if (opp) {
        const pedId = VentasData._uid('PED');
        VentasData.data.pedidos.unshift({
          id: pedId, folio: pedId, oportunidad_id: oppId, cliente_id: opp.cliente_id || null,
          cliente: opp.cliente, fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7),
          subtotal: opp.valor, iva: Math.round(opp.valor * 0.16), total: Math.round(opp.valor * 1.16),
          estatus: 'confirmado', canal: 'CRM', ...VentasData._meta({ estatus: 'confirmado' })
        });
        VentasData.log('pedidos', pedId, 'sync_crm', 'Pedido desde oportunidad ' + oppId);
      }
    }
    this.recalcAll();
  },

  onPedidoFacturado(pedidoId) {
    if (window.VentasData?.data) {
      const ped = VentasData.data.pedidos.find(p => p.id === pedidoId);
      if (ped) {
        ped.estatus = 'facturado'; ped.updated_at = this._ts();
        const facId = VentasData._uid('FAC');
        VentasData.data.facturas.unshift({
          id: facId, folio: facId, pedido_id: pedidoId, cliente: ped.cliente, fecha: new Date().toISOString().slice(0, 10),
          periodo: new Date().toISOString().slice(0, 7), subtotal: ped.subtotal, iva: ped.iva, total: ped.total,
          cfdi: 'CFDI-4.0-' + facId, estatus: 'emitida', ...VentasData._meta({ estatus: 'emitida' })
        });
      }
    }
    this.recalcAll();
  },

  onCampanaLead(campanaId, nombre, email) {
    const leadId = 'LEAD-' + Date.now().toString(36).toUpperCase().slice(-6);
    this.onLeadCreated({
      id: leadId, nombre, email, campana_id: campanaId, valor_estimado: 25000 + Math.random() * 75000,
      fecha: new Date().toISOString().slice(0, 10), periodo: new Date().toISOString().slice(0, 7)
    });
    return leadId;
  }
};

window.ComercialSync = ComercialSync;