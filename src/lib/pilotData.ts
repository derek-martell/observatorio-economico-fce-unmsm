import type {
  ObservatoryChart,
  ObservatoryEvent,
  OpenDataset,
  Publication,
} from '../types/observatory';

export interface MacroIndicator {
  label: string;
  value: string;
  delta: string;
  period: string;
  source: string;
  note: string;
}

export const MACRO_SNAPSHOT: MacroIndicator[] = [
  {
    label: 'Tasa de referencia BCRP',
    value: '4.75%',
    delta: '−25 pbs interanual',
    period: 'Dic 2026',
    source: 'BCRP',
    note: 'Cifra piloto de referencia para fines demostrativos.',
  },
  {
    label: 'Inflación anual Lima Metrop.',
    value: '2.3%',
    delta: 'Rango meta: 1%–3%',
    period: 'Nov 2026',
    source: 'INEI / BCRP',
    note: 'Cifra piloto de referencia para fines demostrativos.',
  },
  {
    label: 'Informalidad laboral',
    value: '71.1%',
    delta: '−0.8 pp frente a 2025',
    period: 'Trim. III 2026',
    source: 'INEI · ENAHO',
    note: 'Cifra piloto de referencia para fines demostrativos.',
  },
  {
    label: 'Ejecución inversión pública',
    value: '68.4%',
    delta: '+4.2 pp interanual',
    period: 'Acum. Nov 2026',
    source: 'MEF · Consulta Amigable',
    note: 'Cifra piloto de referencia para fines demostrativos.',
  },
];

