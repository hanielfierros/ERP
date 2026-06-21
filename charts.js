/* Charts Engine - Chart.js, ApexCharts, ECharts */
const Charts = {
  instances: {},
  colors: {
    primary: '#007AFF',
    secondary: '#0A84FF',
    green: '#34C759',
    red: '#FF3B30',
    orange: '#FF9500',
    yellow: '#FFCC00',
    purple: '#AF52DE',
    gray: '#8E8E93'
  },

  destroy(id) {
    if (this.instances[id]) {
      if (this.instances[id].destroy) this.instances[id].destroy();
      else if (this.instances[id].dispose) this.instances[id].dispose();
      delete this.instances[id];
    }
    const canvas = document.getElementById(id);
    if (canvas && canvas.tagName === 'CANVAS') {
      const chart = Chart.getChart(canvas);
      if (chart) chart.destroy();
    }
  },

  renderLine(containerId, data, options = {}) {
    this.destroy(containerId);
    const canvas = document.getElementById(containerId);
    if (!canvas) return;
    const isDark = document.body.classList.contains('dark-mode');
    const textColor = isDark ? '#AEAEB2' : '#6E6E73';
    const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';

    this.instances[containerId] = new Chart(canvas, {
      type: 'line',
      data: {
        labels: data.labels,
        datasets: (data.datasets || []).map((ds, i) => ({
          label: ds.label,
          data: ds.data,
          borderColor: ds.color || Object.values(this.colors)[i % 7],
          backgroundColor: (ds.color || this.colors.primary) + '20',
          fill: ds.fill !== false,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 6
        }))
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { color: textColor, font: { size: 11 } } },
          tooltip: {
            backgroundColor: isDark ? '#2C2C2E' : '#fff',
            titleColor: isDark ? '#F5F5F7' : '#1D1D1F',
            bodyColor: isDark ? '#AEAEB2' : '#6E6E73',
            borderColor: isDark ? '#48484A' : '#D2D2D7',
            borderWidth: 1,
            callbacks: options.tooltipFormat ? {
              label: (ctx) => options.tooltipFormat(ctx.parsed.y)
            } : undefined
          }
        },
        scales: {
          x: { ticks: { color: textColor, font: { size: 10 } }, grid: { color: gridColor } },
          y: { ticks: { color: textColor, font: { size: 10 } }, grid: { color: gridColor } }
        },
        onClick: options.onDrillDown ? (e, elements) => {
          if (elements.length) options.onDrillDown(data.labels[elements[0].index]);
        } : undefined
      }
    });
  },

  renderBar(containerId, data, options = {}) {
    this.destroy(containerId);
    const canvas = document.getElementById(containerId);
    if (!canvas) return;
    const isDark = document.body.classList.contains('dark-mode');
    const textColor = isDark ? '#AEAEB2' : '#6E6E73';

    this.instances[containerId] = new Chart(canvas, {
      type: options.horizontal ? 'bar' : 'bar',
      data: {
        labels: data.labels,
        datasets: (data.datasets || []).map((ds, i) => ({
          label: ds.label,
          data: ds.data,
          backgroundColor: (ds.color || Object.values(this.colors)[i % 7]) + 'CC',
          borderRadius: 4
        }))
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: options.horizontal ? 'y' : 'x',
        plugins: { legend: { labels: { color: textColor, font: { size: 11 } } } },
        scales: {
          x: { ticks: { color: textColor, font: { size: 10 } }, grid: { display: false } },
          y: { ticks: { color: textColor, font: { size: 10 } }, grid: { color: 'rgba(0,0,0,0.04)' } }
        }
      }
    });
  },

  renderDoughnut(containerId, data) {
    this.destroy(containerId);
    const canvas = document.getElementById(containerId);
    if (!canvas) return;
    this.instances[containerId] = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: data.labels,
        datasets: [{
          data: data.values,
          backgroundColor: Object.values(this.colors).slice(0, data.labels.length),
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: { legend: { position: 'right', labels: { font: { size: 11 }, padding: 12 } } }
      }
    });
  },

  renderApexArea(containerId, data) {
    this.destroy(containerId);
    const el = document.getElementById(containerId);
    if (!el || typeof ApexCharts === 'undefined') return;
    const isDark = document.body.classList.contains('dark-mode');

    this.instances[containerId] = new ApexCharts(el, {
      chart: { type: 'area', height: 280, toolbar: { show: true, tools: { download: true, zoom: true } }, animations: { enabled: true, speed: 800 } },
      series: data.series,
      xaxis: { categories: data.categories, labels: { style: { fontSize: '10px' } } },
      yaxis: { labels: { formatter: v => MockData.formatValue(v, 'currency'), style: { fontSize: '10px' } } },
      colors: [this.colors.primary, this.colors.green, this.colors.orange],
      fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05 } },
      stroke: { curve: 'smooth', width: 2 },
      theme: { mode: isDark ? 'dark' : 'light' },
      tooltip: { y: { formatter: v => MockData.formatValue(v, 'currency') } },
      grid: { borderColor: isDark ? '#3A3A3C' : '#E5E5EA' }
    });
    this.instances[containerId].render();
  },

  renderApexRadial(containerId, value, label, color) {
    this.destroy(containerId);
    const el = document.getElementById(containerId);
    if (!el || typeof ApexCharts === 'undefined') return;

    this.instances[containerId] = new ApexCharts(el, {
      chart: { type: 'radialBar', height: 200, sparkline: { enabled: true } },
      series: [value],
      labels: [label],
      colors: [color || this.colors.primary],
      plotOptions: {
        radialBar: {
          hollow: { size: '60%' },
          dataLabels: { name: { fontSize: '11px' }, value: { fontSize: '18px', fontWeight: 700, formatter: v => v + '%' } }
        }
      }
    });
    this.instances[containerId].render();
  },

  renderEChart(containerId, option) {
    this.destroy(containerId);
    const el = document.getElementById(containerId);
    if (!el || typeof echarts === 'undefined') return;
    const chart = echarts.init(el);
    const isDark = document.body.classList.contains('dark-mode');
    if (isDark) {
      option.backgroundColor = 'transparent';
      if (option.textStyle) option.textStyle.color = '#AEAEB2';
    }
    chart.setOption(option);
    this.instances[containerId] = chart;
    window.addEventListener('resize', () => chart.resize());
    return chart;
  },

  renderForecast(containerId) {
    const series = MockData.generateFinancialSeries(12);
    const forecast = series.utilidad.map(v => v + Math.round(Math.random() * 200000));
    this.renderEChart(containerId, {
      tooltip: { trigger: 'axis' },
      legend: { data: ['Real', 'Forecast'], textStyle: { fontSize: 11 } },
      grid: { left: 60, right: 20, top: 40, bottom: 30 },
      xAxis: { type: 'category', data: series.labels, axisLabel: { fontSize: 10 } },
      yAxis: { type: 'value', axisLabel: { fontSize: 10, formatter: v => '$' + (v/1000000).toFixed(1) + 'M' } },
      series: [
        { name: 'Real', type: 'line', data: series.utilidad, smooth: true, lineStyle: { color: this.colors.primary, width: 2 }, areaStyle: { color: this.colors.primary + '20' } },
        { name: 'Forecast', type: 'line', data: forecast, smooth: true, lineStyle: { color: this.colors.orange, width: 2, type: 'dashed' } }
      ]
    });
  },

  renderSparkline(canvasId, data, color) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const max = Math.max(...data), min = Math.min(...data);
    const range = max - min || 1;
    ctx.beginPath();
    ctx.strokeStyle = color || this.colors.primary;
    ctx.lineWidth = 1.5;
    data.forEach((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 4) - 2;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
    ctx.fillStyle = (color || this.colors.primary) + '15';
    ctx.fill();
  },

  renderMiniChart(canvasId, data) {
    this.renderSparkline(canvasId, data, this.colors.primary);
  },

  refreshAll() {
    Object.keys(this.instances).forEach(id => {
      const inst = this.instances[id];
      if (inst.resize) inst.resize();
    });
  }
};

window.Charts = Charts;