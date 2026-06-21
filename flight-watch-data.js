/**
 * Flight Watch Data — ERP Eben Ezer Aviation V28
 * Sakura Nikkei Sushi · Culiacán, Sinaloa · Mapa Estratégico de Ejecución
 */

const FW_STORAGE_KEY = 'eea-flight-watch-v28';

/** Estados de semáforo del sistema */
const FW_ESTADOS = {
  verde:    { label: 'En tiempo',           icon: '🟢', color: '#22C55E', clase: 'estado-verde' },
  amarillo: { label: 'Riesgo de retraso',   icon: '🟡', color: '#EAB308', clase: 'estado-amarillo' },
  rojo:     { label: 'Retrasado',           icon: '🔴', color: '#EF4444', clase: 'estado-rojo' },
  negro:    { label: 'Suspendido',          icon: '⚫', color: '#64748B', clase: 'estado-negro' },
  azul:     { label: 'Finalizado',          icon: '🔵', color: '#0284C8', clase: 'estado-azul' }
};

/** Módulos del ERP (sidebar) */
const FW_MODULOS_ERP = [
  { id: 'dashboard',     label: 'Dashboard Ejecutivo',     icon: 'layout-dashboard', activo: false },
  { id: 'flight-watch',  label: 'Flight Watch',            icon: 'radar',            activo: true },
  { id: 'planeacion',    label: 'Planeación Estratégica',  icon: 'target',           activo: false },
  { id: 'ventas',        label: 'Ventas & POS',            icon: 'shopping-cart',    activo: false },
  { id: 'crm',           label: 'CRM / Sakura Club',       icon: 'users',            activo: false },
  { id: 'produccion',    label: 'Cocina / Producción',     icon: 'chef-hat',         activo: false },
  { id: 'calidad',       label: 'Calidad NOM-251',         icon: 'shield-check',     activo: false },
  { id: 'compras',       label: 'Compras & Proveedores',   icon: 'package',          activo: false },
  { id: 'inventarios',   label: 'Inventarios & Barra',     icon: 'warehouse',        activo: false },
  { id: 'finanzas',      label: 'Finanzas',                icon: 'wallet',           activo: false },
  { id: 'talento',       label: 'Talento Humano',          icon: 'user-check',       activo: false },
  { id: 'bi',            label: 'Business Intelligence',   icon: 'bar-chart-3',      activo: false }
];

/** Períodos disponibles */
const FW_PERIODOS = [
  { id: '2026',      label: '2026' },
  { id: 'q2-2026',   label: 'Q2 2026' },
  { id: 'jun-2026',  label: 'Junio 2026' },
  { id: 'q3-2026',   label: 'Q3 2026' },
  { id: 'h2-2026',   label: 'H2 2026' }
];

/** Áreas organizacionales — Sakura Nikkei Sushi */
const FW_AREAS = [
  'Dirección General', 'Cocina / Producción', 'Servicio al Cliente',
  'Marketing / CRM', 'Compras / Cadena de Suministro', 'Calidad / Cumplimiento',
  'Finanzas', 'Recursos Humanos'
];

/** Responsables clave — alineados a sakura-data.json y planeacion-data.js */
const FW_RESPONSABLES = [
  { id: 'ricardo',  nombre: 'Ricardo Morales Vega',        cargo: 'Director General',              area: 'Dirección General' },
  { id: 'carlos',   nombre: 'Carlos García López Hernández', cargo: 'Director Financiero',       area: 'Finanzas' },
  { id: 'kenji',    nombre: 'Chef Kenji Yamamoto',         cargo: 'Chef Ejecutivo / Omakase',      area: 'Cocina / Producción' },
  { id: 'laura',    nombre: 'Laura Méndez Torres',         cargo: 'Gerente de Servicio',         area: 'Servicio al Cliente' },
  { id: 'valeria',  nombre: 'Valeria Rojas Silva',         cargo: 'Directora Marketing',         area: 'Marketing / CRM' },
  { id: 'roberto',  nombre: 'Roberto Silva Campos',        cargo: 'Gerente TI / ERP',            area: 'Dirección General' },
  { id: 'hector',   nombre: 'Héctor Chávez Medina',        cargo: 'Jefe de Compras & Almacén',   area: 'Compras / Cadena de Suministro' },
  { id: 'patricia', nombre: 'Ing. Patricia Solís',         cargo: 'Gerente Calidad NOM-251',     area: 'Calidad / Cumplimiento' },
  { id: 'ana',      nombre: 'Lic. Ana Ruiz',               cargo: 'Coordinadora RRHH',           area: 'Recursos Humanos' }
];

/**
 * Genera datos semilla con jerarquía completa:
 * Objetivo → Proyecto → Proceso → Actividad → Tarea
 * Basado en objetivos estratégicos OE-01 a OE-15 de PlaneacionData (Sakura Nikkei Sushi)
 */
