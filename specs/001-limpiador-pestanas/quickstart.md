# Inicio rápido

## Cargar la extensión para desarrollo local

1. Use Chrome 121+ o Microsoft Edge 121+.
2. Abra `chrome://extensions` en Chrome o `edge://extensions` en Edge.
3. Active el modo de desarrollador.
4. Elija **Cargar descomprimida**.
5. Seleccione el directorio `extension/` del repositorio.
6. Haga clic en el ícono de la extensión; la revisión debe abrirse en una pestaña nueva.

## Verificar la revisión

1. Abra pestañas con diferentes edades de actividad.
2. Haga clic en el ícono y confirme que la revisión se abre en una pestaña nueva.
3. Compruebe que solo aparecen pestañas cuya última activación en primer plano alcance el umbral.
4. Las interacciones dentro del contenido de una página no modifican la inactividad.
5. Verifique título y URL, o los marcadores de información no disponible.
6. Conserve o seleccione pestañas sin que ocurra ningún cierre antes de confirmar.
7. Cancele un cierre y confirme que todas las pestañas permanecen abiertas.
8. Confirme un cierre y verifique que solo se eliminan los identificadores exactos seleccionados.

## Restauración de sesión y compatibilidad

- Repita la carga y la navegación desde el ícono en Chrome 121 y Microsoft Edge 121, y en las versiones estables actuales disponibles.
- En cada navegador, prepare pestañas conocidas, active la restauración de sesión, cierre el navegador y reinícielo.
- Use el `lastAccessed` verificable devuelto por el navegador después de restaurar.
- Una pestaña sin `lastAccessed` verificable no debe marcarse como inactiva.

## Configuración

- Abra la página de opciones.
- Seleccione horas o días e introduzca un entero: 1–8760 horas o 1–365 días.
- Al seleccionar días, la extensión convierte `días × 24` antes de guardar.
- El almacenamiento contiene exclusivamente `inactivityHours`.
- Guardar actualiza inmediatamente la revisión.
- Una entrada inválida conserva el período válido anterior.
- La instalación inicial usa 720 horas (30 días).
- Solo se persiste la preferencia de inactividad; no se persisten identificadores, URL ni actividad por pestaña.

## Comandos de prueba

Después de instalar las dependencias, ejecute desde la raíz:

```powershell
npm test
npm run lint
npm run build
```

No se necesita cuenta externa, servicio de red ni backend.

## Estado de validación

- Las pruebas automatizadas están preparadas, pero este entorno no dispone de Node.js/npm, por lo que los comandos permanecen pendientes.
- Las comprobaciones manuales en Chrome/Edge reales, restauración de sesión, rendimiento y estudios con participantes deben ejecutarse y registrarse fuera de este entorno automatizado.
