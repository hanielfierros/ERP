/* Advanced Filters Component */
const Filters = {
  create(container, filterDefs, onApply) {
    const el = typeof container === 'string' ? document.getElementById(container) : container;
    if (!el) return;

    el.innerHTML = `
      <div class="filter-panel" id="filter-panel">
        ${filterDefs.map(f => `
          <div class="filter-group">
            <label>${f.label}</label>
            ${f.type === 'select' ? `
              <select data-filter="${f.field}">
                <option value="">Todos</option>
                ${(f.options || []).map(o => `<option value="${o}">${o}</option>`).join('')}
              </select>
            ` : f.type === 'date' ? `
              <input type="date" data-filter="${f.field}">
            ` : f.type === 'daterange' ? `
              <input type="date" data-filter="${f.field}_from" placeholder="Desde" style="margin-bottom:2px">
              <input type="date" data-filter="${f.field}_to" placeholder="Hasta">
            ` : `
              <input type="text" data-filter="${f.field}" placeholder="${f.placeholder || ''}">
            `}
          </div>
        `).join('')}
        <div class="filter-group" style="align-self:flex-end">
          <label>&nbsp;</label>
          <div style="display:flex;gap:4px">
            <button class="btn btn-sm btn-primary" id="filter-apply">Aplicar</button>
            <button class="btn btn-sm" id="filter-clear">Limpiar</button>
          </div>
        </div>
      </div>`;

    el.querySelector('#filter-apply')?.addEventListener('click', () => {
      const values = {};
      el.querySelectorAll('[data-filter]').forEach(input => {
        if (input.value) values[input.dataset.filter] = input.value;
      });
      if (onApply) onApply(values);
      Notifications.toast('Filtros aplicados');
    });

    el.querySelector('#filter-clear')?.addEventListener('click', () => {
      el.querySelectorAll('[data-filter]').forEach(input => { input.value = ''; });
      if (onApply) onApply({});
      Notifications.toast('Filtros limpiados');
    });
  },

  defaultFilters() {
    return [
      { label: 'Periodo', field: 'periodo', type: 'select', options: ['Jun 2026', 'May 2026', 'Q2 2026', 'YTD 2026'] },
      { label: 'Departamento', field: 'departamento', type: 'select', options: ['Finanzas', 'Operaciones', 'Comercial', 'RRHH', 'Aduanas', 'Logística'] },
      { label: 'Estado', field: 'estado', type: 'select', options: ['Activo', 'Pendiente', 'En Proceso', 'Completado', 'Cancelado'] },
      { label: 'Prioridad', field: 'prioridad', type: 'select', options: ['Alta', 'Media', 'Baja'] },
      { label: 'Fecha', field: 'fecha', type: 'daterange' },
      { label: 'Responsable', field: 'responsable', type: 'text', placeholder: 'Buscar...' }
    ];
  },

  applyToData(data, filters) {
    return data.filter(row => {
      return Object.entries(filters).every(([key, val]) => {
        if (key.endsWith('_from')) {
          const field = key.replace('_from', '');
          return !val || row[field] >= val;
        }
        if (key.endsWith('_to')) {
          const field = key.replace('_to', '');
          return !val || row[field] <= val;
        }
        return !val || String(row[key]).toLowerCase().includes(String(val).toLowerCase());
      });
    });
  }
};

window.Filters = Filters;