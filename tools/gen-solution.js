// Generates drafts/solution-design.json
const fs = require('fs');
const S = {
  sd: { title: 'Blue Prism Portal - Solution Design (delivery methodology)', url: 'https://portal.blueprism.com/node/16206' },
  bp: { title: 'Blue Prism Portal - Build Procedure', url: 'https://portal.blueprism.com/node/16208' },
  odg: { title: 'Blue Prism Learning - Object Design Guide (PDF)', url: 'https://community.blueprism.com/hfgie69872/attachments/hfgie69872/product-support/2135/1/5.Object%20Design%20Guide.pdf' },
  rm: { title: 'Release manager', url: 'https://documentation.blueprism.com/bp-7-6/en-us/relman.html' },
  imp: { title: 'Import a release', url: 'https://documentation.blueprism.com/bp-7-6/en-us/relman-import-release.html' },
  logbp: { title: 'Logging Best Practice (Blue Prism Portal)', url: 'https://portal.blueprism.com/node/16192' },
  wq: { title: 'Work queues (Blue Prism Enterprise 7.3)', url: 'https://documentation.blueprism.com/bp-7-3/en-us/helpQueues.htm' },
  cq: { title: 'Queue management (BP 7.5)', url: 'https://documentation.blueprism.com/bp-7-5/en-us/control-queues.html' },
  wait: { title: 'Wait stage', url: 'https://documentation.blueprism.com/bp-7-6/en-us/frmStagePropertiesWait.htm' },
  os: { title: 'Object Studio (pages, publishing)', url: 'https://documentation.blueprism.com/bp-7-6/en-us/helpObjectStudio.htm' },
  exp: { title: 'Data item properties – Exposure (BP 7.3)', url: 'https://documentation.blueprism.com/bp-7-3/en-us/frmStagePropertiesData.htm' },
  hb: { title: 'SS&C Blue Prism Professional Developer page (objectives, target candidate)', url: 'https://university.blueprism.com/path-profile/professional-developer' }
};
let n = 0; const Q = [];
function q(objective, type, difficulty, basis, question, options, answer, explanation_es, sources) {
  Q.push({ id: 'SD-' + String(++n).padStart(3, '0'), objective, type, difficulty, basis, question, options, answer, explanation_es, sources });
}

// ---------- 3.1 best practice / process improvement ----------
q('3.1', 'single', 1, 'best-practice', 'A reviewer finds the URL of a test web application hard-coded in a Navigate stage of an object. What is the recommended improvement?',
  ['Move the value to an environment variable (or configuration) so each environment can have its own value without changing the code.', 'Keep it and edit the object in each environment after import.', 'Move the URL into a Note stage.', 'Store it in a work queue item.'],
  [0],
  'Los valores que cambian entre entornos (URL, rutas, buzones) deben ir en **variables de entorno** o configuración. Editar el objeto después de importarlo rompe el control de versiones, y una Note no es configuración.', [S.bp, S.exp]);
q('3.1', 'single', 2, 'best-practice', 'Which split of responsibilities follows Blue Prism design guidance?',
  ['Business objects interact with applications; processes contain business rules and decisions.', 'Business objects contain business rules so processes stay small.', 'Processes interact with application elements directly.', 'Both should contain the same logic for redundancy.'],
  [0],
  'El **objeto** solo interactúa con la aplicación (leer, escribir, navegar, esperar) y es reutilizable. El **proceso** contiene las reglas de negocio y las decisiones. Mezclarlas reduce la reutilización y complica el mantenimiento.', [S.odg, S.sd]);
q('3.1', 'single', 2, 'best-practice', 'An object has a single published action of 300 stages that logs in, searches a customer, updates the address and logs out. What is the best improvement?',
  ['Split it into smaller, reusable actions (for example Login, Search Customer, Update Address, Logout) that the process orchestrates.', 'Keep it; one action means fewer calls.', 'Convert it into a code stage.', 'Duplicate the action for each process.'],
  [0],
  'Las acciones pequeñas con un solo propósito son **reutilizables**, más fáciles de probar y de recuperar tras un error (p. ej. volver a hacer login sin repetir todo). El proceso decide el orden.', [S.odg]);
