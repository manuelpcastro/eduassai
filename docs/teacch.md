# Materiales TEACCH: investigación y diseño

Este documento resume la información que se ha consultado para crear el módulo
**Materiales TEACCH** (`#/teacch`), qué decisiones se han tomado a partir de ella
y qué partes no tienen respaldo directo en las fuentes. Las decisiones de diseño
de la interfaz están en [teacch-ux.md](teacch-ux.md).

## Qué es TEACCH

TEACCH es un programa de la Universidad de Carolina del Norte (Division TEACCH),
creado en los años 70 por Eric Schopler y Gary Mesibov. Su parte más conocida es
la **enseñanza estructurada** (*Structured Teaching*): organizar el espacio, el
tiempo y las tareas con apoyos visuales, porque muchas personas con autismo
procesan mejor la información visual que las instrucciones habladas [1][2][6].

La enseñanza estructurada se representa como una pirámide en la que cada nivel
se apoya en el anterior [1][2]:

1. **Estructura física**: zonas del aula claramente delimitadas.
2. **Agendas (horarios visuales)**: dónde ir y cuándo.
3. **Sistemas de trabajo**: qué hacer al llegar a una zona.
4. **Rutinas y estrategias visuales**.
5. **Estructura visual de los materiales**: cómo hacer cada tarea.

## Qué dicen las fuentes de cada apoyo

### Agenda visual (horario)

Según el Indiana Resource Center for Autism (IRCA) [3], una agenda visual
"comunica la secuencia de las próximas actividades mediante objetos, fotos,
iconos, palabras o una combinación", y le dice al alumno **dónde** tiene que
estar y **cuándo**. Division TEACCH propone decidir cinco aspectos, siempre de
forma individual:

1. **Forma de representación**: objeto, foto, pictograma o palabra. Hay que
   elegir la que el alumno entienda *"en su peor día"* (con un sustituto, si el
   autobús llega tarde, etc.).
2. **Longitud y formato**: una sola actividad, unas pocas o el día entero;
   presentadas de una en una, **de izquierda a derecha** o **de arriba abajo**.
3. **Cómo se manipula**: llevar la tarjeta al lugar y emparejarla, meterla en un
   bolsillo, o tachar la actividad terminada.
4. **Dónde está**: se lleva al alumno, está en una zona de transición o es portátil.
5. **Cómo se inicia**: cuándo sabe el alumno que tiene que mirar la agenda.

ARASAAC [4] añade que la agenda debe estar **siempre visible**, que su
complejidad se adapta a la capacidad de abstracción de cada persona y propone
marcar la actividad actual (una flecha o un recuadro verde) y tachar las
terminadas. En el centro CEE Virgen del Castillo (Junta de Castilla y León) [6]
el horario de cada alumno se coloca **en vertical** y junto a una caja con los
pictogramas del día.

### Sistema de trabajo

Division TEACCH define el sistema de trabajo como una presentación organizada
de tareas y materiales que comunica visualmente **al menos cuatro informaciones**
(Schopler, Mesibov y Hearsey, 1995, citado en [3b]):

1. Qué tareas hay que hacer.
2. Cuántas.
3. Cómo sabe el alumno que ha terminado (por la estructura de la tarea, una
   **caja de terminado**, un temporizador u otra señal).
4. Qué hace después (la siguiente actividad de la agenda).

Formatos descritos [3b]:

- **De izquierda a derecha**: las tareas a la izquierda y la zona de
  "terminado" a la derecha.
- **De emparejamiento** (*matching*): una tira con símbolos (fotos, iconos,
  palabras, números, formas o colores) **pegada con velcro** en la mesa. El
  alumno quita el primer símbolo, lo empareja con la bandeja que tiene el mismo
  símbolo, hace la tarea y la deja en "terminado". Al final de la tira hay un
  símbolo de la agenda que indica la siguiente actividad.
- La idea de terminado también puede ser un **sobre o bolsillo de "terminado"**
  o tachar el paso.

En el CEE Virgen del Castillo [6] cada alumno tiene su material en un bloque y
lo va pasando a otro bloque señalado como **TRABAJO TERMINADO**.

### Estructura visual (secuencias de pasos)