function fwGenerarDatosSemilla() {
  const hoy = new Date('2026-06-19');

  const nodo = (tipo, datos) => ({
    tipo,
    id: datos.id,
    nombre: datos.nombre,
    responsable: datos.responsable,
    area: datos.area,
    fechaInicio: datos.fechaInicio,
    fechaFin: datos.fechaFin,
    progreso: datos.progreso ?? 0,
    estado: datos.estado ?? 'verde',
    presupuesto: datos.presupuesto ?? 0,
    presupuestoEjecutado: datos.presupuestoEjecutado ?? 0,
    descripcion: datos.descripcion ?? '',
    kpis: datos.kpis ?? [],
    riesgos: datos.riesgos ?? [],
    documentos: datos.documentos ?? [],
    comentarios: datos.comentarios ?? [],
    historial: datos.historial ?? [],
    dependencias: datos.dependencias ?? [],
    hijos: datos.hijos ?? [],
    hito: datos.hito ?? false,
    criticidad: datos.criticidad ?? 3
  });

  const objetivos = [
    nodo('objetivo', {
      id: 'OBJ-001',
      nombre: 'Incrementar ingresos anuales a $26M MXN',
      responsable: 'carlos',
      area: 'Finanzas',
      fechaInicio: '2026-01-01',
      fechaFin: '2026-12-31',
      progreso: 62,
      estado: 'amarillo',
      presupuesto: 1850000,
      presupuestoEjecutado: 980000,
      descripcion: 'Crecer ventas 13% mediante omakase premium, catering B2B hoteles y delivery nikkei.',
      criticidad: 5,
      kpis: [
        { nombre: 'Ingresos netos anuales', meta: 26000000, actual: 23800000, unidad: 'MXN' },
        { nombre: 'Crecimiento vs año anterior', meta: 13, actual: 9.2, unidad: '%' }
      ],
      hijos: [
        nodo('proyecto', {
          id: 'PRY-001-A',
          nombre: 'Línea Omakase Premium — 12 plazas',
          responsable: 'kenji',
          area: 'Cocina / Producción',
          fechaInicio: '2026-02-01',
          fechaFin: '2026-08-31',
          progreso: 72,
          estado: 'verde',
          presupuesto: 680000,
          presupuestoEjecutado: 445000,
          hijos: [
            nodo('tarea', { id: 'TSK-001', nombre: 'Diseño menú omakase 8 tiempos', responsable: 'kenji', area: 'Cocina / Producción', fechaInicio: '2026-02-01', fechaFin: '2026-03-15', progreso: 100, estado: 'azul', presupuesto: 45000, presupuestoEjecutado: 42000, hito: true }),
            nodo('tarea', { id: 'TSK-002', nombre: 'Capacitación itamae omakase', responsable: 'kenji', area: 'Cocina / Producción', fechaInicio: '2026-03-01', fechaFin: '2026-05-31', progreso: 85, estado: 'verde', presupuesto: 120000, presupuestoEjecutado: 98000, dependencias: ['TSK-001'] }),
            nodo('tarea', { id: 'TSK-003', nombre: 'Lanzamiento reservaciones omakase', responsable: 'valeria', area: 'Marketing / CRM', fechaInicio: '2026-06-01', fechaFin: '2026-08-31', progreso: 35, estado: 'verde', presupuesto: 180000, presupuestoEjecutado: 62000, dependencias: ['TSK-002'], hito: true })
          ]
        }),
        nodo('proyecto', {
          id: 'PRY-001-B',
          nombre: 'Catering B2B — Hoteles y eventos corporativos',
          responsable: 'valeria',
          area: 'Marketing / CRM',
          fechaInicio: '2026-01-15',
          fechaFin: '2026-10-31',
          progreso: 58,
          estado: 'amarillo',
          presupuesto: 520000,
          presupuestoEjecutado: 285000,
          hijos: [
            nodo('tarea', { id: 'TSK-004', nombre: 'Convenio Hotel Fiesta Inn Culiacán', responsable: 'valeria', area: 'Marketing / CRM', fechaInicio: '2026-01-15', fechaFin: '2026-03-31', progreso: 100, estado: 'azul', presupuesto: 80000, presupuestoEjecutado: 75000, hito: true }),
            nodo('tarea', { id: 'TSK-005', nombre: 'Kit catering nikkei para 50 pax', responsable: 'kenji', area: 'Cocina / Producción', fechaInicio: '2026-04-01', fechaFin: '2026-06-30', progreso: 70, estado: 'verde', presupuesto: 150000, presupuestoEjecutado: 105000, dependencias: ['TSK-004'] }),
            nodo('tarea', { id: 'TSK-006', nombre: 'Pipeline 8 eventos Q3-Q4', responsable: 'laura', area: 'Servicio al Cliente', fechaInicio: '2026-05-01', fechaFin: '2026-10-31', progreso: 40, estado: 'amarillo', presupuesto: 120000, presupuestoEjecutado: 48000, dependencias: ['TSK-005'] })
          ]
        })
      ]
    }),

    nodo('objetivo', {
      id: 'OBJ-002',
      nombre: 'Elevar NPS a 75 puntos',
      responsable: 'laura',
      area: 'Servicio al Cliente',
      fechaInicio: '2026-01-01',
      fechaFin: '2026-09-30',
      progreso: 78,
      estado: 'amarillo',
      presupuesto: 420000,
      presupuestoEjecutado: 265000,
      descripcion: 'Encuestas QR post-servicio, capacitación en experiencia premium y mystery shopper.',
      criticidad: 4,
      kpis: [
        { nombre: 'Net Promoter Score', meta: 75, actual: 68, unidad: 'pts' },
        { nombre: 'CSAT sala', meta: 4.5, actual: 4.2, unidad: '/5' }
      ],
      hijos: [
        nodo('proyecto', {
          id: 'PRY-002-A',
          nombre: 'Programa Encuestas QR y feedback en tiempo real',
          responsable: 'roberto',
          area: 'Dirección General',
          fechaInicio: '2026-01-01',
          fechaFin: '2026-05-31',
          progreso: 88,
          estado: 'verde',
          presupuesto: 180000,
          presupuestoEjecutado: 155000,
          hijos: [
            nodo('tarea', { id: 'TSK-007', nombre: 'Integración encuestas CRM', responsable: 'roberto', area: 'Dirección General', fechaInicio: '2026-01-01', fechaFin: '2026-02-28', progreso: 100, estado: 'azul', presupuesto: 65000, presupuestoEjecutado: 62000 }),
            nodo('tarea', { id: 'TSK-008', nombre: 'Capacitación meseros en upselling sake', responsable: 'laura', area: 'Servicio al Cliente', fechaInicio: '2026-03-01', fechaFin: '2026-05-31', progreso: 75, estado: 'verde', presupuesto: 85000, presupuestoEjecutado: 68000, dependencias: ['TSK-007'] })
          ]
        }),
        nodo('proyecto', {
          id: 'PRY-002-B',
          nombre: 'Ticket promedio $1,350 MXN — Omakase & sake pairing',
          responsable: 'laura',
          area: 'Servicio al Cliente',
          fechaInicio: '2026-04-01',
          fechaFin: '2026-09-30',
          progreso: 82,
          estado: 'verde',
          presupuesto: 240000,
          presupuestoEjecutado: 110000,
          hijos: [
            nodo('tarea', { id: 'TSK-009', nombre: 'Carta sake pairing 12 etiquetas', responsable: 'kenji', area: 'Cocina / Producción', fechaInicio: '2026-04-01', fechaFin: '2026-05-15', progreso: 100, estado: 'azul', presupuesto: 55000, presupuestoEjecutado: 52000, hito: true }),
            nodo('tarea', { id: 'TSK-010', nombre: 'Script upselling meseros certificados', responsable: 'laura', area: 'Servicio al Cliente', fechaInicio: '2026-05-01', fechaFin: '2026-07-31', progreso: 65, estado: 'verde', presupuesto: 45000, presupuestoEjecutado: 28000, dependencias: ['TSK-009'] })
          ]
        })
      ]
    }),

    nodo('objetivo', {
      id: 'OBJ-003',
      nombre: 'Clientes recurrentes al 42% — Programa Sakura Club',
      responsable: 'valeria',
      area: 'Marketing / CRM',
      fechaInicio: '2026-01-01',
      fechaFin: '2026-12-31',
      progreso: 55,
      estado: 'amarillo',
      presupuesto: 580000,
      presupuestoEjecutado: 295000,
      descripcion: 'Fidelización Sakura Club (Oro/Plata/Bronce), CRM personalizado y campañas de retención.',
      criticidad: 4,
      kpis: [
        { nombre: 'Tasa de recurrencia', meta: 42, actual: 34, unidad: '%' },
        { nombre: 'Miembros Sakura Club activos', meta: 1200, actual: 680, unidad: 'clientes' }
      ],
      hijos: [
        nodo('proyecto', {
          id: 'PRY-003-A',
          nombre: 'Lanzamiento Sakura Club v2 — App y puntos',
          responsable: 'roberto',
          area: 'Dirección General',
          fechaInicio: '2026-02-01',
          fechaFin: '2026-07-31',
          progreso: 68,
          estado: 'verde',
          presupuesto: 320000,
          presupuestoEjecutado: 195000,
          hijos: [
            nodo('tarea', { id: 'TSK-011', nombre: 'Módulo CRM fidelización ERP', responsable: 'roberto', area: 'Dirección General', fechaInicio: '2026-02-01', fechaFin: '2026-04-30', progreso: 100, estado: 'azul', presupuesto: 120000, presupuestoEjecutado: 115000 }),
            nodo('tarea', { id: 'TSK-012', nombre: 'Campaña Sakura Club Verano 2026', responsable: 'valeria', area: 'Marketing / CRM', fechaInicio: '2026-05-01', fechaFin: '2026-07-31', progreso: 45, estado: 'amarillo', presupuesto: 150000, presupuestoEjecutado: 68000, dependencias: ['TSK-011'], hito: true })
          ]
        }),
        nodo('proyecto', {
          id: 'PRY-003-B',
          nombre: 'Rating delivery 4.8 estrellas — Línea premium',
          responsable: 'hector',
          area: 'Compras / Cadena de Suministro',
          fechaInicio: '2026-03-01',
          fechaFin: '2026-10-31',
          progreso: 70,
          estado: 'amarillo',
          presupuesto: 260000,
          presupuestoEjecutado: 100000,
          hijos: [
            nodo('tarea', { id: 'TSK-013', nombre: 'Empaque térmico nikkei certificado', responsable: 'hector', area: 'Compras / Cadena de Suministro', fechaInicio: '2026-03-01', fechaFin: '2026-04-30', progreso: 100, estado: 'azul', presupuesto: 85000, presupuestoEjecutado: 82000 }),
            nodo('tarea', { id: 'TSK-014', nombre: 'SLA delivery 35 min — zona 3 Ríos', responsable: 'laura', area: 'Servicio al Cliente', fechaInicio: '2026-05-01', fechaFin: '2026-08-31', progreso: 55, estado: 'amarillo', presupuesto: 95000, presupuestoEjecutado: 18000, dependencias: ['TSK-013'] })
          ]
        })
      ]
    }),

    nodo('objetivo', {
      id: 'OBJ-004',
      nombre: 'Tiempo de servicio ≤ 25 min en hora pico',
      responsable: 'kenji',
      area: 'Cocina / Producción',
      fechaInicio: '2026-01-01',
      fechaFin: '2026-08-31',
      progreso: 48,
      estado: 'rojo',
      presupuesto: 890000,
      presupuestoEjecutado: 410000,
      descripcion: 'KDS cocina, mis en place estandarizado y rediseño de estación sushi/barra.',
      criticidad: 5,
      kpis: [
        { nombre: 'Tiempo servicio pico', meta: 25, actual: 32, unidad: 'min' },
        { nombre: 'Órdenes/h en hora pico', meta: 45, actual: 38, unidad: 'ord/h' }
      ],
      hijos: [
        nodo('proyecto', {
          id: 'PRY-004-A',
          nombre: 'Implementación KDS Cocina Caliente + Sushi',
          responsable: 'roberto',
          area: 'Dirección General',
          fechaInicio: '2026-01-15',
          fechaFin: '2026-06-30',
          progreso: 55,
          estado: 'amarillo',
          presupuesto: 480000,
          presupuestoEjecutado: 265000,
          hijos: [
            nodo('tarea', { id: 'TSK-015', nombre: 'Instalación pantallas KDS estación sushi', responsable: 'roberto', area: 'Dirección General', fechaInicio: '2026-01-15', fechaFin: '2026-03-31', progreso: 100, estado: 'azul', presupuesto: 180000, presupuestoEjecutado: 175000 }),
            nodo('tarea', { id: 'TSK-016', nombre: 'Estandarización mis en place turno pico', responsable: 'kenji', area: 'Cocina / Producción', fechaInicio: '2026-04-01', fechaFin: '2026-06-30', progreso: 42, estado: 'rojo', presupuesto: 120000, presupuestoEjecutado: 52000, dependencias: ['TSK-015'] })
          ]
        }),
        nodo('proyecto', {
          id: 'PRY-004-B',
          nombre: 'Reducción merma global al 3%',
          responsable: 'hector',
          area: 'Compras / Cadena de Suministro',
          fechaInicio: '2026-02-01',
          fechaFin: '2026-08-31',
          progreso: 65,
          estado: 'amarillo',
          presupuesto: 410000,
          presupuestoEjecutado: 145000,
          hijos: [
            nodo('tarea', { id: 'TSK-017', nombre: 'Inventarios cíclicos ERP barra y cámara fría', responsable: 'hector', area: 'Compras / Cadena de Suministro', fechaInicio: '2026-02-01', fechaFin: '2026-05-31', progreso: 78, estado: 'verde', presupuesto: 95000, presupuestoEjecutado: 72000 }),
            nodo('tarea', { id: 'TSK-018', nombre: 'Control porciones sashimi/nigiri digital', responsable: 'kenji', area: 'Cocina / Producción', fechaInicio: '2026-04-01', fechaFin: '2026-08-31', progreso: 38, estado: 'amarillo', presupuesto: 65000, presupuestoEjecutado: 23000, dependencias: ['TSK-017'] })
          ]
        })
      ]
    }),

    nodo('objetivo', {
      id: 'OBJ-005',
      nombre: 'Reducir food cost al 32%',
      responsable: 'hector',
      area: 'Compras / Cadena de Suministro',
      fechaInicio: '2026-01-01',
      fechaFin: '2026-10-31',
      progreso: 72,
      estado: 'amarillo',
      presupuesto: 350000,
      presupuestoEjecutado: 198000,
      descripcion: 'Negociación con Importadora Nikkei Foods, Distribuidora Sushi MX y proveedores locales marinos.',
      criticidad: 4,
      kpis: [
        { nombre: 'Food cost / ventas', meta: 32, actual: 33.8, unidad: '%' },
        { nombre: 'Fill rate proveedores', meta: 98, actual: 96, unidad: '%' }
      ],
      hijos: [
        nodo('proyecto', {
          id: 'PRY-005-A',
          nombre: 'Renegociación contratos insumos japoneses',
          responsable: 'hector',
          area: 'Compras / Cadena de Suministro',
          fechaInicio: '2026-01-01',
          fechaFin: '2026-05-31',
          progreso: 85,
          estado: 'verde',
          presupuesto: 120000,
          presupuestoEjecutado: 98000,
          hijos: [
            nodo('tarea', { id: 'TSK-019', nombre: 'SLA Importadora Nikkei Foods Q2-Q4', responsable: 'hector', area: 'Compras / Cadena de Suministro', fechaInicio: '2026-01-01', fechaFin: '2026-03-31', progreso: 100, estado: 'azul', presupuesto: 35000, presupuestoEjecutado: 34000, hito: true }),
            nodo('tarea', { id: 'TSK-020', nombre: 'Auditoría Distribuidora Sushi MX — BRC', responsable: 'patricia', area: 'Calidad / Cumplimiento', fechaInicio: '2026-03-01', fechaFin: '2026-05-31', progreso: 72, estado: 'verde', presupuesto: 45000, presupuestoEjecutado: 32000, dependencias: ['TSK-019'] })
          ]
        }),
        nodo('proyecto', {
          id: 'PRY-005-B',
          nombre: 'Estandarización fichas técnicas 48 platillos',
          responsable: 'kenji',
          area: 'Cocina / Producción',
          fechaInicio: '2026-03-01',
          fechaFin: '2026-08-31',
          progreso: 58,
          estado: 'amarillo',
          presupuesto: 230000,
          presupuestoEjecutado: 100000,
          hijos: [
            nodo('tarea', { id: 'TSK-021', nombre: 'Fichas técnicas rolls y nigiri core', responsable: 'kenji', area: 'Cocina / Producción', fechaInicio: '2026-03-01', fechaFin: '2026-05-31', progreso: 80, estado: 'verde', presupuesto: 80000, presupuestoEjecutado: 62000 }),
            nodo('tarea', { id: 'TSK-022', nombre: 'Costeo estándar ERP producción', responsable: 'carlos', area: 'Finanzas', fechaInicio: '2026-05-01', fechaFin: '2026-08-31', progreso: 25, estado: 'amarillo', presupuesto: 95000, presupuestoEjecutado: 18000, dependencias: ['TSK-021'] })
          ]
        })
      ]
    }),

    nodo('objetivo', {
      id: 'OBJ-006',
      nombre: 'Cumplimiento NOM-251 al 100%',
      responsable: 'patricia',
      area: 'Calidad / Cumplimiento',
      fechaInicio: '2026-01-01',
      fechaFin: '2026-10-31',
      progreso: 70,
      estado: 'amarillo',
      presupuesto: 520000,
      presupuestoEjecutado: 310000,
      descripcion: 'Checklist digital HACCP, cadena de frío y auditorías trimestrales COFEPRIS.',
      criticidad: 5,
      kpis: [
        { nombre: 'Cumplimiento sanitario', meta: 100, actual: 94, unidad: '%' },
        { nombre: 'PCC temperatura sin desviación', meta: 100, actual: 97, unidad: '%' }
      ],
      hijos: [
        nodo('proyecto', {
          id: 'PRY-006-A',
          nombre: 'Digitalización registros HACCP y PCC',
          responsable: 'patricia',
          area: 'Calidad / Cumplimiento',
          fechaInicio: '2026-01-01',
          fechaFin: '2026-06-30',
          progreso: 82,
          estado: 'verde',
          presupuesto: 280000,
          presupuestoEjecutado: 215000,
          hijos: [
            nodo('tarea', { id: 'TSK-023', nombre: 'App checklist temperatura cámara fría', responsable: 'patricia', area: 'Calidad / Cumplimiento', fechaInicio: '2026-01-01', fechaFin: '2026-03-31', progreso: 100, estado: 'azul', presupuesto: 95000, presupuestoEjecutado: 92000 }),
            nodo('tarea', { id: 'TSK-024', nombre: 'Capacitación manipulación alimentos 100%', responsable: 'ana', area: 'Recursos Humanos', fechaInicio: '2026-03-01', fechaFin: '2026-06-30', progreso: 68, estado: 'amarillo', presupuesto: 85000, presupuestoEjecutado: 58000, dependencias: ['TSK-023'] })
          ]
        }),
        nodo('proyecto', {
          id: 'PRY-006-B',
          nombre: 'Pre-auditoría COFEPRIS Q3 2026',
          responsable: 'patricia',
          area: 'Calidad / Cumplimiento',
          fechaInicio: '2026-05-01',
          fechaFin: '2026-10-31',
          progreso: 35,
          estado: 'amarillo',
          presupuesto: 240000,
          presupuestoEjecutado: 95000,
          dependencias: ['PRY-006-A'],
          hijos: [
            nodo('tarea', { id: 'TSK-025', nombre: 'Simulacro inspección sanitaria', responsable: 'patricia', area: 'Calidad / Cumplimiento', fechaInicio: '2026-06-01', fechaFin: '2026-07-31', progreso: 40, estado: 'amarillo', presupuesto: 65000, presupuestoEjecutado: 25000 }),
            nodo('tarea', { id: 'TSK-026', nombre: 'Plan de acción observaciones Q2', responsable: 'kenji', area: 'Cocina / Producción', fechaInicio: '2026-07-01', fechaFin: '2026-10-31', progreso: 15, estado: 'verde', presupuesto: 85000, presupuestoEjecutado: 12000, dependencias: ['TSK-025'], hito: true })
          ]
        })
      ]
    }),

    nodo('objetivo', {
      id: 'OBJ-007',
      nombre: 'Escuela interna sushi — Rotación ≤ 14%',
      responsable: 'ana',
      area: 'Recursos Humanos',
      fechaInicio: '2026-01-01',
      fechaFin: '2026-12-31',
      progreso: 58,
      estado: 'amarillo',
      presupuesto: 640000,
      presupuestoEjecutado: 285000,
      descripcion: 'Capacitación NOM-035, técnicas sushi avanzado y retención de talento cocina/servicio.',
      criticidad: 4,
      kpis: [
        { nombre: 'Cobertura capacitación', meta: 90, actual: 72, unidad: '%' },
        { nombre: 'Rotación anual personal', meta: 14, actual: 16.2, unidad: '%' }
      ],
      hijos: [
        nodo('proyecto', {
          id: 'PRY-007-A',
          nombre: 'Escuela Interna Sakura — Sushi Avanzado',
          responsable: 'kenji',
          area: 'Cocina / Producción',
          fechaInicio: '2026-02-01',
          fechaFin: '2026-11-30',
          progreso: 62,
          estado: 'amarillo',
          presupuesto: 380000,
          presupuestoEjecutado: 195000,
          hijos: [
            nodo('tarea', { id: 'TSK-027', nombre: 'Módulo 1: Nigiri y sashimi básico', responsable: 'kenji', area: 'Cocina / Producción', fechaInicio: '2026-02-01', fechaFin: '2026-04-30', progreso: 100, estado: 'azul', presupuesto: 85000, presupuestoEjecutado: 82000, hito: true }),
            nodo('tarea', { id: 'TSK-028', nombre: 'Módulo 2: Rolls premium y presentación', responsable: 'kenji', area: 'Cocina / Producción', fechaInicio: '2026-05-01', fechaFin: '2026-08-31', progreso: 48, estado: 'amarillo', presupuesto: 95000, presupuestoEjecutado: 42000, dependencias: ['TSK-027'] }),
            nodo('tarea', { id: 'TSK-029', nombre: 'Certificación interna 8 cocineros sushi', responsable: 'ana', area: 'Recursos Humanos', fechaInicio: '2026-09-01', fechaFin: '2026-11-30', progreso: 0, estado: 'verde', presupuesto: 120000, presupuestoEjecutado: 0, dependencias: ['TSK-028'], hito: true })
          ]
        }),
        nodo('proyecto', {
          id: 'PRY-007-B',
          nombre: 'Plan retención y bonos temporada alta',
          responsable: 'ana',
          area: 'Recursos Humanos',
          fechaInicio: '2026-04-01',
          fechaFin: '2026-12-31',
          progreso: 45,
          estado: 'amarillo',
          presupuesto: 260000,
          presupuestoEjecutado: 90000,
          hijos: [
            nodo('tarea', { id: 'TSK-030', nombre: 'Evaluación NOM-035 fase II', responsable: 'ana', area: 'Recursos Humanos', fechaInicio: '2026-04-01', fechaFin: '2026-06-30', progreso: 70, estado: 'verde', presupuesto: 75000, presupuestoEjecutado: 52000 }),
            nodo('tarea', { id: 'TSK-031', nombre: 'Esquema bonos Q3-Q4 servicio y cocina', responsable: 'ricardo', area: 'Dirección General', fechaInicio: '2026-06-01', fechaFin: '2026-08-31', progreso: 25, estado: 'amarillo', presupuesto: 95000, presupuestoEjecutado: 18000, dependencias: ['TSK-030'] })
          ]
        })
      ]
    }),

    nodo('objetivo', {
      id: 'OBJ-008',
      nombre: 'Adopción ERP al 95% — Flight Watch V28',
      responsable: 'roberto',
      area: 'Dirección General',
      fechaInicio: '2026-04-01',
      fechaFin: '2026-12-31',
      progreso: 80,
      estado: 'verde',
      presupuesto: 480000,
      presupuestoEjecutado: 285000,
      descripcion: 'Capacitación continua módulos ERP, integración Flight Watch y BI corporativo Sakura.',
      criticidad: 3,
      kpis: [
        { nombre: 'Uso módulos ERP', meta: 95, actual: 88, unidad: '%' },
        { nombre: 'Usuarios activos diarios', meta: 22, actual: 19, unidad: 'usuarios' }
      ],
      hijos: [
        nodo('proyecto', {
          id: 'PRY-008-A',
          nombre: 'Integración Flight Watch V28 — Timeline estratégico',
          responsable: 'roberto',
          area: 'Dirección General',
          fechaInicio: '2026-04-01',
          fechaFin: '2026-07-31',
          progreso: 92,
          estado: 'verde',
          presupuesto: 220000,
          presupuestoEjecutado: 195000,
          hijos: [
            nodo('tarea', { id: 'TSK-032', nombre: 'Migración datos planeación → Flight Watch', responsable: 'roberto', area: 'Dirección General', fechaInicio: '2026-04-01', fechaFin: '2026-05-31', progreso: 100, estado: 'azul', presupuesto: 85000, presupuestoEjecutado: 82000, hito: true }),
            nodo('tarea', { id: 'TSK-033', nombre: 'Modo oscuro y contraste timeline Gantt', responsable: 'roberto', area: 'Dirección General', fechaInicio: '2026-06-01', fechaFin: '2026-06-30', progreso: 100, estado: 'azul', presupuesto: 45000, presupuestoEjecutado: 43000, dependencias: ['TSK-032'], hito: true }),
            nodo('tarea', { id: 'TSK-034', nombre: 'Capacitación gerentes en Flight Watch', responsable: 'ricardo', area: 'Dirección General', fechaInicio: '2026-07-01', fechaFin: '2026-07-31', progreso: 60, estado: 'verde', presupuesto: 55000, presupuestoEjecutado: 32000, dependencias: ['TSK-033'] })
          ]
        }),
        nodo('proyecto', {
          id: 'PRY-008-B',
          nombre: 'Rollout BI + CRM Sakura Club',
          responsable: 'roberto',
          area: 'Dirección General',
          fechaInicio: '2026-05-01',
          fechaFin: '2026-12-31',
          progreso: 55,
          estado: 'verde',
          presupuesto: 260000,
          presupuestoEjecutado: 90000,
          hijos: [
            nodo('tarea', { id: 'TSK-035', nombre: 'Dashboard BI ingresos y food cost', responsable: 'carlos', area: 'Finanzas', fechaInicio: '2026-05-01', fechaFin: '2026-08-31', progreso: 65, estado: 'verde', presupuesto: 95000, presupuestoEjecutado: 58000 }),
            nodo('tarea', { id: 'TSK-036', nombre: 'Sync CRM ↔ Ventas ↔ Flight Watch', responsable: 'roberto', area: 'Dirección General', fechaInicio: '2026-07-01', fechaFin: '2026-12-31', progreso: 20, estado: 'verde', presupuesto: 120000, presupuestoEjecutado: 22000, dependencias: ['TSK-035'] })
          ]
        })
      ]
    })
  ];

  const riesgos = [
    { id: 'R-001', titulo: 'Tiempo servicio pico > 32 min — pérdida clientes', area: 'Cocina / Producción', impacto: 5, probabilidad: 4, estado: 'rojo', responsable: 'kenji', elementoId: 'TSK-016' },
    { id: 'R-002', titulo: 'Inflación salmón y atún — presión food cost', area: 'Compras / Cadena de Suministro', impacto: 4, probabilidad: 4, estado: 'rojo', responsable: 'hector', elementoId: 'TSK-019' },
    { id: 'R-003', titulo: 'Rotación cocineros sushi por encima del 16%', area: 'Recursos Humanos', impacto: 4, probabilidad: 3, estado: 'amarillo', responsable: 'ana', elementoId: 'PRY-007-B' },
    { id: 'R-004', titulo: 'Rating delivery estancado en 4.5', area: 'Servicio al Cliente', impacto: 3, probabilidad: 3, estado: 'amarillo', responsable: 'laura', elementoId: 'TSK-014' },
    { id: 'R-005', titulo: 'Observaciones COFEPRIS pre-auditoría Q3', area: 'Calidad / Cumplimiento', impacto: 5, probabilidad: 2, estado: 'amarillo', responsable: 'patricia', elementoId: 'TSK-025' },
    { id: 'R-006', titulo: 'Dependencia Importadora Nikkei Foods', area: 'Compras / Cadena de Suministro', impacto: 4, probabilidad: 2, estado: 'amarillo', responsable: 'hector', elementoId: 'TSK-019' },
    { id: 'R-007', titulo: 'Recurrencia Sakura Club bajo meta 42%', area: 'Marketing / CRM', impacto: 3, probabilidad: 3, estado: 'amarillo', responsable: 'valeria', elementoId: 'TSK-012' },
    { id: 'R-008', titulo: 'Competencia cadenas sushi zona 3 Ríos', area: 'Marketing / CRM', impacto: 3, probabilidad: 2, estado: 'verde', responsable: 'valeria', elementoId: 'OBJ-003' }
  ];

  const auditorias = [
    { id: 'AUD-001', titulo: 'Auditoría interna NOM-251 Q2', area: 'Calidad / Cumplimiento', fecha: '2026-05-20', estado: 'completada', resultado: 'conforme', elementoId: 'PRY-006-A' },
    { id: 'AUD-002', titulo: 'Auditoría proveedor Distribuidora Sushi MX', area: 'Calidad / Cumplimiento', fecha: '2026-06-15', estado: 'en_progreso', resultado: 'observaciones', elementoId: 'TSK-020' },
    { id: 'AUD-003', titulo: 'Auditoría financiera food cost Q2', area: 'Finanzas', fecha: '2026-06-30', estado: 'pendiente', resultado: null, elementoId: 'OBJ-005' },
    { id: 'AUD-004', titulo: 'Mystery shopper servicio sala', area: 'Servicio al Cliente', fecha: '2026-07-15', estado: 'pendiente', resultado: null, elementoId: 'OBJ-002' },
    { id: 'AUD-005', titulo: 'Simulacro COFEPRIS cadena de frío', area: 'Calidad / Cumplimiento', fecha: '2026-07-31', estado: 'pendiente', resultado: null, elementoId: 'TSK-025' },
    { id: 'AUD-006', titulo: 'Revisión adopción ERP por área', area: 'Dirección General', fecha: '2026-08-31', estado: 'pendiente', resultado: null, elementoId: 'OBJ-008' }
  ];

  const bsc = {
    financiera: {
      perspectiva: 'Financiera',
      objetivos: [
        { nombre: 'Ingresos netos $26M', meta: 26000000, actual: 23800000, unidad: 'MXN', estado: 'amarillo' },
        { nombre: 'EBITDA ≥ 18%', meta: 18, actual: 15.4, unidad: '%', estado: 'amarillo' },
        { nombre: 'Food cost ≤ 32%', meta: 32, actual: 33.8, unidad: '%', estado: 'amarillo' },
        { nombre: 'Flujo caja operativo $420K/mes', meta: 420000, actual: 385000, unidad: 'MXN', estado: 'verde' }
      ]
    },
    clientes: {
      perspectiva: 'Clientes',
      objetivos: [
        { nombre: 'NPS ≥ 75', meta: 75, actual: 68, unidad: 'pts', estado: 'amarillo' },
        { nombre: 'Ticket promedio $1,350', meta: 1350, actual: 1295, unidad: 'MXN', estado: 'verde' },
        { nombre: 'Clientes recurrentes 42%', meta: 42, actual: 34, unidad: '%', estado: 'amarillo' },
        { nombre: 'Rating delivery 4.8', meta: 4.8, actual: 4.5, unidad: '/5', estado: 'amarillo' }
      ]
    },
    procesos: {
      perspectiva: 'Procesos Internos',
      objetivos: [
        { nombre: 'Tiempo servicio pico ≤ 25 min', meta: 25, actual: 32, unidad: 'min', estado: 'rojo' },
        { nombre: 'Merma global ≤ 3%', meta: 3, actual: 3.6, unidad: '%', estado: 'amarillo' },
        { nombre: 'Cumplimiento NOM-251 100%', meta: 100, actual: 94, unidad: '%', estado: 'amarillo' },
        { nombre: 'Fill rate proveedores 98%', meta: 98, actual: 96, unidad: '%', estado: 'verde' }
      ]
    },
    aprendizaje: {
      perspectiva: 'Aprendizaje y Crecimiento',
      objetivos: [
        { nombre: 'Capacitación 90% personal', meta: 90, actual: 72, unidad: '%', estado: 'amarillo' },
        { nombre: 'Rotación ≤ 14%', meta: 14, actual: 16.2, unidad: '%', estado: 'rojo' },
        { nombre: 'Adopción ERP 95%', meta: 95, actual: 88, unidad: '%', estado: 'verde' },
        { nombre: 'Escuela interna sushi — 8 certificados', meta: 8, actual: 3, unidad: 'cocineros', estado: 'amarillo' }
      ]
    }
  };

  return {
    version: '28.0.0',
    empresa: {
      nombre: 'Sakura Nikkei Sushi',
      slogan: 'Experiencia gastronómica japonesa · Culiacán, Sinaloa',
      ubicacion: 'Blvd. Pedro Infante 2154, Culiacán, Sinaloa, México',
      logo: '🍣'
    },
    usuario: {
      nombre: 'Ricardo Morales Vega',
      cargo: 'Director General',
      iniciales: 'RM',
      avatar: null
    },
    fechaReferencia: hoy.toISOString(),
    periodoActivo: 'jun-2026',
    objetivos,
    riesgos,
    auditorias,
    bsc,
    ultimoRefresh: new Date().toISOString()
  };
}

