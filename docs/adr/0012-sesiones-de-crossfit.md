# 0012. Sesiones de CrossFit en su propia colección, con un catálogo fijo de ejercicios

Fecha: 2026-12-10 · Estado: Aceptado. Complementa al 0008.

## Contexto

Además del gym hay que registrar los workouts del box. No se parecen: no hay un plan que se sigue
serie por serie, sino bloques con un formato (For time, AMRAP, EMOM…), un resultado y a veces
ejercicios escalados. Los anota la IA a partir de una foto, y después también el usuario a mano.

## Decisión

- Un documento por sesión en `users/{uid}/crossfit/{id}`, con su propio `schemaVersion`. Las
  sesiones de gym no cambian.
- Una sesión es una lista de bloques. No se separa plan y registro: se guarda lo prescrito y, solo
  en lo que se escaló, lo que se hizo.
- Todo el resultado es opcional.
- Un workout repetido se reconoce por bloque: formato, rondas, ejercicios y cantidades, más la
  duración en AMRAP y EMOM. El nombre, los pesos y el time cap no cuentan. Se calcula al leer; no se
  guarda.
- El catálogo de ejercicios es una constante en inglés dentro de `core`, no una colección. Un nombre
  fuera del catálogo se acepta.
- Los respaldos que toma la IA van en `users/{uid}/respaldosCrossfit`.

## Alternativas

- **Meterlas en `sesiones` con un campo `tipo`**: una app sin actualizar las mostraría como
  ilegibles y todo el código del gym tendría que distinguirlas.
- **Resultado y movimientos en texto libre**, como en el tracker anterior: no permite comparar
  intentos ni sacar récords.
- **Catálogo editable en Firestore**: nadie ha pedido editarlo y habría que sincronizarlo.

## Consecuencias

- Mostrar el calendario completo requiere leer dos colecciones.
- Agregar un ejercicio al catálogo requiere publicar una versión nueva.
- Los récords (#59) tendrán que juntar pesos de las dos colecciones. Las rutinas de gym nombran los
  ejercicios en español, así que habrá que decidir cómo emparejarlos.
