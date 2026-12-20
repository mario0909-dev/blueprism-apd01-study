// Generates drafts/credentials-security.json
const fs = require('fs');
const S = {
  la7: { title: 'Login Agent – advanced installation and configuration (BP 7.0)', url: 'https://bpdocs.blueprism.com/bp-7-0/en-us/Guides/login-agent/advanced-installation-configuration.htm' },
  la67: { title: 'Login Agent (BP 6.7 guide)', url: 'https://bpdocs.blueprism.com/bp-6-7/en-us/Guides/login-agent/login-agent.htm' },
  cm: { title: 'Credential manager (BP 7.0)', url: 'https://bpdocs.blueprism.com/bp-7-0/en-us/helpCredentials.htm' },
  cd: { title: 'Credential details', url: 'https://bpdocs.blueprism.com/bp-6-7/en-us/frmCredentials.htm' },
  wac: { title: 'Web API credentials', url: 'https://documentation.blueprism.com/bp-7-6/en-us/Web%20API/HTML/web-api-credentials.htm' },
  wq: { title: 'Work queues (Blue Prism Enterprise 7.3)', url: 'https://documentation.blueprism.com/bp-7-3/en-us/helpQueues.htm' },
  sq: { title: 'Workflow – work queues (BP 7.5)', url: 'https://documentation.blueprism.com/bp-7-5/en-us/sysman-queues.html' },
  logbp: { title: 'Logging Best Practice (Blue Prism Portal)', url: 'https://portal.blueprism.com/node/16192' },
  exp: { title: 'Data item properties – Exposure (BP 7.3)', url: 'https://documentation.blueprism.com/bp-7-3/en-us/frmStagePropertiesData.htm' },
  lock: { title: 'Environment locking (BP 7.3)', url: 'https://documentation.blueprism.com/bp-7-3/en-us/helpEnvironmentLocking.htm' },
  cr: { title: 'Control Room (BP 7.3)', url: 'https://documentation.blueprism.com/bp-7-3/en-us/frmControlRoom.htm' }
};
let n = 0; const Q = [];
function q(objective, type, difficulty, basis, question, options, answer, explanation_es, sources) {
  Q.push({ id: 'CR-' + String(++n).padStart(3, '0'), objective, type, difficulty, basis, question, options, answer, explanation_es, sources });
}

// ---------- 2.3 Login Agent ----------
q('2.3', 'single', 1, 'documented-fact',
  'What is the main purpose of Blue Prism Login Agent?',
  ['To let a runtime resource log in to Windows from the login screen so unattended processes can run with an unlocked desktop.', 'To encrypt work queue item data.', 'To authenticate users of Interactive Client against Active Directory.', 'To deploy releases between environments.'],
  [0],
  '**Login Agent** permite que un runtime resource situado en la **pantalla de inicio de sesión de Windows** siga disponible y ejecute un proceso de **Login** que inicia la sesión de escritorio. Así los procesos desatendidos se ejecutan sin intervención humana. No cifra colas, no autentica usuarios del cliente y no despliega releases.',
  [S.la7, S.la67]);
q('2.3', 'single', 2, 'documented-fact',
  'A runtime resource named ROBOT0001 must be logged in by the default Login process of Login Agent. Using the default naming format, which Credential Manager entry must exist?',
  ['Windows Login: ROBOT0001', 'Login Agent - ROBOT0001', 'ROBOT0001\\Windows', 'Default Windows Credential'],
  [0],
  'Los procesos por defecto de Login y Change Password buscan una credencial por equipo con el formato **"Windows Login: [MachineName]"**. El formato lo define una variable de entorno, así que se puede cambiar, pero el valor por defecto es ese.',
  [S.la7]);
q('2.3', 'single', 2, 'documented-fact',
  'Where is the format of the credential name used by the default Login Agent processes defined?',
  ['In an environment variable.', 'Hard-coded in the Windows registry of each resource.', 'In the work queue configuration.', 'In the Release Manager package.'],
  [0],
  'El formato del nombre de la credencial ("Windows Login: [MachineName]") lo define una **variable de entorno**. Así puede adaptarse a otra convención sin tocar los procesos de Login.',
  [S.la7]);
