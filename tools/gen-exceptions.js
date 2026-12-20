// Generates drafts/exceptions-logging.json
const fs = require('fs');
const S = {
  exc: { title: 'Processes/objects – exception types (BP 7.0)', url: 'https://bpdocs.blueprism.com/bp-7-0/en-us/helpExceptions.htm' },
  exst: { title: 'Exception stage properties', url: 'https://bpdocs.blueprism.com/bp-6-10/en-us/frmStagePropertiesException.htm' },
  ehg: { title: 'Blue Prism Exception Handling Training Guide (PDF)', url: 'https://community.blueprism.com/hfgie69872/attachments/hfgie69872/getting-started/1273/1/Exception%20Handling%20Training%20Guide.pdf' },
  logbp: { title: 'Logging Best Practice (Blue Prism Portal)', url: 'https://portal.blueprism.com/node/16192' },
  trlog: { title: 'Troubleshooting – Logging (BP 7.1)', url: 'https://bpdocs.blueprism.com/bp-7-1/en-us/troubleshooting-logging.html' },
  cr: { title: 'Control Room (Blue Prism Enterprise 7.3)', url: 'https://documentation.blueprism.com/bp-7-3/en-us/frmControlRoom.htm' },
  wait: { title: 'Wait stage', url: 'https://documentation.blueprism.com/bp-7-6/en-us/frmStagePropertiesWait.htm' },
  wq: { title: 'Work queues (Blue Prism Enterprise 7.3)', url: 'https://documentation.blueprism.com/bp-7-3/en-us/helpQueues.htm' },
  calc: { title: 'Calculations and decisions (BP 7.0)', url: 'https://bpdocs.blueprism.com/bp-7-0/en-us/helpCalculationsAndDecisions.htm' },
  tune: { title: 'Attribute tuning - An iterative process', url: 'https://documentation.blueprism.com/bp-7-6/en-us/Guides/attribute-tuning/attribute-tuning-iterative-process.htm' },
  region: { title: 'Region mode (surface automation)', url: 'https://documentation.blueprism.com/bp-7-6/en-us/application-model-setup/spy-modes/region-mode.htm' },
  la: { title: 'Login Agent – advanced installation and configuration (BP 7.0)', url: 'https://bpdocs.blueprism.com/bp-7-0/en-us/Guides/login-agent/advanced-installation-configuration.htm' }
};
let n = 0;
const Q = [];
function q(objective, type, difficulty, basis, question, options, answer, explanation_es, sources) {
  Q.push({ id: 'EX-' + String(++n).padStart(3, '0'), objective, type, difficulty, basis, question, options, answer, explanation_es, sources });
}

// ---------- 2.6 Advanced exception handling ----------
q('2.6', 'single', 2, 'documented-fact',
  'A process page contains a Recover stage linked to a clean-up routine. While the flow is executing that clean-up routine (after the Recover stage, before any Resume stage is reached), a Navigate stage throws a new exception. What happens?',
  ['The same Recover stage catches the new exception and restarts the clean-up routine.',
   'The new exception is not handled on this page and bubbles up to the calling page or process.',
   'Blue Prism ignores the new exception because the page is already in recovery mode.',
   'The session is paused until a controller resumes it from Control Room.'],
  [1],
  'Mientras la página está en **recovery mode** (entre el Recover y el Resume) no puede volver a capturarse otra excepción en esa misma página: la nueva excepción **sube (bubble) al nivel llamante**. No se reinicia el mismo Recover (eso provocaría bucles infinitos), no se ignora, y Blue Prism no "pausa" sesiones por excepciones.',
  [S.exc, S.ehg]);
q('2.6', 'single', 1, 'documented-fact',
  'Which event ends recovery mode on a page so that subsequent exceptions on that page can be caught again by a Recover stage?',
  ['Reaching an End stage of the page.', 'Reaching a Resume stage.', 'Reaching a Recover stage in another block.', 'Executing any Calculation stage after the Recover stage.'],
  [1],
  'El **Resume** es el único stage que saca a la página de recovery mode. Desde ese momento, una nueva excepción en la página puede ser capturada de nuevo por un Recover. Un Calculation no cambia el estado, y otro Recover no puede capturar nada mientras sigues en recovery mode.',
  [S.exc]);
q('2.6', 'single', 2, 'documented-fact',
  'A developer wants to re-throw the current exception to the parent process from inside a recovery routine, keeping exactly the original exception type and detail. How should the Exception stage be configured?',
  ['Set Type to "System Exception" and Detail to ExceptionDetail().',
   'Tick the option to preserve the type and detail of the current exception.',
   'Leave Type and Detail empty; Blue Prism copies them automatically in all cases.',
   'Set Detail to "Preserve" so Blue Prism keeps the original values.'],
  [1],
  'La casilla **"Preserve the type and detail of the current exception"** re-lanza la excepción actual tal cual; al marcarla, los campos Type y Detail se deshabilitan porque se heredan de la original. Rellenar Type/Detail a mano puede cambiar el tipo (p. ej. convertir una Business Exception en System Exception). Dejarlos vacíos sin la casilla no copia nada, y "Preserve" como texto no es un mecanismo.',
  [S.exst, S.exc]);
