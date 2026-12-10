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

/** Un día solo de CrossFit y otro que además tiene rutina de gym. */
const WORKOUTS: SesionCrossfit[] = [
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
