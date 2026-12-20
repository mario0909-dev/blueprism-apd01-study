# Estado y tareas pendientes

Contenido publicado (7 bloques, 19 objetivos del Handbook v4):
- Hechos por agentes con investigación de la documentación: object-dev (64), work-queues (59), apis (53).
- Redactados sin agentes por limitación de tokens: exceptions-logging (32), credentials-security (26), expressions-code (26), solution-design (26).

Pendiente:
1. Verificación independiente de todas las preguntas contra la documentación oficial (sobre todo los 4 bloques redactados sin agentes).
2. Ampliar los bloques cortos (~25-30 preguntas) a ~45-60 y subir la proporción de preguntas de respuesta múltiple.
3. Revisar el curso de Udemy (solo cobertura de temas, sin copiar preguntas); requiere conectar Claude in Chrome.
4. Probar la app en el móvil (instalación PWA) e iPhone.

Herramientas: `tools/validate.js` valida los JSON (`node tools/validate.js data/*.json`), `tools/SPEC.md` es la especificación del contenido y `tools/gen-*.js` son los generadores de los bloques redactados a mano.