q('2.6', 'single', 3, 'documented-fact',
  'A retry loop uses Recover → Resume → increment counter → Decision. When the maximum number of retries is reached, the developer wants to throw the ORIGINAL exception type and message to the parent. The flow is already past the Resume stage. What is the correct approach?',
  ['Use an Exception stage with the "preserve" option ticked; it still remembers the last exception after Resume.',
   'Before the Resume stage, store ExceptionType() and ExceptionDetail() in data items, and after the retries throw a new exception using those data items.',
   'Call ExceptionDetail() in the Exception stage after the Resume; the value is kept until the session ends.',
   'Link the Decision back to the Recover stage so the exception is raised again automatically.'],
  [1],
  'Tras el **Resume** se sale de recovery mode y ya no hay "excepción actual": ni la opción preserve ni ExceptionType()/ExceptionDetail() sirven. El patrón correcto es **guardar tipo y detalle en data items antes del Resume** y, al agotar los reintentos, lanzar una excepción nueva con esos valores. Enlazar a un Recover no lanza excepciones.',
  [S.exc, S.ehg]);
q('2.6', 'single', 2, 'documented-fact',
  'Which statement about the ExceptionType() and ExceptionDetail() functions is correct?',
  ['They can be used anywhere in the process and always return the last exception that occurred in the session.',
   'They return the type and detail of the current exception while the flow is in recovery mode.',
   'They are only available inside Code stages.',
   'They return the exception information of the last item marked as exception in the work queue.'],
  [1],
  'Son funciones de expresión (Calculation/Decision) que devuelven el tipo y detalle de la **excepción actual mientras se está en recovery mode**. Fuera de recovery mode no hay excepción actual. No tienen relación con los items de la Work Queue ni son exclusivas de Code stages.',
  [S.exc, S.calc]);
q('2.6', 'single', 2, 'documented-fact',
  'A page has a Block containing several stages and a Recover stage inside the block, plus another Recover stage outside any block. An exception occurs in a stage INSIDE the block. Which Recover stage handles it?',
  ['The Recover stage outside the block, because page-level recovery always has priority.', 'The Recover stage inside the block.', 'Both, in sequence: first the one inside the block and then the page-level one.', 'Neither; exceptions inside blocks always bubble to the parent page.'],
  [1],
  'Un **Block** delimita el ámbito de recuperación: una excepción en un stage del bloque la captura el **Recover que está dentro de ese bloque**. El Recover fuera de bloques actúa para las excepciones de la página no cubiertas por un bloque con Recover. Nunca se ejecutan los dos para la misma excepción.',
  [S.exc, S.ehg]);
q('2.6', 'single', 1, 'documented-fact',
  'An exception occurs in an action of a business object and the action has no Recover stage. What happens?',
  ['The object action returns empty outputs and the process continues normally.', 'The exception bubbles up to the process stage that called the action, where it can be handled.', 'The runtime resource restarts the object automatically.', 'The exception is written to the log and discarded.'],
  [1],
  'Las excepciones no gestionadas **suben por la pila de llamadas**: de la acción del objeto al stage de proceso que la llamó, luego a la página padre, etc. Por eso las buenas prácticas recomiendan que los objetos **no oculten** excepciones y dejen que el proceso decida (reintentar, marcar el item, etc.).',
  [S.exc, S.ehg]);
q('2.6', 'single', 1, 'documented-fact',
  'An exception reaches the Main Page of a process and is not handled there. What is the result in Control Room?',
  ['The session status becomes Terminated.', 'The session status becomes Stopped.', 'The session status becomes Completed with warnings.', 'The session goes back to Pending.'],
  [0],
  'Una excepción no gestionada en el nivel superior termina la sesión con estado **Terminated**. **Stopped** corresponde a una parada solicitada (por un usuario o una petición de stop), **Completed** a un final normal, y Pending a una sesión creada pero no iniciada.',
  [S.cr, S.exc]);
q('2.6', 'multi', 2, 'best-practice',
  'Which TWO situations should normally be raised as Business Exceptions rather than System Exceptions? Choose two.',
  ['The customer account in the case is closed, so the business rules say it cannot be processed.', 'The target application does not respond within the Wait stage timeout.', 'The invoice amount exceeds the approval limit defined in the PDD.', 'An element cannot be identified because the application UI changed.', 'The database connection used by the application drops.'],
  [0, 2],
  'Una **Business Exception** viene de las reglas de negocio y reintentar no la resuelve (cuenta cerrada, importe sobre el límite del PDD). Las demás (timeout, elemento no identificado, caída de conexión) son **System Exceptions** técnicas, que normalmente se pueden reintentar.',
  [S.ehg]);
