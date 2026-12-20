/* Exam metadata: official facts from the SS&C Blue Prism Professional Developer
   Certification Handbook, revision 4.0 (2026). Objectives are paraphrased. */
window.APD = window.APD || {};

APD.EXAM = {
  code: 'APD01',
  name: 'SS&C Blue Prism Professional Developer',
  questions: 50,
  minutes: 75,
  extraMinutes: 30,
  language: 'Inglés',
  scoreMin: 200,
  scoreMax: 800,
  scorePass: 600,
  provider: 'Certiverse',
  feeEs: '135 €',
  validity: '3 años (certificaciones obtenidas desde el 1 de julio de 2026)',
  handbookVersion: 'Handbook rev. 4.0 (2026)',
  links: [
    { t: 'Página oficial de la certificación (Blue Prism University)', u: 'https://university.blueprism.com/path-profile/professional-developer' },
    { t: 'Cambios del nuevo examen Professional Developer', u: 'https://university.blueprism.com/certification/changes-professional-developer' },
    { t: 'Certification Handbook v4 (PDF)', u: 'https://university.blueprism.com/assets/uploads/images/SSC-Blue-Prism-Professional-Developer-Certification-Handbook-v4_2026-RENEWAL.pdf' },
    { t: 'Documentación Blue Prism Enterprise 7.x', u: 'https://bpdocs.blueprism.com/' }
  ],
  learningPlan: [
    'Advanced Exception Handling', 'Advanced Work Queues', 'Advanced Browser Automation',
    'Advanced Credentials Manager', 'Web API Services', 'RESTful API', 'Advanced Toolkit',
    'Login Agent', 'Solution Design'
  ]
};

APD.DOMAINS = [
  { id: 'OD', n: 1, name: 'Object Development', es: 'Desarrollo de objetos', weight: 18, color: 'var(--d-od)' },
  { id: 'PD', n: 2, name: 'Process Development', es: 'Desarrollo de procesos', weight: 42, color: 'var(--d-pd)' },
  { id: 'PI', n: 3, name: 'Process Implementation', es: 'Implementación de procesos', weight: 22, color: 'var(--d-pi)' },
  { id: 'LD', n: 4, name: 'Leadership', es: 'Liderazgo', weight: 18, color: 'var(--d-ld)' }
];

APD.OBJECTIVES = [
  { id: '1.1', d: 'OD', es: 'Valores dinámicos y comodines en atributos espiados' },
  { id: '1.2', d: 'OD', es: 'Spying avanzado de elementos web con CSS/XPath' },
  { id: '1.3', d: 'OD', es: 'Sub-procesos y objetos wrapper para secuencias comunes' },
  { id: '1.4', d: 'OD', es: 'Formas alternativas de leer y capturar elementos' },
  { id: '2.1', d: 'PD', es: 'Blue Prism API (REST): Work Queues, Env Variables, Sessions…' },
  { id: '2.2', d: 'PD', es: 'Web API Services para consumir servicios de terceros' },
  { id: '2.3', d: 'PD', es: 'Login Agent para automatización desatendida' },
  { id: '2.4', d: 'PD', es: 'Credential Manager y caducidad de contraseñas' },
  { id: '2.5', d: 'PD', es: 'Gestión de datos de los Work Queue Items' },
  { id: '2.6', d: 'PD', es: 'Técnicas avanzadas de gestión de excepciones' },
  { id: '2.7', d: 'PD', es: 'Expresiones avanzadas, RegEx, Code stages y activos DX' },
  { id: '3.1', d: 'PI', es: 'Mejoras de proceso: buenas prácticas y excepciones' },
  { id: '3.2', d: 'PI', es: 'Análisis de causa raíz y errores de entorno' },
  { id: '3.3', d: 'PI', es: 'Uso correcto de las propiedades de log de los stages' },
  { id: '3.4', d: 'PI', es: 'Diseño para múltiples digital workers' },
  { id: '3.5', d: 'PI', es: 'Protección de datos sensibles' },
  { id: '4.1', d: 'LD', es: 'Plan de pruebas y de despliegue (rollout)' },
  { id: '4.2', d: 'LD', es: 'Revisión de desarrollos como peer reviewer' },
  { id: '4.3', d: 'LD', es: 'Valor de negocio y métricas de impacto' }
];

/* Content files (one per study cluster). */
APD.CLUSTERS = [
  'object-dev', 'work-queues', 'exceptions-logging', 'credentials-security',
  'apis', 'expressions-code', 'solution-design'
];

/* Recommended study order for the plan generator (logical, heavy topics first). */
APD.STUDY_ORDER = [
  '2.6', '2.5', '3.4', '3.3', '3.2', '1.1', '1.2', '1.4', '1.3',
  '2.4', '2.3', '3.5', '2.2', '2.1', '2.7', '3.1', '4.2', '4.1', '4.3'
];

APD.domainOf = function (objId) {
  var o = APD.OBJECTIVES.find(function (x) { return x.id === objId; });
  return o ? o.d : null;
};
