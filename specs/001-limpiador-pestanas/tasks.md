# Tasks: Limpiador de pestañas

**Entrada**: Documentos de diseño de `/specs/001-limpiador-pestanas/`
**Prerrequisitos**: plan.md, spec.md, research.md, data-model.md, contracts/browser-extension-contract.md, quickstart.md

**Organización**: Las tareas siguen el orden de prioridades de las historias de usuario y conservan trazabilidad hasta los requisitos del contrato y la constitución.

## Phase 1: Setup (Configuración compartida)

**Propósito**: Inicializar la estructura de la extensión y las herramientas reproducibles.

- [X] T001 Crear la estructura de directorios de `extension/`, `extension/lib/`, `extension/review/`, `extension/options/`, `tests/unit/` y `tests/integration/` según el plan en `specs/001-limpiador-pestanas/plan.md`
- [X] T002 [P] Crear `package.json` con scripts para Vitest, lint y build compatibles con Windows PowerShell y documentados en `specs/001-limpiador-pestanas/quickstart.md`
- [X] T003 [P] Configurar Vitest y el entorno de pruebas con mocks de las APIs de Chrome/Edge en `vitest.config.js` y `tests/setup.js`
- [X] T004 [P] Crear `extension/manifest.json` como Manifest V3 sin popup, declarar `options_ui` para `extension/options/options.html` con `open_in_tab: true` y omitir permisos de alarmas, notificaciones, scripts, hosts externos o sincronización
- [X] T005 [P] Crear la estructura visual base en `extension/review/review.html`, `extension/review/review.css`, `extension/options/options.html` y `extension/options/options.css`

## Phase 2: Foundational (Infraestructura bloqueante)

**Propósito**: Implementar los módulos compartidos que todas las historias necesitan.

**CRÍTICO**: Ninguna historia de usuario puede comenzar hasta completar esta fase.

- [ ] T006 [P] Crear pruebas unitarias rojas para clasificación por umbral en horas y exclusión segura de actividad desconocida en `tests/unit/inactivity.test.js`
- [ ] T007 [P] Crear pruebas unitarias rojas para lectura, escritura y conservación del último período válido en `tests/unit/preferences.test.js`
- [X] T008 Implementar `extension/lib/inactivity.js` con clasificación basada exclusivamente en `lastAccessedMs`, umbral válido y estado de actividad desconocida
- [X] T009 Implementar `extension/lib/preferences.js` con el valor predeterminado de 720 horas, validación de 1 a 8760 horas ya normalizadas y uso exclusivo de `chrome.storage.local`
- [X] T010 Implementar `extension/lib/tabs.js` para consultar pestañas mediante `chrome.tabs.query({})`, mapear título, URL e ID y manejar metadatos/activación desconocidos
- [X] T011 [P] Crear mocks reutilizables de `chrome.tabs`, `chrome.storage.local`, `chrome.action`, `chrome.runtime` y eventos en `tests/mocks/chrome.js`
- [X] T012 Crear la configuración de lint y formato reproducible en `package.json` y, si es necesario, `eslint.config.js`

**Checkpoint**: Fundación lista; los módulos compartidos y sus pruebas base están disponibles.

## Phase 3: User Story 1 - Revisar pestañas inactivas (Priority: P1) ðŸŽ¯ MVP

**Goal**: Permitir abrir una revisión local en una pestaña nueva y mostrar únicamente pestañas con una última activación verificable que alcance el umbral.

**Independent Test**: Con pestañas antiguas, recientes y con actividad desconocida, el usuario puede abrir la revisión desde el ícono y ver solo las antiguas con título y URL, sin que se cierre ninguna pestaña ni se envíe ninguna notificación.

### Pruebas para la Historia de usuario 1

Las siguientes pruebas son automatizadas y usan mocks de las APIs; no sustituyen las pruebas manuales en los navegadores reales.

- [ ] T013 [P] [US1] Escribir pruebas unitarias rojas para umbral exacto, período menor, timestamps inválidos, marcadores de título/URL y refresco por actividad en `tests/unit/inactivity.test.js`
- [ ] T014 [P] [US1] Escribir pruebas de integración rojas con mocks para `chrome.action.onClicked` y la apertura de `chrome.runtime.getURL("review/review.html")` en pestaña nueva en `tests/integration/action.test.js`
- [ ] T015 [P] [US1] Escribir pruebas de integración rojas con mocks para consultar hasta 500 pestañas, respetar la privacidad local y omitir actividad desconocida en `tests/integration/review.test.js`
- [ ] T016 [P] [US1] Escribir pruebas de integración rojas con mocks para cierres externos y eventos `onActivated`/`onRemoved`; simular datos de restauración desconocidos sin considerar esto una prueba de reinicio real en `tests/integration/tab-events.test.js`