q('2.6', 'single', 2, 'best-practice',
  'A worker process gets a System Exception while working a case. The queue has Max Attempts = 3. According to Blue Prism exception-handling practice, what should the process do with the item?',
  ['Mark the item completed so that the queue does not get blocked.', 'Mark the item as an exception so that the work queue can create a retry while attempts remain, after recovering the application to a known state.', 'Delete the item and add it again with a higher priority.', 'Leave the item locked and stop the session.'],
  [1],
  'Con una System Exception se **devuelven las aplicaciones a un estado conocido** y se usa **Mark Exception**: si quedan intentos (Max Attempts) la cola genera un nuevo intento del item. Marcarlo completado oculta el error; borrarlo pierde la trazabilidad; dejarlo bloqueado impide que otro worker lo procese.',
  [S.wq, S.ehg]);
q('2.6', 'single', 2, 'best-practice',
  'A developer adds a Recover stage directly followed by a Resume stage and then continues with the normal flow, without logging, retrying or re-throwing. Why is this a problem?',
  ['It is not a problem; it is the recommended way to make processes resilient.', 'The exception is silently swallowed, so the case can continue in an unknown state and the error is invisible to MI and to the controllers.', 'Blue Prism does not allow a Resume stage to be linked directly after a Recover stage.', 'It causes the session to be terminated immediately.'],
  [1],
  'Un Recover→Resume sin tratamiento **"se traga" la excepción**: el caso sigue en un estado desconocido y no queda constancia para el control ni para la MI. Es un antipatrón típico de revisión. Blue Prism sí permite enlazarlos y no termina la sesión.',
  [S.ehg]);
q('2.6', 'single', 3, 'documented-fact',
  'In a sub-page called from the Main Page, an exception occurs inside a recovery routine (the sub-page is in recovery mode). The Main Page has a Recover stage that is not in recovery mode. What happens?',
  ['The exception is lost because it happened during recovery.', 'The exception bubbles to the Main Page, whose Recover stage can catch it.', 'The sub-page Recover stage catches it a second time.', 'The process restarts the sub-page from the beginning.'],
  [1],
  'La restricción de recovery mode es **por página**: la sub-página no puede capturarla otra vez, así que la excepción **sube a la página llamante** (Main Page). Como esa página no está en recovery mode, su Recover sí la captura.',
  [S.exc]);
q('2.6', 'multi', 2, 'best-practice',
  'A developer reviews the exception handling of a business object used by many processes. Which TWO practices are recommended? Choose two.',
  ['Let exceptions that the object cannot resolve bubble up to the calling process.', 'Catch every exception in the object and return a "Success = False" flag instead.', 'Throw exceptions with clear, specific detail text (for example which element or screen failed).', 'Make the object decide whether the work queue item must be retried.', 'Use Recover/Resume in every action so that the process never sees an exception.'],
  [0, 2],
  'Los objetos deben dejar subir las excepciones que no pueden resolver y lanzar mensajes **claros y específicos**. La decisión de negocio (reintentar, marcar el item) es del **proceso**, no del objeto. Ocultar excepciones con flags o con Recover/Resume en todas partes dificulta el diagnóstico.',
  [S.ehg]);

// ---------- 3.1 Exception-related process improvements ----------
q('3.1', 'single', 1, 'documented-fact',
  'During peer review you find a fixed 10-second Sleep before reading a value that appears after the screen loads. What is the recommended improvement?',
  ['Increase the Sleep to 30 seconds to be safe.', 'Replace it with a Wait stage that waits for the element condition, with a timeout that leads to exception handling.', 'Remove the delay; Read stages always wait automatically for the element.', 'Use a loop that reads the value until it is not empty, with no limit.'],
  [1],
  'Un **Wait stage** continúa en cuanto se cumple la condición (más rápido y fiable que una espera fija) y su **timeout** permite tratar el fallo de forma controlada. Alargar el sleep solo empeora el rendimiento, y un bucle sin límite puede no terminar nunca.',
  [S.wait]);
q('3.1', 'single', 2, 'best-practice',
  'Management information shows that 40% of the items in a queue end in exception, but all of them have the same generic detail "Error". What change gives the most value?',
  ['Disable logging on all stages to reduce noise.', 'Raise exceptions with a meaningful type (business vs system) and specific detail so exceptions can be analysed and grouped.', 'Increase Max Attempts so that fewer items end in exception.', 'Mark those items as completed with a tag.'],
  [1],
  'Un tipo correcto (Business/System) y un **detalle específico** permiten agrupar y analizar las causas, y distinguir errores de negocio de fallos técnicos. Subir Max Attempts no sirve para las business exceptions, y quitar logs o marcar como completado oculta el problema.',
  [S.ehg, S.wq]);
q('3.1', 'single', 2, 'best-practice',
  'A process always retries every exception three times, including Business Exceptions such as "Customer not found". What is the best improvement?',
  ['Keep it: retrying always increases the success rate.', 'Retry only System Exceptions; Business Exceptions should be marked immediately without retry because retrying will not change the result.', 'Retry Business Exceptions more times than System Exceptions.', 'Replace all retries with a single long Wait stage.'],
  [1],
  'Reintentar una **Business Exception** solo gasta tiempo de robot: el dato o la regla de negocio no van a cambiar. Los reintentos tienen sentido para errores **técnicos o transitorios** (System Exceptions).',
  [S.ehg]);
