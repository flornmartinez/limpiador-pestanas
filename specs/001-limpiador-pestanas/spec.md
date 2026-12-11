# Especificación de la función: Limpiador de pestañas

**Rama de la función**: `001-limpiador-pestanas`  
**Creada**: 2026-11-23  
**Estado**: Borrador  
**Entrada**: Solicitud del usuario: «Desarrollar una extensión de navegador llamada "Limpiador de pestañas" que identifique y permita revisar pestañas que no se han usado durante un período configurable, para ayudar a organizar el navegador. Debe permitir configurar el tiempo de inactividad, mostrar las pestañas inactivas con título y URL, dejar que el usuario decida qué hacer, no enviar nunca notificaciones automáticas ni cerrar pestañas automáticamente, preservar el control y la información del usuario, y admitir muchas pestañas abiertas sin interrumpir la navegación normal».

## Clarificaciones

### Sesión 2026-11-23

- P: Navegador objetivo → R: Chrome 121 o posterior y Microsoft Edge 121 o posterior para la versión inicial.

## Escenarios de usuario y pruebas

### Historia de usuario 1: Revisar pestañas inactivas (Prioridad: P1)

Como persona que mantiene muchas pestañas abiertas, quiero encontrar las que llevan tiempo sin usar y revisar su título y dirección para decidir si todavía las necesito.

**Por qué tiene esta prioridad**: La identificación y revisión de pestañas es el valor principal del producto y permite organizar el navegador sin tomar decisiones por la persona.

**Prueba independiente**: Con varias pestañas cuya última actividad sea anterior al umbral configurado y otras más recientes, abrir la revisión y comprobar que solo las primeras aparecen con su título y URL. Esto aporta valor aunque no se realice ninguna acción sobre ellas.

**Escenarios de aceptación**:

1. **Dado** un umbral configurado y pestañas con distintos tiempos desde su último uso, **cuando** la persona abre la revisión, **entonces** ve las pestañas que alcanzaron el umbral junto con el título y la URL de cada una.
2. **Dado** que una pestaña sigue dentro del período configurado, **cuando** se abre o actualiza la revisión, **entonces** esa pestaña no aparece como inactiva.
3. **Dado** que ninguna pestaña alcanzó el umbral, **cuando** la persona abre la revisión, **entonces** recibe una indicación clara de que no hay pestañas inactivas, sin una lista engañosa o vacía sin explicación.
4. **Dado** que existen pestañas que alcanzaron el umbral, **cuando** la persona no ha solicitado ninguna acción, **entonces** no recibe notificaciones automáticas y ninguna pestaña se cierra.
5. **Dado** que la persona abre la revisión, **cuando** se muestran sus pestañas y preferencias, **entonces** esa información permanece en el dispositivo y no se transmite a un servicio externo.
6. **Dado** que hay hasta 500 pestañas abiertas, **cuando** la persona abre la revisión, **entonces** puede acceder a los primeros resultados en 3 segundos o menos en al menos el 95 % de las pruebas y continuar navegando sin interrupción perceptible.
7. **Dado** que la persona hace clic en el ícono de la extensión, **cuando** se ejecuta la acción, **entonces** la pantalla de revisión se abre en una pestaña nueva del navegador.
8. **Dado** que el navegador restaura pestañas después de reiniciarse, **cuando** la persona abre la revisión, **entonces** se usa la última activación que el navegador pueda verificar y ninguna pestaña cuya actividad no se pueda verificar se clasifica como inactiva.

---

### Historia de usuario 2: Ajustar el período de inactividad (Prioridad: P1)

Como persona que organiza su navegador, quiero elegir cuánto tiempo debe pasar sin usar una pestaña antes de que aparezca en la revisión, para adaptar la herramienta a mis hábitos.

**Por qué tiene esta prioridad**: El período determina qué pestañas se consideran relevantes para la revisión y debe estar bajo el control de la persona.

**Prueba independiente**: Cambiar el período y comprobar que una misma pestaña solo se incluye cuando el tiempo transcurrido desde su último uso alcanza el nuevo valor.

**Escenarios de aceptación**:

1. **Dado** que la persona configura un período admitido, **cuando** guarda la preferencia, **entonces** la revisión usa ese período y lo conserva para la próxima vez.
2. **Dado** que la persona introduce un valor vacío, no numérico o fuera del intervalo admitido, **cuando** intenta guardarlo, **entonces** se informa del problema y se conserva la última configuración válida.
3. **Dado** que la persona nunca cambió el período, **cuando** abre la revisión, **entonces** se aplica el valor predeterminado documentado en los supuestos.
4. **Dado** que la persona guardó un período válido y dejó de usar la extensión, **cuando** vuelve a abrir la revisión, **entonces** el período guardado sigue aplicado.
5. **Dado** que la persona selecciona horas o días como unidad de entrada, **cuando** guarda un valor válido, **entonces** los días se convierten a horas antes de guardar y la revisión usa la duración equivalente.

---

### Historia de usuario 3: Decidir qué hacer con cada pestaña (Prioridad: P2)

Como persona que revisa las pestañas encontradas, quiero conservarlas o cerrar las que elija, de forma individual o en una selección explícita, para organizarme sin perder el control.

**Por qué tiene esta prioridad**: La revisión debe conducir a decisiones voluntarias y no a cambios automáticos en el navegador.

**Prueba independiente**: Revisar varias pestañas, conservar una y solicitar el cierre explícito de otra; comprobar que solo la elegida para cerrar se cierra tras confirmar la acción.

**Escenarios de aceptación**:

1. **Dado** que la persona revisa una pestaña inactiva, **cuando** decide conservarla, **entonces** permanece abierta y deja de estar pendiente de esa decisión en la revisión actual.
2. **Dado** que la persona selecciona una o más pestañas y solicita cerrarlas, **cuando** confirma la acción indicando el número de pestañas afectadas, **entonces** se cierran únicamente las seleccionadas.
3. **Dado** que la persona cancela la confirmación de cierre, **cuando** vuelve a la revisión, **entonces** las pestañas seleccionadas siguen abiertas.
4. **Dado** que una pestaña se cerró por otra acción antes de completar la revisión, **cuando** la lista se actualiza, **entonces** no se ofrece una acción que afecte a otra pestaña por error.

### Casos límite

- Si no hay pestañas inactivas, la revisión muestra un estado vacío explicativo.
- Si el navegador no proporciona un título legible, se muestra una indicación comprensible y se conserva la URL disponible; si la URL tampoco está disponible, se informa que no está disponible en vez de inventar un valor.
- La inactividad se mide desde la última vez que la persona seleccionó la pestaña y la puso en primer plano; no se detectan clics ni interacciones dentro del contenido de la página.
- Si una pestaña cambia de actividad durante la revisión, la lista se actualiza para evitar presentarla como inactiva conforme al umbral vigente.
- Si no se puede verificar la última activación, la pestaña no se clasifica como inactiva.
- Si se modifica el umbral mientras la lista está abierta, la lista refleja el valor guardado más reciente.
- Si una pestaña se cierra o deja de estar disponible externamente, la revisión no aplica la decisión pendiente a una pestaña distinta.
- Con muchas pestañas, la persona puede acceder a la revisión y seguir usando normalmente el navegador.
- Un fallo al guardar el período no reemplaza silenciosamente la última configuración válida.

## Requisitos

### Requisitos funcionales

- **FR-001**: El producto DEBE permitir configurar un período de inactividad como número entero de horas (de 1 a 8760) o días (de 1 a 365), inclusive. Si se seleccionan días, el producto DEBE convertir el valor a horas multiplicándolo por 24 antes de guardar la preferencia.
- **FR-002**: El producto DEBE considerar inactiva una pestaña abierta cuando el tiempo desde la última vez que la persona la seleccionó y la puso en primer plano sea igual o superior al período configurado. No se deben detectar clics ni interacciones dentro del contenido de la página.
- **FR-003**: El producto DEBE mostrar, para cada pestaña inactiva disponible, su título y URL completos, o indicar claramente si alguno no está disponible.
- **FR-004**: El producto DEBE excluir de la lista las pestañas cuyo período desde la última activación sea menor al umbral y actualizar la lista cuando cambie la actividad o la configuración. Si la última activación no se puede verificar, la pestaña NO DEBE clasificarse como inactiva.
- **FR-005**: El producto DEBE permitir que la persona decida explícitamente conservar o cerrar una pestaña inactiva, individualmente o mediante una selección explícita.
- **FR-006**: Antes de cerrar pestañas seleccionadas, el producto DEBE pedir confirmación y comunicar cuántas pestañas se cerrarán; cancelar la confirmación DEBE dejarlas abiertas.
- **FR-007**: El producto NO DEBE cerrar pestañas automáticamente, incluso al alcanzar el umbral, cambiar la configuración, abrir la revisión o dejar de usar la extensión.
- **FR-008**: El producto NO DEBE enviar notificaciones automáticas sobre pestañas inactivas.
- **FR-009**: El producto DEBE conservar la configuración válida entre sesiones de revisión y aplicar un valor predeterminado de 30 días cuando la persona aún no haya configurado uno.
- **FR-010**: El producto DEBE mantener la información de pestañas y preferencias en el dispositivo y NO DEBE transmitirla a servicios externos.
- **FR-011**: El producto DEBE manejar cambios o cierres externos de pestañas sin aplicar una acción pendiente a una pestaña diferente.
- **FR-012**: El producto DEBE permitir revisar hasta 500 pestañas abiertas sin impedir la navegación normal ni ocultar la disponibilidad de la revisión.
- **FR-013**: El producto DEBE mostrar un estado comprensible cuando no haya pestañas inactivas disponibles, no se pueda obtener información de una pestaña o no se pueda verificar su última activación.
- **FR-014**: El producto DEBE abrir la pantalla de revisión en una pestaña nueva cuando la persona haga clic en el ícono de la extensión.

