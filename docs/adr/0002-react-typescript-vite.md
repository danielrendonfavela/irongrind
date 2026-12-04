# 0002. React + TypeScript + Vite

Fecha: 2026-12-04 · Estado: Aceptado

## Contexto

La versión original es un solo HTML con JavaScript que reconstruye la página entera en cada cambio.
El usuario no tiene experiencia en front y mantiene otro proyecto (CRM_Odontologo) con React.

## Decisión

React para la interfaz, TypeScript en modo estricto en todo el repo y Vite para compilar y servir en
desarrollo. Vitest para pruebas.

## Alternativas

- **JavaScript sin framework**: más ligero, pero obliga a inventar a mano el manejo de estado y del
  DOM que React ya resuelve, y no comparte conocimiento con el otro proyecto.
- **Next.js**: aporta renderizado en servidor y rutas que una PWA personal detrás de login no
  necesita.

## Consecuencias

- El mismo stack que CRM_Odontologo: lo aprendido sirve en los dos.
- TypeScript estricto detecta en el editor y en el CI errores que en `Rack.html` solo aparecían al
  usarla.
- Se fija TypeScript en `~6.0` porque `typescript-eslint` todavía no soporta 6.1 ni 7.