export const PILOT_PUBLICATIONS: Omit<Publication, 'ownerId'>[] = [
  {
    id: 'pub-01',
    code: 'OE-FCE-2026-01',
    title: 'Informalidad laboral en el Perú: brechas regionales y transiciones post-2024',
    slug: 'informalidad-laboral-brechas-regionales-post-2024',
    subtitle:
      'Evidencia con microdatos de la ENAHO sobre empleo adecuado, ingresos laborales y heterogeneidad productiva por dominio geográfico.',
    category: 'reporte_sectorial',
    topic: 'mercado_laboral',
    authors: ['Camila Quispe', 'Diego Huamán', 'Valeria Paredes'],
    advisor: 'Comité Docente — Área de Mercado Laboral, FCE-UNMSM',
    publishedAt: '2026-11-18',
    summary:
      'A partir de los módulos de empleo e ingresos de la Encuesta Nacional de Hogares (ENAHO), este reporte examina por qué la reducción de la informalidad se mantiene estancada por encima del 70% pese a la recuperación del producto.',
    body: [
      'El mercado laboral peruano cierra el bienio 2025–2026 con una recuperación moderada de los ingresos reales, aunque sin lograr quiebres estructurales en la tasa de informalidad. Utilizando microdatos armonizados de la Encuesta Nacional de Hogares (ENAHO) del INEI, se constata que siete de cada diez trabajadores ocupados continúan sin acceso a protección social contributiva ni contrato registrado.',
      'Al desagregar los resultados por dominio geográfico, la brecha entre Lima Metropolitana (57.8%) y la sierra rural (89.4%) supera los treinta puntos porcentuales. Esta asimetría responde a la predominancia de unidades agropecuarias y microempresas de menos de cinco trabajadores con productividad media insuficiente para absorber costos laborales no salariales.',
      'El análisis de transiciones interanuales muestra además una persistencia elevada en la condición de trabajador independiente informal: más del 78% permanece en la misma categoría al cabo de doce meses, mientras que el paso hacia empleo asalariado formal se concentra en cohortes jóvenes con educación superior universitaria o técnica completa.',
      'Frente a este escenario, las recomendaciones de política pública priorizan esquemas graduales de cotización vinculados a productividad, mayor digitalización en el registro de microempresas y programas de certificación de competencias alineados con la demanda regional de servicios modernos y agroindustria.',
    ].join('\n\n'),
    keyFindings: [
      'La tasa nacional de informalidad laboral se ubica en 71.1%, con una brecha de 31.6 puntos porcentuales entre Lima Metropolitana y la sierra rural.',
      'El ingreso laboral promedio del empleo formal equivale a 2.1 veces el ingreso del trabajador informal comparable por sector económico.',
      'Solo el 11.4% de los trabajadores independientes informales logra transitar hacia un puesto formal en el lapso de un año.',
      'Las mujeres jóvenes en servicios de comercio y alojamiento presentan la mayor probabilidad de subempleo por ingresos.',
    ],
    sources:
      'INEI — Encuesta Nacional de Hogares (ENAHO), módulos 300 y 500 (series 2019–2026); MTPE — Anuario Estadístico Sectorial. Cálculos elaborados por el Observatorio Económico FCE-UNMSM (datos piloto referenciales).',
    suggestedCitation:
      'Quispe, C., Huamán, D., & Paredes, V. (2026). Informalidad laboral en el Perú: brechas regionales y transiciones post-2024 (Reporte Sectorial OE-FCE-2026-01). Observatorio Económico, Facultad de Ciencias Económicas, UNMSM.',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/enaho-informalidad-2026',
    featured: true,
    status: 'published',
  },
  {
    id: 'pub-02',
    code: 'OE-FCE-2026-02',
    title: 'Inflación subyacente y ciclo de política monetaria del BCRP',
    slug: 'inflacion-subyacente-politica-monetaria-bcrp',
    subtitle:
      'Evaluación del margen de normalización de la tasa de interés de referencia ante expectativas ancladas y volatilidad externa.',
    category: 'nota_coyuntura',
    topic: 'macro_finanzas',
    authors: ['Mateo Salazar', 'Lucía Mendoza'],
    advisor: 'Cátedra de Política Monetaria — FCE-UNMSM',
    publishedAt: '2026-11-04',
    summary:
      'La inflación anual en Lima Metropolitana se consolida dentro del rango meta de 1% a 3%, pero los servicios y la evolución de tasas internacionales exigen prudencia en el ritmo de recortes adicionales.',
    body: [
      'Durante los últimos tres trimestres, la inflación interanual de Lima Metropolitana ha convergido hacia el centro del rango meta establecido por el Banco Central de Reserva del Perú (BCRP), impulsada por la moderación de los precios de alimentos perecibles y la estabilidad cambiaria relativa.',
      'Sin embargo, el componente sin alimentos y energía —clave para evaluar presiones de demanda persistentes— desciende a un ritmo más lento debido a la indexación parcial en tarifas de educación, salud privada y alquileres urbanos.',
      'El diferencial entre la tasa de referencia doméstica y la tasa de fondos federales de Estados Unidos se ha estrechado significativamente. En un contexto de elevada sensibilidad en los flujos de portafolio hacia economías emergentes, un recorte acelerado podría reducir el colchón cambiario sin generar una tracción inmediata en el crédito de mediano plazo.',
      'Con expectativas inflacionarias a doce meses ancladas en 2.3%, el escenario base sugiere decisiones dependientes de datos mensuales, preservando una postura cercana a la tasa neutral real en el corto plazo.',
    ].join('\n\n'),
    keyFindings: [
      'La inflación general interanual permanece dentro del rango meta (2.3%) y las expectativas a 12 meses se ubican alineadas al centro de la banda.',
      'El rubro de servicios mantiene una variación superior al promedio de bienes transables, limitando caídas abruptas en la inflación subyacente.',
      'La política monetaria cuenta con espacio acotado y condicionado al ciclo de tasas externas y al desempeño de la inversión privada.',
    ],
    sources:
      'BCRP — Series Estadísticas Mensuales (PN01273PM, PD04722MM) y Encuesta de Expectativas Macroeconómicas; INEI — Índice de Precios al Consumidor de Lima Metropolitana. Datos piloto referenciales.',
    suggestedCitation:
      'Salazar, M., & Mendoza, L. (2026). Inflación subyacente y ciclo de política monetaria del BCRP (Nota de Coyuntura OE-FCE-2026-02). Observatorio Económico, Facultad de Ciencias Económicas, UNMSM.',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/bcrp-inflacion-coyuntura',
    featured: false,
    status: 'published',
  },
  {
    id: 'pub-03',
    code: 'OE-FCE-2026-03',
    title: 'Ejecución de la inversión pública subnacional: cuellos de botella en gobiernos locales',
    slug: 'ejecucion-inversion-publica-subnacional',
    subtitle:
      'Análisis del avance presupuestal en los tres niveles de gobierno y brechas de capacidad técnica en expedientes e inversiones.',
    category: 'nota_coyuntura',
    topic: 'politica_publica',
    authors: ['Renato Chávez', 'Sofía Ramos'],
    advisor: 'Área de Finanzas Públicas — FCE-UNMSM',
    publishedAt: '2026-10-21',
    summary:
      'Aunque el Gobierno Nacional registra un avance superior al 76% del PIM hacia noviembre, los gobiernos locales muestran rezagos persistentes y alta concentración del devengado en diciembre.',
    body: [
      'La inversión pública constituye uno de los principales instrumentos contracíclicos y de cierre de brechas de infraestructura básica en el Perú. A partir de la información de ejecución presupuestal de Consulta Amigable del MEF, esta nota evalúa el desempeño acumulado de los tres niveles de gobierno al cierre de noviembre.',
      'Mientras el Gobierno Nacional alcanza 76.2% de ejecución respecto al Presupuesto Institucional Modificado (PIM) y los gobiernos regionales promedian 67.5%, las municipalidades provinciales y distritales registran un avance agregado de 61.3%, con fuerte dispersión entre jurisdicciones con canon minero y aquellas dependientes del Foncomun.',
      'La estacionalidad del gasto continúa siendo una señal de alerta sobre la calidad de la inversión: en promedio, entre 22% y 27% del devengado municipal se ejecuta durante el último mes del año fiscal, incrementando el riesgo de obras paralizadas y adendas presupuestales.',
      'Superar estas restricciones requiere fortalecer oficinas de programación multianual, promover compras corporativas de expedientes técnicos y consolidar la asistencia técnica permanente del sistema Invierte.pe en municipalidades de menor escala.',
    ].join('\n\n'),
    keyFindings: [
      'El avance promedio nacional de inversión pública es de 68.4% del PIM, impulsado por la ejecución del Gobierno Nacional (76.2%).',
      'Los gobiernos locales concentran el mayor volumen de recursos pendientes por ejecutar y una elevada estacionalidad en el cuarto trimestre.',
      'La calidad del expediente técnico y la rotación de funcionarios explican la mayor parte de los retrasos en proyectos de agua y saneamiento.',
    ],
    sources:
      'MEF — Portal de Transparencia Económica (Consulta Amigable de Gasto de Capital, Genérica 2.6). Procesamiento reproducible del Observatorio Económico FCE-UNMSM (datos piloto referenciales).',
    suggestedCitation:
      'Chávez, R., & Ramos, S. (2026). Ejecución de la inversión pública subnacional: cuellos de botella en gobiernos locales (Nota de Coyuntura OE-FCE-2026-03). Observatorio Económico, Facultad de Ciencias Económicas, UNMSM.',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/mef-inversion-subnacional',
    featured: false,
    status: 'published',
  },
  {
    id: 'pub-04',
    code: 'OE-FCE-2026-04',
    title: 'Megapuerto de Chancay: efectos logísticos y encadenamientos en el norte chico',
    slug: 'megapuerto-chancay-efectos-logisticos-norte-chico',
    subtitle:
      'Oportunidades de exportación no tradicional, demanda de suelo industrial y retos de infraestructura vial complementaria.',
    category: 'reporte_sectorial',
    topic: 'sectorial_regional',
    authors: ['Andrés Torres', 'Gabriela Morales', 'Kevin Vargas'],
    advisor: 'Comité Docente — Área de Economía Regional, FCE-UNMSM',
    publishedAt: '2026-10-08',
    summary:
      'El inicio de operaciones del hub portuario reconfigura los tiempos de transporte marítimo hacia Asia, aunque el aprovechamiento regional depende de conectividad ferroviaria, saneamiento urbano y formación técnica.',
    body: [
      'La puesta en operación de nueva capacidad portuaria de aguas profundas en la costa central abre un nuevo capítulo para la inserción comercial del Perú en el Pacífico. El recorte estimado de diez a doce días en rutas directas hacia puertos asiáticos reduce costos financieros de inventario para exportadores de agroindustria fresca y manufactura intermedia.',
      'En el entorno inmediato del norte chico (Huaral, Barranca y Huacho), los primeros impactos visibles se concentran en la valorización del suelo logístico, el dinamismo del sector construcción y el incremento en la demanda de servicios de almacenamiento, aduanas y transporte de carga.',
      'No obstante, la evidencia comparada sobre polos portuarios en América Latina advierte que los derrames de empleo de alta calidad no ocurren de manera automática. Sin planes de desarrollo urbano actualizados, agua y saneamiento, y pasos a desnivel en la Panamericana Norte, la congestión logística podría neutralizar parte de la ventaja competitiva ganada en muelle.',
      'El reporte recomienda articular un programa de desarrollo de proveedores locales y centros de capacitación técnica en logística internacional que permita a jóvenes y pymes de Lima Provincias integrarse a la cadena de valor exportadora.',
    ].join('\n\n'),
    keyFindings: [
      'Las exportaciones no tradicionales agropecuarias y pesqueras concentran los mayores beneficios inmediatos por reducción de tiempos de tránsito hacia Asia.',
      'La congestión vial y las brechas de saneamiento en el área de influencia constituyen el principal riesgo para la captura de rentas logísticas locales.',
      'Existe un déficit de técnicos certificados en comercio exterior, operación de patios y automatización portuaria en el corredor norte.',
    ],
    sources:
      'SUNAT — Estadísticas de Comercio Exterior; BCRP — Nota Semanal; MTC — Inventario de Proyectos de Conectividad Vial. Datos piloto referenciales.',
    suggestedCitation:
      'Torres, A., Morales, G., & Vargas, K. (2026). Megapuerto de Chancay: efectos logísticos y encadenamientos en el norte chico (Reporte Sectorial OE-FCE-2026-04). Observatorio Económico, Facultad de Ciencias Económicas, UNMSM.',
    featured: false,
    status: 'published',
  },
  {
    id: 'pub-05',
    code: 'OE-FCE-2026-05',
    title: 'Reforma previsional en el Perú: cobertura, sostenibilidad fiscal y ahorro doméstico',
    slug: 'reforma-previsional-cobertura-sostenibilidad-fiscal',
    subtitle:
      'Lineamientos técnicos para ampliar la protección en la vejez sin comprometer el equilibrio fiscal de mediano plazo ni el mercado de capitales.',
    category: 'policy_brief',
    topic: 'politica_publica',
    authors: ['Paola Fernández', 'Jorge Rojas'],
    advisor: 'Comité Editorial — FCE-UNMSM',
    publishedAt: '2026-09-23',
    summary:
      'Este policy brief sintetiza el dilema central entre suficiencia de pensiones, costo fiscal de las garantías estatales y profundidad del mercado de deuda soberana tras los retiros extraordinarios.',
    body: [
      'El sistema previsional peruano enfrenta simultáneamente tres desafíos estructurales: baja cobertura efectiva derivada de la informalidad laboral, elevada fragmentación institucional entre el régimen público de reparto y el privado de capitalización, y una reducción sustancial de saldos acumulados tras los retiros extraordinarios de fondos.',
      'Cualquier diseño de pensión mínima garantizada o aporte por consumo exige cuantificar rigurosamente su contingencia fiscal en un horizonte de treinta años. En un escenario de envejecimiento demográfico acelerado, trasladar obligaciones sin financiamiento tributario recurrente podría presionar la sostenibilidad de la deuda pública y desplazar inversión en salud o educación.',
      'Desde la perspectiva macrofinanciera, reconstruir el ahorro previsional resulta indispensable para profundizar el mercado doméstico de capitales y sostener tasas de financiamiento competitivas para el Tesoro Público y proyectos de infraestructura de largo plazo.',
      'Se propone un esquema multipilar con trazabilidad digital de aportes, reglas automáticas de actualización fiscal, prohibición de retiros generales en etapas activas y campañas permanentes de educación financiera desde la etapa universitaria.',
    ].join('\n\n'),
    keyFindings: [
      'La baja cobertura previsional responde principalmente a trayectorias laborales intermitentes en el sector informal, más que a la arquitectura financiera aislada.',
      'Los esquemas de pensión mínima deben incorporar reglas fiscales explícitas y revisión actuarial quinquenal.',
      'Fortalecer el ahorro de largo plazo reduce la dependencia del financiamiento externo y estabiliza el costo de la deuda soberana.',
    ],
    sources:
      'SBS — Boletín Estadístico del Sistema Privado de Pensiones; ONP — Compendio Estadístico; MEF — Marco Macroeconómico Multianual. Datos piloto referenciales.',
    suggestedCitation:
      'Fernández, P., & Rojas, J. (2026). Reforma previsional en el Perú: cobertura, sostenibilidad fiscal y ahorro doméstico (Policy Brief OE-FCE-2026-05). Observatorio Económico, Facultad de Ciencias Económicas, UNMSM.',
    featured: false,
    status: 'published',
  },
  {
    id: 'pub-06',
    code: 'OE-FCE-2026-06',
    title: 'Inserción laboral juvenil y retorno a la educación superior en Lima Metropolitana',
    slug: 'insercion-laboral-juvenil-retorno-educacion-superior',
    subtitle:
      'Estimaciones preliminares de ingresos y probabilidad de empleo formal para egresados universitarios y técnicos entre 22 y 29 años.',
    category: 'documento_trabajo',
    topic: 'mercado_laboral',
    authors: ['Elena Castillo', 'Rodrigo Silva'],
    advisor: 'Cátedra de Econometría Aplicada — FCE-UNMSM',
    publishedAt: '2026-09-05',
    summary:
      'Documento preliminar de investigación estudiantil que evalúa los factores asociados a la sobrecalificación profesional y las diferencias salariales por disciplina en los primeros cinco años tras el egreso.',
    body: [
      'La transición de la educación superior al primer empleo formal representa un momento crítico en la trayectoria de ingresos de los jóvenes peruanos. Utilizando una muestra agrupada de la Encuesta Nacional de Hogares (ENAHO) para Lima Metropolitana, este documento de trabajo estima primas salariales y determinantes de desajuste educativo en la población de 22 a 29 años.',
      'Los resultados preliminares sugieren que contar con prácticas preprofesionales remuneradas y dominio de herramientas analíticas cuantitativas reduce significativamente el tiempo de búsqueda de empleo formal y eleva el ingreso inicial en torno a 16% respecto a perfiles sin experiencia previa.',
      'En paralelo, se observa una incidencia no despreciable de subempleo profesional en carreras con alta expansión de matrícula, lo cual resalta la importancia de proveer información transparente sobre retornos laborales y fortalecer la articulación entre universidades públicas, gremios empresariales y el sector público.',
      'Esta versión tiene carácter de documento de trabajo abierto a comentarios de la comunidad académica de la Facultad de Ciencias Económicas antes de su envío a revistas especializadas.',
    ].join('\n\n'),
    keyFindings: [
      'La experiencia en prácticas preprofesionales formales acelera la inserción y mejora el salario de entrada en el segmento juvenil.',
      'Persisten diferencias marcadas en los retornos a la educación superior según área de formación y tamaño de empresa contratante.',
      'El desarrollo de competencias digitales y análisis de datos muestra una prima creciente frente a perfiles puramente administrativos.',
    ],
    sources:
      'INEI — ENAHO 2021–2025 (muestra Lima Metropolitana, población 22–29 años). Documento metodológico piloto de la FCE-UNMSM.',
    suggestedCitation:
      'Castillo, E., & Silva, R. (2026). Inserción laboral juvenil y retorno a la educación superior en Lima Metropolitana (Documento de Trabajo OE-FCE-2026-06). Observatorio Económico, Facultad de Ciencias Económicas, UNMSM.',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/retorno-educacion-jovenes',
    featured: false,
    status: 'published',
  },
];