q('2.3', 'single', 2, 'best-practice',
  'Which schedule design is the standard pattern for unattended work on a resource that uses Login Agent?',
  ['Run the Login process, then the work process(es), then the Logout process.', 'Run the work process first; it logs in automatically if needed.', 'Run Logout first to clear previous sessions, then the work process; Login is not needed.', 'Run the Login process once a month and keep the resource logged in.'],
  [0],
  'El patrón estándar es **Login → procesos de trabajo → Logout** en la misma tarea programada. Así el recurso vuelve a la pantalla de inicio (seguro) al terminar y queda listo para el siguiente login. Los procesos de trabajo no inician sesión solos, y dejar el recurso con la sesión iniciada indefinidamente es un riesgo de seguridad.',
  [S.la7, S.la67]);
q('2.3', 'single', 2, 'documented-fact',
  'The Login process fails on a resource with an error saying the credential cannot be found or accessed, although the "Windows Login: <machine>" credential exists. What should be checked?',
  ['The access rights of the credential (processes, resources and roles allowed to use it) and that it is not expired or marked invalid.', 'The priority of the work queue.', 'The stage logging level of the Login process.', 'The screen resolution of the resource.'],
  [0],
  'Una credencial solo la puede usar un proceso si sus **permisos de acceso** lo permiten (procesos, recursos y roles) y si no está **caducada** ni **marcada como no válida**. Las demás opciones no afectan a obtener la credencial.',
  [S.cd, S.cm]);
q('2.3', 'multi', 2, 'documented-fact',
  'Which TWO statements about Login Agent are correct? Choose two.',
  ['It runs as a Windows service on the runtime resource so the resource is available at the Windows login screen.', 'It removes the need for any Windows account on the robot.', 'It is used together with credentials stored in Credential Manager.', 'It can only be used with attended (Interactive Client) users.', 'It replaces the scheduler.'],
  [0, 2],
  'Login Agent se instala como **servicio de Windows** (por eso el recurso está disponible en la pantalla de login) y usa las **credenciales de Windows guardadas en Credential Manager**. Sigue haciendo falta una cuenta de Windows para el robot, está pensado para automatización **desatendida** y no sustituye al scheduler.',
  [S.la7, S.la67]);
q('2.3', 'single', 3, 'best-practice',
  'The Windows password of the robot accounts expires every 60 days. How should this be handled for resources that use Login Agent?',
  ['Use a process (for example the default Change Password process) that changes the Windows password and updates the matching credential in Credential Manager.', 'Disable password expiry in Credential Manager; Windows will follow it.', 'Store the new password in an environment variable.', 'Ask an operator to log in manually every morning.'],
  [0],
  'Login Agent incluye un proceso por defecto de **Change Password** que, junto con la credencial "Windows Login: …", permite cambiar la contraseña de Windows y mantener sincronizada la credencial. Las variables de entorno no son un almacén seguro, y la caducidad de Credential Manager no cambia la política de Windows.',
  [S.la7]);
q('2.3', 'single', 2, 'documented-fact',
  'After the Logout process runs on a Login Agent resource, the resource is still available to receive the next Login request. Why?',
  ['Because the Login Agent service keeps a listener active at the Windows login screen.', 'Because the Logout process does not really log out.', 'Because the scheduler restarts the machine.', 'Because Interactive Client keeps the session open.'],
  [0],
  'El **servicio de Login Agent** mantiene un listener disponible en la pantalla de inicio de sesión, por lo que el recurso puede recibir el siguiente proceso de Login aunque no haya ningún usuario conectado.',
  [S.la7, S.la67]);

// ---------- 2.4 Credential Manager ----------
q('2.4', 'single', 1, 'documented-fact',
  'A credential has an expiry date in Credential Manager and that date has passed. What happens when a process tries to use it?',
  ['The credential is no longer available to the process.', 'The process receives the password with a warning.', 'Blue Prism automatically generates a new password.', 'The expiry date is ignored for unattended processes.'],
  [0],
  'Si el campo **Expires** está activado y la fecha ha pasado, la credencial deja de estar disponible para los procesos. Blue Prism no genera contraseñas automáticamente ni ignora la caducidad.',
  [S.cd, S.cm]);
q('2.4', 'single', 1, 'documented-fact',
  'What is the effect of marking a credential as invalid in Credential Manager?',
  ['Processes can no longer use it until it is valid again.', 'Its password is deleted.', 'It is hidden only from System Manager.', 'It is moved to a different encryption scheme.'],
  [0],
  'Una credencial **marcada como no válida** no está disponible para los procesos. Es útil cuando se sabe que la contraseña ya no funciona (p. ej. cuenta bloqueada) y se quiere evitar que los robots provoquen más bloqueos.',
  [S.cd]);
