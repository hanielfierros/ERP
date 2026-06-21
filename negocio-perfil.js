/**
 * ═══════════════════════════════════════════════════════════════════════════════
 *  PERFIL DE NEGOCIO — ARCHIVO MAESTRO DEL ERP
 *  ERP-Eben-Ezer-Aviation V25
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 *  INSTRUCCIONES:
 *  1. Edite SOLO este archivo para configurar un negocio nuevo.
 *  2. Guarde los cambios y recargue el ERP (F5).
 *  3. Si el negocio anterior sigue apareciendo en tablas/datos guardados:
 *     - Ponga migracion.limpiar_localStorage: true (una sola vez)
 *     - Recargue → se regeneran todos los módulos con el nuevo perfil
 *     - Vuelva a poner limpiar_localStorage: false
 *
 *  El motor negocio-sync.js propaga automáticamente esta info a:
 *  Finanzas, Contabilidad, Ventas, CRM, Producción, Calidad, Auditoría,
 *  Configuración UI/UX, sidebar, pantalla de bienvenida y más.
 * ═══════════════════════════════════════════════════════════════════════════════
 */
const NegocioPerfil = {

  // ─── IDENTIFICADORES INTERNOS ───────────────────────────────────────────────
  empresa_id: 'EMP-001',
  sucursal_id: 'SUC-CUL-01',
  company_id: 'EMP-001',

  // ─── DATOS FISCALES Y LEGALES ─────────────────────────────────────────────
  nombre_comercial: 'Sakura Nikkei Sushi',
  razon_social: 'Sakura Nikkei Sushi S. de R.L. de C.V.',
  rfc: 'SNS210615AB3',
  regimen_fiscal: '601 - General de Ley Personas Morales',
  giro: 'Restaurante — Comida Japonesa / Sushi',
  moneda: 'MXN',
  monedas_habilitadas: ['MXN', 'USD'],

  // ─── UBICACIÓN ──────────────────────────────────────────────────────────────
  direccion: 'Blvd. Pedro Infante 2154, Desarrollo Urbano 3 Ríos',
  ciudad: 'Culiacán',
  estado: 'Sinaloa',
  pais: 'México',
  codigo_postal: '80020',

  // ─── CONTACTO ───────────────────────────────────────────────────────────────
  telefono: '+52 667 712 4580',
  email: 'contacto@sakuranikkei.mx',
  sitio_web: 'www.sakuranikkei.mx',

  // ─── SUCURSAL PRINCIPAL ─────────────────────────────────────────────────────
  sucursal: {
    codigo: 'CUL-HQ',
    nombre: 'Sakura Nikkei — Culiacán Centro',
    gerente: 'Ricardo Morales Vega',
    horario: 'Lun-Dom 13:00-23:00'
  },

  // ─── PERIODO OPERATIVO DEMO (12 meses) ──────────────────────────────────────
  periodo: {
    inicio: '2025-06',
    meses: 12,
    etiqueta: 'Jun 2025 – May 2026'
  },

  // ─── BRANDING EN EL ERP (textos visibles) ─────────────────────────────────
  erp: {
    titulo_pagina: 'EBEN EZER AVIATION V29 | Sakura Nikkei Sushi',
    subtitulo_bienvenida: 'Business Management Department ERP — V29',
    tagline_caso: 'Caso: Sakura Nikkei Sushi — Restaurante de sushi · Culiacán, Sinaloa',
    mensaje_toast: 'Bienvenido — Sakura Nikkei Sushi | EBEN EZER ERP V29',
    logo: 'EEA-logo.png',
    logo_oscuro: 'EEA-logo.png',
    nombre_plataforma: 'EBEN EZER ERP',
    version: 'v29.0.0'
  },

  // ─── USUARIOS DEMO (opcional — nombres en bitácoras y auditorías) ───────────
  usuarios_demo: {
    director: 'Ricardo Morales Vega',
    finanzas: 'C.P. Marco Delgado',
    auditor: 'Lic. Ana Ruiz',
    calidad: 'Ing. Patricia Solís',
    produccion: 'Sup. Luis Herrera'
  },

  // ─── MIGRACIÓN AL CAMBIAR DE NEGOCIO ───────────────────────────────────────
  migracion: {
    /** Propaga el perfil automáticamente al abrir el ERP */
    aplicar_al_iniciar: true,

    /**
     * true = BORRA todos los datos guardados en el navegador (localStorage)
     * y regenera módulos con el nuevo negocio. Use solo al cambiar de empresa.
     */
    limpiar_localStorage: false,

    /** Reemplaza textos del negocio anterior en datos ya guardados */
    reemplazar_en_cache: true,

    /** Nombre del negocio ANTERIOR (para buscar/reemplazar en cache) */
    nombre_negocio_anterior: 'Eben Ezer Aviation',
    razon_social_anterior: 'Eben Ezer Aviation',
    rfc_anterior: 'EEA000000XX0'
  }

  /* ═══ EJEMPLO: OTRO NEGOCIO (descomente y comente el bloque superior) ═══
  empresa_id: 'EMP-002',
  sucursal_id: 'SUC-MTY-01',
  company_id: 'EMP-002',
  nombre_comercial: 'AeroTech Componentes',
  razon_social: 'AeroTech Componentes, S.A. de C.V.',
  rfc: 'ATC180320XY9',
  regimen_fiscal: '601 - General de Ley Personas Morales',
  giro: 'Manufactura Aeronáutica / MRO',
  moneda: 'MXN',
  monedas_habilitadas: ['MXN', 'USD'],
  direccion: 'Av. Industria 450, Parque Industrial',
  ciudad: 'Monterrey',
  estado: 'Nuevo León',
  pais: 'México',
  codigo_postal: '66600',
  telefono: '+52 81 8000 4500',
  email: 'info@aerotech.mx',
  sitio_web: 'www.aerotech.mx',
  sucursal: {
    codigo: 'MTY-PLT',
    nombre: 'Planta Monterrey — MRO',
    gerente: 'Ing. Carlos Mendoza',
    horario: 'Lun-Vie 07:00-19:00'
  },
  periodo: { inicio: '2025-06', meses: 12, etiqueta: 'Jun 2025 – May 2026' },
  erp: {
    titulo_pagina: 'EBEN EZER AVIATION V25 | AeroTech Componentes',
    subtitulo_bienvenida: 'Business Management Department ERP — V25',
    tagline_caso: 'Caso: AeroTech Componentes — Monterrey, N.L.',
    mensaje_toast: 'Bienvenido — AeroTech Componentes | EBEN EZER ERP V25',
    logo: 'EEA-logo.png',
    logo_oscuro: 'EEA-logo.png',
    nombre_plataforma: 'EBEN EZER ERP',
    version: 'v25.0.0'
  },
  usuarios_demo: {
    director: 'Ing. Carlos Mendoza',
    finanzas: 'C.P. Laura Sánchez',
    auditor: 'Lic. Fernando Ruiz',
    calidad: 'Ing. Diana Torres',
    produccion: 'Sup. Jorge Ávila'
  },
  migracion: {
    aplicar_al_iniciar: true,
    limpiar_localStorage: true,
    reemplazar_en_cache: true,
    nombre_negocio_anterior: 'Restaurante El Sabor Norteño',
    razon_social_anterior: 'El Sabor Norteño, S.A. de C.V.',
    rfc_anterior: 'ESN140615AB3'
  }
  ═══ FIN EJEMPLO ═══ */
};

window.NegocioPerfil = NegocioPerfil;