q('3.1', 'single', 2, 'best-practice',
  'After a System Exception, a worker process immediately calls Get Next Item and starts the next case, without doing anything to the application. What improvement is recommended?',
  ['None: the next item will reset the application automatically.', 'Recover the application to a known state (for example close and relaunch it, or navigate back to the start screen) before working the next item.', 'Stop the session after any exception.', 'Mark all the remaining pending items as exceptions.'],
  [1],
  'Tras una System Exception la aplicación puede quedar en una pantalla inesperada. La buena práctica es **devolverla a un estado conocido** (cerrar/relanzar o volver a la pantalla inicial) antes del siguiente caso, para que un fallo no provoque errores en cadena.',
  [S.ehg]);

// ---------- 3.2 Root cause analysis ----------
q('3.2', 'single', 1, 'documented-fact',
  'A scheduled session appears in Control Room with the status Pending and never starts running. What does Pending indicate?',
  ['The session has been created on a resource but has not started yet.', 'The session finished with an unhandled exception.', 'The session was stopped by a controller.', 'The session is waiting for a work queue item.'],
  [0],
  '**Pending** = sesión creada en el recurso pero aún no iniciada. Si se queda así, hay que investigar por qué no arranca: recurso ocupado, conectividad, scheduler o permisos. Terminated sería una excepción no gestionada y Stopped una parada solicitada.',
  [S.cr]);
q('3.2', 'single', 2, 'documented-fact',
  'What is the difference between a session that ends as Stopped and one that ends as Terminated?',
  ['Stopped means an unhandled exception; Terminated means a user stopped it.', 'Stopped means it ended after a stop request; Terminated means it ended because of an unhandled exception (or was forcibly terminated).', 'There is no difference; both are synonyms.', 'Stopped is only used for debug sessions.'],
  [1],
  '**Stopped**: la sesión terminó porque se pidió que parara (por un usuario o un stop request). **Terminated**: terminó de forma anómala, normalmente por una excepción no gestionada. Distinguirlos es el primer paso del análisis de causa raíz.',
  [S.cr]);
q('3.2', 'single', 2, 'documented-fact',
  'An object that worked for months starts failing with "Internal : Could not identify element" right after the application vendor deployed a new release. What is the most likely root cause and fix?',
  ['A corrupted Blue Prism database; restore a backup.', 'The UI attributes used to identify the element changed; re-spy or tune the element attributes in Application Modeller.', 'The runtime resource has no licence; restart it.', 'The work queue is paused; resume the queue.'],
  [1],
  'Si falla justo tras una nueva versión de la aplicación, lo más probable es que hayan cambiado los **atributos del elemento**. Hay que revisarlo en **Application Modeller** (Highlight), volver a espiarlo y ajustar atributos estables o dinámicos.',
  [S.tune]);
q('3.2', 'single', 2, 'documented-fact',
  'A process that uses surface automation (Region mode) works on the developer PC but fails on a runtime resource, where images are not found. Which environment difference should be checked first?',
  ['The Blue Prism database version.', 'Screen resolution, scaling and visual settings of the runtime resource compared with the development machine.', 'The number of items in the work queue.', 'The time zone of the application server.'],
  [1],
  'Region mode trabaja por **posición y apariencia en pantalla**. Diferencias de **resolución, escalado (DPI), temas o fuentes** entre la máquina de desarrollo y el runtime son la causa típica. Los demás factores no afectan a la detección de imágenes.',
  [S.region]);
q('3.2', 'single', 2, 'documented-fact',
  'Unattended processes fail overnight on resources where the Windows session is locked, while they work when someone is logged in. Which Blue Prism component is designed to address this?',
  ['Login Agent, which allows the resource to log in to Windows at the login screen before the work process runs.', 'Environment Locking.', 'Release Manager.', 'Work Queue encryption.'],
  [0],
  '**Login Agent** permite a un runtime resource en la pantalla de inicio de sesión de Windows ejecutar un proceso de **Login** (y después Logout), para que los procesos de interfaz se ejecuten con una sesión de escritorio desbloqueada. Las otras opciones no tienen que ver con la sesión de Windows.',
  [S.la]);
q('3.2', 'single', 1, 'documented-fact',
  'A support analyst needs to see which stages ran, with which values, during a failed session. Where should they look?',
  ['The session log of that session (for example via Control Room / the log viewer).', 'The audit log, which records every stage executed by every session.', 'The Release Manager history.', 'The work queue snapshot configuration.'],
  [0],
  'El **session log** registra los stages ejecutados en tiempo de ejecución (según su nivel de logging) con sus valores. El **audit log** registra acciones de usuarios y cambios (quién modificó qué, inicios de sesión…), no la ejecución stage a stage.',
  [S.cr, S.logbp]);
