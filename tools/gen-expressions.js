// Generates drafts/expressions-code.json
const fs = require('fs');
const S = {
  cd: { title: 'Calculations and decisions (BP 7.0)', url: 'https://bpdocs.blueprism.com/bp-7-0/en-us/helpCalculationsAndDecisions.htm' },
  calc: { title: 'Calculation stage (BP 7.1)', url: 'https://bpdocs.blueprism.com/bp-7-1/en-us/frmStagePropertiesCalculation.htm' },
  mcalc: { title: 'Multiple Calculation stage', url: 'https://bpdocs.blueprism.com/bp-6-10/en-us/frmStagePropertiesMultipleCalculation.htm' },
  code: { title: 'Code stage (BP 7.0)', url: 'https://bpdocs.blueprism.com/bp-7-0/en-us/frmStagePropertiesCode.htm' },
  cdg: { title: 'Code Stages Developer Guide (PDF)', url: 'https://community.blueprism.com/hfgie69872/attachments/hfgie69872/getting-started/1185/1/Code%20Stages%20Developer%20Guide.pdf' },
  rx: { title: 'Wildcards and regular expressions (BP 7.3)', url: 'https://documentation.blueprism.com/bp-7-3/en-us/helpWildcardsAndRegex.htm' },
  imp: { title: 'Import a release', url: 'https://documentation.blueprism.com/bp-7-6/en-us/relman-import-release.html' },
  rm: { title: 'Release manager', url: 'https://documentation.blueprism.com/bp-7-6/en-us/relman.html' },
  dx: { title: 'Blue Prism Digital Exchange', url: 'https://digitalexchange.blueprism.com/' },
  net: { title: '.NET regular expression language – quick reference (Microsoft)', url: 'https://learn.microsoft.com/dotnet/standard/base-types/regular-expression-language-quick-reference' }
};
let n = 0; const Q = [];
function q(type, difficulty, basis, question, options, answer, explanation_es, sources) {
  Q.push({ id: 'EC-' + String(++n).padStart(3, '0'), objective: '2.7', type, difficulty, basis, question, options, answer, explanation_es, sources });
}

// Expressions
q('single', 1, 'documented-fact', 'Which operator concatenates two Text values in a Blue Prism expression?',
  ['&', '+', '||', 'CONCAT'], [0],
  'En las expresiones de Blue Prism se concatena con **`&`**, por ejemplo `"Hola " & [Nombre]`. `+` es la suma numérica; `||` y CONCAT no son operadores de Blue Prism.', [S.cd]);
q('single', 2, 'documented-fact', 'What does the expression Mid("Blue Prism", 6, 5) return?',
  ['"Prism"', '"e Pri"', '" Pris"', '"Blue "'], [0],
  '`Mid(texto, inicio, longitud)` usa posiciones que empiezan en **1**. La posición 6 es la "P" (B=1, l=2, u=3, e=4, espacio=5, P=6), y 5 caracteres dan **"Prism"**.', [S.cd]);
q('single', 2, 'documented-fact', 'What does InStr("INV-2024-0099", "-") return?',
  ['4', '3', '9', 'True'], [0],
  '`InStr(texto, buscado)` devuelve la **posición (empezando en 1)** de la primera coincidencia, o 0 si no la encuentra. El primer "-" está en la posición 4.', [S.cd]);
q('single', 2, 'documented-fact', 'A Text data item [Ref] contains "ORD-55821". Which expression returns "55821" regardless of the length of the number after the dash?',
  ['Mid([Ref], InStr([Ref], "-") + 1, Len([Ref]) - InStr([Ref], "-"))', 'Left([Ref], 5)', 'Right([Ref], InStr([Ref], "-"))', 'Mid([Ref], InStr([Ref], "-"), 5)'],
  [0],
  'Se empieza un carácter después del guion (`InStr + 1`) y se toman `Len - InStr` caracteres, es decir, todo lo que queda. Left toma el principio; `Right([Ref], 4)` (InStr=4) devolvería "5821"; y el último Mid incluye el guion y una longitud fija.', [S.cd]);