/** Carga datos desde localStorage o genera semilla */
function fwCargarDatos() {
  /* Prioridad: ERPData centralizado (cargarDatosERP) */
  if (window.ERPData?.modulos?.flightWatch) {
    return JSON.parse(JSON.stringify(window.ERPData.modulos.flightWatch));
  }
  try {
    const key = window.FW_STORAGE_KEY || FW_STORAGE_KEY;
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      const erpNombre = window.ERPData?.empresa?.nombre;
      if (erpNombre && parsed.empresa?.nombre === erpNombre) return parsed;
      if (parsed.empresa?.nombre?.includes('EBEN EZER') || parsed.empresa?.nombre === 'Sakura Nikkei Sushi') return parsed;
    }
  } catch (e) {
    console.warn('Flight Watch: error al cargar localStorage', e);
  }
  return fwGenerarDatosSemilla();
}

/** Guarda datos en localStorage */
function fwGuardarDatos(datos) {
  try {
    datos.ultimoRefresh = new Date().toISOString();
    localStorage.setItem(FW_STORAGE_KEY, JSON.stringify(datos));
  } catch (e) {
    console.warn('Flight Watch: error al guardar', e);
  }
}

/** Obtiene nombre del responsable por ID */
function fwNombreResponsable(id) {
  const r = FW_RESPONSABLES.find(x => x.id === id);
  return r ? r.nombre : id;
}

