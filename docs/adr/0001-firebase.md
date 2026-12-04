# 0001. Firebase como plataforma de datos, login y hosting

Fecha: 2026-12-04 · Estado: Aceptado

## Contexto

IronGrind nació como Rack, un artefacto de claude.ai con su base de datos. Para tenerlo como app propia en el
iPhone hace falta base de datos con sincronización, login y hosting con HTTPS, gratis para un solo
usuario.

## Decisión

Firebase: Firestore para los datos, Firebase Auth con Google para el login y Firebase Hosting para la
app.

## Alternativas

- **Supabase**: Postgres gratis con login. Descartado porque el plan gratis pausa el proyecto tras
  unos 7 días sin actividad, y una semana sin gym dejaría la app sin cargar.
- **Solo en el iPhone (IndexedDB)**: sin servidor. Descartado porque iOS puede borrar los datos de
  Safari y no hay respaldo ni sincronización.

## Consecuencias

- El plan gratis (Spark) alcanza para los pasos 1 a 6 sin tarjeta.
- Dependemos de Google. Clean architecture (0003) deja Firestore detrás de un repositorio, así que
  cambiar de proveedor solo toca la infraestructura.
- La API de Firestore se parece a la que usaba el artefacto (`onSnapshot`, `update`), lo que facilita
  la migración.
