import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT_DIR, 'firebase-applet-config.json');

const SEED_OWNER_ID = process.env.SEED_OWNER_ID || 'system-observatorio-fce-unmsm';

function readConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error(`No se encontró ${CONFIG_PATH}. Ejecute primero la configuración de Firebase.`);
  }
  const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  if (!cfg.projectId || !cfg.firestoreDatabaseId) {
    throw new Error('firebase-applet-config.json debe incluir projectId y firestoreDatabaseId.');
  }
  return cfg;
}

function getAccessToken() {
  const envToken = process.env.CLOUDSDK_AUTH_ACCESS_TOKEN?.trim();
  if (envToken) return envToken;

  const tokenFile = process.env.CLOUDSDK_AUTH_ACCESS_TOKEN_FILE?.trim();
  if (tokenFile && fs.existsSync(tokenFile)) {
    const fileToken = fs.readFileSync(tokenFile, 'utf8').trim();
    if (fileToken) return fileToken;
  }

  const printed = execFileSync('gcloud', ['auth', 'print-access-token', '--quiet'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();

  if (!printed) {
    throw new Error('No se pudo obtener un token de acceso de Google Cloud en memoria.');
  }
  return printed;
}

function toFirestoreValue(val) {
  if (val === null) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'string') return { stringValue: val };
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return { integerValue: String(val) };
    return { doubleValue: val };
  }
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.filter((item) => item !== undefined).map((item) => toFirestoreValue(item)),
      },
    };
  }
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  throw new Error(`Tipo no soportado para serialización Firestore: ${typeof val}`);
}

function toFirestoreDocument(data) {
  const fields = {};
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) {
      fields[k] = toFirestoreValue(v);
    }
  }
  return { fields };
}