q('2.4', 'multi', 2, 'documented-fact',
  'Which THREE access restrictions can be configured on a credential? Choose three.',
  ['Which processes can use it', 'Which runtime resources can use it', 'Which roles (users) can use it', 'Which work queues can use it', 'Which Web API definitions can read its expiry date'],
  [0, 1, 2],
  'El acceso a una credencial se limita por **procesos**, **recursos** y **roles**. No se configura por work queue ni por definición de Web API.',
  [S.cd, S.cm]);
q('2.4', 'single', 2, 'documented-fact',
  'Does Blue Prism Credential Manager notify the operations team automatically before a credential expires?',
  ['No; a common approach is a scheduled process that checks expiry dates and alerts the team or triggers a password change.', 'Yes; it emails the credential owner 7 days before expiry.', 'Yes; Control Room shows a pop-up to every controller.', 'Yes; it extends the expiry date automatically.'],
  [0],
  'No existe una notificación integrada de caducidad. Lo habitual es un **proceso programado** que revise las fechas de caducidad y avise o lance el cambio de contraseña. Blue Prism tampoco amplía la caducidad automáticamente.',
  [S.cm, S.cd]);
q('2.4', 'single', 3, 'best-practice',
  'A process must change an application password that expires every 30 days. Which sequence is the most robust?',
  ['Generate a compliant password, change it in the application, confirm the change succeeded, and immediately update the credential in Credential Manager (handling failure between steps).', 'Update the credential in Credential Manager first and then try to change it in the application next week.', 'Store the new password in a data item with initial value so it survives restarts.', 'Email the new password to the support team and update the credential manually.'],
  [0],
  'El orden seguro es: **generar** una contraseña que cumpla la política → **cambiarla en la aplicación** → **confirmar** que el cambio funcionó → **actualizar la credencial** de inmediato, controlando el fallo entre pasos. Así Credential Manager nunca guarda una contraseña que la aplicación no acepta. Guardarla en data items o enviarla por correo la expone.',
  [S.cm]);
q('2.4', 'single', 3, 'best-practice',
  'Ten digital workers share the same application account. Each one checks at start-up whether the password is about to expire and, if so, changes it. What is the risk and how should it be mitigated?',
  ['Several workers may change the password at the same time, so the stored credential and the real password get out of sync; use Environment Locking so only one worker performs the change.', 'There is no risk because Credential Manager queues the updates.', 'The workers will create ten different credentials; add a tag to each.', 'The application will lock the queue; use a higher priority.'],
  [0],
  'Sin coordinación, varios robots pueden cambiar la contraseña a la vez y dejar la credencial desincronizada con la aplicación, o bloquear la cuenta. **Environment Locking** (Acquire Lock / Release Lock) garantiza que solo uno haga el cambio. Credential Manager no serializa estas operaciones.',
  [S.lock, S.cm]);
q('2.4', 'single', 2, 'documented-fact',
  'Besides username and password, what else can a credential store for use by processes?',
  ['Additional named properties (for example a PIN or secret answer).', 'Full collections of work queue items.', 'Compiled code for Code stages.', 'Screenshots of the login screen.'],
  [0],
  'Una credencial puede tener **propiedades adicionales** con nombre (PIN, pregunta secreta, etc.) que el proceso puede leer como contraseña. No almacena colecciones, código ni imágenes.',
  [S.cd]);
q('2.4', 'single', 2, 'documented-fact',
  'A Web API definition needs an OAuth 2.0 client ID and secret. Where should they be stored?',
  ['In Credential Manager, using a credential type appropriate for the authentication method, and referenced from the Web API configuration.', 'In the Web API base URL as query parameters.', 'In an environment variable of type Text.', 'In the description of the Web API action.'],
  [0],
  'En v7, Credential Manager tiene **tipos de credencial** según el método de autenticación (p. ej. OAuth 2.0 Client Credentials o Bearer Token) y la Web API los referencia. Ponerlos en URLs, variables de entorno o descripciones los expone.',
  [S.wac, S.cm]);
