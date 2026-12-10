import {
  crearRegistro,
  type Autenticacion,
  type ConexionAsistente,
  type PlanSesion,
  type Sesion,
  type SesionesGuardadas,
  type SesionRepository,
} from '@irongrind/core';

/*
 * Datos en memoria para ver la app sin Firebase: `npm run dev:demo`.
 * Solo se carga en desarrollo; nada se guarda al recargar.
 */

const plan: PlanSesion = {
  fecha: '2026-01-15',
  titulo: 'Bisagra, jalón y carry',
  objetivo: 'Todo a RIR 3, nada al fallo.',
  duracionEstimadaMin: 50,
  calentamiento: ['5 min de bici suave', 'Movilidad de cadera y hombros'],
  ejercicios: [
    {
      id: 'a',
      bloque: 'A',
      nombre: 'Peso muerto rumano con mancuernas',
      patron: 'Bisagra de cadera',
      alternativa: 'Peso muerto rumano con barra',
      indicaciones: 'Rodillas apenas flexionadas, cadera atrás, espalda neutra.',
      medida: 'reps',
      unidad: 'lb',
      porMano: true,
      porLado: false,
      descansoSeg: 120,
      rirObjetivo: '3',
      tempo: '3 s bajando',
      cargaTexto: '40–50 lb por mano',
      series: [
        { aproximacion: true, peso: 20, cantidad: 8 },
        { aproximacion: false, peso: 40, cantidad: 10 },
        { aproximacion: false, peso: 45, cantidad: 10 },
      ],
    },
    {
      id: 'b',
      bloque: 'B',
      nombre: 'Farmer carry',
      indicaciones: '30 m caminando con una mancuerna en cada mano.',
      medida: 'metros',
      unidad: 'lb',
      porMano: true,
      porLado: false,
      descansoSeg: 60,
      series: [
        { aproximacion: false, peso: 50, cantidad: 30 },
        { aproximacion: false, peso: 50, cantidad: 30 },
      ],
    },
  ],
  cierre: ['Estiramiento de femoral y cadera'],
};

function sesionesDemo(): Sesion[] {
  const anterior = crearRegistro(plan);
  const hecha = anterior.ejercicios.a;
  if (hecha) hecha.series = hecha.series.map((s) => ({ ...s, hecha: true, rir: 3 }));
  return [
    { id: 'hoy', plan, registro: crearRegistro(plan) },
    {
      id: 'anterior',
      plan: { ...plan, fecha: '2026-01-08' },
      registro: { ...anterior, inicio: '2026-01-08T18:00:00Z', fin: '2026-01-08T19:00:00Z' },
    },
  ];
}

export const autenticacionDemo: Autenticacion = {
  observar(alCambiar) {
    alCambiar({ id: 'demo', nombre: 'Demo' });
    return () => undefined;
  },
  entrarConGoogle: () => Promise.resolve(),
  salir: () => Promise.resolve(),
};

export function crearRepositorioDemo(): SesionRepository {
  let guardadas: SesionesGuardadas = { sesiones: sesionesDemo(), ilegibles: [] };
  const observadores = new Set<(g: SesionesGuardadas) => void>();
  const publicar = (sesiones: Sesion[]) => {
    guardadas = { sesiones, ilegibles: [] };
    observadores.forEach((avisar) => {
      avisar(guardadas);
    });
  };
  return {
    crear(sesion) {
      const id = `demo-${String(guardadas.sesiones.length)}`;
      publicar([...guardadas.sesiones, { ...sesion, id }]);
      return { id, confirmada: Promise.resolve() };
    },
    guardarRegistro(id, registro) {
      publicar(guardadas.sesiones.map((s) => (s.id === id ? { ...s, registro } : s)));
      return Promise.resolve();
    },
    observar(alCambiar) {
      observadores.add(alCambiar);
      alCambiar(guardadas);
      return () => {
        observadores.delete(alCambiar);
      };
    },
  };
}

export const conexionDemo: ConexionAsistente = {
  direccion: 'https://irongrind-demo.firebaseapp.com/mcp',
  completar: () => Promise.reject(new Error('En la demo no hay servidor que conectar.')),
};