q('single', 1, 'documented-fact', 'Which Blue Prism data type does a Decision stage expression have to evaluate to?',
  ['Flag', 'Number', 'Text "Yes"/"No"', 'Collection'], [0],
  'Un **Decision** evalúa una expresión que devuelve **Flag** (True/False) y sigue la rama Yes o No según el resultado.', [S.cd]);
q('single', 2, 'documented-fact', 'How do you reference the field "Amount" of the current row of a collection named "Invoices" in an expression?',
  ['[Invoices.Amount]', '[Invoices]["Amount"]', 'Invoices.Amount()', '[Amount@Invoices]'], [0],
  'La sintaxis es **`[Colección.Campo]`**, que hace referencia al campo de la **fila actual** (por ejemplo dentro de un Loop).', [S.cd]);
q('single', 2, 'documented-fact', 'Which expression returns the current date formatted as year-month-day, for example 2026-12-20?',
  ['FormatDate(Today(), "yyyy-MM-dd")', 'FormatDate(Today(), "YYYY-mm-DD")', 'ToDate("yyyy-MM-dd")', 'Today("yyyy-MM-dd")'],
  [0],
  '`FormatDate(fecha, formato)` usa cadenas de formato de .NET, en las que **MM** es el mes y **mm** los minutos; por eso "yyyy-MM-dd". Today() no recibe parámetros y ToDate convierte texto en fecha.', [S.cd, S.net]);
q('single', 2, 'documented-fact', 'A process needs a stage that sets several data items at once (for example resetting counters and flags at the start of each case). Which stage is designed for this?',
  ['Multiple Calculation stage', 'Code stage', 'Note stage', 'Choice stage'], [0],
  'El **Multiple Calculation** evalúa varias expresiones y guarda cada resultado en su data item en un solo stage. Un Code stage sería excesivo, y Note y Choice no asignan valores.', [S.mcalc]);
q('multi', 2, 'documented-fact', 'Which TWO functions help validate input before converting it? Choose two.',
  ['IsNumber()', 'IsDate()', 'NewLine()', 'Upper()', 'Now()'], [0, 1],
  '**IsNumber()** e **IsDate()** comprueban si un texto se puede convertir a número o fecha antes de usar ToNumber()/ToDate(), y evitan excepciones de conversión. NewLine, Upper y Now no validan nada.', [S.cd]);
q('single', 3, 'best-practice', 'A date read from an application as Text ("03/04/2026") is converted with ToDate() and is interpreted as 4 March instead of 3 April on some runtime resources. What is the most likely cause?',
  ['Different regional (locale) settings between machines affect how ambiguous date text is parsed.', 'ToDate() always uses the US format.', 'The data item is of type Flag.', 'The Calculation stage has logging disabled.'],
  [0],
  'La conversión de textos de fecha ambiguos depende de la **configuración regional** de la máquina. Por eso conviene descomponer la fecha (Mid/Left/Right) y construirla con MakeDate(), o usar un formato inequívoco (yyyy-MM-dd).', [S.cd]);

// RegEx
q('single', 2, 'documented-fact', 'Where can regular expressions be used natively in Blue Prism without a code stage or external asset?',
  ['As a match type for element attributes in Application Modeller.', 'Inside Decision stage expressions with a built-in Regex() function.', 'In the Tag Filter of Get Next Item.', 'In environment variable names.'],
  [0],
  'Application Modeller permite el tipo de coincidencia **Regex** (además de Wildcard) en los atributos de los elementos. En las expresiones de Calculation/Decision no hay una función Regex integrada: para eso se usan activos de DX o code stages.', [S.rx, S.cd]);