q('2.4', 'single', 2, 'best-practice',
  'A credential is used by a process to log in to an application. The application has locked the account after several failed attempts with an outdated password. What should be done in Credential Manager to stop other digital workers from causing more lockouts until the password is fixed?',
  ['Mark the credential as invalid until the correct password is set.', 'Delete all the work queue items.', 'Change the credential name so no process finds it.', 'Set logging to Errors Only on the login stage.'],
  [0],
  'Marcar la credencial como **no válida** impide que los procesos la usen sin borrarla ni renombrarla, y evita más intentos fallidos. Cuando se corrige la contraseña, se vuelve a marcar como válida.',
  [S.cd]);

// ---------- 3.5 Protecting sensitive data ----------
q('3.5', 'single', 1, 'documented-fact',
  'Which Blue Prism data type should be used for data items that hold passwords so that their values are masked in the studio?',
  ['Password', 'Text with the "hidden" option', 'Binary', 'Flag'],
  [0],
  'El tipo de dato **Password** enmascara el valor en la interfaz. Text no tiene opción "hidden", y Binary/Flag no sirven para este fin.',
  [S.exp, S.cd]);
q('3.5', 'single', 2, 'documented-fact',
  'Work queue items contain personal data. Which work queue setting protects the item data at rest in the Blue Prism database?',
  ['Enable encryption for the queue, selecting an encryption scheme.', 'Set a high priority on the items.', 'Use tags with the prefix "secure".', 'Set Max Attempts to 1.'],
  [0],
  'Las Work Queues se pueden configurar como **cifradas** con un **encryption scheme**, de modo que los datos de los items se guardan cifrados en la base de datos. Prioridad, tags o Max Attempts no cifran nada.',
  [S.sq, S.wq]);
q('3.5', 'multi', 2, 'best-practice',
  'Which TWO fields of a work queue item should NOT contain sensitive personal data, because they are shown in Control Room and used for filtering? Choose two.',
  ['The item Key', 'The item Tags', 'The Data collection of an encrypted queue', 'The internal item ID (GUID)', 'The Priority number'],
  [0, 1],
  'La **Key** y los **Tags** se muestran en Control Room y sirven para buscar y filtrar, así que no deben contener datos sensibles (DNI, IBAN…). Usa un identificador neutro como Key. Los datos sensibles van en la colección de datos de una cola **cifrada**.',
  [S.wq, S.sq]);
q('3.5', 'single', 2, 'best-practice',
  'A developer stores an API secret in an environment variable so that all processes can read it. What is the problem and the recommended alternative?',
  ['Environment variables are not designed as a secure secrets store; store the secret in Credential Manager with restricted access.', 'There is no problem as long as the variable is of type Password.', 'Environment variables are deleted at every restart; use a session variable.', 'Environment variables cannot be read by processes; use a code stage.'],
  [0],
  'Las variables de entorno son **configuración compartida**, visible para quien administra el sistema; no son un almacén de secretos. El sitio correcto es **Credential Manager**: cifrado y con acceso restringido por proceso, recurso y rol.',
  [S.cm, S.exp]);
q('3.5', 'single', 2, 'documented-fact',
  'An action stage receives a credit card number. Which stage option prevents the value from appearing in the session log while keeping the stage itself logged?',
  ['Don\u2019t log parameters on this stage', 'Errors Only', 'Hide from other pages', 'Run Mode: Exclusive'],
  [0],
  '**Don\u2019t log parameters on this stage** registra la ejecución del stage pero sin los valores de sus parámetros. Con Errors Only los parámetros se registrarían si el stage falla. Las otras opciones no tienen que ver con el log.',
  [S.logbp]);
q('3.5', 'single', 3, 'best-practice',
  'During solution design for a process that handles medical records, which combination best protects sensitive data end to end?',
  ['Encrypted work queue, sensitive values only in item data (not in key, tags or exception detail), credentials in Credential Manager with restricted access, and parameters of sensitive stages not logged.', 'Logging Enabled everywhere for audit, with data in item keys for easy searching.', 'Store everything in environment variables of type Password.', 'Run the process only in Exclusive run mode.'],
  [0],
  'La protección combina **diseño** (qué se guarda y dónde) e **implementación**: cola cifrada, datos sensibles solo en los datos del item, credenciales en Credential Manager y nada de datos sensibles en logs, claves, tags ni detalles de excepción. El run mode no tiene relación con la protección de datos.',
  [S.sq, S.cm, S.logbp]);
