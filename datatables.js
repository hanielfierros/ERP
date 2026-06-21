/* Excel-like DataTable Component */
class DataTable {
  constructor(container, options = {}) {
    this.container = typeof container === 'string' ? document.getElementById(container) : container;
    this.options = {
      columns: options.columns || [],
      data: options.data || [],
      pageSize: options.pageSize || 15,
      frozenColumns: options.frozenColumns || 1,
      editable: options.editable || false,
      groupBy: options.groupBy || null,
      showTotals: options.showTotals || false,
      totalColumns: options.totalColumns || [],
      onRowClick: options.onRowClick || null,
      onDrillDown: options.onDrillDown || null,
      exportable: options.exportable !== false,
      importable: options.importable || false,
      selectable: options.selectable !== false,
      id: options.id || 'dt-' + Date.now()
    };
    this.currentPage = 1;
    this.sortCol = null;
    this.sortDir = 'asc';
    this.searchTerm = '';
    this.selectedRows = new Set();
    this.filteredData = [...this.options.data];
    this.render();
  }

  render() {
    const id = this.options.id;
    this.container.innerHTML = `
      <div class="data-table-wrapper" id="${id}-wrapper">
        <div class="data-table-toolbar">
          <div class="toolbar-left">
            <div class="data-table-search">
              <input type="search" placeholder="Buscar..." id="${id}-search">
            </div>
            ${this.options.groupBy ? `<button class="btn btn-sm" id="${id}-group">Agrupar</button>` : ''}
            ${this.options.frozenColumns ? `<button class="btn btn-sm" id="${id}-freeze">Congelar columnas</button>` : ''}
          </div>
          <div class="toolbar-right">
            ${this.options.importable ? `<button class="btn btn-sm" id="${id}-import">Importar</button>` : ''}
            ${this.options.exportable ? `<button class="btn btn-sm" id="${id}-export-csv">CSV</button><button class="btn btn-sm" id="${id}-export-xls">Excel</button>` : ''}
            <span id="${id}-selection-info" style="font-size:11px;color:var(--text-tertiary)"></span>
          </div>
        </div>
        <div class="data-table-container" id="${id}-container">
          <table class="data-table" id="${id}-table">
            <thead><tr id="${id}-thead"></tr></thead>
            <tbody id="${id}-tbody"></tbody>
            ${this.options.showTotals ? `<tfoot><tr id="${id}-tfoot" class="total-row"></tr></tfoot>` : ''}
          </table>
        </div>
        <div class="data-table-footer">
          <span id="${id}-info"></span>
          <div class="pagination" id="${id}-pagination"></div>
        </div>
      </div>`;
    this.bindEvents();
    this.applyFilters();
  }

  bindEvents() {
    const id = this.options.id;
    document.getElementById(`${id}-search`)?.addEventListener('input', (e) => {
      this.searchTerm = e.target.value.toLowerCase();
      this.currentPage = 1;
      this.applyFilters();
    });
    document.getElementById(`${id}-export-csv`)?.addEventListener('click', () => this.exportCSV());
    document.getElementById(`${id}-export-xls`)?.addEventListener('click', () => this.exportExcel());
    document.getElementById(`${id}-import`)?.addEventListener('click', () => this.importData());
  }

  applyFilters() {
    let data = [...this.options.data];
    if (this.searchTerm) {
      data = data.filter(row =>
        Object.values(row).some(v => String(v).toLowerCase().includes(this.searchTerm))
      );
    }
    if (this.sortCol !== null) {
      const col = this.options.columns[this.sortCol];
      data.sort((a, b) => {
        let va = a[col.field], vb = b[col.field];
        if (col.type === 'number' || col.type === 'currency') { va = Number(va); vb = Number(vb); }
        if (va < vb) return this.sortDir === 'asc' ? -1 : 1;
        if (va > vb) return this.sortDir === 'asc' ? 1 : -1;
        return 0;
      });
    }
    this.filteredData = data;
    this.renderTable();
  }