q('single', 2, 'best-practice', 'A process must extract all invoice numbers matching a pattern from a long paragraph of text. Which approach is recommended?',
  ['Use a regular expression through a pre-built DX utility object or a code stage in a business object.', 'Use dozens of nested Mid/InStr calculations.', 'Use Global Send Keys to search the text.', 'Use a Decision stage with Like().'],
  [0],
  'Extraer valores por patrón es el caso de uso típico de **RegEx**. En Blue Prism se hace con un **activo de DX** (utilidades de texto) o con un **code stage** que use `System.Text.RegularExpressions`. Encadenar Mid/InStr es frágil, y las otras opciones no existen o no sirven.', [S.dx, S.code]);
q('single', 2, 'documented-fact', 'Which .NET regular expression matches a Spanish DNI made of exactly 8 digits followed by one uppercase letter, as a whole string?',
  ['^\\d{8}[A-Z]$', '\\d+[A-Z]*', '^[0-9]{8}$', '^\\w{9}$'],
  [0],
  '`^` y `$` anclan al inicio y al final, `\\d{8}` son exactamente 8 dígitos y `[A-Z]` una letra mayúscula. `\\d+[A-Z]*` acepta cualquier longitud y la letra es opcional; `^[0-9]{8}$` no admite la letra; `\\w{9}` acepta cualquier carácter alfanumérico.', [S.net]);
q('single', 3, 'documented-fact', 'Which .NET regex extracts only the number in "Invoice No: 48213 issued", without including the label?',
  ['(?<=Invoice No: )\\d+', 'Invoice No: \\d+', '\\d+(?=Invoice No: )', '[Invoice No: ]\\d+'],
  [0],
  '`(?<=...)` es un **lookbehind**: exige que delante esté "Invoice No: " pero no lo incluye en la coincidencia, así que solo se obtiene `48213`. La segunda opción incluye la etiqueta, la tercera busca la etiqueta *después* del número, y `[...]` es una clase de caracteres, no un literal.', [S.net]);
q('single', 2, 'documented-fact', 'In .NET regex, what does the pattern \\d{4}-\\d{2}-\\d{2} match?',
  ['Text such as 2026-12-20', 'Exactly the text "dddd-dd-dd"', 'Any 10 characters', 'Only valid calendar dates'],
  [0],
  '`\\d` es un dígito y `{n}` repite n veces: el patrón reconoce el **formato** AAAA-MM-DD. Ojo: valida el formato, **no** que la fecha exista (aceptaría 2026-99-99). Para eso hay que convertir y comprobar con IsDate().', [S.net]);
q('single', 2, 'best-practice', 'A regex replace is used to mask an e-mail before logging it, keeping only the domain. Which pattern/replacement pair is correct for "john.doe@corp.com" → "***@corp.com"?',
  ['Pattern ^[^@]+ replaced with ***', 'Pattern @.*$ replaced with ***', 'Pattern [a-z] replaced with *', 'Pattern ^.*$ replaced with ***@'],
  [0],
  '`^[^@]+` coincide con todo lo que hay desde el inicio hasta antes de la `@`, así que al sustituirlo queda `***@corp.com`. `@.*$` borraría el dominio; `[a-z]` reemplaza letra a letra (se ve la longitud y se mantienen puntos y dominio parcial); `^.*$` lo borra todo.', [S.net]);

// Code stages
q('single', 1, 'documented-fact', 'In which part of Blue Prism can a developer add a Code stage?',
  ['Only in business objects (Object Studio).', 'Only in processes (Process Studio).', 'In both processes and objects.', 'Only in the Initialise page of a process.'],
  [0],
  'Los **Code stages** solo están disponibles en **Object Studio**. El código queda encapsulado en objetos reutilizables y los procesos se limitan a la lógica de negocio.', [S.code, S.cdg]);
q('multi', 2, 'documented-fact', 'Which TWO languages can be selected for code stages in Blue Prism v7 business objects? Choose two.',
  ['Visual Basic', 'C#', 'Python', 'Java', 'PowerShell'],
  [0, 1],
  'Los code stages de Blue Prism usan **.NET**: se elige **Visual Basic** o **C#** en las opciones de código del objeto. Python, Java o PowerShell no son lenguajes de los code stages (podrían invocarse desde código .NET, pero no se seleccionan como lenguaje).', [S.code, S.cdg]);
