/** JSON con las claves ordenadas: la base de datos no conserva el orden en que se escribieron. */
export function canonico(valor: unknown): string {
  return JSON.stringify(valor, (_clave, v: unknown) =>
    v !== null && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)))
      : v,
  );
}
