# UX/UI del módulo Materiales TEACCH

Qué guías se han seguido, qué cambia cada una en la pantalla y cómo se ha
comprobado. La investigación sobre el método está en [teacch.md](teacch.md).

## Guías consultadas

- **W3C COGA**, *Making Content Usable for People with Cognitive and Learning
  Disabilities*: <https://www.w3.org/TR/coga-usable/design_guide.html>. Es la
  que más peso tiene, por el público de la web.
- **WCAG 2.2**:
  [tamaño de los controles](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html),
  [contraste de los controles](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) y
  [foco no tapado](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
- **Google, diseño de Gemini**: <https://design.google/library/gemini-ai-visual-design>.
  Es un artículo sobre ilustración y movimiento, no una guía para formularios.
  Se toma su idea de una experiencia que "forgives mistakes, anticipates
  confusion, and invites exploration".
- **Google, investigación de Material 3 Expressive**:
  <https://design.google/library/expressive-material-design-google-research>.
- **Android, disposición con panel de apoyo**:
  <https://developer.android.com/develop/adaptive-apps/guides/canonical-layouts>.

Las páginas de componentes de `m3.material.io` no se pudieron leer (solo
devuelven el título), así que no se citan como fuente.

**Lo que no se ha adoptado:** los degradados y las animaciones de Gemini y de
Material Expressive. La web evita a propósito el movimiento y los colores
intensos porque la usan niños y niñas con autismo.

## De la guía a la pantalla

| Guía | Antes | Ahora |
| --- | --- | --- |
| Dividir la tarea en pasos (COGA 4.6.4) | Un formulario largo, con las opciones antes que el contenido | Tres pasos numerados: tarjetas, diseño y hoja |
| Panel de apoyo junto al contenido; debajo en pantallas pequeñas (Android) | La vista previa se pedía con un botón y salía al final | La hoja real está siempre al lado y se actualiza sola |
| Destacar la acción principal (Expressive) | Tres botones al final de la página | "Descargar PDF" destacado en una barra siempre visible, "Guardar" en segundo plano |
| Perdonar errores (Gemini); dejar corregir (COGA) | Quitar una tarjeta era definitivo | "Deshacer" al quitar o sustituir, sin límite de tiempo |
| No perder el trabajo (COGA 4.5.9) | Al salir sin guardar se perdía todo | Borrador automático en el dispositivo, que se recupera al volver |
| Informar del estado de cada acción (COGA 4.5.10) | Un pictograma que no se descargaba faltaba en el PDF sin avisar | Se avisa de lo añadido, quitado, guardado, descargado y de lo que falta |
| Menos contenido a la vez (COGA 4.6.3) | Añadir una tarjeta: buscar, elegir, escribir y confirmar | Un toque en el pictograma; la palabra se rellena y se puede cambiar. Las ayudas van plegadas |
| Iconos junto a su texto y con un solo significado (COGA 4.2.7) | Emojis para los tipos de material | Dibujos de la hoja que se imprime; cada pictograma lleva su nombre |
| Símbolos claros y sin ambigüedad (COGA 4.2.7) | Emojis en los botones (papelera, cámara, lupa), distintos en cada dispositivo | Un único juego de iconos de línea (`src/components/Icon.tsx`); borrar es una ✕ roja |
| Bordes de los controles claros (COGA 4.2.5), contraste 3:1 (WCAG 1.4.11) | 1,76:1 | 4,65:1 sobre blanco y 4,23:1 sobre el fondo |
| No depender solo del color (WCAG 1.4.1) | La opción elegida solo cambiaba de color | Lleva también una marca ✓ |
| Evitar zonas con desplazamiento anidado (COGA 4.2.6) | Resultados en una caja con barra propia | Ocho resultados y "Ver más"; las hojas se pasan de una en una |

## Sistema de diseño

Los valores están en `.teacch`, en `frontend/src/index.css`: `--outline` (borde de
todo lo que se pulsa o se escribe), `--link` y la escala de espacios
`--space-1/2/3` (8, 16 y 24 px). `--border` queda solo para decoración. Si
convence, el siguiente paso sería aplicarlos al resto de módulos, que siguen con
el borde anterior.

## Comprobaciones

Con Chromium sobre la versión de producción y ARASAAC real, a 1280 y 390 px:

- Sin desplazamiento horizontal.
- Ningún botón, enlace u opción por debajo de 44 × 44 px (WCAG exige 24).
- Tabulando por la pantalla en el móvil, la barra inferior no tapa el foco.
- Sin errores en la consola; el PDF se descarga.
- Contraste calculado: texto tenue 6,21:1, botón principal 4,81:1.

**Falta por probar** con lector de pantalla, en tabletas reales y, sobre todo, con
docentes y familias. Son decisiones basadas en guías, no en pruebas con usuarios.

## Capturas

| Antes | Ahora |
| --- | --- |
| ![Editor anterior](teacch/img/antes-editor-agenda.png) | ![Editor nuevo](teacch/img/pantalla-editor-agenda.png) |

![Tipos de material](teacch/img/pantalla-materiales.png)
![Sistema de trabajo](teacch/img/pantalla-editor-sistema-trabajo.png)

| Móvil: tarjetas | Móvil: hoja |
| --- | --- |
| ![](teacch/img/pantalla-movil-secuencia.png) | ![](teacch/img/pantalla-movil-hoja.png) |