### Implementación para la Historia de usuario 1

- [X] T017 [US1] Implementar `extension/service-worker.js` para escuchar `chrome.action.onClicked` y crear una pestaña nueva con la URL de revisión sin popup
- [X] T018 [US1] Implementar el renderizado inicial y el estado vacío en `extension/review/review.js` y `extension/review/review.html`
- [X] T019 [US1] Implementar consultas en vivo y clasificación de pestañas con `lastAccessed` en `extension/lib/tabs.js` y `extension/review/review.js`
- [X] T020 [US1] Añadir a `extension/review/review.js` los estados explícitos para título, URL o actividad desconocida no disponibles sin inventar valores
- [X] T021 [US1] Actualizar la lista al cambiar actividad mediante `chrome.tabs.onActivated`, al cerrarse pestañas mediante `chrome.tabs.onRemoved` y al cambiar el período mediante almacenamiento
- [X] T022 [US1] Añadir estilos accesibles y responsivos para resultados, estado vacío y resultados desconocidos en `extension/review/review.css`
- [ ] T023 [US1] Probar manualmente en navegadores reales Chrome 121+ y Edge 121+ que el ícono abre la revisión en pestaña nueva y que al abrirla no se produce ningún cierre ni notificación; esta prueba es distinta de las pruebas automatizadas con mocks

**Resultados manuales reportados para Chrome y Edge**: La extensión se cargó desde `extension/` y se comprobó que la pantalla de revisión se abre en ambos navegadores. Con el período configurado en 1 hora, se mostraron pestañas inactivas verificables. «Conservar» quitó una pestaña de la lista sin cerrarla; «Seleccionar» la añadió a la selección sin cerrarla inmediatamente; «Cerrar seleccionadas» pidió confirmación y, al confirmar, cerró la pestaña seleccionada.

**Inspección estática de T023**: `extension/service-worker.js` escucha `chrome.action.onClicked` y llama a `chrome.tabs.create()` con la URL de revisión, por lo que la implementación abre la revisión en una pestaña nueva. La inspección de `extension/` no encontró implementación de notificaciones y el manifiesto no declara su permiso.

T023 permanece pendiente: no se registraron las versiones exactas de Chrome y Edge y aún falta completar cualquier criterio manual no cubierto por los resultados reportados, incluida la confirmación específica de que abrir la revisión no produce cierres ni notificaciones.

**Checkpoint**: La Historia de usuario 1 funciona de forma independiente como MVP sin acciones automáticas ni dependencia de contenido de página.

## Phase 4: User Story 2 - Ajustar el período de inactividad (Priority: P1)

**Goal**: Permitir guardar localmente un período válido de 1 hora a 8760 horas y aplicar inmediatamente cambios válidos.

**Independent Test**: Después de cambiar el período, guardar una preferencia válida actualiza la revisión y conserva el último valor válido ante entradas inválidas o fallos de almacenamiento.

### Pruebas para la Historia de usuario 2

- [ ] T024 [P] [US2] Escribir pruebas unitarias rojas para entradas en horas y días: conversión día×24, límites de 1–8760 horas y 1–365 días, valores vacío/no numérico/fraccionario/fuera de rango y fallos de escritura en `tests/unit/preferences.test.js`
- [ ] T025 [P] [US2] Escribir pruebas de integración rojas para persistencia de 720 horas predeterminadas y recuperación tras reinicio de la extensión en `tests/integration/preferences.test.js`
- [ ] T026 [P] [US2] Escribir pruebas de integración rojas para aplicar cambios del período ya abierto y conservar el valor válido si falla el almacenamiento en `tests/integration/preferences.test.js`

### Implementación para la Historia de usuario 2

- [X] T027 [US2] Implementar en `extension/options/options.js` la selección de horas o días, validar enteros de 1–8760 horas o 1–365 días, convertir días a horas antes de guardar y mostrar errores accionables
- [X] T028 [US2] Conectar `extension/options/options.js` con `extension/lib/preferences.js` para guardar exclusivamente `inactivityHours` como valor canónico y conservar el último valor válido ante fallos de lectura o escritura
- [X] T029 [US2] Aplicar el período guardado al abrir y actualizar la revisión y escuchar cambios locales sin sincronización externa en `extension/review/review.js`
- [X] T030 [US2] Añadir controles accesibles para ingresar horas o días, y mensajes para período predeterminado, guardado, entrada inválida, conversión y fallo de almacenamiento en `extension/options/options.html` y `extension/options/options.css`
- [ ] T031 [US2] Escribir primero una prueba de integración con mocks que compruebe que al seleccionar el enlace o botón de configuración desde la revisión se invoque `chrome.runtime.openOptionsPage()`; luego implementar ese acceso accesible, declarar `options_ui` en el manifiesto y verificar manualmente que la página también se abre desde el menú de la extensión en `tests/integration/options-navigation.test.js`, `extension/review/review.html`, `extension/review/review.js` y `extension/manifest.json`