/** Formato moneda MXN */
function fwFmtMXN(n) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n || 0);
}

/** Formato fecha corta */
function fwFmtFecha(iso) {
  if (!iso) return '—';
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}

/** Aplana el árbol jerárquico para Gantt */
function fwAplanarArbol(nodos, nivel = 0, padre = null) {
  const resultado = [];
  for (const n of nodos) {
    const item = { ...n, nivel, padreId: padre?.id || null, expandido: true };
    resultado.push(item);
    if (n.hijos?.length) {
      resultado.push(...fwAplanarArbol(n.hijos, nivel + 1, n));
    }
  }
  return resultado;
}

/** Recorre árbol y ejecuta callback */
function fwRecorrerArbol(nodos, fn) {
  for (const n of nodos) {
    fn(n);
    if (n.hijos?.length) fwRecorrerArbol(n.hijos, fn);
  }
}

/** Busca nodo por ID en el árbol */
function fwBuscarNodo(nodos, id) {
  for (const n of nodos) {
    if (n.id === id) return n;
    if (n.hijos?.length) {
      const found = fwBuscarNodo(n.hijos, id);
      if (found) return found;
    }
  }
  return null;
}

/** Calcula estado automático según fechas y progreso */
function fwCalcularEstado(nodo, hoy = new Date()) {
  if (nodo.estado === 'negro') return 'negro';
  if (nodo.progreso >= 100) return 'azul';
  const fin = new Date(nodo.fechaFin + 'T23:59:59');
  const inicio = new Date(nodo.fechaInicio + 'T00:00:00');
  const total = fin - inicio;
  const transcurrido = hoy - inicio;
  const esperado = total > 0 ? (transcurrido / total) * 100 : 0;
  if (hoy > fin && nodo.progreso < 100) return 'rojo';
  if (nodo.progreso < esperado - 15) return 'rojo';
  if (nodo.progreso < esperado - 5) return 'amarillo';
  return 'verde';
}

