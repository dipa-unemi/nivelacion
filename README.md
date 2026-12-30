# Dashboard del Curso de Nivelación - UNEMI

Tablero de resultados del curso de nivelación de la Universidad Estatal de Milagro,
periodos **1S 2026** (13.136 estudiantes en 38 carreras) y **2S 2026** (9.853 estudiantes en
44 carreras), en las cuatro facultades.

**Ver el dashboard:** https://dipa-unemi.github.io/nivelacion/

## Qué muestra

| Vista | Qué responde |
|---|---|
| Vista general | Aprobados, reprobados y matrículas sin examen final, la escala de valoración, el puntaje por componente y el resultado por facultad, modalidad y carrera |
| 1. Resultados por carrera | Aprobación, reprobación, matrículas sin examen y promedio de cada carrera, ordenadas de mayor a menor reprobación |
| 2. Resultados por asignatura | Los mismos indicadores para cada asignatura de la selección |
| 3. Escala de valoración | Matrículas en Excelente, Muy bueno, Bueno, Aprobado y Reprobado, con un mapa de calor por carrera |
| 4. Matrícula y asistencia | Resultado en primera y segunda matrícula, y según el porcentaje de asistencia |
| 5. Test y examen final | Puntaje de los cuatro test y del examen, tiempo empleado y resultado según los puntos previos |
| 6. Comparación 1S y 2S | Cambio entre periodos: marcador general, nivel de desempeño (escala art. 56), cambio por facultad, modalidad, carrera o asignatura con cinco indicadores, mapa de carreras, recorrido de los test, número de matrícula y tabla de valores |
| Metodología | Fuentes, criterios y definiciones |

## Cómo se usa

- **Periodo:** cambia todo el tablero entre 1S 2026 y 2S 2026.
- **Filtros superiores:** facultad, modalidad y carrera. La facultad y la modalidad acotan
  la lista de carreras.
- **Filtro cruzado:** al pulsar una facultad, una modalidad o una carrera en un gráfico o
  una tabla, todo el tablero pasa a esa selección.
- El ícono **i** de cada indicador explica qué mide.
- La dirección de la página guarda la vista y los filtros: se puede compartir un enlace
  a una selección concreta.

## Criterios

- La unidad de análisis es la **matrícula por asignatura**. El estudiante se cuenta por su
  inscripción en una carrera.
- El estado, las calificaciones, la asistencia y el número de matrícula salen del Sistema de
  Gestión Académica (**SGA**). El aula virtual (Moodle) aporta los intentos y el tiempo del
  examen final del 2S 2026. El 1S 2026 usa la misma base del informe
  No. ITI-DIPA-NVERAV-2026-004.
- En el 1S 2026 el SGA registra 100% de asistencia en casi todas las matrículas, por lo que
  ese dato no es comparable entre periodos.
- Se aprueba con **70 de 100 puntos** y **60% de asistencia** (art. 59 del Reglamento de
  Admisión y Nivelación de la UNEMI).

Los datos son agregados: el tablero no contiene información de personas (ni nombres ni
cédulas). Los resultados de grupos con menos de 5 estudiantes no se publican, ni las filas de
matrícula, asistencia y puntos en los test con algún resultado de 1 a 4 casos, con supresión
complementaria para que no puedan deducirse restando. Este umbral se aplica al generar
`data/niv-data.js`, no solo en la pantalla.