q('3.1', 'multi', 2, 'best-practice', 'Which TWO changes improve the resilience of an object action that reads a value after clicking Search? Choose two.',
  ['Add a Wait stage for the result element after the click, with a timeout that throws a clear exception.', 'Add a fixed 15-second Sleep after the click.', 'Check at the start of the action that the expected screen is present before interacting.', 'Remove all exceptions so the action never fails.', 'Hard-code the window position.'],
  [0, 2],
  'Esperar con un **Wait stage** (no un sleep) y **comprobar el estado/pantalla** al inicio de la acción la hacen robusta y rápida. Quitar las excepciones oculta los fallos, y las posiciones fijas son frágiles.', [S.wait, S.odg]);
q('3.1', 'single', 2, 'best-practice', 'Which naming and documentation practice is recommended for published object actions and their parameters?',
  ['Clear, descriptive names and descriptions for actions, inputs and outputs, following a consistent naming convention.', 'Short codes such as A1, A2 to keep the diagram compact.', 'No descriptions, because the diagram is self-explanatory.', 'Names that include the developer\u2019s initials.'],
  [0],
  'Nombres descriptivos, descripciones de acciones y parámetros, y una convención coherente hacen que otros desarrolladores puedan reutilizar el objeto sin abrirlo. Es un punto clásico de los checklists de revisión.', [S.odg, S.bp]);

// ---------- 4.1 Test & rollout ----------
q('4.1', 'single', 1, 'best-practice', 'Which test phase is performed by business users to confirm that the automation meets the requirements of the process definition before go-live?',
  ['User Acceptance Testing (UAT)', 'Unit testing of objects', 'Code review', 'Hypercare'],
  [0],
  'La **UAT** la ejecuta el negocio para confirmar que la solución cumple lo acordado (PDD/SDD) antes del paso a producción. Las pruebas unitarias son del desarrollador e **hypercare** es el periodo de soporte reforzado posterior al go-live.', [S.sd, S.hb]);
q('4.1', 'single', 2, 'best-practice', 'Where should test cases for a process primarily be derived from?',
  ['The process definition (PDD) and solution design, covering happy paths, business exceptions and system exceptions.', 'Only the happy path observed in the demo.', 'The developer\u2019s memory of the application.', 'Random production cases chosen on go-live day.'],
  [0],
  'Los casos de prueba salen del **PDD** y del **diseño de la solución**: caminos normales, **business exceptions** (reglas de negocio) y **system exceptions** (fallos técnicos, recuperación). Probar solo el happy path deja sin cubrir lo que más falla en producción.', [S.sd]);
q('4.1', 'multi', 2, 'best-practice', 'Which TWO scenarios must be included in a test plan for a work-queue-based process? Choose two.',
  ['Recovery after a system exception (application closed unexpectedly) and correct retry of the item.', 'Correct handling of a business exception without retry.', 'Changing the Windows theme of the developer PC.', 'Renaming the process in production.', 'Testing only with one item.'],
  [0, 1],
  'Un plan de pruebas debe verificar la **recuperación** y el reintento ante errores técnicos y el tratamiento correcto de las **business exceptions**. Probar con un solo item no valida el volumen ni la gestión de la cola.', [S.sd, S.wq]);
q('4.1', 'single', 2, 'best-practice', 'Why should volume/performance testing be included before go-live of a process expected to handle 20,000 cases per day?',
  ['To confirm throughput, the number of digital workers required, and that logging/database growth and target applications cope with the load.', 'Because UAT is not allowed with large volumes.', 'Only to measure the size of the release file.', 'It is not needed if UAT passed.'],
  [0],
  'Las pruebas de volumen confirman el **rendimiento**, cuántos **digital workers** hacen falta, cómo crece la base de datos (logging) y si las **aplicaciones destino** aguantan la carga. Que la UAT haya ido bien no lo garantiza.', [S.sd, S.logbp]);
q('4.1', 'single', 2, 'documented-fact', 'Which Blue Prism feature is used to package processes, objects and related items to move them from development to test and production?',
  ['Release Manager (packages and releases)', 'Control Room', 'Login Agent', 'Environment Locking'],
  [0],
  '**Release Manager** agrupa procesos, objetos y otros elementos en **packages** y genera **releases** (.bprelease) que se importan en el entorno destino.', [S.rm, S.imp]);
