# ERP Eben Ezer Aviation V33

Refactorización total con **arquitectura de datos centralizada**, **motor de cálculos** e **integración interna de IA ejecutiva (Grok)**.

## Arquitectura V33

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

## Archivos núcleo V33

| Archivo | Rol |
|---------|-----|
| `data-core.js` | Fuente única de verdad, persistencia, importación JSON |
| `calc-engine.js` | Cálculo automático de KPIs, semáforos, riesgos, tendencias |
| `ai-executive.js` | Comité Ejecutivo Virtual vía API Grok (Render) |
| `erp-data.js` | Capa de compatibilidad con módulos V32 |
| `ia-asistente.js` | Chat IA existente — **no modificado** |

## Configuración

En **Configuración → Dashboard**:

- **Botón AZUL** — Subir JSON Maestro (actualiza todo el ERP)
- **Botón ROJO RESET** — Borra toda la información (doble confirmación)
- Panel **Comité Ejecutivo Virtual** — análisis Grok en segundo plano

## Cómo ejecutar

```bash
npm start
# Abrir http://localhost:8080
```

## Cargar un negocio

1. Generar `.erpdata.json` desde Excel maestro (script Python en Empresas Ejemplo)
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