/** Recalcula progreso de padres desde hijos */
function fwRecalcularProgreso(nodos) {
  for (const n of nodos) {
    if (n.hijos?.length) {
      fwRecalcularProgreso(n.hijos);
      const suma = n.hijos.reduce((a, h) => a + (h.progreso || 0), 0);
      n.progreso = Math.round(suma / n.hijos.length);
      const estados = n.hijos.map(h => h.estado);
      if (estados.includes('rojo')) n.estado = 'rojo';
      else if (estados.includes('amarillo')) n.estado = 'amarillo';
      else if (estados.every(e => e === 'azul')) n.estado = 'azul';
      else n.estado = 'verde';
      n.presupuestoEjecutado = n.hijos.reduce((a, h) => a + (h.presupuestoEjecutado || 0), 0);
    }
    n.estado = fwCalcularEstado(n);
  }
}

/** Obtiene todas las dependencias del dataset */
function fwObtenerDependencias(datos) {
  const deps = [];
  fwRecorrerArbol(datos.objetivos, n => {
    if (n.dependencias?.length) {
      n.dependencias.forEach(depId => deps.push({ desde: depId, hacia: n.id }));
    }
  });
  return deps;
}

/** Mapa de calor por área */
function fwMapaCalor(datos) {
  const mapa = {};
  fwRecorrerArbol(datos.objetivos, n => {
    if (!mapa[n.area]) mapa[n.area] = { criticidad: 0, count: 0, retrasados: 0 };
    mapa[n.area].criticidad += n.criticidad || 1;
    mapa[n.area].count++;
    if (n.estado === 'rojo') mapa[n.area].retrasados++;
  });
  return Object.entries(mapa).map(([area, v]) => ({
    area,
    intensidad: Math.min(100, Math.round((v.criticidad / v.count) * 15 + v.retrasados * 12)),
    elementos: v.count,
    retrasados: v.retrasados
  })).sort((a, b) => b.intensidad - a.intensidad);
}