const PUBLICATIONS = [
  {
    id: 'pub-01',
    code: 'OE-FCE-2026-01',
    title: 'Informalidad laboral juvenil en el Perú: brechas regionales y desafíos de inserción productiva',
    slug: 'informalidad-laboral-juvenil-brechas-regionales-2026',
    subtitle: 'Evidencia de microdatos ENAHO sobre empleo adecuado, subempleo y rotación salarial entre jóvenes de 18 a 29 años.',
    category: 'reporte_sectorial',
    topic: 'mercado_laboral',
    authors: ['Camila Quispe Huamán', 'Diego Alarcón Salazar'],
    advisor: 'Dr. Jorge Luis Mendoza Paredes',
    publishedAt: '2026-04-12',
    summary: 'El reporte analiza la persistencia de la informalidad entre trabajadores jóvenes tras la recuperación postpandemia. A partir de los microdatos ENAHO 2021–2025, se documenta una brecha superior a 25 puntos porcentuales entre Lima Metropolitana y regiones de la sierra y selva.',
    body: 'La estructura del empleo juvenil en el Perú continúa marcada por una elevada proporción de ocupaciones sin beneficios sociales ni cobertura previsional. Si bien la tasa de desempleo abierto juvenil se moderó hacia finales de 2025, la creación neta de puestos se concentró en unidades productivas de menos de diez trabajadores.\n\nAl desagregar los resultados por nivel educativo y ámbito geográfico, los egresados universitarios y técnicos superiores registran tasas de formalización sustancialmente mayores cuando acceden a empleos en servicios modernos, manufactura intermedia y telecomunicaciones. Sin embargo, el subempleo por ingresos persiste como un fenómeno relevante incluso entre jóvenes con educación superior completa en ciudades intermedias.\n\nDesde una perspectiva de política pública, el documento propone articular incentivos tributarios temporales vinculados a la capacitación en el puesto de trabajo, simplificar el registro laboral para microempresas con potencial de escala y fortalecer los servicios de intermediación laboral del MTPE con énfasis en demanda regional.',
    keyFindings: [
      'La informalidad laboral juvenil supera el 80 % en departamentos de la sierra sur y la selva oriental, frente a niveles cercanos al 60 % en la costa central.',
      'La educación técnica superior reduce la probabilidad de empleo informal en un rango estimado de 14 a 19 puntos porcentuales.',
      'Cerca del 42 % de los jóvenes con contrato temporal cambia de ocupación en menos de doce meses, limitando la acumulación de capital humano.'
    ],
    sources: 'INEI — Encuesta Nacional de Hogares (ENAHO), módulos 300 y 500 (2021–2025); MTPE — Anuario Estadístico Sectorial.',
    suggestedCitation: 'Quispe, C., & Alarcón, D. (2026). Informalidad laboral juvenil en el Perú: brechas regionales y desafíos de inserción productiva (Reporte Sectorial OE-FCE-2026-01). Observatorio Económico FCE-UNMSM.',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/enaho-informalidad-juvenil-2026',
    featured: true,
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'pub-02',
    code: 'OE-FCE-2026-02',
    title: 'Convergencia inflacionaria y ciclo de tasas del BCRP: balance de riesgos para 2026',
    slug: 'convergencia-inflacionaria-ciclo-tasas-bcrp-2026',
    subtitle: 'Seguimiento a la inflación subyacente, las expectativas a doce meses y el canal de transmisión crediticio.',
    category: 'nota_coyuntura',
    topic: 'macro_finanzas',
    authors: ['Sebastián Morales Vega', 'Valeria Chávez Ríos'],
    advisor: 'Mg. Elena Torres Villalobos',
    publishedAt: '2026-03-28',
    summary: 'Con la inflación interanual consolidada dentro del rango meta del BCRP, la atención se desplaza hacia la persistencia del componente de servicios y el diferencial de tasas frente a la Reserva Federal. Se revisan escenarios para el crédito empresarial y las tasas hipotecarias.',
    body: 'Durante el último año, la política monetaria peruana mantuvo una postura cautelosa de normalización gradual, respaldada por el anclaje de las expectativas de inflación en torno al centro del rango meta (2,0 % ± 1,0 %). Los choques de oferta climáticos que afectaron los precios de alimentos perecibles se disiparon parcialmente, permitiendo una desaceleración sostenida del índice general.\n\nNo obstante, el componente sin alimentos y energía muestra una mayor rigidez a la baja, explicada por ajustes salariales nominales y costos en transporte y educación. En paralelo, las condiciones financieras internacionales continúan influyendo sobre el tipo de cambio y el costo de fondeo soberano en moneda local.\n\nEl análisis sugiere que el espacio para recortes adicionales de la tasa de referencia dependerá de la evolución de la actividad no primaria, la trayectoria fiscal del déficit y las señales externas sobre el ciclo monetario estadounidense.',
    keyFindings: [
      'Las expectativas de inflación a doce meses se mantuvieron ancladas dentro del rango meta del BCRP por más de seis trimestres consecutivos.',
      'El traspaso de la tasa de referencia hacia tasas activas corporativas opera con un rezago promedio de dos a tres trimestres.',
      'Una eventual consolidación fiscal más lenta elevaría las primas por plazo en bonos soberanos en soles.'
    ],
    sources: 'BCRP — Estadísticas Monetarias, Nota Semanal y Encuesta de Expectativas Macroeconómicas; INEI — Índice de Precios al Consumidor de Lima Metropolitana.',
    suggestedCitation: 'Morales, S., & Chávez, V. (2026). Convergencia inflacionaria y ciclo de tasas del BCRP: balance de riesgos para 2026 (Nota de Coyuntura OE-FCE-2026-02). Observatorio Económico FCE-UNMSM.',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/bcrp-politica-monetaria-2026',
    featured: false,
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'pub-03',
    code: 'OE-FCE-2026-03',
    title: 'Ejecución de la inversión pública subnacional: cuellos de botella en gobiernos regionales y locales',
    slug: 'ejecucion-inversion-publica-subnacional-2026',
    subtitle: 'Diagnóstico del devengado frente al PIM y concentración del gasto en el último trimestre fiscal.',
    category: 'nota_coyuntura',
    topic: 'politica_publica',
    authors: ['Lucía Fernández Ccanto', 'Martín Gutiérrez Lozano'],
    advisor: 'Dr. Ricardo Huertas Campos',
    publishedAt: '2026-03-14',
    summary: 'A partir de datos de Consulta Amigable del MEF, la nota examina la brecha entre asignación presupuestal y ejecución física de proyectos de saneamiento, transporte y educación en los tres niveles de gobierno.',
    body: 'La inversión pública cumple un rol clave tanto en el cierre de brechas de infraestructura básica como en el dinamismo de la demanda agregada regional. Sin embargo, el seguimiento al Presupuesto Institucional Modificado (PIM) evidencia que los gobiernos locales y regionales enfrentan mayores dificultades de gestión que el gobierno nacional durante los primeros ocho meses del año.\n\nLa estacionalidad del gasto —con una proporción elevada del devengado ejecutada entre octubre y diciembre— incrementa los riesgos de ineficiencia asignativa y paralización de obras. Entre los principales factores identificados destacan la alta rotación de equipos técnicos en oficinas de programación multianual, expedientes técnicos incompletos y demoras en saneamiento físico-legal de terrenos.\n\nRecomendamos priorizar asistencia técnica centralizada para proyectos de envergadura intermedia y publicar tableros trimestrales de avance físico que permitan contrastar la ejecución financiera con metas concretas de cobertura de servicios.',
    keyFindings: [
      'El gobierno nacional registró sistemáticamente una tasa de devengado superior en más de 10 puntos porcentuales respecto al promedio de gobiernos locales.',
      'Más de un tercio de la ejecución anual subnacional se concentra en el cuarto trimestre del ejercicio fiscal.',
      'Los sectores saneamiento y transportes agrupan los mayores saldos sin ejecutar en municipalidades provinciales.'
    ],
    sources: 'MEF — Portal de Transparencia Económica (Consulta Amigable de Gasto Público); Contraloría General de la República — Reporte de Obras Paralizadas.',
    suggestedCitation: 'Fernández, L., & Gutiérrez, M. (2026). Ejecución de la inversión pública subnacional: cuellos de botella en gobiernos regionales y locales (Nota de Coyuntura OE-FCE-2026-03). Observatorio Económico FCE-UNMSM.',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/mef-ejecucion-inversion-2026',
    featured: false,
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'pub-04',
    code: 'OE-FCE-2026-04',
    title: 'Terminal Portuario de Chancay y cadenas de exportación: impacto potencial en logística y empleo regional',
    slug: 'terminal-portuario-chancay-cadenas-exportacion-2026',
    subtitle: 'Evaluación preliminar sobre costos de flete hacia Asia-Pacífico, conectividad vial y desarrollo del norte chico.',
    category: 'reporte_sectorial',
    topic: 'sectorial_regional',
    authors: ['Andrea Ramírez Peña', 'Kevin Mendoza Ortiz'],
    advisor: 'Mg. Carlos Alberto Delgado Soto',
    publishedAt: '2026-02-26',
    summary: 'El inicio de operaciones del hub portuario de Chancay modifica la geografía logística del Pacífico sudamericano. Este reporte evalúa oportunidades para la agroexportación y desafíos de infraestructura complementaria en Lima Provincias.',
    body: 'La reducción estimada de tiempos de tránsito marítimo directo entre la costa central peruana y puertos asiáticos genera ahorros logísticos relevantes para bienes perecibles de agroexportación, productos hidrobiológicos y carga manufacturera. Asimismo, abre la posibilidad de captar carga de transbordo proveniente de países vecinos.\n\nNo obstante, la materialización de estos beneficios depende críticamente de la infraestructura de acceso terrestre, la capacidad de coordinación aduanera y el ordenamiento urbano en el corredor Ancón–Chancay–Huacho. Sin inversiones complementarias en vías ferroviarias, parques industriales y servicios básicos, el impacto productivo local corre el riesgo de mantenerse acotado al entorno portuario inmediato.\n\nEl estudio propone una agenda regional de planificación territorial que integre a los gobiernos locales, gremios productivos y centros de formación técnica para potenciar encadenamientos locales y prevenir cuellos de botella ambientales y urbanos.',
    keyFindings: [
      'La ruta marítima directa reduce tiempos de envío hacia el este asiático frente a rutas con trasbordo en América del Norte.',
      'La agroexportación no tradicional de palta, arándano y uva presenta la mayor sensibilidad positiva a menores costos logísticos.',
      'La brecha de conectividad vial y servicios urbanos exige coordinación intersectorial inmediata en el eje norte chico.'
    ],
    sources: 'APN — Estadísticas Portuarias; BCRP — Series de Comercio Exterior; MINCETUR — Reportes de Exportación Regional.',
    suggestedCitation: 'Ramírez, A., & Mendoza, K. (2026). Terminal Portuario de Chancay y cadenas de exportación: impacto potencial en logística y empleo regional (Reporte Sectorial OE-FCE-2026-04). Observatorio Económico FCE-UNMSM.',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/chancay-comercio-regional-2026',
    featured: false,
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'pub-05',
    code: 'OE-FCE-2026-05',
    title: 'Reforma del sistema de pensiones en el Perú: cobertura, sostenibilidad fiscal y tasas de reemplazo',
    slug: 'reforma-sistema-pensiones-cobertura-sostenibilidad-2026',
    subtitle: 'Lineamientos técnicos para ampliar la protección en la vejez sin comprometer la regla fiscal de mediano plazo.',
    category: 'policy_brief',
    topic: 'politica_publica',
    authors: ['Renato León Palacios', 'Sofía Cabrera Tapia'],
    advisor: 'Dr. Jorge Luis Mendoza Paredes',
    publishedAt: '2026-02-10',
    summary: 'Este policy brief evalúa las tensiones estructurales entre el régimen público y el privado tras los sucesivos retiros extraordinarios de fondos. Se plantean criterios de diseño para una pensión mínima financiable y una mayor densidad de cotizaciones.',
    body: 'El sistema previsional peruano enfrenta un doble desafío: baja cobertura efectiva derivada de la informalidad laboral y una significativa reducción del ahorro previsional acumulado tras los retiros autorizados en años recientes. Como resultado, la proporción de adultos mayores con pensión contributiva suficiente continúa siendo limitada.\n\nCualquier propuesta de reforma integral requiere ponderar el costo fiscal contingente de una pensión mínima garantizada en el horizonte 2030–2050, asegurando que sus fuentes de financiamiento sean permanentes y no dependan de ingresos extraordinarios. Al mismo tiempo, resulta indispensable fomentar la competencia por comisiones y vincular incentivos de aporte voluntario con herramientas de educación financiera.\n\nDesde el Observatorio se recomienda establecer un consejo técnico independiente que evalúe anualmente la sostenibilidad actuarial de ambos pilares y publique proyecciones transparentes de tasas de reemplazo por decil de ingresos.',
    keyFindings: [
      'Menos de cuatro de cada diez trabajadores ocupados realizan aportes continuos a un sistema previsional contributivo.',
      'Los retiros extraordinarios incrementaron la vulnerabilidad de ingresos futuros en cohortes de menores saldos.',
      'Una pensión mínima universal focalizada requiere definir metas explícitas de recaudación y monitoreo actuarial anual.'
    ],
    sources: 'SBS — Boletín Estadístico del SPP; ONP — Memoria Institucional; MEF — Marco Macroeconómico Multianual.',
    suggestedCitation: 'León, R., & Cabrera, S. (2026). Reforma del sistema de pensiones en el Perú: cobertura, sostenibilidad fiscal y tasas de reemplazo (Policy Brief OE-FCE-2026-05). Observatorio Económico FCE-UNMSM.',
    featured: false,
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'pub-06',
    code: 'OE-FCE-2026-06',
    title: 'Calidad del empleo urbano y retornos a la educación superior: evidencia reciente 2019–2025',
    slug: 'calidad-empleo-urbano-retornos-educacion-superior-2026',
    subtitle: 'Estimaciones tipo Mincer y análisis de sobreeducación en jóvenes profesionales en Lima y ciudades intermedias.',
    category: 'documento_trabajo',
    topic: 'mercado_laboral',
    authors: ['Paola Navarro Quispe', 'Gabriel Herrera Díaz'],
    advisor: 'Mg. Elena Torres Villalobos',
    publishedAt: '2026-01-24',
    summary: 'Documento de trabajo que estima la evolución de los retornos salariales de la educación universitaria y técnica superior frente a la educación secundaria completa, incorporando controles por sector económico y experiencia potencial.',
    body: 'La expansión de la matrícula en educación superior durante las dos últimas décadas transformó la oferta de capital humano calificado en el Perú. Sin embargo, el ritmo de creación de empleos de alta productividad no siempre absorbió proporcionalmente a las nuevas cohortes de egresados, generando fenómenos de desajuste ocupacional.\n\nMediante regresiones semilogarítmicas sobre datos transversales repetidos de la ENAHO 2019–2025, se encuentra que el premio salarial de la educación universitaria se mantiene positivo, aunque muestra una ligera compresión relativa respecto al periodo prepandemia. Por el contrario, los retornos de las carreras técnicas vinculadas a industria, análisis de datos y mantenimiento especializado evidencian una recuperación más dinámica.\n\nEstos hallazgos subrayan la importancia de proveer información transparente sobre inserción laboral y remuneraciones por carrera, así como fortalecer la vinculación curricular entre universidades públicas y el tejido productivo nacional.',
    keyFindings: [
      'El retorno salarial promedio de la educación superior universitaria sigue siendo positivo, pero exhibe mayor dispersión por área de estudio.',
      'La incidencia de sobreeducación es más elevada en ocupaciones administrativas y comercio minorista urbano.',
      'Las carreras técnicas orientadas a tecnología e industria mantienen menores periodos de búsqueda del primer empleo formal.'
    ],
    sources: 'INEI — Microdatos ENAHO 2019–2025; MINEDU — Estadística de la Calidad Educativa (ESCALE); Ponte en Carrera.',
    suggestedCitation: 'Navarro, P., & Herrera, G. (2026). Calidad del empleo urbano y retornos a la educación superior: evidencia reciente 2019–2025 (Documento de Trabajo OE-FCE-2026-06). Observatorio Económico FCE-UNMSM.',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/retornos-educacion-enaho-2026',
    featured: false,
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
];

const CHARTS = [
  {
    id: 'chart-01',
    number: 'Gráfico N.° 01',
    title: 'Informalidad laboral juvenil según ámbito geográfico',
    subtitle: 'Porcentaje de la población ocupada de 18 a 29 años en empleo informal (valores referenciales piloto, 2025)',
    topic: 'mercado_laboral',
    chartType: 'horizontal_bar',
    unit: '%',
    source: 'Fuente: INEI — ENAHO 2025. Elaboración piloto: Observatorio Económico FCE-UNMSM.',
    series: [
      { label: 'Selva oriental', value: 84.2, highlight: true },
      { label: 'Sierra sur', value: 82.6, highlight: true },
      { label: 'Sierra central', value: 78.9 },
      { label: 'Costa norte', value: 73.4 },
      { label: 'Costa sur', value: 66.8 },
      { label: 'Lima Metropolitana', value: 58.5 },
    ],
    note: 'Cifras ilustrativas basadas en la metodología de empleo informal del INEI para población joven urbana y rural.',
    publishedAt: '2026-04-12',
    featured: true,
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'chart-02',
    number: 'Gráfico N.° 02',
    title: 'Inflación anual en Lima Metropolitana vs. centro del rango meta',
    subtitle: 'Variación porcentual interanual del IPC, cierres trimestrales 2024–2026 (referencial piloto)',
    topic: 'macro_finanzas',
    chartType: 'line',
    unit: '%',
    source: 'Fuente: BCRP e INEI. Elaboración piloto: Observatorio Económico FCE-UNMSM.',
    series: [
      { label: '2024 T1', value: 3.1 },
      { label: '2024 T2', value: 2.3 },
      { label: '2024 T3', value: 1.8 },
      { label: '2024 T4', value: 2.0 },
      { label: '2025 T1', value: 1.9 },
      { label: '2025 T2', value: 2.1 },
      { label: '2025 T3', value: 2.2 },
      { label: '2025 T4', value: 2.0, highlight: true },
    ],
    note: 'Rango meta del Banco Central de Reserva del Perú: 1,0 % a 3,0 % (centro: 2,0 %). Datos ilustrativos.',
    publishedAt: '2026-03-28',
    featured: false,
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'chart-03',
    number: 'Gráfico N.° 03',
    title: 'Ejecución de inversión pública por nivel de gobierno',
    subtitle: 'Porcentaje de devengado respecto al Presupuesto Institucional Modificado (PIM), cierre 2025 (piloto)',
    topic: 'politica_publica',
    chartType: 'bar',
    unit: '% del PIM',
    source: 'Fuente: MEF — Consulta Amigable. Elaboración piloto: Observatorio Económico FCE-UNMSM.',
    series: [
      { label: 'Gobierno Nacional', value: 84.5, highlight: true },
      { label: 'Gobiernos Regionales', value: 73.2 },
      { label: 'Gobiernos Locales', value: 68.4 },
      { label: 'Promedio Nacional', value: 74.9 },
    ],
    note: 'Corresponde al gasto de capital en proyectos de inversión pública registrados en el SIAF. Valores piloto ilustrativos.',
    publishedAt: '2026-03-14',
    featured: false,
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'chart-04',
    number: 'Gráfico N.° 04',
    title: 'Crecimiento estimado de exportaciones no tradicionales por rubro',
    subtitle: 'Variación porcentual anual en valores FOB (escenario ilustrativo piloto 2025)',
    topic: 'sectorial_regional',
    chartType: 'bar',
    unit: '% var. anual',
    source: 'Fuente: BCRP y SUNAT. Elaboración piloto: Observatorio Económico FCE-UNMSM.',
    series: [
      { label: 'Agropecuario', value: 14.8, highlight: true },
      { label: 'Pesquero', value: 9.2 },
      { label: 'Químico', value: 6.4 },
      { label: 'Textil', value: 4.1 },
      { label: 'Siderometalúrgico', value: 3.5 },
    ],
    note: 'Agrupación estándar de exportaciones no tradicionales del BCRP. Valores referenciales para demostración del portal.',
    publishedAt: '2026-02-26',
    featured: false,
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
];

const EVENTS = [
  {
    id: 'event-01',
    kind: 'evento',
    title: 'Foro de Coyuntura Macroeconómica 2026: desafíos fiscales y crecimiento potencial',
    date: '15 de mayo de 2026',
    timeOrOutlet: '18:00 h · Auditorio Principal FCE-UNMSM',
    speakerOrAuthor: 'Panel docente e invitados BCRP / MEF',
    summary: 'Conversatorio abierto a la comunidad sanmarquina sobre perspectivas de inflación, consolidación fiscal e inversión privada para el segundo semestre de 2026.',
    externalUrl: 'https://economia.unmsm.edu.pe/',
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'event-02',
    kind: 'seminario',
    title: 'Taller práctico de microdatos ENAHO con R y Stata para investigación aplicada',
    date: '29 de abril de 2026',
    timeOrOutlet: '16:00 h · Laboratorio de Cómputo FCE',
    speakerOrAuthor: 'Equipo Data Observatorio FCE-UNMSM',
    summary: 'Sesión introductoria sobre descarga, fusión de módulos, aplicación de factores de expansión y estimación reproducible de indicadores de pobreza e informalidad.',
    externalUrl: 'https://economia.unmsm.edu.pe/',
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'event-03',
    kind: 'evento',
    title: 'Coloquio: El Megapuerto de Chancay y la transformación productiva de Lima Provincias',
    date: '22 de abril de 2026',
    timeOrOutlet: '17:30 h · Sala de Grados FCE-UNMSM',
    speakerOrAuthor: 'Andrea Ramírez y Mg. Carlos Delgado',
    summary: 'Presentación del Reporte Sectorial OE-FCE-2026-04 seguida de comentarios de especialistas en comercio exterior y planificación regional.',
    externalUrl: 'https://economia.unmsm.edu.pe/',
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'event-04',
    kind: 'seminario',
    title: 'Seminario de Tesis y Policy Briefs: cómo comunicar evidencia económica a tomadores de decisión',
    date: '10 de junio de 2026',
    timeOrOutlet: '15:00 h · Modalidad híbrida (UNMSM)',
    speakerOrAuthor: 'Dr. Jorge Luis Mendoza y Consejo Editorial',
    summary: 'Metodología de síntesis ejecutiva, visualización de datos rigurosa y estándares de revisión docente para estudiantes de los últimos ciclos.',
    externalUrl: 'https://economia.unmsm.edu.pe/',
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'event-05',
    kind: 'prensa',
    title: 'Informalidad juvenil exige vincular formación técnica con demanda regional',
    date: '14 de abril de 2026',
    timeOrOutlet: 'Diario Gestión · Columna de opinión',
    speakerOrAuthor: 'Dr. Jorge Luis Mendoza Paredes',
    summary: 'Análisis publicado en prensa económica nacional a partir de los resultados preliminares del Reporte Sectorial OE-FCE-2026-01 sobre inserción laboral juvenil.',
    quote: 'Reducir la informalidad entre jóvenes no se resuelve solo con flexibilización normativa: requiere elevar productividad y mejorar el emparejamiento entre formación técnica y demanda regional.',
    externalUrl: 'https://gestion.pe/',
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'event-06',
    kind: 'prensa',
    title: '¿Por qué la ejecución de obras públicas se acelera recién en el último trimestre?',
    date: '18 de marzo de 2026',
    timeOrOutlet: 'RPP Economía · Entrevista',
    speakerOrAuthor: 'Mg. Elena Torres Villalobos',
    summary: 'Entrevista sobre los hallazgos de la Nota de Coyuntura OE-FCE-2026-03 acerca de los cuellos de botella en gobiernos subnacionales.',
    quote: 'Más que ampliar presupuestos, el reto fiscal de este año está en mejorar la calidad de los expedientes técnicos y retener equipos profesionales en las regiones.',
    externalUrl: 'https://rpp.pe/',
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
];

const DATASETS = [
  {
    id: 'data-01',
    code: 'DS-FCE-2026-01',
    title: 'Base procesada de informalidad y subempleo juvenil (ENAHO 2021–2025)',
    sourceOrg: 'ENAHO-INEI',
    tools: ['Stata', 'R', 'CSV'],
    description: 'Scripts de limpieza, unión de módulos sumaria, educación y empleo, y tabulados replicables con factores de expansión para jóvenes de 18 a 29 años.',
    period: '2021–2025 (anual)',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/enaho-informalidad-juvenil-2026',
    license: 'CC BY 4.0',
    updatedLabel: 'Abril 2026',
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'data-02',
    code: 'DS-FCE-2026-02',
    title: 'Panel mensual de inflación, expectativas y tasa de referencia (API BCRP)',
    sourceOrg: 'BCRP',
    tools: ['Python', 'R', 'CSV'],
    description: 'Flujo automatizado para descargar series oficiales de IPC, inflación subyacente, tipo de cambio y tasas interbancarias directamente desde la API de BCRPData.',
    period: '2015–2026 (mensual)',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/bcrp-politica-monetaria-2026',
    license: 'CC BY 4.0',
    updatedLabel: 'Marzo 2026',
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'data-03',
    code: 'DS-FCE-2026-03',
    title: 'Ejecución de inversión pública por nivel de gobierno y departamento',
    sourceOrg: 'MEF',
    tools: ['Python', 'Excel', 'CSV'],
    description: 'Tabla histórica harmonizada del PIA, PIM, certificado y devengado en proyectos de inversión pública a partir de Consulta Amigable del MEF.',
    period: '2019–2025 (trimestral)',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/mef-ejecucion-inversion-2026',
    license: 'CC BY 4.0',
    updatedLabel: 'Marzo 2026',
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
  {
    id: 'data-04',
    code: 'DS-FCE-2026-04',
    title: 'Diccionario y series macro-regionales de empleo y exportaciones (INEI / BCRP)',
    sourceOrg: 'MIXTO',
    tools: ['R', 'Stata', 'Excel'],
    description: 'Compilación armonizada de indicadores departamentales de empleo formal, exportaciones no tradicionales y PBI regional para análisis comparativo.',
    period: '2018–2025 (anual)',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/inei-bcrp-panel-regional',
    license: 'CC BY 4.0',
    updatedLabel: 'Febrero 2026',
    status: 'published',
    ownerId: SEED_OWNER_ID,
  },
];

async function patchDocument({ projectId, firestoreDatabaseId, token, collection, docId, data }) {
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId,
  )}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents/${encodeURIComponent(
    collection,
  )}/${encodeURIComponent(docId)}`;

  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Goog-User-Project': projectId,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(toFirestoreDocument(data)),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`PATCH ${collection}/${docId} falló (${res.status}): ${body.slice(0, 400)}`);
  }
}

async function main() {
  const { projectId, firestoreDatabaseId } = readConfig();
  const token = getAccessToken();

  const batches = [
    { collection: 'publications', items: PUBLICATIONS },
    { collection: 'charts', items: CHARTS },
    { collection: 'events', items: EVENTS },
    { collection: 'datasets', items: DATASETS },
  ];

  let total = 0;
  for (const { collection, items } of batches) {
    for (const item of items) {
      await patchDocument({
        projectId,
        firestoreDatabaseId,
        token,
        collection,
        docId: item.id,
        data: item,
      });
      total += 1;
    }
    console.log(`OK ${collection}: ${items.length} documentos sembrados`);
  }

  console.log(`Completado: ${total} documentos sembrados en ${projectId}/${firestoreDatabaseId}`);
}

main().catch((err) => {
  console.error('Error al sembrar Firestore:', err.message);
  process.exit(1);
});
