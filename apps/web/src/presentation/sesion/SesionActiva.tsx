import {
  alternarPaso,
  alternarSerieHecha,
  calcularEstadisticas,
  descansoTras,
  empezar,
  nombreEnUso,
  obtenerRegistroEjercicio,
  ultimaVez,
  type Alarma,
  type EjercicioPlan,
  type Lista,
  type Pantalla,
  type Preferencias,
  type Sesion,
  type SesionRepository,
} from '@irongrind/core';
import { TarjetaDescanso } from '../descanso/TarjetaDescanso';
import { useDescanso } from '../descanso/useDescanso';
import { TarjetaEjercicio } from '../ejercicio/TarjetaEjercicio';
import ui from '../ui/controles.module.css';
import { Cierre } from './Cierre';
import { Encabezado } from './Encabezado';
import { ListaPasos } from './ListaPasos';
import styles from './Sesion.module.css';
import { textoGuardado } from './textoGuardado';
import { usePantalla } from './usePantalla';
import { useRegistro } from './useRegistro';
import { useUnidades } from './useUnidades';

export interface DispositivoServicios {
  alarma: Alarma;
  pantalla: Pantalla;
  preferencias: Preferencias;
}

interface Props {
  sesion: Sesion;
  sesiones: Sesion[];
  repositorio: SesionRepository;
  dispositivo: DispositivoServicios;
}

/** Estado y acciones de la sesión abierta. */
function useSesionActiva({ sesion, repositorio, dispositivo }: Omit<Props, 'sesiones'>) {
  const { registro, cambiar, guardado } = useRegistro(sesion, repositorio);
  const descanso = useDescanso(dispositivo.alarma);
  const pantalla = usePantalla(dispositivo.pantalla);

  function comenzar() {
    cambiar((r) => empezar(r, new Date()));
    void pantalla.encender();
  }

  function marcar(ejercicio: EjercicioPlan, indice: number) {
    dispositivo.alarma.preparar();
    const siguiente = alternarSerieHecha(registro, ejercicio.id, indice, new Date());
    cambiar(() => siguiente);
    if (!obtenerRegistroEjercicio(siguiente, ejercicio.id).series[indice]?.hecha) return;
    if (!registro.inicio) void pantalla.encender();
    const toca = descansoTras({ ...sesion, registro: siguiente }, ejercicio.id);
    if (toca) descanso.empezar(toca);
    else descanso.parar();
  }

  const alternar = (lista: Lista) => (indice: number) => {
    cambiar((r) => alternarPaso(r, lista, indice));
  };

  return { registro, cambiar, guardado, descanso, pantalla, comenzar, marcar, alternar };
}

export function SesionActiva(props: Props) {
  const { sesion } = props;
  const s = useSesionActiva(props);
  const estadisticas = calcularEstadisticas({ ...sesion, registro: s.registro }, 'lb');
  const { plan } = sesion;

  return (
    <div className={styles.sesion}>
      <Encabezado
        sesion={sesion}
        registro={s.registro}
        estadisticas={estadisticas}
        pantallaEncendida={s.pantalla.encendida}
        alEmpezar={s.comenzar}
        alAlternarPantalla={() => {
          if (s.pantalla.encendida) s.pantalla.apagar();
          else void s.pantalla.encender();
        }}
      />
      <ListaPasos
        titulo="Calentamiento"
        pasos={plan.calentamiento}
        hechos={s.registro.calentamiento}
        alAlternar={s.alternar('calentamiento')}
      />
      <Ejercicios {...props} activa={s} />
      <ListaPasos
        titulo="Para cerrar"
        pasos={plan.cierre}
        hechos={s.registro.cierre}
        alAlternar={s.alternar('cierre')}
      />
      <Cierre
        registro={s.registro}
        estadisticas={estadisticas}
        cambiar={s.cambiar}
        alTerminar={s.descanso.parar}
      />
      <p className={ui.tenue} role="status">
        {textoGuardado(s.guardado)}
      </p>
      <TarjetaDescanso descanso={s.descanso} />
    </div>
  );
}

function Ejercicios({
  sesion,
  sesiones,
  dispositivo,
  activa,
}: Props & { activa: ReturnType<typeof useSesionActiva> }) {
  const unidades = useUnidades(dispositivo.preferencias);
  return sesion.plan.ejercicios.map((ejercicio) => {
    const registro = obtenerRegistroEjercicio(activa.registro, ejercicio.id);
    return (
      <TarjetaEjercicio
        key={ejercicio.id}
        ejercicio={ejercicio}
        registro={registro}
        unidad={unidades.unidadDe(ejercicio)}
        ultima={ultimaVez(sesiones, sesion, nombreEnUso(ejercicio, registro))}
        cambiar={activa.cambiar}
        alElegirUnidad={(unidad) => {
          unidades.elegir(ejercicio, unidad);
        }}
        alMarcar={(indice) => {
          activa.marcar(ejercicio, indice);
        }}
      />
    );
  });
}