/** KPIs globales calculados dinámicamente */
function fwCalcularKPIsGlobales(datos) {
  const objetivos = fwAplanarArbol(datos.objetivos).filter(n => n.tipo === 'objetivo');
  const proyectos = fwAplanarArbol(datos.objetivos).filter(n => n.tipo === 'proyecto');
  const cumplimiento = objetivos.length
    ? Math.round(objetivos.reduce((a, o) => a + o.progreso, 0) / objetivos.length)
    : 0;
  const activos = proyectos.filter(p => p.progreso < 100 && p.estado !== 'negro').length;
  const kpisMeta = fwAplanarArbol(datos.objetivos).flatMap(n => n.kpis || []);
  const kpisOk = kpisMeta.filter(k => k.actual >= k.meta * 0.7).length;
  const riesgosCriticos = datos.riesgos.filter(r => r.impacto >= 4 && r.probabilidad >= 3).length;
  const audPendientes = datos.auditorias.filter(a => a.estado === 'pendiente' || a.estado === 'en_progreso').length;
  const presupuestoTotal = objetivos.reduce((a, o) => a + (o.presupuesto || 0), 0);
  const presupuestoEjecutado = objetivos.reduce((a, o) => a + (o.presupuestoEjecutado || 0), 0);
  const pctPresupuesto = presupuestoTotal ? Math.round((presupuestoEjecutado / presupuestoTotal) * 100) : 0;

  return {
    cumplimientoEstrategico: cumplimiento,
    proyectosActivos: activos,
    kpisEnMeta: kpisOk,
    kpisTotal: kpisMeta.length || 12,
    riesgosCriticos,
    auditoriasPendientes: audPendientes,
    presupuestoEjecutado,
    presupuestoTotal,
    pctPresupuesto,
    presupuestoDisponible: presupuestoTotal - presupuestoEjecutado
  };
}

