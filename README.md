# Limpiador de pestañas

## Descripción

Limpiador de pestañas es un prototipo de extensión para Google Chrome y Microsoft Edge, desarrollado para facilitar la gestión de pestañas que permanecen abiertas sin utilizarse durante períodos prolongados.

El proyecto surge de una problemática cotidiana: la acumulación de pestañas inactivas en el navegador, que dificulta la organización y hace más compleja la administración de las páginas abiertas.

## Objetivo

Desarrollar una herramienta que permita identificar pestañas según su tiempo de inactividad y ofrecer al usuario una forma sencilla de revisar y seleccionar cuáles desea cerrar.

## Funcionalidades

- Identificación de pestañas inactivas.
- Configuración del período de inactividad, con un valor predeterminado de 30 días.
- Visualización de las pestañas identificadas.
- Selección manual de las pestañas que se desean cerrar.
- Confirmación antes de ejecutar el cierre.
- Configuración de preferencias del usuario.

**Importante:** La extensión no cierra pestañas automáticamente. El usuario mantiene el control y confirma qué pestañas desea cerrar.

## Tecnologías utilizadas

- JavaScript (ES2022).
- HTML y CSS.
- Chrome Extensions Manifest V3.
- Vitest para pruebas.
- Git y GitHub.

## Metodología y herramientas

El proyecto se desarrolló utilizando SD3 como metodología de trabajo, organizando el proceso en distintas etapas:

1. Constitution: definición de principios y criterios del proyecto.
2. Specify: definición de requisitos y comportamiento esperado.
3. Clarify: resolución de dudas y decisiones pendientes.
4. Plan: planificación de la solución técnica.
5. Tasks: descomposición del trabajo en tareas.
6. QA Analyze: análisis de calidad y revisión de requisitos.
7. Implement: implementación de la solución.

Se utilizó GitHub Copilot como asistente durante el proceso de desarrollo.

## Estructura del repositorio

- `extension/`: código fuente de la extensión.
- `scripts/`: scripts auxiliares.
- `specs/`: especificaciones, planificación y documentación.
- `tests/`: pruebas unitarias y de integración.
- `.sd3/`: configuración y recursos utilizados por SD3.

## Estado del proyecto

Prototipo desarrollado. El repositorio incluye el código fuente, la documentación del proceso y las pruebas.