**Checkpoint**: La Historia de usuario 2 permite configurar y conservar el período de forma independiente.

## Phase 5: User Story 3 - Decidir qué hacer con cada pestaña (Priority: P2)

**Goal**: Permitir conservar individualmente o seleccionar explícitamente pestañas y cerrar solo las seleccionadas tras una confirmación que indique el conteo.

**Independent Test**: Conservar una pestaña la elimina de la cola actual; cancelar conserva todas las seleccionadas; confirmar cierra únicamente los IDs exactos seleccionados que siguen vivos.

### Pruebas para la Historia de usuario 3

- [ ] T032 [P] [US3] Escribir pruebas unitarias rojas para selección única, selección múltiple, conservación y invalidación de selección obsoleta en `tests/unit/selection.test.js`
- [ ] T033 [P] [US3] Escribir pruebas de integración rojas para confirmación con conteo, cancelación y llamada exacta a `chrome.tabs.remove` en `tests/integration/close.test.js`
- [ ] T034 [P] [US3] Escribir pruebas de integración rojas para pestaña cerrada externamente y reconsulta antes de cerrar para evitar afectar otra pestaña en `tests/integration/close.test.js`

### Implementación para la Historia de usuario 3

- [X] T035 [US3] Implementar `extension/lib/selection.js` con estado transitorio de decisión, IDs exactos vivos y confirmación requerida para cierres
- [X] T036 [US3] Añadir acciones individuales de conservar y seleccionar en `extension/review/review.js`
- [X] T037 [US3] Añadir diálogo o confirmación accesible con conteo de pestañas seleccionadas y acciones confirmar/cancelar en `extension/review/review.html`, `extension/review/review.css` y `extension/review/review.js`
- [X] T038 [US3] Reconsultar los IDs exactos antes de `chrome.tabs.remove([tabIdA, tabIdB])` y omitir pestañas que ya no existen
- [X] T039 [US3] Invalidar selecciones tras cambio de actividad, cambio de umbral o evento de eliminación y refrescar la lista sin aplicar decisiones a pestañas distintas

**Checkpoint**: Las tres historias funcionan de forma independiente y los cierres están siempre bajo confirmación explícita.

## Phase 6: Polish & Cross-Cutting Concerns

**Propósito**: Completar compatibilidad, rendimiento, privacidad y validación reproducible.

**Pruebas automatizadas con mocks**: Validan lógica y contratos aislados; no prueban compatibilidad real ni restauración del navegador.

- [ ] T040 [P] Añadir pruebas unitarias para los límites 1 hora, 8760 horas, timestamps futuros, valores inválidos y 500 pestañas en `tests/unit/inactivity.test.js`
- [ ] T041 [P] Añadir pruebas de integración con mocks para ausencia de `chrome.alarms`, `chrome.notifications`, fetch externo y almacenamiento de actividad o metadatos de pestañas en `tests/integration/privacy.test.js`

**Pruebas manuales en navegadores reales**: Se ejecutan por separado de las pruebas automatizadas con mocks.