q('3.2', 'single', 3, 'best-practice',
  'A session log ends with an exception, but the stages that led to it are not visible because the object stages had logging Disabled. What is the best way to investigate without leaving production verbose permanently?',
  ['Enable logging on every stage of every object in production permanently.', 'Reproduce the case in a test environment (or temporarily raise logging in a controlled way), analyse it, and then restore the production logging settings.', 'Delete the session log and run the process again.', 'Switch the process to Exclusive run mode.'],
  [1],
  'Lo recomendable es **reproducir en un entorno de pruebas** o subir el logging **temporalmente y de forma controlada**, y después restaurar la configuración. Dejar todo con logging Enabled de forma permanente penaliza el rendimiento y el tamaño de la base de datos.',
  [S.logbp]);
q('3.2', 'multi', 2, 'best-practice',
  'Several sessions fail at random points across different processes at the same time on all resources. Which TWO causes are the most likely to investigate first? Choose two.',
  ['A network or connectivity problem between the runtime resources and the application server or database.', 'A wrong attribute in one specific element of one object.', 'A shared target system (for example a web application) being slow or unavailable.', 'A typo in the description of a process.', 'A flashcard missing from the release.'],
  [0, 2],
  'Si fallan **a la vez varios procesos y todos los recursos**, la causa suele ser **del entorno**: conectividad con el servidor de aplicaciones o la BD, o un sistema compartido lento o caído. Un atributo concreto fallaría siempre en el mismo punto y en un solo objeto.',
  [S.trlog, S.ehg]);

// ---------- 3.3 Stage logging ----------
q('3.3', 'single', 1, 'documented-fact',
  'Which logging options can be set on an individual stage?',
  ['Enabled, Disabled, Errors Only', 'Verbose, Normal, Quiet', 'Always, Never, On Retry', 'Debug, Info, Warning, Error'],
  [0],
  'Cada stage puede tener logging **Enabled**, **Disabled** o **Errors Only**. Las otras listas son niveles genéricos de otras herramientas, no de Blue Prism.',
  [S.logbp]);
q('3.3', 'single', 2, 'documented-fact',
  'What does the "Errors Only" logging setting do on a stage?',
  ['The stage is logged only when an error (exception) occurs while it runs.', 'The stage is never logged, but its errors are emailed.', 'Only output parameters are logged.', 'The stage is logged every time, but parameters are hidden.'],
  [0],
  'Con **Errors Only** el stage se registra **solo cuando falla**. Ocultar parámetros es una opción distinta ("Don\u2019t log parameters on this stage"), y Blue Prism no envía correos de los logs.',
  [S.logbp]);
q('3.3', 'single', 2, 'documented-fact',
  'An action stage passes a password and an account number to an object. Logging on the stage must stay enabled for audit purposes, but the values must not be written to the session log. Which setting fulfils this?',
  ['Set logging to Errors Only.', 'Tick "Don\u2019t log parameters on this stage".', 'Rename the data items so they do not contain the word "password".', 'Disable logging for the whole process.'],
  [1],
  '**"Don\u2019t log parameters on this stage"** mantiene el registro del stage pero sin sus valores de entrada/salida. Errors Only seguiría registrando los parámetros si el stage falla, y desactivar el logging de todo el proceso es demasiado.',
  [S.logbp]);
q('3.3', 'single', 2, 'best-practice',
  'According to Blue Prism logging best practice, what is the recommended logging level for stages inside business objects in UAT, pre-production and production?',
  ['Enabled on every stage, for full traceability.', 'Disabled, or Errors Only where necessary.', 'Enabled only on Code stages.', 'Errors Only on Start and End stages, Enabled elsewhere.'],
  [1],
  'La guía de buenas prácticas recomienda poner los stages de los **objetos** en **Disabled** (o **Errors Only** si hace falta). El detalle útil para el negocio se registra en el proceso, y esto reduce el tamaño de la base de datos y mejora el rendimiento.',
  [S.logbp]);
q('3.3', 'single', 2, 'best-practice',
  'A process loops through 20,000 rows of a collection and every stage inside the loop has logging Enabled. The database grows quickly and sessions are slow. What is the best improvement?',
  ['Add more runtime resources.', 'Set the stages inside the loop to Disabled or Errors Only, and keep logging on the key stages that show the case outcome.', 'Move the loop into a Code stage with logging disabled, always.', 'Archive the database every day without changing the process.'],
  [1],
  'Registrar cada stage de un bucle muy largo genera **millones de filas de log** y ralentiza las sesiones. Hay que bajar el logging dentro del bucle y mantenerlo en los puntos clave. Más recursos o archivar a diario no atacan la causa.',
  [S.logbp]);