q('3.5', 'single', 2, 'best-practice',
  'A process throws a Business Exception with the detail "Customer 12345678Z – IBAN ES12... rejected". What is the problem?',
  ['Exception details are stored in logs and shown in Control Room/MI, so they must not include sensitive personal data; use a neutral reference instead.', 'Exception details longer than 20 characters are truncated.', 'Business exceptions cannot contain numbers.', 'There is no problem; exception details are always encrypted.'],
  [0],
  'El **detalle de la excepción** aparece en logs, en Control Room y en los informes. No debe llevar datos personales: usa referencias neutras (p. ej. el ID del caso) y deja los datos sensibles en el item cifrado.',
  [S.wq, S.logbp]);
q('3.5', 'single', 2, 'best-practice',
  'Which approach correctly masks all but the last 4 digits of a card number before writing it to a report, using Blue Prism expressions?',
  ['"************" & Right([Card Number], 4)', 'Left([Card Number], 4) & "************"', 'Mid([Card Number], 4, 4)', 'Replace([Card Number], "*", 4)'],
  [0],
  '`Right([Card Number], 4)` devuelve los 4 últimos caracteres, y se concatenan con `&` detrás de asteriscos. Left mostraría los primeros dígitos, Mid devuelve un fragmento intermedio sin enmascarar, y Replace no funciona así.',
  [{ title: 'Calculations and decisions (BP 7.0)', url: 'https://bpdocs.blueprism.com/bp-7-0/en-us/helpCalculationsAndDecisions.htm' }]);
q('3.5', 'multi', 2, 'documented-fact',
  'Which TWO measures restrict WHO can use or see sensitive information in Blue Prism? Choose two.',
  ['Role-based permissions for users (for example who can view Control Room queues or System Manager).', 'Access rights on credentials (processes, resources, roles).', 'Setting a lower priority on queue items.', 'Using Global Send Keys.', 'Increasing the Wait stage timeout.'],
  [0, 1],
  'Los **permisos por roles** controlan qué usuarios ven o hacen cada cosa, y los **derechos de acceso de las credenciales** limitan qué procesos, recursos y roles pueden usarlas. Las demás opciones no tienen relación con el control de acceso.',
  [S.cd, S.cm]);