export const PILOT_CHARTS: Omit<ObservatoryChart, 'ownerId'>[] = [
  {
    id: 'chart-01',
    number: 'Gráfico N.° 01',
    title: 'Informalidad laboral por dominio geográfico',
    subtitle: 'Porcentaje de la PEA ocupada en empleo informal (Trimestre III, 2026)',
    topic: 'mercado_laboral',
    chartType: 'horizontal_bar',
    unit: '%',
    source: 'Fuente: INEI — ENAHO. Elaboración: Observatorio Económico FCE-UNMSM.',
    series: [
      { label: 'Sierra rural', value: 89.4 },
      { label: 'Selva', value: 81.2 },
      { label: 'Sierra urbana', value: 74.6 },
      { label: 'Total nacional', value: 71.1, highlight: true },
      { label: 'Costa urbana', value: 65.8 },
      { label: 'Lima Metropolitana', value: 57.8 },
    ],
    note: 'Cifras ilustrativas piloto elaboradas para visualización académica.',
    publishedAt: '2026-11-18',
    featured: true,
    status: 'published',
  },
  {
    id: 'chart-02',
    number: 'Gráfico N.° 02',
    title: 'Inflación anual de Lima Metropolitana',
    subtitle: 'Variación porcentual 12 meses frente al centro del rango meta BCRP (2.0%)',
    topic: 'macro_finanzas',
    chartType: 'line',
    unit: '%',
    source: 'Fuente: BCRP / INEI. Elaboración: Observatorio Económico FCE-UNMSM.',
    series: [
      { label: '2025-I', value: 2.9 },
      { label: '2025-II', value: 2.6 },
      { label: '2025-III', value: 2.4 },
      { label: '2025-IV', value: 2.2 },
      { label: '2026-I', value: 2.1 },
      { label: '2026-II', value: 2.0, highlight: true },
      { label: '2026-III', value: 2.2 },
      { label: '2026-IV*', value: 2.3, highlight: true },
    ],
    note: '*2026-IV corresponde al dato preliminar acumulado a noviembre. Valores piloto referenciales.',
    publishedAt: '2026-11-04',
    featured: false,
    status: 'published',
  },
  {
    id: 'chart-03',
    number: 'Gráfico N.° 03',
    title: 'Ejecución de inversión pública por nivel de gobierno',
    subtitle: 'Avance porcentual del devengado respecto al PIM (Acumulado enero–noviembre 2026)',
    topic: 'politica_publica',
    chartType: 'bar',
    unit: '%',
    source: 'Fuente: MEF — Consulta Amigable. Elaboración: Observatorio Económico FCE-UNMSM.',
    series: [
      { label: 'Gobierno Nacional', value: 76.2, highlight: true },
      { label: 'Total General', value: 68.4 },
      { label: 'Gobiernos Regionales', value: 67.5 },
      { label: 'Gobiernos Locales', value: 61.3 },
    ],
    note: 'Comprende proyectos de la Genérica 2.6 (Adquisición de activos no financieros). Datos piloto.',
    publishedAt: '2026-10-21',
    featured: false,
    status: 'published',
  },
  {
    id: 'chart-04',
    number: 'Gráfico N.° 04',
    title: 'Variación de exportaciones no tradicionales por sector',
    subtitle: 'Crecimiento interanual del valor exportado FOB en principales rubros (2026)',
    topic: 'sectorial_regional',
    chartType: 'bar',
    unit: '%',
    source: 'Fuente: BCRP / SUNAT. Elaboración: Observatorio Económico FCE-UNMSM.',
    series: [
      { label: 'Agropecuario', value: 14.8, highlight: true },
      { label: 'Pesquero', value: 11.2 },
      { label: 'Químico', value: 6.4 },
      { label: 'Metal-mecánico', value: 4.9 },
      { label: 'Textil', value: 3.1 },
    ],
    note: 'Series ilustrativas piloto para demostración de coyuntura sectorial.',
    publishedAt: '2026-10-08',
    featured: false,
    status: 'published',
  },
];