q('3.3', 'multi', 2, 'best-practice',
  'Which TWO statements about stage logging are correct? Choose two.',
  ['Excessive logging increases database size and can reduce performance.', 'Logging settings have no effect on what is shown in the session log.', 'Logging must be considered for sensitive data, for example by not logging parameters that contain personal data.', 'Errors Only logging prevents exceptions from bubbling up.', 'Disabled logging also disables exception handling on that stage.'],
  [0, 2],
  'El logging afecta al **tamaño y rendimiento** de la base de datos y a la **exposición de datos sensibles**. No cambia el comportamiento funcional: las excepciones siguen subiendo y la gestión de excepciones funciona igual con cualquier nivel de logging.',
  [S.logbp]);
q('3.3', 'single', 3, 'best-practice',
  'A solution designer must define logging for a new process. Which approach best balances supportability and performance?',
  ['Log everything everywhere; storage is cheap.', 'Log the key business milestones and decisions in the process, keep object stages Disabled or Errors Only, and do not log parameters that contain sensitive data.', 'Disable all logging and rely on work queue status only.', 'Only log Code stages, because they are the most likely to fail.'],
  [1],
  'Un buen diseño registra los **hitos de negocio** (cuándo se trabaja el caso, decisiones, resultado), reduce el ruido en los objetos y protege los **datos sensibles**. Desactivarlo todo impide el análisis de causa raíz, y registrarlo todo penaliza el rendimiento.',
  [S.logbp]);