q('4.1', 'single', 2, 'best-practice', 'A process is ready for production. Which rollout approach best reduces risk?',
  ['A phased rollout or pilot with a limited volume, close monitoring during hypercare, and a documented rollback plan.', 'Switch 100% of the volume on day one with no fallback.', 'Deploy on Friday evening without informing the business.', 'Let developers fix production directly during the first week.'],
  [0],
  'Un **despliegue gradual o piloto**, con seguimiento estrecho en **hypercare** y un **plan de vuelta atrás** documentado, limita el impacto de un fallo. Arreglar directamente en producción se salta el control de cambios.', [S.sd]);
q('4.1', 'single', 2, 'best-practice', 'What should a rollback plan for an automation release include?',
  ['How to stop the automation, revert to the previous release or manual processing, and handle items already in the queue.', 'Only the name of the developer.', 'Deleting the work queue.', 'Nothing; releases cannot be rolled back.'],
  [0],
  'Un plan de **rollback** explica cómo parar la automatización, volver a la release anterior o al **proceso manual**, y qué hacer con los items en curso. Borrar la cola pierde casos y trazabilidad.', [S.sd, S.rm]);
q('4.1', 'single', 2, 'best-practice', 'Environment-specific values (URLs, file paths) differ between test and production. How should this be handled during the release?',
  ['Use environment variables whose values are set per environment, so the same release can be imported unchanged.', 'Create a different version of the process for each environment.', 'Edit the processes in production after import.', 'Hard-code the production values and skip testing.'],
  [0],
  'Con **variables de entorno** la misma release es válida en todos los entornos: lo que se ha probado es exactamente lo que llega a producción. Mantener versiones distintas o editar en producción rompe esa garantía.', [S.rm, S.exp]);
q('4.1', 'single', 1, 'best-practice', 'What is hypercare?',
  ['A period of increased support and monitoring right after go-live.', 'A test phase run before UAT.', 'An encryption scheme for queues.', 'A Control Room status.'],
  [0],
  '**Hypercare** es el periodo justo después del go-live con soporte y monitorización reforzados, para detectar y corregir rápido los problemas antes de pasar al soporte normal.', [S.sd]);

// ---------- 4.2 Peer review ----------
q('4.2', 'multi', 2, 'best-practice', 'During a peer review of a process, which THREE findings should be raised? Choose three.',
  ['A Recover stage directly linked to a Resume stage with no handling.', 'A fixed Sleep used instead of a Wait stage.', 'A password passed to an action whose parameters are logged.', 'Clear descriptions on every page.', 'Environment variables used for the application URL.'],
  [0, 1, 2],
  'Son defectos típicos: excepciones tragadas, **sleeps** en lugar de Wait y datos sensibles en los **logs**. Las descripciones claras y el uso de variables de entorno son buenas prácticas, no hallazgos.', [S.bp, S.logbp, S.wait]);
q('4.2', 'single', 2, 'best-practice', 'What is the main purpose of a peer review before a release is promoted?',
  ['To check that the solution follows the design and the development standards (quality, maintainability, security) before testing and release.', 'To approve the developer\u2019s holidays.', 'To replace UAT.', 'To measure the developer\u2019s speed.'],
  [0],
  'La peer review es una **puerta de calidad**: comprueba que el desarrollo sigue el **diseño** y los **estándares** (excepciones, logging, reutilización, seguridad) antes de pasar a pruebas. No sustituye a la UAT.', [S.bp]);
q('4.2', 'single', 2, 'best-practice', 'How should review feedback be given to be most effective?',
  ['Specific, referencing the stage/page and the standard, explaining the risk and suggesting a fix.', 'General comments such as "the process is messy".', 'Only verbally, with no record.', 'Fixing everything yourself without telling the developer.'],
  [0],
  'Un buen feedback es **concreto** (dónde), **justificado** (qué estándar o riesgo) y **accionable** (cómo arreglarlo), y queda **registrado** para hacer el seguimiento. Corregirlo todo en silencio impide que el equipo aprenda.', [S.bp]);
q('4.2', 'single', 3, 'best-practice', 'While reviewing a business object you find a Decision that checks whether the invoice amount is above the approval limit before clicking Approve. What should you recommend?',
  ['Move the business rule (approval limit) to the process and keep the object action focused on clicking Approve.', 'Keep it; objects are the best place for business rules.', 'Duplicate the check in a code stage.', 'Remove the check completely.'],
  [0],
  'El límite de aprobación es una **regla de negocio**: debe estar en el **proceso**, donde es visible y fácil de cambiar. El objeto solo ejecuta la acción en la aplicación. Quitar la regla rompería el requisito.', [S.odg]);