La estructura visual tiene tres componentes [3c]: **instrucciones visuales**
(dónde empezar y en qué orden), **organización visual** (limitar y ordenar
el espacio y los materiales) y **claridad visual** (resaltar lo importante con
colores, números o señales). Un ejemplo de [3b] es una rutina de **lavarse las
manos** en el baño: cada paso es un icono que se pasa al bolsillo de
"terminado" al completarlo.

### Estructura física (señales de zonas)

La estructura física es la base de la pirámide [3d]: se crean límites físicos o
visuales para que el alumno sepa dónde empieza y acaba cada zona, con muebles,
cinta, alfombras, **etiquetas y códigos de color**. En el CEE Virgen del
Castillo [6] cada planta tiene su color y las señales de las aulas combinan
palabra escrita, pictograma y, a veces, foto.

### Evidencia

Hay que ser prudentes. Una revisión de 19 estudios (Kliemann, 2014, resumida
por ASHA [5]) concluye que, en conjunto, los componentes de TEACCH **no cumplen
los criterios de práctica basada en la evidencia** según el National Autism
Center y Reichow, con matices:

- **Agenda visual diaria**: considerada práctica basada en la evidencia (NAC, 2009).
- **Organización de la tarea**: práctica prometedora (Reichow et al.).
- **Estructura física**: necesita más investigación.
- **Sistemas de trabajo**: falta investigación para calificarlos.

Por eso el módulo presenta los materiales como apoyos que el profesional adapta
a cada alumno, no como un tratamiento.

## Cómo se ha traducido en el módulo

| Material | Base en las fuentes | Qué genera el PDF |
| --- | --- | --- |
| **Agenda visual** | Agenda: forma de representación, longitud, orientación y terminado [3][4][6] | Tarjetas numeradas de arriba abajo o de izquierda a derecha, casilla de TERMINADO opcional. Con "tarjetas recortables", un tablero con huecos numerados para velcro y una hoja de tarjetas para recortar. |
| **Primero / Después** | Agenda de longitud 2 (una forma corta de agenda) [3] | Tablero apaisado con dos recuadros, "Primero / Después" o "Ahora / Después". |
| **Sistema de trabajo** | Sistema de emparejamiento con tira de velcro, cuatro preguntas y caja de terminado [3b][6] | Hoja 1: tira de símbolos (números, colores o formas) con la actividad siguiente al final. Hoja 2: etiquetas grandes para las bandejas y la etiqueta TERMINADO. |
| **Secuencia de pasos** | Instrucciones visuales y ejemplo de lavarse las manos [3b][3c] | Pasos numerados, de izquierda a derecha por defecto, con casilla de TERMINADO. |
| **Señales de zonas** | Estructura física: etiquetas y color por zona [3d][6] | Carteles grandes (uno o dos por hoja) con pictograma, palabra y banda de color. |

Opciones comunes, porque las fuentes insisten en individualizar: tamaño del
pictograma, palabra encima, debajo o sin palabra, mayúsculas, y la
representación con **pictogramas de ARASAAC o fotos propias** (las fotos no
salen del dispositivo).

### Lo que las fuentes no especifican

No se han encontrado indicaciones concretas sobre **tamaños de pictograma**,
número máximo de tarjetas, **plastificado** ni **velcro** más allá de que la
tira de emparejamiento va "pegada con velcro" [3b]. Los valores por defecto del
módulo (3,5, 5 y 7 cm; A4; consejo de plastificar) son decisiones prácticas y se
pueden cambiar en cada material. Conviene revisarlos con logopedas o terapeutas
ocupacionales.

## Emojis y otros alfabetos en el PDF

La letra incluida en el PDF solo tiene caracteres de Europa occidental. Las
palabras con emojis o en otros alfabetos (ucraniano, polaco, árabe, chino…) las
dibuja el navegador y se colocan como imagen, para que se puedan usar materiales
en la lengua de cada familia. Los emojis tienen el aspecto propio de cada
dispositivo, y esas palabras no se pueden seleccionar como texto. Si una palabra
es muy larga, se reduce el tamaño de letra en lugar de cortarla.

![Agenda con emojis y varios alfabetos](teacch/img/otros-alfabetos.png)

## Pictogramas y licencia

Los pictogramas son de ARASAAC (Sergio Palao, Gobierno de Aragón) con licencia
**CC BY-NC-SA**: uso no comercial, citando autor, origen y licencia. Cada página
del PDF lleva esa atribución en el pie. Si algún día la web se usara con fines
comerciales habría que revisar la licencia.