### Entidades clave

- **Pestaña abierta**: Elemento del navegador considerado para la revisión; tiene título y URL disponibles, además del momento de su último uso activo.
- **Período de inactividad**: Preferencia de duración que determina cuándo una pestaña puede aparecer en la revisión; se guarda internamente como horas enteras, aunque la persona puede introducir horas o días.
- **Decisión de revisión**: Elección explícita de conservar o cerrar una pestaña o selección de pestañas.

## Cumplimiento de la constitución

- [x] El alcance y los criterios de éxito expresan el valor para las personas y son verificables.
- [x] Los escenarios independientes cubren los comportamientos solicitados y sus límites.
- [x] Los requisitos evitan imponer una arquitectura o dependencias no justificadas.
- [x] La privacidad y el control se especifican: datos locales, sin transmisiones, notificaciones automáticas ni cierres automáticos.
- [x] No se propone ningún cambio incompatible ni una migración.

## Criterios de éxito

### Resultados medibles

- **SC-001**: En pruebas con hasta 500 pestañas abiertas, la persona puede acceder a la revisión y ver los primeros resultados en 3 segundos o menos en al menos el 95 % de los intentos, sin una interrupción perceptible de la navegación normal.
- **SC-002**: Al menos el 90 % de las personas de prueba configura un período admitido y encuentra las pestañas que cumplen ese período en menos de 1 minuto, sin ayuda.
- **SC-003**: En todas las pruebas de aceptación, solo se cierran pestañas que la persona seleccionó y cuya acción de cierre confirmó; cancelar siempre deja abiertas las pestañas seleccionadas.
- **SC-004**: En todas las pruebas de aceptación, no se envían notificaciones automáticas ni se cierran pestañas por el mero transcurso del tiempo o por abrir o actualizar la revisión.
- **SC-005**: Al menos el 90 % de las personas de prueba identifica correctamente el título y la URL de las pestañas presentadas y completa una decisión de revisión sin ayuda.
- **SC-006**: Las pruebas de compatibilidad se completan correctamente en Chrome 121 o posterior y Microsoft Edge 121 o posterior, incluida la restauración de pestañas después de cerrar y volver a abrir cada navegador; la actividad no verificable nunca se clasifica como inactiva.

## Supuestos

- El público objetivo son personas que usan un navegador con muchas pestañas abiertas y quieren decidir manualmente cuáles conservar.
- Para esta versión, la persona puede introducir horas enteras (1–8760) o días enteros (1–365); los días se convierten a horas multiplicando por 24 antes de guardar. La unidad interna y de almacenamiento es siempre la hora; el valor predeterminado es 720 horas (30 días).
- La última actividad se define como la última vez que la persona seleccionó la pestaña y la puso en primer plano; no se detectan interacciones dentro de su contenido.
- La revisión se inicia voluntariamente haciendo clic en el ícono de la extensión, que la abre en una pestaña nueva. No hay sincronización entre dispositivos, cuentas, servicios externos ni avisos automáticos.
- La extensión se implementará inicialmente para Chrome 121 o posterior y Microsoft Edge 121 o posterior, basados en las interfaces de Chromium necesarias.
- Cerrar pestañas es la acción de organización prevista; requiere selección y confirmación explícitas. No se contempla cerrar, archivar o agruparlas automáticamente.
- La versión inicial se limita a pestañas abiertas del navegador en el dispositivo actual.
