# 0007. Sin pruebas de regresión visual por ahora

Fecha: 2026-12-04 · Estado: Pospuesto

## Contexto

Se evaluó usar Playwright para comparar capturas de pantalla en cada PR.

## Decisión

No usarlo por ahora. Lo cubren:

- Tokens obligatorios y Stylelint.
- Capturas tamaño iPhone, en claro y oscuro, en cada PR que toque la UI.
- La prueba del usuario en el iPhone con la vista previa del PR.
- Pruebas del dominio con Vitest.

## Alternativas

- **Capturas automáticas en el CI**: las fuentes se dibujan distinto en Windows y en el Linux del CI,
  lo que da fallos falsos salvo que se generen dentro de Docker. Además, cada cambio de diseño
  intencional obliga a regenerarlas.

## Cuándo revisarlo

Si la app crece a muchas pantallas o si un cambio rompe algo visual más de una vez sin que se note.
En ese caso, empezar con 1 o 2 pruebas de punta a punta del flujo crítico (abrir sesión → marcar
serie → se guarda), no con capturas de todo.