- [ ] T042 Medir manualmente y sin mocks en Chrome 121+ y Edge 121+ reales con 500 pestañas abiertas, desde el clic en el ícono hasta que los primeros resultados sean visibles: ejecutar al menos 20 intentos por navegador y exigir que el mínimo de resultados exitosos por navegador sea `ceil(0,95 × total de intentos realizados en ese navegador)`; por ejemplo, al menos 19 de 20 o 38 de 40 deben tardar menos de 3000 ms; documentar el protocolo en `specs/001-limpiador-pestanas/quickstart.md` y registrar navegador/versión, cantidad de pestañas y duración de cada intento en `specs/001-limpiador-pestanas/performance-results.md`
- [ ] T043 Verificar manualmente en Chrome 121+ y Microsoft Edge 121+ reales, con restauración de sesión habilitada y reiniciando cada navegador, que los timestamps verificables se usan y los desconocidos nunca se marcan inactivos; no sustituir esta prueba por mocks
- [ ] T044 Ejecutar los comandos documentados `npm test`, `npm run lint` y `npm run build` desde la raíz del repositorio
- [X] T045 Revisar `extension/manifest.json` y el código fuente para confirmar que solo existen los permisos `tabs` y `storage`, sin alarmas, notificaciones, scripts, hosts externos ni almacenamiento por pestaña
- [X] T046 Actualizar o verificar `specs/001-limpiador-pestanas/quickstart.md` para reflejar comandos, configuración en horas/días, conversión, compatibilidad y aceptación manual finales sin alterar decisiones acordadas
- [X] T047 Definir antes de reclutar participantes un protocolo para SC-002 y SC-005 con 20 participantes, tareas y datos de prueba estandarizados, instrucciones sin ayuda, cronometraje, reglas de éxito y formulario de registro en `specs/001-limpiador-pestanas/usability-test-protocol.md`; para SC-002 medir desde la instrucción hasta guardar un período admitido e identificar correctamente las pestañas que lo cumplen, con éxito individual si termina en menos de 60 segundos; para SC-005 medir éxito individual solo si identifica correctamente título y URL y completa una decisión sin ayuda; conservar los objetivos originales de al menos 90 % (18 de 20 en cada criterio)
- [ ] T048 Ejecutar el protocolo aprobado con 20 participantes, calcular por separado la proporción que cumple SC-002 y SC-005 sin inventar ni descartar resultados, y documentar datos anonimizados, tiempos, numeradores/denominadores y comparación con el umbral de 18/20 en `specs/001-limpiador-pestanas/usability-results.md`

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Sin dependencias; puede comenzar inmediatamente.
- **Phase 2 (Foundational)**: Depende de Phase 1 y bloquea todas las historias de usuario.
- **Phase 3 (US1)**: Depende de Phase 2 y constituye el MVP.
- **Phase 4 (US2)**: Depende de Phase 2; puede desarrollarse en paralelo con US1 después de la fundación.
- **Phase 5 (US3)**: Depende de Phase 2 y reutiliza los módulos de revisión de US1; puede desarrollarse después de US1 o en paralelo con integración coordinada.
- **Phase 6 (Polish)**: Depende de completar las tres historias de usuario.

### Dependencias de historias de usuario

- **US1 (P1)**: Sin dependencia de US2 o US3; requiere únicamente la fundación.
- **US2 (P1)**: Independiente de US1; integra el período con el módulo compartido de preferencia.
- **US3 (P2)**: Depende conceptualmente de que la revisión viva de US1 exista, pero conserva selección y cierre como unidades independientes.

### Dentro de cada historia

- Las pruebas se escriben y deben fallar antes de la implementación correspondiente.
- Los módulos puros preceden a los controladores de UI.
- Las integraciones de APIs preceden a la interacción final.
- Cada checkpoint debe validar la historia de forma independiente.

## Parallel Execution Examples

### Historia de usuario 1

```text
T013 tests/unit/inactivity.test.js
T014 tests/integration/action.test.js
T015 tests/integration/review.test.js
T016 tests/integration/tab-events.test.js
```

Después de esas pruebas rojas, pueden ejecutarse en paralelo los módulos independientes de inactividad y consulta, seguidos por el service worker y la revisión.

### Historia de usuario 2

```text
T024 tests/unit/preferences.test.js
T025 tests/integration/preferences.test.js
T026 tests/integration/preferences.test.js
```

Las opciones HTML/CSS y el módulo JavaScript pueden desarrollarse por separado una vez conocidas las pruebas de validación.

### Historia de usuario 3

```text
T032 tests/unit/selection.test.js
T033 tests/integration/close.test.js
T034 tests/integration/close.test.js
```

La selección transitoria puede implementarse en paralelo con el diálogo, siempre que ambos converjan en IDs exactos de pestañas.

## Implementation Strategy

### MVP primero

1. Completar Phase 1 y Phase 2.
2. Completar Phase 3 (US1).
3. Detenerse y validar US1 de forma independiente: revisión nueva, clasificación, estado vacío, restauración y ausencia de cierres/notificaciones.
4. Publicar o continuar solo si el MVP cumple.

### Entrega incremental

1. Completar fundación.
2. Añadir US1 y validar el listado local.
3. Añadir US2 y validar preferencias persistidas.
4. Añadir US3 y validar decisiones y confirmación.
5. Completar compatibilidad, privacidad y rendimiento en Polish.

## Notes

- Las tareas marcadas `[P]` afectan archivos distintos y no tienen dependencias pendientes dentro de su ejecución inmediata.
- Toda tarea de historia usa la etiqueta `[US1]`, `[US2]` o `[US3]`.
- Las tareas de setup, foundation y polish no llevan etiqueta de historia.
- `lastAccessed` representa solo la última activación en primer plano; no se rastrean clics ni interacción con páginas.
- No se permiten cierres automáticos, notificaciones, alarmas, servicios externos ni sincronización.

