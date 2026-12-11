import type {
  CrossfitGuardados,
  CrossfitRepository,
  Movimiento,
  SesionCrossfit,
} from '@irongrind/core';

const reps = (nombre: string, cantidad: number[], peso?: number[]): Movimiento => ({
  nombre,
  cantidad,
  medida: 'reps',
  unidadPeso: 'lb',
  ...(peso ? { peso } : {}),
});

/** Series de peso muerto repartidas en meses, para ver la gráfica de un récord. */
const PESO_MUERTO: SesionCrossfit[] = (
  [
    ['2025-08-12', 240, 5],
    ['2025-09-02', 250, 5],
    ['2025-09-25', 275, 3],
    ['2025-10-28', 265, 6],
    ['2025-11-23', 295, 6],
  ] as const
).map(([fecha, peso, cuantas]) => ({
  id: fecha,
  fecha,
  personas: 1,
  bloques: [
    {
      formato: 'fuerza',
      buyIn: [],
      ejercicios: [reps('Deadlift', [cuantas], [peso])],
      buyOut: [],
    },
  ],
}));

const ESTACIONES = {
  Lunge: {
    nombre: 'Kettlebell lunge',
    cantidad: [100],
    medida: 'ft',
    peso: [53],
    unidadPeso: 'lb',
  },
  Wall: { nombre: 'Wall walk', cantidad: [4], medida: 'reps', unidadPeso: 'lb' },
  Swing: {
    nombre: 'Kettlebell swing',
    cantidad: [28],
    medida: 'reps',
    peso: [53],
    unidadPeso: 'lb',
  },
} satisfies Record<string, Movimiento>;

/** Un día solo de CrossFit y otro que además tiene rutina de gym. */
const WORKOUTS: SesionCrossfit[] = [
  {
    id: 'chipper',
    fecha: '2026-01-13',
    nombre: 'Chipper de lunges',
    personas: 1,
    bloques: [
      {
        formato: 'for_time',
        timeCapSeg: 1320,
        buyIn: [],
        ejercicios: [
          'Lunge',
          'Wall',
          'Swing',
          'Wall',
          'Lunge',
          'Wall',
          'Swing',
          'Wall',
          'Lunge',
        ].map((paso) => ESTACIONES[paso as keyof typeof ESTACIONES]),
        buyOut: [],
        resultado: { pasadoDelCap: true },
      },
    ],
  },
  {
    id: 'rondas',
    fecha: '2026-01-14',
    nombre: '3 rondas: 800 m + máx. reps',
    personas: 1,
    bloques: [
      {
        formato: 'intervalos',
        rondas: 3,
        timeCapSeg: 360,
        descansoSeg: 120,
        descripcion: 'Al volver de correr, máximas reps en lo que quede del time cap.',
        buyIn: [],
        ejercicios: [
          { nombre: 'Run', cantidad: [800], medida: 'm', unidadPeso: 'lb' },
          { nombre: 'Snatch', medida: 'reps', unidadPeso: 'lb', peso: [115], ronda: 1 },
          { nombre: 'Clean and jerk', medida: 'reps', unidadPeso: 'lb', peso: [115], ronda: 2 },
          { nombre: 'Bar-facing burpee', medida: 'reps', unidadPeso: 'lb', ronda: 3 },
        ],
        buyOut: [],
        resultado: { repsPorRonda: [10, 11, 14] },
      },
    ],
  },
  {
    id: 'snatch',
    fecha: '2026-01-12',
    nombre: 'Power snatch + 9-7-5',
    personas: 1,
    duracionMin: 48,
    bloques: [
      {
        formato: 'emom',
        cadaSeg: 60,
        duracionSeg: 600,
        descansoDespuesSeg: 180,
        buyIn: [],
        ejercicios: [reps('Power snatch', [2], [65, 75, 85, 95, 105, 115, 115, 125, 125, 135])],
        buyOut: [],
        resultado: { mejorPeso: { peso: 135, unidad: 'lb', reps: 2 } },
      },
      {
        formato: 'for_time',
        esquema: [9, 7, 5],
        buyIn: [],
        ejercicios: [
          reps('Power snatch', [9, 7, 5], [115]),
          {
            ...reps('Burpee bar muscle-up', [9, 7, 5]),
            escalado: [reps('Burpee pull-up', [12, 10, 8])],
          },
        ],
        buyOut: [],
        resultado: { tiempoSeg: 600, aproximado: true },
      },
    ],
  },
  {
    id: 'reto',
    fecha: '2026-01-08',
    personas: 2,
    notas: 'Partido en 10 rondas de 5 pull-ups y 10 push-ups.',
    bloques: [
      {
        formato: 'for_time',
        timeCapSeg: 2100,
        buyIn: [{ nombre: 'Run', cantidad: [1], medida: 'mi', unidadPeso: 'lb' }],
        ejercicios: [
          {
            ...reps('Strict pull-up', [50]),
            escalado: [
              reps('Strict pull-up', [25]),
              { ...reps('Jumping pull-up', [25]), nota: 'Con caja' },
            ],
          },
          reps('Push-up', [100]),
        ],
        buyOut: [],
        resultado: { tiempoSeg: 2110, pasadoDelCap: true },
      },
    ],
  },
];

export function crearCrossfitDemo(): CrossfitRepository {
  let guardados: CrossfitGuardados = { workouts: [...WORKOUTS, ...PESO_MUERTO], ilegibles: [] };
  const observadores = new Set<(g: CrossfitGuardados) => void>();
  const publicar = (workouts: SesionCrossfit[]) => {
    guardados = { workouts, ilegibles: [] };
    observadores.forEach((avisar) => {
      avisar(guardados);
    });
  };
  return {
    crear(workout) {
      const id = `demo-${String(Date.now())}`;
      publicar([...guardados.workouts, { ...workout, id }]);
      return { id, confirmada: Promise.resolve() };
    },
    guardar(workout) {
      publicar(guardados.workouts.map((w) => (w.id === workout.id ? workout : w)));
      return Promise.resolve();
    },
    observar(alCambiar) {
      observadores.add(alCambiar);
      alCambiar(guardados);
      return () => {
        observadores.delete(alCambiar);
      };
    },
    borrar(id) {
      publicar(guardados.workouts.filter((w) => w.id !== id));
      return Promise.resolve();
    },
  };
}