q('4.2', 'single', 2, 'best-practice', 'In a peer review you notice that every stage of a business object has logging Enabled. What do you recommend for production?',
  ['Set object stages to Disabled or Errors Only, keeping meaningful logging in the process.', 'Keep everything Enabled for audit.', 'Delete the logs every night.', 'Enable logging also on Note stages.'],
  [0],
  'Las buenas prácticas de logging recomiendan **Disabled/Errors Only** en los objetos para producción, por rendimiento y tamaño de la base de datos, y dejar el registro con significado en el proceso.', [S.logbp]);
q('4.2', 'multi', 2, 'best-practice', 'Which TWO items should a reviewer check in an object\u2019s Application Modeller? Choose two.',
  ['Elements use stable attributes (with wildcards or dynamic values only where needed).', 'Unused or duplicated elements are removed and elements have meaningful names.', 'Every attribute is ticked to make matching as strict as possible.', 'Elements are named Element1, Element2... for consistency.', 'Screen coordinates are used for all web elements.'],
  [0, 1],
  'Un buen modelo usa **atributos estables** (y comodines o valores dinámicos solo cuando hace falta), sin elementos duplicados o sin uso, y con **nombres claros**. Marcar todos los atributos lo hace frágil, y las coordenadas no son fiables en web.', [S.odg]);

// ---------- 4.3 Business value ----------
q('4.3', 'single', 1, 'best-practice', 'Which metric best expresses the capacity released by an automation to business stakeholders?',
  ['Hours (or FTE) saved = volume × manual handling time that the automation now performs.', 'Number of stages in the process.', 'Number of objects reused.', 'Size of the Blue Prism database.'],
  [0],
  'El ahorro de capacidad se expresa en **horas/FTE**: volumen automatizado × tiempo manual medio de cada caso. El número de stages o el tamaño de la BD no le dicen nada al negocio.', [S.sd]);
q('4.3', 'single', 2, 'best-practice', 'Where can a developer obtain reliable data on volumes, completed cases, exceptions and processing times for a queue-based automation?',
  ['From the work queue data (item status, attempts, worktime) shown in Control Room or extracted for reporting.', 'From the Release Manager history.', 'From the Windows event log of the developer PC.', 'From the object\u2019s Application Modeller.'],
  [0],
  'Las **Work Queues** registran estado, intentos, excepciones y tiempos de cada caso: son la principal fuente de **MI** para medir volumen, tasa de éxito y tiempo de proceso.', [S.wq, S.cq]);
q('4.3', 'multi', 2, 'best-practice', 'Which TWO metrics best show the QUALITY impact of an automation? Choose two.',
  ['Error/exception rate compared with the manual process', 'SLA adherence (cases processed within the agreed time)', 'Number of developers in the team', 'Number of pages in the PDD', 'Number of tags used in the queue'],
  [0, 1],
  'La **tasa de error/excepciones** frente al proceso manual y el **cumplimiento del SLA** muestran el impacto en calidad y servicio. Las otras métricas no miden valor para el negocio.', [S.sd]);
q('4.3', 'single', 2, 'best-practice', 'An automation cost 40,000 to build and costs 10,000 per year to run. It saves 50,000 per year in manual effort. What is the approximate payback period?',
  ['1 year', '0.8 years', '4 years', '5 years'],
  [0],
  'Beneficio neto anual = 50.000 − 10.000 = 40.000. Payback = inversión / beneficio neto anual = 40.000 / 40.000 = **1 año**. 0,8 años saldría si se ignorara el coste de ejecución (40.000 / 50.000).', [S.sd]);
q('4.3', 'single', 2, 'best-practice', 'Stakeholders ask for a summary of an automation\u2019s value. Which presentation is most effective?',
  ['A concise view linking business outcomes (hours saved, SLA, error rate, cost per case) to baseline figures, supported by MI data.', 'A list of all stages and objects developed.', 'Screenshots of Process Studio.', 'The full session logs.'],
  [0],
  'Los stakeholders necesitan **resultados de negocio comparados con la línea base** (antes vs después), respaldados por datos de MI. El detalle técnico no muestra el valor.', [S.sd]);