export const PILOT_EVENTS: Omit<ObservatoryEvent, 'ownerId'>[] = [
  {
    id: 'event-01',
    kind: 'evento',
    title: 'Presentación del Reporte de Informalidad Laboral 2026',
    date: '2026-12-03',
    timeOrOutlet: '18:00 h · Auditorio Rosa Alarco, FCE-UNMSM',
    speakerOrAuthor: 'Equipo de Mercado Laboral y docentes invitados',
    summary:
      'Presentación abierta de hallazgos con microdatos ENAHO, seguida de un panel de comentarios sobre productividad regional y políticas de formalización gradual.',
    externalUrl: 'https://economia.unmsm.edu.pe',
    status: 'published',
  },
  {
    id: 'event-02',
    kind: 'evento',
    title: 'Mesa redonda: Desafíos fiscales y gasto de capital subnacional 2027',
    date: '2026-11-26',
    timeOrOutlet: '17:30 h · Aula Magna, Ciudad Universitaria',
    speakerOrAuthor: 'Área de Finanzas Públicas — FCE-UNMSM',
    summary:
      'Diálogo técnico entre investigadores, especialistas en gestión pública y estudiantes sobre el cierre de brechas de infraestructura y eficiencia del sistema Invierte.pe.',
    status: 'published',
  },
  {
    id: 'event-03',
    kind: 'seminario',
    title: 'Seminario metodológico: Procesamiento reproducible de la ENAHO en R y Stata',
    date: '2026-11-12',
    timeOrOutlet: '10:00 h · Laboratorio de Cómputo FCE',
    speakerOrAuthor: 'Coordinación de Datos Abiertos — Observatorio FCE',
    summary:
      'Taller práctico orientado a estudiantes de pregrado para armonizar factores de expansión, deflactores regionales y clasificación de empleo informal.',
    status: 'published',
  },
  {
    id: 'event-04',
    kind: 'seminario',
    title: 'Coloquio: Automatización de series macroeconómicas del BCRP con Python',
    date: '2026-10-29',
    timeOrOutlet: '15:00 h · Modalidad híbrida (Zoom institucional)',
    speakerOrAuthor: 'Equipo de Macroeconomía y Finanzas',
    summary:
      'Demostración paso a paso de descarga estructurada de indicadores monetarios, generación de gráficos reproducibles y control de versiones académicas.',
    status: 'published',
  },
  {
    id: 'event-05',
    kind: 'prensa',
    title: 'Análisis de la inflación subyacente y perspectivas de tasas para 2027',
    date: '2026-11-09',
    timeOrOutlet: 'Diario Gestión (columna de opinión académica)',
    speakerOrAuthor: 'Equipo Editorial — Observatorio Económico FCE-UNMSM',
    summary:
      'Comentario sobre el anclaje de expectativas inflacionarias y la cautela monetaria frente al escenario financiero externo.',
    quote:
      'Con la inflación alineada al centro del rango meta, el verdadero desafío macroeconómico de 2027 no es solo la tasa de referencia, sino reactivar la productividad y la inversión privada de largo plazo.',
    status: 'published',
  },
  {
    id: 'event-06',
    kind: 'prensa',
    title: 'Brechas de infraestructura complementaria alrededor del corredor logístico de Chancay',
    date: '2026-10-15',
    timeOrOutlet: 'RPP Economía / Entrevista especializada',
    speakerOrAuthor: 'Coordinación Sectorial y Regional — FCE-UNMSM',
    summary:
      'Balance de los requerimientos viales, sanitarios y de capital humano para consolidar encadenamientos productivos en Lima Provincias.',
    quote:
      'La infraestructura portuaria de primer nivel solo genera transformación regional duradera si viene acompañada de planificación urbana, conectividad vial y talento técnico local.',
    status: 'published',
  },
];