/** Genera recomendaciones IA basadas en reglas */
function fwGenerarRecomendacionesIA(datos) {
  const recs = [];
  const kpis = fwCalcularKPIsGlobales(datos);

  if (kpis.cumplimientoEstrategico < 60) {
    recs.push({ prioridad: 'alta', titulo: 'Cumplimiento estratégico bajo', texto: `El cumplimiento global es ${kpis.cumplimientoEstrategico}%. Priorice KDS cocina y reducción de food cost que impactan ingresos y NPS de Sakura Nikkei Sushi.` });
  }
  datos.riesgos.filter(r => r.impacto >= 4 && r.probabilidad >= 4).forEach(r => {
    recs.push({ prioridad: 'critica', titulo: r.titulo, texto: `Riesgo crítico en ${r.area}. Asigne recursos adicionales y establezca plan de mitigación inmediato. Responsable: ${fwNombreResponsable(r.responsable)}.` });
  });
  const retrasados = fwAplanarArbol(datos.objetivos).filter(n => n.estado === 'rojo' && n.tipo === 'tarea');
  if (retrasados.length) {
    recs.push({ prioridad: 'alta', titulo: `${retrasados.length} tarea(s) retrasada(s)`, texto: `Tareas críticas: ${retrasados.map(t => t.nombre).slice(0, 3).join(', ')}. Reprogramar o reasignar recursos en cocina y servicio.` });
  }
  if (kpis.pctPresupuesto > 55 && kpis.cumplimientoEstrategico < 55) {
    recs.push({ prioridad: 'media', titulo: 'Desviación presupuesto vs avance', texto: `Se ha ejecutado ${kpis.pctPresupuesto}% del presupuesto con solo ${kpis.cumplimientoEstrategico}% de avance. Revise partidas omakase y escuela interna sushi.` });
  }
  const deps = fwObtenerDependencias(datos);
  const nodosMap = {};
  fwRecorrerArbol(datos.objetivos, n => { nodosMap[n.id] = n; });
  deps.forEach(d => {
    const origen = nodosMap[d.desde];
    const destino = nodosMap[d.hacia];
    if (origen?.estado === 'rojo' && destino) {
      recs.push({ prioridad: 'alta', titulo: `Dependencia en riesgo: ${destino.nombre}`, texto: `La tarea "${origen.nombre}" está retrasada y bloquea "${destino.nombre}". Probabilidad de incumplimiento: ${Math.min(95, 40 + (100 - (origen.progreso || 0)))}%.` });
    }
  });
  if (recs.length === 0) {
    recs.push({ prioridad: 'baja', titulo: 'Operación dentro de parámetros', texto: 'No se detectan alertas críticas. Mantenga el ritmo hacia NPS 75 y food cost 32% para Q3.' });
  }
  return recs;
}