q('4.3', 'single', 3, 'best-practice', 'Before automation, a process took 12 minutes per case manually with 3% errors. After automation, the robot takes 4 minutes per case and 0.5% of cases end in exceptions handled manually. Which statement is the most accurate way to report value?',
  ['Report reduced handling time per case and the lower error rate, and count the remaining manual exception handling when calculating hours saved.', 'Report 100% of manual time saved because the robot does the work.', 'Report only that the robot is 3 times faster.', 'Report that errors are now 0%.'],
  [0],
  'Un informe honesto compara con la **línea base**: menos tiempo por caso y menos errores, pero **descontando el trabajo manual que sigue existiendo** (las excepciones gestionadas a mano). Decir que se ahorra el 100 % o que los errores son 0 % es falso.', [S.sd]);
q('4.3', 'single', 2, 'best-practice', 'Which design decision makes it easier to report business value later?',
  ['Designing the solution around work queues with meaningful statuses, exception reasons and tags, so MI can be extracted per case.', 'Processing all cases inside a single collection without a queue.', 'Disabling all logging and queue usage to save space.', 'Storing results only in local text files on each robot.'],
  [0],
  'Un diseño **basado en Work Queues** con estados, motivos de excepción y tags con significado permite obtener MI por caso (volumen, éxito, tiempos). Las colecciones en memoria o los ficheros locales no dejan trazabilidad.', [S.wq, S.sd]);