q('single', 2, 'documented-fact', 'Where are external DLL references and namespace imports for code stages configured?',
  ['In the Code Options of the business object properties (Initialise page Information stage).', 'In each Code stage, on the Inputs tab.', 'In System Manager > Settings.', 'In the process Main Page.'],
  [0],
  'Las **referencias externas** (DLL), los **namespace imports** y el **lenguaje** se configuran a nivel de objeto, en **Code Options** de las propiedades del business object (stage de información de la página Initialise). Así se aplican a todos los code stages del objeto.', [S.cdg, S.code]);
q('single', 2, 'documented-fact', 'A developer declares a variable and a helper method in the Global Code of a business object. Which statement is correct?',
  ['Code stages in that object can use the variable and method; the global code cannot access the code stages\u2019 local variables.', 'Only the Initialise page can use them.', 'Processes can call the helper method directly.', 'Global Code is executed again before every code stage.'],
  [0],
  'Los miembros declarados en **Global Code** son accesibles desde cualquier code stage del objeto, pero **no al revés**: el global code no ve las variables locales de cada code stage. Los procesos solo llaman a acciones publicadas, no a métodos .NET.', [S.code]);
q('single', 2, 'documented-fact', 'Which .NET type does a Blue Prism Collection input map to inside a code stage?',
  ['DataTable', 'List<string>', 'Dictionary', 'Array of objects'],
  [0],
  'Una **Collection** se pasa al code stage como **DataTable**. Otras correspondencias habituales: Text → String, Number → Decimal, Flag → Boolean, Date/DateTime → DateTime.', [S.cdg]);
q('single', 2, 'documented-fact', 'A code stage throws a .NET exception. What happens in Blue Prism?',
  ['It surfaces as a Blue Prism exception on that stage, which can be handled with Recover stages like any other exception.', 'It is ignored and the outputs are left empty.', 'The runtime resource restarts.', 'It is converted automatically into a Business Exception.'],
  [0],
  'Una excepción .NET no capturada en el código aparece como **excepción de Blue Prism** en el code stage y sigue las reglas normales: se puede capturar con Recover o sube al llamante. No se ignora y no se convierte en Business Exception.', [S.code, S.cdg]);
q('single', 2, 'best-practice', 'When is a code stage the appropriate choice?',
  ['When the logic cannot be done reasonably with native stages or an existing DX asset (for example complex parsing or calling a .NET library).', 'Always, because code is faster than stages.', 'To implement business rules so business users cannot change them.', 'To replace all Wait stages.'],
  [0],
  'La recomendación es usar primero **stages nativos** y **activos de DX** probados, y recurrir a code stages para lógica compleja o integración con librerías .NET. Las reglas de negocio deben quedar visibles en el proceso, no ocultas en código.', [S.cdg]);

// DX
q('single', 1, 'documented-fact', 'In which file format are Digital Exchange VBOs typically downloaded and then imported into Blue Prism?',
  ['.bprelease (or .xml object files) imported through File > Import', '.zip deployed to the application server', '.dll registered in the GAC', '.json loaded by Control Room'],
  [0],
  'Los activos de DX se descargan normalmente como **.bprelease** (o .xml de objeto) y se importan con **File > Import**, igual que una release de Release Manager.', [S.imp, S.dx]);
q('multi', 2, 'best-practice', 'Before using a DX utility VBO in production, which TWO actions are recommended? Choose two.',
  ['Review and test it in a non-production environment like any other object.', 'Check its compatibility with your Blue Prism version and any external dependencies.', 'Copy its code into every process.', 'Disable exception handling in the processes that call it.', 'Grant it access to all credentials.'],
  [0, 1],
  'Un activo de DX es código como cualquier otro: hay que **revisarlo y probarlo** fuera de producción y comprobar su **compatibilidad** (versión de Blue Prism, DLL o dependencias). Copiar su código en los procesos rompe la reutilización, y las otras opciones son malas prácticas.', [S.dx, S.rm]);