const out = {
  cluster: 'exceptions-logging',
  title_es: 'Excepciones, logging y análisis de causa raíz',
  objectives: ['2.6', '3.1', '3.2', '3.3'],
  summary: [
    { objective: '2.6', title_es: 'Gestión avanzada de excepciones', sources: [S.exc, S.exst, S.ehg],
      key_points_es: [
        'Recovery mode empieza en el Recover y termina en el Resume (o al subir otra excepción).',
        'Una excepción en recovery mode NO la vuelve a capturar la misma página: sube al nivel llamante.',
        'ExceptionType() / ExceptionDetail() solo devuelven valores en recovery mode.',
        '"Preserve the type and detail" re-lanza la excepción actual; solo tiene sentido antes del Resume.',
        'Para re-lanzar tras un Resume: guarda tipo y detalle en data items antes del Resume.',
        'Un Block limita el ámbito del Recover que contiene.',
        'Excepción no gestionada en la Main Page → sesión Terminated.',
        'Business Exception = regla de negocio, no se reintenta. System Exception = técnica, se puede reintentar.'
      ],
      body_md: `### Recover y Resume
- Cuando un stage lanza una excepción, el flujo salta al **Recover** que la cubre: el del **Block** donde está el stage o, si no hay, el Recover de la página que no está en ningún bloque.
- Desde el Recover, la página está en **recovery mode** hasta que se llega a un **Resume**.
- Si en recovery mode ocurre **otra excepción**, esa página no puede volver a capturarla y la excepción **sube** al nivel llamante. Esto evita bucles infinitos.
- Si nadie la captura hasta la **Main Page**, la sesión termina como **Terminated**.

### Exception stage
- Se configura **Type** (p. ej. "System Exception", "Business Exception" o tipos propios) y **Detail** (expresión).
- La opción **Preserve the type and detail of the current exception** re-lanza la excepción actual sin cambiarla; Type y Detail quedan deshabilitados. Es la forma correcta de "devolver" la excepción al llamante desde una rutina de recuperación.
- Tras un Resume ya no hay excepción actual. Si necesitas re-lanzarla después (por ejemplo, al agotar reintentos), **guarda ExceptionType() y ExceptionDetail() en data items antes del Resume** y lanza una excepción nueva con esos valores.

### Funciones
| Función | Devuelve |
|---|---|
| \`ExceptionType()\` | Tipo de la excepción actual (en recovery mode) |
| \`ExceptionDetail()\` | Detalle de la excepción actual (en recovery mode) |

### Patrón de reintentos
1. Recover → (opcional: guarda tipo/detalle) → **acciones de limpieza** (cerrar/relanzar la aplicación) → **Resume**.
2. Incrementa el contador y usa un Decision: \`[Retry Count] < [Max Retries]\`.
3. Si quedan intentos, vuelve al inicio del bloque. Si no, lanza la excepción con el tipo/detalle guardados.

### Business vs System
- **Business Exception**: la regla de negocio impide procesar el caso (cuenta cerrada, importe fuera de límite). Reintentar no cambia nada. Se marca el item como excepción **sin reintento**.
- **System Exception**: técnica o transitoria (timeout, elemento no encontrado, aplicación caída). Se recupera la aplicación a un estado conocido y se usa el reintento de la Work Queue (Max Attempts) o un bucle local.

### Objetos vs procesos
- Los **objetos** no deben ocultar excepciones: las lanzan con un detalle claro y dejan que suban.
- El **proceso** decide qué hacer con el caso: reintentar, marcar el item o escalar.
- Excepciones "Internal" (p. ej. *Internal : Could not identify element*) las lanza el propio Blue Prism y normalmente indican problemas de spying o de entorno.` },
    { objective: '3.1', title_es: 'Mejoras de proceso relacionadas con excepciones', sources: [S.ehg, S.wait],
      key_points_es: ['Wait stages con timeout en lugar de sleeps fijos.', 'Reintentar solo System Exceptions.', 'Detalle de excepción específico → mejor MI.', 'Nunca Recover→Resume sin tratamiento.', 'Devolver la aplicación a un estado conocido tras un error.'],
      body_md: `### Qué buscar al mejorar un proceso
- **Esperas arbitrarias** (sleeps fijos) → Wait stage con condición y timeout que lleve al tratamiento de excepciones.
- **Excepciones tragadas** (Recover→Resume sin hacer nada) → registrar, reintentar o re-lanzar con *preserve*.
- **Reintentos indiscriminados** → solo para errores técnicos. Las Business Exceptions se marcan directamente.
- **Detalles genéricos** ("Error") → tipos y mensajes específicos que permitan agrupar las causas en la MI.
- **Falta de limpieza** → tras una System Exception, cerrar/relanzar o navegar a la pantalla inicial antes del siguiente caso.
- **Lógica de negocio en objetos** → moverla al proceso. El objeto solo interactúa con la aplicación.` },
    { objective: '3.2', title_es: 'Análisis de causa raíz y errores de entorno', sources: [S.cr, S.trlog, S.region, S.la, S.tune],
      key_points_es: ['Pending = creada sin iniciar; Stopped = parada pedida; Terminated = excepción no gestionada.', 'Session log = ejecución; audit log = acciones de usuarios y cambios.', 'Fallo tras actualizar la aplicación → atributos del Application Modeller.', 'Surface automation: resolución/escala del runtime.', 'Escritorio bloqueado → Login Agent.', 'Fallos simultáneos en todos los recursos → entorno (red, servidor, sistema destino).'],
      body_md: `### Estados de sesión (Control Room)
| Estado | Significado |
|---|---|
| Pending | Creada en el recurso, aún no iniciada |
| Running | En ejecución |
| Completed | Terminó normalmente |
| Stopped | Terminó tras una petición de parada |
| Terminated | Terminó de forma anómala (excepción no gestionada) |

### Método
1. **Acota**: ¿un proceso o todos? ¿un recurso o todos? ¿siempre en el mismo stage o en puntos aleatorios?
2. **Session log**: último stage ejecutado, valores y detalle de la excepción. El nivel de logging condiciona lo que verás.
3. **Cambios recientes**: nueva versión de la aplicación, release de Blue Prism, cambios de credenciales (contraseñas caducadas) o de infraestructura.
4. **Entorno**: conectividad del runtime con el servidor de aplicaciones/BD, sistema destino lento, sesión de Windows bloqueada, resolución/escala para surface automation.
5. **Reproduce** en test y corrige la causa, no el síntoma.

### Causas típicas
- *Could not identify element* tras un cambio de la aplicación → re-spy / ajustar atributos.
- Region mode falla solo en producción → resolución o tema distinto.
- Fallos nocturnos con el escritorio bloqueado → Login Agent.
- Todo falla a la vez → red, servidor de aplicaciones o sistema destino.` },
    { objective: '3.3', title_es: 'Propiedades de logging de los stages', sources: [S.logbp, S.trlog],
      key_points_es: ['Opciones: Enabled / Disabled / Errors Only.', 'Errors Only registra el stage solo si falla.', '"Don\u2019t log parameters on this stage" oculta los valores.', 'Objetos en producción: Disabled o Errors Only.', 'Bucles largos con logging = BD enorme y sesiones lentas.', 'El logging no cambia el comportamiento funcional.'],
      body_md: `### Niveles por stage
- **Enabled**: se registra cada ejecución del stage.
- **Errors Only**: solo se registra si el stage lanza una excepción.
- **Disabled**: no se registra.
- **Don\u2019t log parameters on this stage**: el stage se registra, pero sin los valores de sus parámetros. Útil para credenciales o datos personales.

### Buenas prácticas
- Los stages de los **objetos**, en UAT/preproducción/producción: **Disabled** o **Errors Only**.
- En el **proceso**, registra los hitos de negocio: inicio/fin del caso, decisiones clave, resultado.
- Evita el logging dentro de **bucles grandes**: cada iteración genera filas en la base de datos.
- Revisa el logging en las **peer reviews**: es un punto típico del checklist.
- Para diagnosticar un problema concreto, sube el logging de forma temporal y controlada (mejor en test) y restáuralo después.` }
  ],
  flashcards: [
    { objective: '2.6', front: '¿Cuándo empieza y termina el recovery mode?', back: 'Empieza al llegar al **Recover** y termina al llegar a un **Resume**.' },
    { objective: '2.6', front: 'Excepción dentro de recovery mode', back: 'La misma página no puede capturarla: **sube** a la página o proceso llamante.' },
    { objective: '2.6', front: 'Opción "Preserve" del Exception stage', back: 'Re-lanza la excepción actual con el mismo tipo y detalle (Type/Detail se deshabilitan).' },
    { objective: '2.6', front: 'ExceptionType() / ExceptionDetail()', back: 'Tipo y detalle de la excepción actual; solo en recovery mode.' },
    { objective: '2.6', front: 'Re-lanzar tras un Resume', back: 'Guarda tipo y detalle en data items **antes** del Resume y lanza una excepción nueva con ellos.' },
    { objective: '2.6', front: 'Excepción no gestionada en la Main Page', back: 'La sesión termina como **Terminated**.' },
    { objective: '2.6', front: 'Business Exception', back: 'La causa es una regla de negocio; reintentar no ayuda. Se marca el item sin reintento.' },
    { objective: '2.6', front: 'System Exception', back: 'Error técnico o transitorio; se recupera la aplicación y se puede reintentar.' },
    { objective: '2.6', front: 'Ámbito de un Recover dentro de un Block', back: 'Captura las excepciones de los stages de ese bloque.' },
    { objective: '3.1', front: 'Alternativa a un sleep fijo', back: 'Un **Wait stage** con condición y timeout.' },
    { objective: '3.1', front: 'Recover → Resume sin hacer nada', back: 'Antipatrón: la excepción se "traga" y el caso sigue en un estado desconocido.' },
    { objective: '3.2', front: 'Estado Pending', back: 'Sesión creada en el recurso pero no iniciada.' },
    { objective: '3.2', front: 'Stopped vs Terminated', back: 'Stopped = parada solicitada. Terminated = fin anómalo (excepción no gestionada).' },
    { objective: '3.2', front: 'Session log vs audit log', back: 'Session log: ejecución de los stages. Audit log: acciones de usuarios y cambios.' },
    { objective: '3.2', front: 'Region mode falla solo en el runtime', back: 'Revisa la resolución, la escala (DPI), el tema y las fuentes del runtime.' },
    { objective: '3.2', front: 'Fallos con el escritorio de Windows bloqueado', back: 'Usar **Login Agent** (proceso Login → trabajo → Logout).' },
    { objective: '3.3', front: 'Niveles de logging de un stage', back: 'Enabled, Disabled, Errors Only.' },
    { objective: '3.3', front: 'Errors Only', back: 'Solo registra el stage cuando lanza una excepción.' },
    { objective: '3.3', front: '"Don\u2019t log parameters on this stage"', back: 'Registra el stage pero oculta los valores de sus parámetros.' },
    { objective: '3.3', front: 'Logging recomendado en objetos de producción', back: 'Disabled o Errors Only.' }
  ],
  questions: Q,
  labs: [
    { objective: '2.6', title_es: 'Bucle de reintentos que conserva la excepción original',
      steps_md: `1. En un proceso de pruebas, crea un **Block** con una acción que falle (p. ej. un Navigate a un elemento inexistente) y un **Recover** dentro del bloque.
2. Tras el Recover, guarda \`ExceptionType()\` y \`ExceptionDetail()\` en dos data items, haz la limpieza y llega a un **Resume**.
3. Incrementa \`Retry Count\` y añade un Decision \`[Retry Count] < 3\` que vuelva al inicio.
4. Si no quedan intentos, añade un **Exception** stage con Type = \`[Saved Type]\` y Detail = \`[Saved Detail]\`.
5. Ejecuta en debug. **Resultado esperado:** 3 intentos y después una excepción con el tipo y detalle originales que sube al llamante.
6. Prueba también a marcar *Preserve* en un Exception stage **después** del Resume y observa qué ocurre (no hay excepción actual).` },
    { objective: '3.3', title_es: 'Comparar niveles de logging',
      steps_md: `1. Crea un proceso con un bucle de 50 iteraciones (Calculation + Decision).
2. Ejecútalo con logging **Enabled** en los stages del bucle y revisa el session log (número de filas).
3. Cámbialos a **Errors Only** y repite. Después fuerza un error en una iteración.
4. Marca **Don\u2019t log parameters on this stage** en una acción que reciba un dato "sensible" y comprueba qué aparece en el log.
5. **Resultado esperado:** con Errors Only solo aparece el stage que falla; con Don\u2019t log parameters el stage aparece sin valores.` },
    { objective: '3.2', title_es: 'Simular un análisis de causa raíz',
      steps_md: `1. Toma un objeto que funcione y cambia a propósito un atributo de un elemento (p. ej. el texto de la ventana).
2. Ejecuta el proceso y localiza el fallo en el **session log** desde Control Room.
3. Anota el estado final de la sesión (¿Terminated?) y el detalle de la excepción.
4. Usa **Highlight** en Application Modeller para confirmar la causa y corrígela.
5. Redacta en 5 líneas la causa raíz, el impacto y la acción preventiva (p. ej. usar atributos más estables).` }
  ],
  open_doubts: ['Redactado sin agentes: las preguntas se limitan a comportamientos ampliamente documentados de Recover/Resume, Exception stage y logging. Las fuentes son páginas oficiales de las versiones 6.10–7.3, porque el comportamiento no ha cambiado en v7.']
};
fs.writeFileSync(__dirname + '/drafts/exceptions-logging.json', JSON.stringify(out, null, 2));
console.log('ok', Q.length);