const out = {
  cluster: 'solution-design',
  title_es: 'Solution design, buenas prácticas y liderazgo',
  objectives: ['3.1', '4.1', '4.2', '4.3'],
  summary: [
    { objective: '3.1', title_es: 'Principios de solution design', sources: [S.hb, S.sd, S.odg],
      key_points_es: ['Recuperabilidad, escalabilidad, reutilización, seguridad, resiliencia y gestión de casos.', 'Diseño basado en Work Queues.', 'Objetos = interacción con la aplicación; proceso = reglas de negocio.', 'Configuración por entorno en variables de entorno.', 'Del PDD (qué hace el negocio) al SDD (cómo lo resuelve la automatización).'],
      body_md: `### Qué evalúa el examen
El perfil oficial pide diseñar soluciones a partir del **PDD** que cumplan requisitos de **recuperabilidad, escalabilidad, reutilización, seguridad, resiliencia y gestión de casos**.

| Principio | Cómo se consigue en Blue Prism |
|---|---|
| Recuperabilidad | Gestión de excepciones, volver a un estado conocido, reintentos de la cola |
| Escalabilidad | Work Queues + varios digital workers, objetos con el run mode adecuado |
| Reutilización | Objetos por aplicación/pantalla con acciones pequeñas y publicadas |
| Seguridad | Credential Manager, colas cifradas, logging controlado, permisos |
| Resiliencia | Wait stages, comprobaciones de estado, tratamiento de errores de entorno |
| Gestión de casos | Un item por caso, estados, tags y motivos de excepción |

### Documentos
- **PDD**: qué hace el negocio, paso a paso, con reglas y excepciones.
- **SDD**: cómo lo resuelve la automatización (procesos, objetos, colas, configuración, seguridad, MI).
- La **Design Authority** revisa y aprueba los diseños para que cumplan los estándares.` },
    { objective: '3.1', title_es: 'Buenas prácticas de desarrollo y mejoras', sources: [S.bp, S.odg, S.wait, S.exp],
      key_points_es: ['Nada fijo en el código: variables de entorno.', 'Acciones pequeñas, con nombre y descripción.', 'Wait stages, no sleeps.', 'Comprobar la pantalla antes de actuar.', 'Sin lógica de negocio en objetos.'],
      body_md: `### Checklist de mejoras
- **Configuración**: URL, rutas, buzones y límites en variables de entorno o configuración, no fijos en el código.
- **Estructura**: acciones de objeto pequeñas y de propósito único (Login, Search, Update, Logout); el proceso orquesta.
- **Esperas**: Wait stage con condición y timeout, no sleeps fijos.
- **Comprobaciones**: verificar la pantalla o el estado al inicio de cada acción.
- **Documentación**: nombres y descripciones claros en páginas, acciones y parámetros.
- **Logging**: mínimo en objetos y sin datos sensibles.
- **Excepciones**: tipos y detalles claros; nunca tragarlas.` },
    { objective: '4.1', title_es: 'Plan de pruebas y de despliegue', sources: [S.sd, S.rm, S.imp],
      key_points_es: ['Casos de prueba desde el PDD/SDD: happy path + business + system exceptions.', 'Fases: unitarias → proceso/sistema → UAT (negocio) → producción.', 'Pruebas de volumen para dimensionar robots y BD.', 'Release Manager: packages → releases → import.', 'Rollout gradual/piloto + hypercare + plan de rollback.'],
      body_md: `### Fases de prueba
| Fase | Quién | Objetivo |
|---|---|---|
| Unit / component | Desarrollador | Cada acción de objeto y página funciona |
| Proceso / sistema | Equipo de desarrollo | Flujo completo, excepciones y recuperación |
| UAT | Negocio | Cumple los requisitos del PDD |
| Volumen / rendimiento | Equipo + infraestructura | Throughput, nº de robots, crecimiento de la BD |

### Casos que no pueden faltar
- Happy path con varios tipos de caso.
- **Business exceptions** (sin reintento) y **system exceptions** (recuperación + reintento).
- Comportamiento con varios digital workers (items no duplicados, locks).
- Datos sensibles: qué queda en logs y en la cola.

### Despliegue
- **Release Manager**: se crea un *package* con procesos, objetos, colas, variables de entorno… y se genera una *release* (.bprelease) que se importa en el entorno destino.
- La misma release en todos los entornos; las diferencias van en **variables de entorno**.
- Rollout **gradual o piloto**, **hypercare** con seguimiento estrecho y **plan de rollback** (parar, volver a la release anterior o al proceso manual, qué hacer con los items en curso).` },
    { objective: '4.2', title_es: 'Peer review', sources: [S.bp, S.odg, S.logbp],
      key_points_es: ['Puerta de calidad antes de las pruebas y la release.', 'Revisa el diseño, los estándares, las excepciones, el logging y la seguridad.', 'Feedback concreto, justificado, accionable y registrado.', 'Reglas de negocio en el proceso, no en el objeto.'],
      body_md: `### Checklist del revisor
**Procesos**
- Lógica de negocio clara y alineada con el PDD/SDD.
- Gestión de excepciones: business vs system, reintentos, nada de excepciones tragadas.
- Uso correcto de la Work Queue (key neutra, estados, tags, Mark Completed/Exception).
- Sin valores fijos: variables de entorno.
- Logging adecuado y sin datos sensibles.

**Objetos**
- Acciones pequeñas, publicadas con nombre y descripción.
- Sin reglas de negocio.
- Wait stages en lugar de sleeps; comprobación de pantalla.
- Application Modeller: atributos estables, nombres claros, sin elementos duplicados.
- Logging Disabled/Errors Only.

### Cómo dar feedback
Concreto (página/stage), justificado (qué estándar o riesgo), accionable (propuesta de solución) y **registrado** para hacer el seguimiento.` },
    { objective: '4.3', title_es: 'Valor de negocio y métricas de impacto', sources: [S.sd, S.wq, S.cq],
      key_points_es: ['Horas/FTE ahorradas = volumen × tiempo manual (menos el trabajo manual que queda).', 'Calidad: tasa de error, SLA.', 'Coste por caso, throughput.', 'Payback = inversión / beneficio neto anual.', 'Fuente de datos: Work Queues (MI).', 'Comparar siempre con la línea base.'],
      body_md: `### Métricas
| Métrica | Fórmula / fuente |
|---|---|
| Horas/FTE ahorradas | volumen × tiempo manual medio − trabajo manual restante |
| Tiempo por caso / throughput | Worktime y estados de la Work Queue |
| Tasa de excepciones/errores | Items en excepción / total (frente a la línea base manual) |
| SLA | Casos dentro de plazo / total |
| Coste por caso | Coste de ejecución / volumen |
| Payback | Inversión / beneficio neto anual |

### Ejemplo de payback
Inversión 40.000; ejecución 10.000/año; ahorro 50.000/año → beneficio neto 40.000/año → **payback = 1 año**.

### Cómo presentarlo
- Comparar con la **línea base** (antes vs después).
- Ser honesto: descontar las excepciones que se siguen gestionando a mano.
- Pocas cifras clave, respaldadas por la MI de las Work Queues.
- **Diseñar pensando en la MI**: estados, motivos de excepción y tags con significado.` }
  ],
  flashcards: [
    { objective: '3.1', front: 'Seis requisitos de diseño del perfil APD01', back: 'Recuperabilidad, escalabilidad, reutilización, seguridad, resiliencia y gestión de casos.' },
    { objective: '3.1', front: 'PDD vs SDD', back: 'PDD = qué hace el negocio. SDD = cómo lo resuelve la automatización.' },
    { objective: '3.1', front: 'Valores que cambian entre entornos', back: 'Variables de entorno.' },
    { objective: '3.1', front: 'Objeto vs proceso', back: 'Objeto = interacción con la aplicación. Proceso = reglas de negocio.' },
    { objective: '4.1', front: 'UAT', back: 'Pruebas del negocio para confirmar los requisitos antes del go-live.' },
    { objective: '4.1', front: 'Hypercare', back: 'Soporte y monitorización reforzados justo después del go-live.' },
    { objective: '4.1', front: 'Release Manager', back: 'Packages → releases (.bprelease) → import en el entorno destino.' },
    { objective: '4.1', front: 'Plan de rollback', back: 'Parar, volver a la release anterior o al proceso manual y gestionar los items en curso.' },
    { objective: '4.1', front: '¿Por qué pruebas de volumen?', back: 'Throughput, nº de robots, crecimiento de la BD y carga sobre las aplicaciones.' },
    { objective: '4.2', front: 'Objetivo de la peer review', back: 'Puerta de calidad: diseño + estándares antes de las pruebas y la release.' },
    { objective: '4.2', front: 'Buen feedback de revisión', back: 'Concreto, justificado, accionable y registrado.' },
    { objective: '4.2', front: 'Hallazgos típicos', back: 'Excepciones tragadas, sleeps, datos sensibles en logs, valores fijos, reglas de negocio en objetos.' },
    { objective: '4.3', front: 'Horas ahorradas', back: 'Volumen × tiempo manual − trabajo manual restante.' },
    { objective: '4.3', front: 'Payback', back: 'Inversión / beneficio neto anual.' },
    { objective: '4.3', front: 'Fuente de MI de una automatización', back: 'Los datos de las Work Queues (estado, intentos, tiempos, excepciones).' },
    { objective: '4.3', front: 'Métricas de calidad', back: 'Tasa de error/excepciones y cumplimiento del SLA.' }
  ],
  questions: Q,
  labs: [
    { objective: '4.2', title_es: 'Peer review de un proceso propio',
      steps_md: `1. Elige un proceso y un objeto que hayas desarrollado (o uno de tu equipo).
2. Recórrelos con el checklist del resumen 4.2 y apunta cada hallazgo con: página/stage, estándar incumplido, riesgo y propuesta.
3. Clasifica los hallazgos (bloqueante / mejora) y estima el esfuerzo.
4. **Resultado esperado:** un informe de revisión de 1 página como los que se piden en el rol de Professional Developer.` },
    { objective: '4.1', title_es: 'Plan de pruebas y rollout',
      steps_md: `1. Para un proceso real, escribe 10 casos de prueba: 4 de happy path, 3 de business exceptions y 3 de system exceptions (incluida la recuperación).
2. Define los criterios de entrada/salida de la UAT.
3. Escribe el plan de despliegue: package de Release Manager, variables de entorno por entorno, piloto (volumen/fechas), hypercare y rollback.` },
    { objective: '4.3', title_es: 'Business case con datos reales',
      steps_md: `1. Extrae de una Work Queue real el volumen mensual, la tasa de excepciones y el worktime medio.
2. Pide o estima el tiempo manual por caso antes de la automatización.
3. Calcula las horas ahorradas (descontando las excepciones manuales), el coste por caso y el payback.
4. Resume el valor en 5 cifras clave para un stakeholder.` }
  ],
  open_doubts: ['Redactado sin agentes. Las preguntas de liderazgo son de buena práctica (basis = best-practice) y se basan en la metodología de entrega y las guías de diseño de Blue Prism; no se citan documentos internos del Robotic Operating Model.']
};
fs.writeFileSync(__dirname + '/drafts/solution-design.json', JSON.stringify(out, null, 2));
console.log('ok', Q.length);