const out = {
  cluster: 'credentials-security',
  title_es: 'Login Agent, Credential Manager y datos sensibles',
  objectives: ['2.3', '2.4', '3.5'],
  summary: [
    { objective: '2.3', title_es: 'Login Agent', sources: [S.la7, S.la67],
      key_points_es: ['Servicio de Windows: el runtime está disponible en la pantalla de login.', 'Credencial por equipo: "Windows Login: [MachineName]".', 'El formato del nombre lo define una variable de entorno.', 'Patrón: Login → trabajo → Logout.', 'Proceso Change Password para la caducidad de Windows.', 'La credencial necesita permisos de acceso, sin caducar ni estar marcada como no válida.'],
      body_md: `### Para qué sirve
Sin Login Agent, un runtime resource solo funciona si alguien ha iniciado sesión en Windows y el escritorio está desbloqueado. **Login Agent** se instala como **servicio de Windows** y mantiene el recurso disponible en la **pantalla de inicio de sesión**, de modo que un proceso de **Login** puede iniciar la sesión del robot sin intervención humana.

### Credenciales
- Los procesos por defecto de **Login** y **Change Password** buscan una credencial por equipo: **\`Windows Login: [MachineName]\`** (p. ej. \`Windows Login: ROBOT0001\`).
- El formato del nombre se define en una **variable de entorno**, así que puede adaptarse.
- La credencial debe permitir el acceso al proceso, al recurso y al rol, y no puede estar **caducada** ni **marcada como no válida**.

### Programación típica
1. **Login** (Login Agent inicia la sesión de Windows).
2. Procesos de trabajo.
3. **Logout** (el recurso vuelve a la pantalla de login y queda listo para el siguiente ciclo).

### Mantenimiento
- La caducidad de las contraseñas de Windows se gestiona con el proceso **Change Password**, que actualiza la credencial correspondiente.
- La configuración del servicio está en un fichero de configuración en la carpeta de instalación de Login Agent.` },
    { objective: '2.4', title_es: 'Credential Manager y caducidad de contraseñas', sources: [S.cm, S.cd, S.wac, S.lock],
      key_points_es: ['Campos: nombre, tipo, usuario, contraseña, propiedades adicionales, caducidad, no válida.', 'Acceso restringido por procesos, recursos y roles.', 'Caducada o no válida → no disponible para los procesos.', 'No hay aviso integrado de caducidad: usar un proceso programado.', 'Orden seguro: cambiar en la aplicación → confirmar → actualizar la credencial.', 'Varios robots: Environment Locking para que solo uno cambie la contraseña.', 'Los tipos de credencial de v7 cubren Web API: OAuth 2.0, Bearer Token…'],
      body_md: `### Qué guarda una credencial
| Elemento | Notas |
|---|---|
| Nombre / descripción | El proceso la busca por nombre |
| Tipo | En v7 hay tipos según la autenticación (General, Basic Auth, Bearer Token, OAuth 2.0…) |
| Usuario y contraseña | La contraseña se guarda cifrada |
| Propiedades adicionales | Pares nombre/valor (PIN, pregunta secreta…) |
| Expires | Fecha de caducidad opcional |
| Marked as invalid | Desactiva su uso sin borrarla |
| Acceso | Procesos, recursos y roles autorizados |

### Caducidad de contraseñas de aplicación (patrón)
1. Un proceso programado (o el inicio de cada ejecución) comprueba si la contraseña está a punto de caducar (fecha de Credential Manager o aviso de la aplicación).
2. **Environment Lock**: solo un digital worker hace el cambio.
3. Genera una contraseña que cumpla la política de la aplicación.
4. La cambia en la aplicación y **confirma** que funciona.
5. **Actualiza la credencial inmediatamente** mediante el business object de Credentials y la fecha de caducidad si procede.
6. Libera el lock. Si algo falla a mitad, **alerta** y, si hace falta, marca la credencial como no válida para evitar bloqueos de la cuenta.

### Recuerda
- No hay notificación integrada de caducidad.
- Nunca guardes contraseñas en data items con valor inicial, en variables de entorno, en logs ni en correos.` },
    { objective: '3.5', title_es: 'Protección de datos sensibles', sources: [S.sq, S.wq, S.logbp, S.cm, S.exp],
      key_points_es: ['Tipo de dato Password para secretos.', 'Colas cifradas con encryption scheme.', 'Nada sensible en Key, Tags ni detalle de excepción.', '"Don\u2019t log parameters" en los stages que manejan datos sensibles.', 'Secretos en Credential Manager, no en variables de entorno.', 'Enmascarar con expresiones: "****" & Right(x, 4).'],
      body_md: `### Capas de protección
| Capa | Medida |
|---|---|
| Almacenamiento de secretos | Credential Manager (cifrado y con acceso restringido) |
| Datos del caso | Work Queue **cifrada**; datos sensibles solo en la colección del item |
| Identificación del caso | Key y tags **neutros** (ID interno, no DNI/IBAN) |
| Logs | Logging mínimo en objetos y **Don\u2019t log parameters** en stages sensibles |
| Excepciones | Detalle sin datos personales |
| Interfaz | Tipo de dato **Password** |
| Usuarios | Permisos por roles y derechos de acceso de las credenciales |

### Diseño + implementación
- En el **diseño** (SDD) se decide qué datos sensibles hay, dónde se guardan y quién los ve.
- En la **implementación** se aplica: colas cifradas, logging, enmascarado, credenciales.
- Ejemplo de enmascarado: \`"************" & Right([Card Number], 4)\`.
- Para validar o enmascarar patrones complejos (emails, IBAN) se usan expresiones regulares con activos de DX o code stages (ver objetivo 2.7).` }
  ],
  flashcards: [
    { objective: '2.3', front: 'Login Agent', back: 'Servicio de Windows que permite iniciar la sesión del robot desde la pantalla de login para la ejecución desatendida.' },
    { objective: '2.3', front: 'Nombre de credencial por defecto para Login Agent', back: '`Windows Login: [MachineName]`' },
    { objective: '2.3', front: '¿Dónde se define el formato del nombre de la credencial de Login Agent?', back: 'En una **variable de entorno**.' },
    { objective: '2.3', front: 'Programación típica con Login Agent', back: 'Login → procesos de trabajo → Logout.' },
    { objective: '2.3', front: 'Caducidad de la contraseña de Windows del robot', back: 'Proceso por defecto **Change Password**, que actualiza la credencial.' },
    { objective: '2.4', front: 'Credencial caducada', back: 'Deja de estar disponible para los procesos.' },
    { objective: '2.4', front: 'Credencial marcada como no válida', back: 'No se puede usar hasta que vuelva a ser válida; evita bloqueos de la cuenta.' },
    { objective: '2.4', front: 'Restricciones de acceso de una credencial', back: 'Procesos, recursos y roles.' },
    { objective: '2.4', front: '¿Avisa Blue Prism antes de que caduque una credencial?', back: 'No; se usa un proceso programado que revise las fechas.' },
    { objective: '2.4', front: 'Orden seguro para cambiar una contraseña', back: 'Generar → cambiar en la aplicación → confirmar → actualizar la credencial.' },
    { objective: '2.4', front: 'Varios robots y una cuenta compartida que caduca', back: 'Environment Locking para que solo uno cambie la contraseña.' },
    { objective: '2.4', front: 'Propiedades adicionales de una credencial', back: 'Pares nombre/valor extra (PIN, pregunta secreta…).' },
    { objective: '3.5', front: 'Tipo de dato para contraseñas', back: '**Password** (se enmascara).' },
    { objective: '3.5', front: 'Proteger los datos de los items en la BD', back: 'Work Queue **cifrada** con encryption scheme.' },
    { objective: '3.5', front: 'Campos del item sin datos sensibles', back: '**Key** y **Tags** (visibles y filtrables en Control Room).' },
    { objective: '3.5', front: 'Secretos en variables de entorno', back: 'Mala práctica: usa Credential Manager.' },
    { objective: '3.5', front: 'Enmascarar los últimos 4 dígitos', back: '`"****" & Right([Num], 4)`' },
    { objective: '3.5', front: 'Datos sensibles en el detalle de excepción', back: 'Prohibido: aparece en logs y en la MI. Usa referencias neutras.' }
  ],
  questions: Q,
  labs: [
    { objective: '2.4', title_es: 'Proceso de rotación de contraseña con lock',
      steps_md: `1. Crea en Credential Manager una credencial de prueba \`App Test\` con caducidad dentro de 5 días.
2. En un proceso: **Acquire Lock** (\`Password Change - App Test\`) → lee la credencial → comprueba si caduca en menos de 7 días.
3. Genera una contraseña nueva (p. ej. con una calculation sencilla o un activo de DX) y simula el cambio en la "aplicación" con un decision que devuelva éxito.
4. Actualiza la credencial con el business object de **Credentials** y ajusta la fecha de caducidad.
5. **Release Lock** en todos los caminos, incluido el de excepción.
6. **Resultado esperado:** dos ejecuciones simultáneas desde dos recursos → solo una cambia la contraseña.` },
    { objective: '3.5', title_es: 'Auditoría de datos sensibles en un proceso existente',
      steps_md: `1. Elige un proceso real (o de pruebas) y lista los datos sensibles que maneja.
2. Comprueba: ¿la cola está cifrada? ¿qué hay en la **Key** y en los **Tags**? ¿qué stages registran parámetros sensibles?
3. Revisa los detalles de excepción que lanza: ¿incluyen datos personales?
4. Propón los cambios (Don\u2019t log parameters, key neutra, enmascarado con \`Right()\`, Credential Manager) en una tabla de riesgo → medida.` },
    { objective: '2.3', title_es: 'Diseño de una programación con Login Agent',
      steps_md: `1. Si tienes un entorno con Login Agent, localiza la credencial \`Windows Login: <tu equipo>\` y revisa sus permisos de acceso.
2. Diseña en el Scheduler una tarea con tres pasos: **Login** → tu proceso de trabajo → **Logout**, con el comportamiento en caso de fallo de cada paso.
3. Documenta qué ocurre si falla el Login (p. ej. contraseña caducada) y cómo lo detectarías (estado de la sesión, log).` }
  ],
  open_doubts: ['Redactado sin agentes. Se han evitado preguntas sobre nombres exactos de acciones del business object de Credentials y sobre los puertos de Login Agent, porque no se han podido confirmar en la documentación de v7.']
};
fs.writeFileSync(__dirname + '/drafts/credentials-security.json', JSON.stringify(out, null, 2));
console.log('ok', Q.length);
