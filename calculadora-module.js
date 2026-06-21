/**
 * Calculadora — ERP Eben Ezer Aviation V31
 * Calculadora científica con capacidad de graficar funciones f(x)
 */
const CalculadoraModule = {
  route: 'calculadora',
  _state: { display: '0', memory: 0, angleMode: 'deg', graphExpr: 'sin(x)' },

  isCalculadoraRoute(r) {
    return r === 'calculadora';
  },

  render() {
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `
      <div class="calc-module animate-fade-in">
        <div class="calc-header">
          <h1>🧮 Calculadora</h1>
          <p>Calculadora científica y graficador de funciones — EBEN EZER AVIATION V31</p>
        </div>
        <div class="calc-layout">
          <section class="calc-panel">
            <div class="calc-display-wrap">
              <input type="text" id="calc-display" class="calc-display" readonly value="0" aria-label="Pantalla calculadora">
            </div>
            <div class="calc-mode-bar">
              <button type="button" class="calc-mode-btn active" data-mode="deg">DEG</button>
              <button type="button" class="calc-mode-btn" data-mode="rad">RAD</button>
            </div>
            <div class="calc-keypad" id="calc-keypad"></div>
          </section>
          <section class="calc-graph-panel">
            <h3>Graficador f(x)</h3>
            <div class="calc-graph-controls">
              <input type="text" id="calc-graph-expr" class="calc-graph-input" value="sin(x)" placeholder="Ej: sin(x), x^2, log(x)">
              <button type="button" id="calc-graph-btn" class="calc-graph-btn">Graficar</button>
            </div>
            <div class="calc-graph-range">
              <label>X min <input type="number" id="calc-xmin" value="-10" step="1"></label>
              <label>X max <input type="number" id="calc-xmax" value="10" step="1"></label>
            </div>
            <canvas id="calc-graph-canvas" width="560" height="320" aria-label="Gráfica de función"></canvas>
            <p class="calc-graph-hint">Variables: x · Funciones: sin, cos, tan, log, sqrt, abs, exp, pow</p>
          </section>
        </div>
      </div>`;
    this._bindCalc();
    this._renderKeypad();
    this._drawGraph('sin(x)');
  },

  _renderKeypad() {
    const keys = [
      ['(', ')', 'C', '⌫'],
      ['7', '8', '9', '/'],
      ['4', '5', '6', '*'],
      ['1', '2', '3', '-'],
      ['0', '.', '=', '+'],
      ['sin(', 'cos(', 'tan(', 'sqrt('],
      ['log(', 'ln(', 'π', 'e'],
      ['^', 'x', 'Ans', 'M+']
    ];
    const pad = document.getElementById('calc-keypad');
    if (!pad) return;
    pad.innerHTML = keys.map(row =>
      `<div class="calc-row">${row.map(k => `<button type="button" class="calc-key" data-key="${k}">${k}</button>`).join('')}</div>`
    ).join('');
  },

  _getDisplay() {
    return document.getElementById('calc-display');
  },

  _setDisplay(val) {
    const d = this._getDisplay();
    if (d) {
      this._state.display = val;
      d.value = val;
    }
  },

  _evaluate(expr) {
    let e = expr
      .replace(/π/g, 'Math.PI')
      .replace(/\be\b/g, 'Math.E')
      .replace(/Ans/g, String(this._state.lastResult ?? 0))
      .replace(/ln\(/g, 'Math.log(')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/sqrt\(/g, 'Math.sqrt(')
      .replace(/sin\(/g, this._state.angleMode === 'deg' ? 'Math.sin(CALC_DEG(' : 'Math.sin(')
      .replace(/cos\(/g, this._state.angleMode === 'deg' ? 'Math.cos(CALC_DEG(' : 'Math.cos(')
      .replace(/tan\(/g, this._state.angleMode === 'deg' ? 'Math.tan(CALC_DEG(' : 'Math.tan(')
      .replace(/\^/g, '**');
    window.CALC_DEG = (x) => (x * Math.PI) / 180;
    /* eslint-disable no-new-func */
    const fn = new Function(`return (${e})`);
    const result = fn();
    delete window.CALC_DEG;
    if (!Number.isFinite(result)) throw new Error('Resultado no válido');
    return result;
  },

  _evalGraphExpr(expr, x) {
    let e = expr
      .replace(/π/g, String(Math.PI))
      .replace(/\be\b/g, String(Math.E))
      .replace(/ln\(/g, 'Math.log(')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/sqrt\(/g, 'Math.sqrt(')
      .replace(/sin\(/g, 'Math.sin(')
      .replace(/cos\(/g, 'Math.cos(')
      .replace(/tan\(/g, 'Math.tan(')
      .replace(/\^/g, '**')
      .replace(/x/g, `(${x})`);
    const fn = new Function(`return (${e})`);
    return fn();
  },

  _drawGraph(expr) {
    const canvas = document.getElementById('calc-graph-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const xmin = parseFloat(document.getElementById('calc-xmin')?.value) || -10;
    const xmax = parseFloat(document.getElementById('calc-xmax')?.value) || 10;

    ctx.fillStyle = '#0a1628';
    ctx.fillRect(0, 0, w, h);

    const pad = 30;
    const plotW = w - pad * 2;
    const plotH = h - pad * 2;

    const points = [];
    let ymin = Infinity, ymax = -Infinity;
    for (let i = 0; i <= plotW; i++) {
      const x = xmin + (i / plotW) * (xmax - xmin);
      try {
        const y = this._evalGraphExpr(expr, x);
        if (Number.isFinite(y)) {
          points.push({ x, y });
          ymin = Math.min(ymin, y);
          ymax = Math.max(ymax, y);
        }
      } catch (_) { /* skip */ }
    }
    if (!points.length) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px Inter, sans-serif';
      ctx.fillText('Expresión no válida', pad, h / 2);
      return;
    }
    if (ymin === ymax) { ymin -= 1; ymax += 1; }
    const margin = (ymax - ymin) * 0.1 || 1;
    ymin -= margin;
    ymax += margin;

    const toX = (x) => pad + ((x - xmin) / (xmax - xmin)) * plotW;
    const toY = (y) => pad + plotH - ((y - ymin) / (ymax - ymin)) * plotH;

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    if (ymin < 0 && ymax > 0) {
      const y0 = toY(0);
      ctx.beginPath();
      ctx.moveTo(pad, y0);
      ctx.lineTo(w - pad, y0);
      ctx.stroke();
    }
    if (xmin < 0 && xmax > 0) {
      const x0 = toX(0);
      ctx.beginPath();
      ctx.moveTo(x0, pad);
      ctx.lineTo(x0, h - pad);
      ctx.stroke();
    }

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    points.forEach((p, i) => {
      const px = toX(p.x);
      const py = toY(p.y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '11px Inter, sans-serif';
    ctx.fillText(`f(x) = ${expr}`, pad, 18);
    ctx.fillStyle = '#64748b';
    ctx.fillText(`[${xmin}, ${xmax}]`, pad, h - 8);
  },

  _bindCalc() {
    const display = this._getDisplay();
    document.querySelectorAll('.calc-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.calc-mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this._state.angleMode = btn.dataset.mode;
      });
    });

    document.getElementById('calc-keypad')?.addEventListener('click', (e) => {
      const key = e.target.closest('.calc-key')?.dataset.key;
      if (!key) return;
      let cur = this._state.display;

      if (key === 'C') {
        this._setDisplay('0');
        return;
      }
      if (key === '⌫') {
        this._setDisplay(cur.length <= 1 ? '0' : cur.slice(0, -1));
        return;
      }
      if (key === '=') {
        try {
          const res = this._evaluate(cur);
          this._state.lastResult = res;
          this._setDisplay(String(Math.round(res * 1e12) / 1e12));
        } catch {
          this._setDisplay('Error');
        }
        return;
      }
      if (key === 'M+') {
        try {
          this._state.memory += this._evaluate(cur);
          Notifications?.toast?.('Memoria: ' + this._state.memory);
        } catch (_) {}
        return;
      }
      if (key === 'π') {
        this._append('π');
        return;
      }
      if (key === 'e') {
        this._append('e');
        return;
      }
      if (key === 'x') {
        this._append('x');
        return;
      }
      this._append(key);
    });

    display?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        try {
          const res = this._evaluate(this._state.display);
          this._state.lastResult = res;
          this._setDisplay(String(res));
        } catch {
          this._setDisplay('Error');
        }
      }
    });

    document.getElementById('calc-graph-btn')?.addEventListener('click', () => {
      const expr = document.getElementById('calc-graph-expr')?.value || 'sin(x)';
      this._drawGraph(expr);
    });
    document.getElementById('calc-graph-expr')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._drawGraph(e.target.value);
    });
  },

  _append(ch) {
    const cur = this._state.display;
    if (cur === '0' || cur === 'Error') this._setDisplay(ch);
    else this._setDisplay(cur + ch);
  }
};

window.CalculadoraModule = CalculadoraModule;