/** Vistas del módulo Flight Watch (pestañas / sub-rutas) */
const FlightWatchData = {
  STORAGE_KEY: FW_STORAGE_KEY,
  ESTADOS: FW_ESTADOS,
  PERIODOS: FW_PERIODOS,
  AREAS: FW_AREAS,
  RESPONSABLES: FW_RESPONSABLES,
  VISTAS: [
    { id: 'timeline',    label: 'Timeline / Gantt' },
    { id: 'roadmap',     label: 'Roadmap Estratégico' },
    { id: 'calor',       label: 'Mapa de Calor' },
    { id: 'riesgos',     label: 'Riesgos & Auditorías' },
    { id: 'kpis',        label: 'KPIs & BSC' },
    { id: 'presupuesto', label: 'Presupuesto' },
    { id: 'comando',     label: 'Centro de Comando' }
  ],
  init() {
    const d = fwCargarDatos();
    fwRecalcularProgreso(d.objetivos);
    fwGuardarDatos(d);
    return d;
  },
  cargar: fwCargarDatos,
  guardar: fwGuardarDatos,
  generarSemilla: fwGenerarDatosSemilla,
  nombreResponsable: fwNombreResponsable,
  fmtMXN: fwFmtMXN,
  fmtFecha: fwFmtFecha,
  aplanar: fwAplanarArbol,
  recorrer: fwRecorrerArbol,
  buscar: fwBuscarNodo,
  calcularEstado: fwCalcularEstado,
  recalcular: fwRecalcularProgreso,
  dependencias: fwObtenerDependencias,
  mapaCalor: fwMapaCalor,
  kpisGlobales: fwCalcularKPIsGlobales,
  recomendacionesIA: fwGenerarRecomendacionesIA
};