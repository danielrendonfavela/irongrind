# 0004. Tres ambientes y promoción por PR

Fecha: 2026-12-04 · Estado: Reemplazado por 0011

## Contexto

Se quiere poder probar cambios sin arriesgar el historial real de entrenamientos y llevar el proyecto
con prácticas profesionales.

## Decisión

- Tres proyectos de Firebase separados: `irongrind-dev`, `irongrind-uat` y `irongrind-prod`, cada uno con su base de
  datos.
- Ramas protegidas `develop`, `uat` y `prod`, cada una desplegada a su proyecto.
- Flujo: `feat/*` o `fix/*` → PR a `develop` → PR a `uat` → PR a `prod`. El merge siempre lo hace el
  usuario.
- La promoción entre ambientes se hace con PRs de rama completa.

Detalle operativo en el skill `git-flow`.

## Alternativas

- **Un solo proyecto de Firebase para los tres ambientes**, como CRM_Odontologo: las pruebas
  escribirían sobre los datos reales.
- **Promoción por cherry-pick**: permite subir cambios sueltos, pero las ramas divergen con el tiempo
  y cada promoción puede tener conflictos.

## Consecuencias

- Las pruebas nunca tocan los datos de `irongrind-prod`.
- Hay que crear y configurar tres proyectos de Firebase. Todos caben en el plan gratis.
- Un cambio en `develop` arrastra todo lo que hay ahí al promoverse. Por eso `develop` se mantiene
  siempre estable y los PRs son chicos.