q('single', 2, 'documented-fact', 'Which DX utility object family is typically used to filter, sort or merge collections without writing code?',
  ['Utility - Collection Manipulation', 'Utility - Environment', 'Utility - File Management', 'Login Agent'],
  [0],
  '**Utility - Collection Manipulation** agrupa acciones sobre colecciones (filtrar, ordenar, unir, añadir columnas…). Environment trabaja con el sistema y las ventanas, File Management con ficheros, y Login Agent es otro componente.', [S.dx]);

const out = {
  cluster: 'expressions-code',
  title_es: 'Expresiones, RegEx, Code stages y activos DX',
  objectives: ['2.7'],
  summary: [
    { objective: '2.7', title_es: 'Expresiones avanzadas', sources: [S.cd, S.calc, S.mcalc],
      key_points_es: ['Concatenar con &.', 'Mid/InStr empiezan en 1; InStr devuelve 0 si no encuentra.', 'Decision = expresión Flag.', '[Coleccion.Campo] = fila actual.', 'FormatDate usa formatos .NET (MM = mes, mm = minutos).', 'IsNumber/IsDate antes de convertir.', 'Fechas en texto: cuidado con la configuración regional.'],
      body_md: `### Sintaxis básica
- Data items entre corchetes: \`[Importe]\`; campo de colección: \`[Facturas.Importe]\` (fila actual).
- Texto entre comillas dobles; concatenación con **\`&\`**.
- Comparaciones: \`=\`, \`<>\`, \`<\`, \`>\`, \`<=\`, \`>=\`; lógicos AND / OR.
- **Decision** → expresión de tipo **Flag**.
- **Multiple Calculation** → varias asignaciones en un solo stage.

### Funciones de texto más preguntadas
| Función | Ejemplo | Resultado |
|---|---|---|
| \`Len(t)\` | \`Len("ABC")\` | 3 |
| \`Left(t, n)\` / \`Right(t, n)\` | \`Right("12345678", 4)\` | "5678" |
| \`Mid(t, inicio, long)\` (base 1) | \`Mid("Blue Prism", 6, 5)\` | "Prism" |
| \`InStr(t, buscado)\` | \`InStr("A-B", "-")\` | 2 (0 si no está) |
| \`Replace(t, viejo, nuevo)\` | \`Replace("a.b", ".", "")\` | "ab" |
| \`Trim\`, \`Upper\`, \`Lower\`, \`NewLine()\` | | |

### Fechas y conversiones
- \`Today()\`, \`Now()\`, \`AddDays()\`, \`AddMonths()\`, \`DateDiff()\`, \`MakeDate(día, mes, año)\`.
- \`FormatDate(Today(), "yyyy-MM-dd")\`: formato .NET (**MM** mes, **mm** minutos).
- \`ToNumber()\`, \`ToDate()\`: valida antes con \`IsNumber()\` / \`IsDate()\`.
- Los textos de fecha ambiguos dependen de la **configuración regional**. Usa MakeDate o un formato ISO.

### Técnica: extraer lo que hay tras un separador
\`Mid([Ref], InStr([Ref], "-") + 1, Len([Ref]) - InStr([Ref], "-"))\`` },
    { objective: '2.7', title_es: 'Expresiones regulares (RegEx)', sources: [S.rx, S.net, S.dx],
      key_points_es: ['Nativo: tipo de coincidencia Regex en Application Modeller.', 'En la lógica del proceso: activo de DX o code stage (.NET Regex).', '^ y $ anclan toda la cadena.', 'Lookbehind (?<=...) para extraer sin la etiqueta.', 'Un regex de formato no valida que la fecha exista.'],
      body_md: `### Dónde se usan en Blue Prism
- **Application Modeller**: los atributos admiten el tipo de coincidencia **Wildcard** o **Regex** para identificar elementos con valores variables.
- **Lógica de proceso** (extraer, validar, enmascarar): las expresiones no tienen una función Regex integrada. Se usa un **activo de DX** de utilidades de texto o un **code stage** con \`System.Text.RegularExpressions.Regex\`.

### Chuleta .NET
| Patrón | Significado |
|---|---|
| \`\\d\` / \`\\w\` / \`\\s\` | dígito / carácter de palabra / espacio |
| \`{n}\`, \`{n,m}\`, \`+\`, \`*\`, \`?\` | repeticiones |
| \`^\` \`$\` | inicio / fin |
| \`[A-Z]\`, \`[^@]\` | clase / clase negada |
| \`(?<=X)\` | lookbehind (precedido de X, sin incluirlo) |
| \`(?=X)\` | lookahead |
| \`(...)\` / \`(?<nombre>...)\` | grupo / grupo con nombre |

### Casos del examen
- **Extraer**: \`(?<=Invoice No: )\\d+\` → solo el número.
- **Validar formato**: DNI \`^\\d{8}[A-Z]$\`; fecha ISO \`^\\d{4}-\\d{2}-\\d{2}$\` (solo el formato; comprueba la fecha con IsDate).
- **Enmascarar**: sustituir \`^[^@]+\` por \`***\` → \`***@dominio.com\`.` },
    { objective: '2.7', title_es: 'Code stages y activos de Digital Exchange', sources: [S.code, S.cdg, S.dx, S.imp],
      key_points_es: ['Code stages solo en Object Studio.', 'Lenguajes: Visual Basic o C#.', 'Code Options del objeto: lenguaje, DLL, namespaces.', 'Global Code: miembros compartidos por los code stages del objeto.', 'Collection ↔ DataTable.', 'Las excepciones .NET se convierten en excepciones de Blue Prism.', 'DX: importar .bprelease y probar antes de producción.'],
      body_md: `### Code stages
- Solo en **business objects** (Object Studio).
- Pestañas: **Inputs**, **Outputs**, **Code**.
- Lenguaje, **referencias externas (DLL)** y **namespace imports** se configuran en **Code Options** del objeto (stage de información de la página Initialise).
- **Global Code**: variables y métodos compartidos por todos los code stages del objeto (no al revés).
- Correspondencia de tipos: Text→String, Number→Decimal, Flag→Boolean, Date/DateTime→DateTime, Collection→**DataTable**.
- Una excepción .NET no capturada se convierte en **excepción de Blue Prism** en ese stage (Recover/bubbling normales).
- Úsalos cuando los stages nativos o los activos de DX no sean razonables. No escondas reglas de negocio en código.

### Digital Exchange (DX)
- Repositorio de activos (VBOs de utilidades, conectores…) que se descargan normalmente como **.bprelease** y se importan con **File > Import**.
- Familias habituales: *Utility - Collection Manipulation*, *Utility - Strings*, *Utility - File Management*, *Utility - Environment*, *Utility - JSON*, *Utility - Date and Time Manipulation*, *Utility - HTTP*.
- Antes de usarlos: revisar, probar en un entorno no productivo, comprobar la compatibilidad de versión y las dependencias.` }
  ],
  flashcards: [
    { objective: '2.7', front: 'Operador de concatenación', back: '`&`' },
    { objective: '2.7', front: 'Mid("Blue Prism", 6, 5)', back: '"Prism" (posiciones desde 1).' },
    { objective: '2.7', front: 'InStr sin coincidencia', back: 'Devuelve 0.' },
    { objective: '2.7', front: 'Tipo de la expresión de un Decision', back: 'Flag.' },
    { objective: '2.7', front: 'Referencia a un campo de la fila actual', back: '`[Coleccion.Campo]`' },
    { objective: '2.7', front: 'FormatDate: mes vs minutos', back: '**MM** = mes, **mm** = minutos.' },
    { objective: '2.7', front: 'Validar antes de ToNumber/ToDate', back: '`IsNumber()` / `IsDate()`' },
    { objective: '2.7', front: 'Regex nativo en Blue Prism', back: 'Tipo de coincidencia Regex en los atributos de Application Modeller.' },
    { objective: '2.7', front: 'Regex en la lógica de un proceso', back: 'Activo de DX de utilidades de texto o code stage con .NET Regex.' },
    { objective: '2.7', front: 'Lookbehind', back: '`(?<=X)patrón`: exige X delante sin incluirlo en la coincidencia.' },
    { objective: '2.7', front: 'DNI con regex', back: '`^\\d{8}[A-Z]$`' },
    { objective: '2.7', front: 'Code stages: ¿dónde?', back: 'Solo en business objects (Object Studio).' },
    { objective: '2.7', front: 'Lenguajes de los code stages', back: 'Visual Basic y C#.' },
    { objective: '2.7', front: 'Code Options', back: 'Lenguaje, DLL externas y namespace imports del objeto.' },
    { objective: '2.7', front: 'Global Code', back: 'Miembros compartidos por todos los code stages del objeto.' },
    { objective: '2.7', front: 'Collection en un code stage', back: 'DataTable.' },
    { objective: '2.7', front: 'Formato de los activos de DX', back: '.bprelease, importado con File > Import.' },
    { objective: '2.7', front: 'Filtrar/ordenar colecciones sin código', back: 'Utility - Collection Manipulation.' }
  ],
  questions: Q,
  labs: [
    { objective: '2.7', title_es: 'Extraer y validar con expresiones nativas',
      steps_md: `1. Crea \`[Texto]\` = "Pedido ORD-55821 recibido el 03/04/2026".
2. Con Calculations, extrae el número de pedido usando \`InStr\`, \`Mid\` y \`Len\` (sin posiciones fijas).
3. Extrae la fecha y constrúyela con \`MakeDate(ToNumber(Mid(...)), ...)\` para evitar problemas de configuración regional.
4. Muestra la fecha con \`FormatDate(..., "yyyy-MM-dd")\`.
5. **Resultado esperado:** "55821" y "2026-04-03".` },
    { objective: '2.7', title_es: 'Business object de RegEx con un code stage',
      steps_md: `1. Crea un objeto "Utility - Regex Lab" y, en **Code Options**, añade el namespace \`System.Text.RegularExpressions\`.
2. Acción **Extract All**: inputs \`Text\` y \`Pattern\`; output \`Matches\` (Collection con un campo "Value"). Recorre \`Regex.Matches\` y rellena una DataTable.
3. Acción **Is Match**: devuelve un Flag con \`Regex.IsMatch\`.
4. Pruébalo con \`(?<=Invoice No: )\\d+\` y con \`^\\d{8}[A-Z]$\`.
5. Lanza a propósito un patrón inválido (p. ej. \`(\`) y comprueba que la excepción .NET llega como excepción de Blue Prism.` },
    { objective: '2.7', title_es: 'Importar y probar un activo de DX',
      steps_md: `1. Descarga desde Digital Exchange un activo de utilidades (p. ej. Collection Manipulation) compatible con tu versión.
2. Impórtalo con **File > Import** en un entorno de pruebas.
3. Úsalo para filtrar una colección y compara el resultado con el que obtendrías con un Loop + Decision.
4. Anota las dependencias y la versión en tu documentación de solución.` }
  ],
  open_doubts: ['Redactado sin agentes. Las preguntas de RegEx usan la sintaxis estándar de .NET (fuente: Microsoft). No se preguntan nombres exactos de acciones de los VBOs de DX, porque pueden cambiar entre versiones del activo.']
};
fs.writeFileSync(__dirname + '/drafts/expressions-code.json', JSON.stringify(out, null, 2));
console.log('ok', Q.length);