export const PILOT_DATASETS: Omit<OpenDataset, 'ownerId'>[] = [
  {
    id: 'data-01',
    code: 'OE-DAT-2026-01',
    title: 'Pipeline de indicadores de informalidad y empleo adecuado (ENAHO)',
    sourceOrg: 'ENAHO-INEI',
    tools: ['Stata', 'R', 'Python'],
    description:
      'Scripts documentados para fusión de módulos Sumaria y 500, aplicación de factores de expansión poblacional y cálculo de informalidad por dominio geográfico y sexo.',
    period: '2019–2026 (anual y trimestral)',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/enaho-informalidad-2026',
    license: 'CC BY 4.0',
    updatedLabel: 'Actualizado Nov 2026',
    status: 'published',
  },
  {
    id: 'data-02',
    code: 'OE-DAT-2026-02',
    title: 'Conector reproducible de series monetarias y precios del BCRP',
    sourceOrg: 'BCRP',
    tools: ['Python', 'R', 'Excel'],
    description:
      'Rutinas de extracción, limpieza y homologación de series mensuales de inflación, tasa de referencia, tipo de cambio y expectativas macroeconómicas.',
    period: '2015–2026 (mensual)',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/bcrp-inflacion-coyuntura',
    license: 'CC BY 4.0',
    updatedLabel: 'Actualizado Nov 2026',
    status: 'published',
  },
  {
    id: 'data-03',
    code: 'OE-DAT-2026-03',
    title: 'Monitor de ejecución de inversión pública por nivel de gobierno',
    sourceOrg: 'MEF',
    tools: ['Python', 'R'],
    description:
      'Cuadernos de procesamiento ETL para consolidar avances de devengado frente al PIM desde Consulta Amigable por sector, pliego y departamento.',
    period: '2020–2026 (acumulado mensual)',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/mef-inversion-subnacional',
    license: 'CC BY 4.0',
    updatedLabel: 'Actualizado Oct 2026',
    status: 'published',
  },
  {
    id: 'data-04',
    code: 'OE-DAT-2026-04',
    title: 'Panel integrado de indicadores macroeconómicos y empleo juvenil',
    sourceOrg: 'MIXTO',
    tools: ['R', 'Stata', 'Excel'],
    description:
      'Base armonizada que combina indicadores de comercio exterior, producto sectorial y métricas juveniles de inserción laboral provenientes de INEI, BCRP y MTPE.',
    period: '2021–2026 (trimestral)',
    repoUrl: 'https://github.com/observatorio-fce-unmsm/retorno-educacion-jovenes',
    license: 'CC BY 4.0',
    updatedLabel: 'Actualizado Sep 2026',
    status: 'published',
  },
];
