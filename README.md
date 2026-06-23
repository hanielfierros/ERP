# ERP EBEN EZER AVIATION V34

Refactorización total con **arquitectura de datos centralizada**, **motor de cálculos** e **integración interna de IA ejecutiva (Grok)**.

## Novedades V34

- Integración completa con **Maestro Escuela v10** (`excel-maestro-v10.0` → `.erpdata.json`)
- Post-importación: limpia cachés de módulos, reinicia `*-Data.js` e hidrata dashboard
- Excel v10 en navegador redirige a `xlsx_to_erpdata.py` (Smart Import solo en Python)
- Dashboard lee `DataCore.dashboard` (KPIs derivados, OKRs, pipeline)
- Migración automática de localStorage v33 → v34

## Arquitectura V34

```
┌─────────────────────────────────────────────────────────────┐
│                    JSON MAESTRO (único)                      │
└──────────────────────────┬──────────────────────────────────┘
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  DATA CORE (data-core.js) — Única fuente de verdad          │
│  get · set · loadFromJSON · resetAll · persist · subscribe   │
└──────────────┬──────────────────────────┬───────────────────┘
               ▼                          ▼
┌──────────────────────────┐  ┌──────────────────────────────┐
│  CALC ENGINE             │  │  AI EXECUTIVE (Grok)         │
│  KPIs · Semáforos        │  │  CEO·CFO·COO·CHRO·CMO        │
│  Riesgos · Tendencias    │  │  dominius-api.onrender.com   │
└──────────────┬───────────┘  └──────────────────────────────┘
               ▼
┌─────────────────────────────────────────────────────────────┐
│  Módulos ERP (lectura/escritura vía DataCore / ERPData)     │
│  Dashboard · Flight Watch · Finanzas · Configuración · …    │
└─────────────────────────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────────┐
│  ia-asistente.js — Chat flotante (INTACTO, independiente)   │
└─────────────────────────────────────────────────────────────┘
```

## Archivos núcleo V34

| Archivo | Rol |
|---------|-----|
| `data-core.js` | Fuente única de verdad, persistencia, importación JSON |
| `calc-engine.js` | Cálculo automático de KPIs, semáforos, riesgos, tendencias |
| `ai-executive.js` | Comité Ejecutivo Virtual vía API Grok (Render) |
| `erp-data.js` | Importación negocio, hidratación módulos, compatibilidad legacy |
| `ia-asistente.js` | Chat IA existente — **no modificado** |

## Configuración

En **Configuración → Dashboard**:

- **Botón AZUL** — Subir JSON Maestro (actualiza todo el ERP)
- **Botón ROJO RESET** — Borra toda la información (doble confirmación)
- Panel **Comité Ejecutivo Virtual** — análisis Grok en segundo plano

## Cómo ejecutar

> **PowerShell:** `npm start` **falla** en muchos PCs (política de ejecución bloquea `npm.ps1`).
> Usa **`npm.cmd start`**, **`start.bat`** o **`node server.js`**.

**Windows (recomendado)** — doble clic:

| Archivo | Qué hace |
|---------|----------|
| `start.bat` | `node server.js` |
| `npm-start.bat` | `npm.cmd start` |

**PowerShell:**

```powershell
Set-Location -LiteralPath '...\ERP-Eben-Ezer-Aviation V34'
npm.cmd start          # equivalente a npm start
# o
node server.js
```

**Puerto fijo** (si 8080 está ocupado por otra versión):

```powershell
$env:PORT = 8090
node server.js
```

El servidor prueba 8080 y, si está ocupado, usa 8081, 8082… automáticamente.
Abre la URL que imprima la consola (ej. `http://localhost:8081`).

## Cargar un negocio

1. Generar `.erpdata.json` con `Empresas Ejemplo/Empresa de Escuela/xlsx_to_erpdata.py` (Maestro v10)
2. Configuración → **Subir JSON Maestro**
3. El CalcEngine recalcula automáticamente
4. AIExecutive ejecuta análisis del comité

## Estructura

Todo el código está en **una sola carpeta** (sin subcarpetas), listo para subir al `main` de GitHub.

## Stack

- Tailwind CSS (CDN)
- Chart.js + ApexCharts
- JavaScript vanilla
- SheetJS (importación Excel opcional)