  renderTable() {
    const id = this.options.id;
    const thead = document.getElementById(`${id}-thead`);
    const tbody = document.getElementById(`${id}-tbody`);
    if (!thead || !tbody) return;

    thead.innerHTML = this.options.columns.map((col, i) => {
      const frozen = i < this.options.frozenColumns ? ' frozen' : '';
      const sorted = this.sortCol === i ? ' sorted' : '';
      return `<th class="${frozen}${sorted}" data-col="${i}">${col.label}<span class="sort-icon">↕</span></th>`;
    }).join('');

    if (this.options.selectable) {
      thead.innerHTML = '<th style="width:30px"><input type="checkbox" id="' + id + '-select-all"></th>' + thead.innerHTML;
    }

    thead.querySelectorAll('th[data-col]').forEach(th => {
      th.addEventListener('click', () => {
        const col = parseInt(th.dataset.col);
        if (this.sortCol === col) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
        else { this.sortCol = col; this.sortDir = 'asc'; }
        this.applyFilters();
      });
    });

    const start = (this.currentPage - 1) * this.options.pageSize;
    const pageData = this.filteredData.slice(start, start + this.options.pageSize);

    tbody.innerHTML = pageData.map((row, ri) => {
      const globalIdx = start + ri;
      const selected = this.selectedRows.has(globalIdx) ? ' selected' : '';
      let cells = this.options.columns.map((col, ci) => {
        let val = row[col.field] ?? '';
        if (col.type === 'currency') val = MockData.formatValue(val, 'currency');
        if (col.type === 'status') val = `<span class="status-pill ${row[col.field + 'Class'] || 'gray'}">${val}</span>`;
        if (col.drillDown) val = `<span class="drill-down-link" data-drill="${row.id}">${val}</span>`;
        const frozen = ci < this.options.frozenColumns ? ' frozen' : '';
        if (this.options.editable && col.editable) {
          return `<td class="${frozen} inline-edit" data-row="${globalIdx}" data-field="${col.field}">${val}</td>`;
        }
        return `<td class="${frozen}">${val}</td>`;
      }).join('');
      if (this.options.selectable) {
        cells = `<td><input type="checkbox" data-row="${globalIdx}" ${this.selectedRows.has(globalIdx) ? 'checked' : ''}></td>` + cells;
      }
      return `<tr class="${selected}" data-idx="${globalIdx}">${cells}</tr>`;
    }).join('');

    tbody.querySelectorAll('input[type=checkbox][data-row]').forEach(cb => {
      cb.addEventListener('change', (e) => {
        const idx = parseInt(e.target.dataset.row);
        if (e.target.checked) this.selectedRows.add(idx);
        else this.selectedRows.delete(idx);
        this.updateSelectionInfo();
      });
    });

    if (this.options.editable) {
      tbody.querySelectorAll('.inline-edit').forEach(td => {
        td.addEventListener('dblclick', () => {
          const field = td.dataset.field;
          const rowIdx = parseInt(td.dataset.row);
          const current = this.filteredData[rowIdx]?.[field] ?? '';
          td.innerHTML = `<input type="text" value="${current}">`;
          const input = td.querySelector('input');
          input.focus();
          input.addEventListener('blur', () => {
            if (this.filteredData[rowIdx]) this.filteredData[rowIdx][field] = input.value;
            this.applyFilters();
          });
          input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); });
        });
      });
    }

    tbody.querySelectorAll('.drill-down-link').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.options.onDrillDown) this.options.onDrillDown(el.dataset.drill);
      });
    });

    tbody.querySelectorAll('tr[data-idx]').forEach(tr => {
      tr.addEventListener('click', () => {
        if (this.options.onRowClick) this.options.onRowClick(this.filteredData[parseInt(tr.dataset.idx)]);
      });
    });

    if (this.options.showTotals) this.renderTotals();
    this.renderPagination();
    this.updateSelectionInfo();
  }

  renderTotals() {
    const tfoot = document.getElementById(`${this.options.id}-tfoot`);
    if (!tfoot) return;
    tfoot.innerHTML = this.options.columns.map((col, i) => {
      if (this.options.totalColumns.includes(col.field)) {
        const sum = this.filteredData.reduce((s, r) => s + (Number(r[col.field]) || 0), 0);
        return `<td>${col.type === 'currency' ? MockData.formatValue(sum, 'currency') : sum}</td>`;
      }
      return i === 0 ? '<td><strong>TOTALES</strong></td>' : '<td></td>';
    }).join('');
  }

  renderPagination() {
    const totalPages = Math.ceil(this.filteredData.length / this.options.pageSize) || 1;
    const id = this.options.id;
    const info = document.getElementById(`${id}-info`);
    const pag = document.getElementById(`${id}-pagination`);
    const start = (this.currentPage - 1) * this.options.pageSize + 1;
    const end = Math.min(this.currentPage * this.options.pageSize, this.filteredData.length);
    if (info) info.textContent = `Mostrando ${start}-${end} de ${this.filteredData.length} registros`;
    if (!pag) return;

    let html = `<button class="page-btn" data-page="prev">‹</button>`;
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= this.currentPage - 2 && i <= this.currentPage + 2)) {
        html += `<button class="page-btn ${i === this.currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
      } else if (i === this.currentPage - 3 || i === this.currentPage + 3) {
        html += `<span>...</span>`;
      }
    }
    html += `<button class="page-btn" data-page="next">›</button>`;
    pag.innerHTML = html;
    pag.querySelectorAll('.page-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.page;
        if (p === 'prev') this.currentPage = Math.max(1, this.currentPage - 1);
        else if (p === 'next') this.currentPage = Math.min(totalPages, this.currentPage + 1);
        else this.currentPage = parseInt(p);
        this.renderTable();
      });
    });
  }

  updateSelectionInfo() {
    const el = document.getElementById(`${this.options.id}-selection-info`);
    if (el) el.textContent = this.selectedRows.size ? `${this.selectedRows.size} seleccionados` : '';
  }

  exportCSV() {
    const cols = this.options.columns;
    const header = cols.map(c => c.label).join(',');
    const rows = this.filteredData.map(r => cols.map(c => `"${r[c.field] ?? ''}"`).join(','));
    const csv = [header, ...rows].join('\n');
    this.downloadFile(csv, 'export.csv', 'text/csv');
  }

  exportExcel() {
    const cols = this.options.columns;
    let html = '<table><tr>' + cols.map(c => `<th>${c.label}</th>`).join('') + '</tr>';
    this.filteredData.forEach(r => {
      html += '<tr>' + cols.map(c => `<td>${r[c.field] ?? ''}</td>`).join('') + '</tr>';
    });
    html += '</table>';
    this.downloadFile(html, 'export.xls', 'application/vnd.ms-excel');
  }

  importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv,.xls,.xlsx';
    input.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target.result;
        const lines = text.split('\n').filter(l => l.trim());
        if (lines.length < 2) return;
        const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
        const newData = lines.slice(1).map(line => {
          const vals = line.split(',').map(v => v.replace(/"/g, '').trim());
          const row = {};
          this.options.columns.forEach((col, i) => { row[col.field] = vals[i] || ''; });
          return row;
        });
        this.options.data = [...this.options.data, ...newData];
        this.applyFilters();
        Notifications.toast(`${newData.length} registros importados`);
      };
      reader.readAsText(file);
    });
    input.click();
  }

  downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  updateData(data) {
    this.options.data = data;
    this.currentPage = 1;
    this.selectedRows.clear();
    this.applyFilters();
  }
}

window.DataTable = DataTable;