Durante el desarrollo se comprobó que la **búsqueda por palabra de ARASAAC
puede devolver pictogramas que no corresponden** cuando no hay coincidencia
exacta (por ejemplo, "lavarse los dientes" devolvía un cepillo eléctrico y
"aclarar" una persona en la ducha). Por eso todos los pictogramas de los
ejemplos de la web están **elegidos y revisados a mano por su número**, y se ha
corregido también el ejemplo "Los dientes" del módulo Ahora y después.

![Pictogramas comprobados](teacch/img/verificacion-pictogramas.png)

## Ejemplos generados

Los PDF de [`teacch/ejemplos/`](teacch/ejemplos/) se han generado con el propio
módulo y los pictogramas reales de ARASAAC:

| Agenda | Agenda recortable | Primero / Después | Secuencia |
| --- | --- | --- | --- |
| ![](teacch/img/agenda-1.png) | ![](teacch/img/agenda-recortable-1.png) ![](teacch/img/agenda-recortable-2.png) | ![](teacch/img/primero-despues-1.png) | ![](teacch/img/secuencia-manos-1.png) |

| Sistema de trabajo (formas) | Sistema de trabajo (colores) | Señales de zonas |
| --- | --- | --- |
| ![](teacch/img/sistema-trabajo-formas-1.png) ![](teacch/img/sistema-trabajo-formas-2.png) | ![](teacch/img/sistema-trabajo-colores-1.png) ![](teacch/img/sistema-trabajo-colores-2.png) | ![](teacch/img/senales-zonas-1.png) ![](teacch/img/senales-zonas-2.png) |

## Fuentes

1. Kara Hume, *Structured Teaching Strategies: A Series* (índice de la serie).
   Indiana Resource Center for Autism, Indiana University.
   <https://iidc.indiana.edu/irca/articles/structured-teaching-strategies-a-series.html>
2. Kara Hume, *Structured Teaching Strategies for Students on the Autism
   Spectrum*. Reading Rockets (WETA), reproducido con permiso del IRCA.
   <https://www.readingrockets.org/topics/autism-spectrum-disorder/articles/structured-teaching-strategies-students-autism-spectrum>
3. Kara Hume, IRCA. Artículos en PDF de la serie:
   - [3] *Article 2: Visual Schedules in the School Setting*.
     <https://iidc.indiana.edu/doc/resources/structured-teaching-strategies-visual-schedules.pdf>
   - [3b] *Article 3: Work Systems in the School Setting*.
     <https://iidc.indiana.edu/doc/resources/structured-teaching-strategies-work-systems.pdf>
   - [3c] *Article 4: Visual Structure in the School Setting*.
     <https://iidc.indiana.edu/doc/resources/structured-teaching-strategies-visual-structure.pdf>
   - [3d] *Article 1: Physical Structure in the School Setting*.
     <https://iidc.indiana.edu/doc/resources/structured-teaching-strategies-physical-structure.pdf>
4. Almudena Vergara Cardona y ARASAAC, *Cómo elaborar una agenda visual con
   pictogramas*. Aula Abierta ARASAAC, CC BY-NC-SA.
   <https://aulaabierta.arasaac.org/en?p=67699>
5. ASHA Evidence Maps, resumen de Kliemann, K. (2014). *Journal of Special
   Education Apprenticeship*, 3(2), 1-17.
   <https://apps.asha.org/EvidenceMaps/Articles/ArticleSummary/33b523c2-cf9e-48e2-841d-bcac12cc18e4>
6. CEE Virgen del Castillo, *Metodología TEACCH, ¿sólo para autismo?*. Junta de
   Castilla y León, recursos educativos.
   <https://www.educa.jcyl.es/crol/es/recursos-educativos/metodo-teacch.ficheros/712070-M%C3%A9todo%20Teacch.pdf>
7. Términos de uso de ARASAAC Aula Abierta (licencia CC BY-NC-SA).
   <https://aulaabierta.arasaac.org/en/terms-of-use>

Consultados también, sin contenido utilizable en el momento de la consulta:
el artículo de UNIR sobre el método TEACCH (acceso denegado) y la entrada de
CATEDU sobre el método TEACCH (página retirada).
