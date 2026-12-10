import {
  calcularEstadisticas,
  estadoDeSesion,
  nombreEnUso,
  obtenerRegistroEjercicio,
  type EjercicioPlan,
  type Estadisticas,
  type Sesion,
  type SesionRepository,
} from '@irongrind/core';
import { TarjetaDescanso } from '../descanso/TarjetaDescanso';
import type { ReactNode } from 'react';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { BarraLista, BarraPasos } from './Barras';
import { Cierre } from './Cierre';
import { Encabezado } from './Encabezado';
import { ListaPasos } from './ListaPasos';
import { PlanDelDia } from './PlanDelDia';
import { Regreso } from './Regreso';
import styles from './Sesion.module.css';
import { textoGuardado } from './textoGuardado';
import { useAltoDelPie } from './useAltoDelPie';
import { useRegresarConElDedo } from './useRegresarConElDedo';
import { useSesionActiva, type DispositivoServicios } from './useSesionActiva';
import { useVista } from './useVista';
import { VistaEjercicio } from './VistaEjercicio';

interface Props {
  /** Falso cuando se está en otra pestaña. */
  visible: boolean;
  sesion: Sesion;
  /** Con un día vacío o de CrossFit elegido, ocupa el lugar de la lista. */
  diaAparte: ReactNode;
  sesiones: Sesion[];
  repositorio: SesionRepository;
  dispositivo: DispositivoServicios;
  /** La tira de rutinas: solo se ve en la lista. */
  selector: ReactNode;
  /** El botón de agregar, al final de la lista. */
  agregar: ReactNode;
}

type Activa = ReturnType<typeof useSesionActiva>;
type Navegacion = ReturnType<typeof useVista>;

export function SesionActiva(props: Props) {
  const s = useSesionActiva(props);
  const nav = useVista(props.sesion.plan.ejercicios.map((e) => e.id));
  useRegresarConElDedo(props.visible && nav.vista.en !== 'lista', () => {
    nav.abrir({ en: 'lista' });
  });
  const { pantalla, pie } = useAltoDelPie();
  return (
    <div ref={pantalla} className={styles.pantallaSesion}>
      <div
        key={nav.clave}
        className={clases(styles.vista, nav.sentido ? styles[nav.sentido] : false)}
      >
        <Contenido {...props} activa={s} nav={nav} />
      </div>
      {/* En un día de CrossFit o vacío no hay nada de la sesión que se esté guardando. */}
      <p className={ui.tenue} role="status" hidden={Boolean(props.diaAparte)}>
        {textoGuardado(s.guardado)}
      </p>
      {/* Un solo pie para todas las vistas: así el descanso no se reinicia al navegar. */}
      <div ref={pie} className={styles.pie}>
        <TarjetaDescanso descanso={s.descanso} />
        <Barra {...props} activa={s} nav={nav} />
      </div>
    </div>
  );
}

type PropsVista = Props & { activa: Activa; nav: Navegacion };

/** El ejercicio abierto, si la vista es de uno y el plan todavía lo tiene. */
function ejercicioAbierto({ sesion, nav }: PropsVista) {
  const { vista } = nav;
  if (vista.en !== 'ejercicio') return undefined;
  return sesion.plan.ejercicios.find((e) => e.id === vista.id);
}

function Contenido(props: PropsVista) {
  const { sesion, activa, nav } = props;
  const actual = { ...sesion, registro: activa.registro };
  const estadisticas = calcularEstadisticas(actual, 'lb');
  const volver = () => {
    nav.abrir({ en: 'lista' });
  };
  const ejercicio = ejercicioAbierto(props);

  if (ejercicio) {
    return (
      <VistaEjercicio
        sesion={sesion}
        sesiones={props.sesiones}
        registro={activa.registro}
        ejercicio={ejercicio}
        preferencias={props.dispositivo.preferencias}
        cambiar={activa.cambiar}
        alMarcar={(indice) => {
          activa.marcar(ejercicio, indice);
        }}
        alVolver={volver}
        alReanudar={activa.reanudar}
      />
    );
  }
  if (nav.vista.en === 'calentamiento') {
    return (
      <>
        <Regreso alVolver={volver} />
        <ListaPasos
          titulo="Calentamiento"
          pasos={sesion.plan.calentamiento}
          hechos={activa.registro.calentamiento}
          alAlternar={activa.alternar('calentamiento')}
        />
      </>
    );
  }
  if (nav.vista.en === 'cierre') {
    return <VistaCierre {...props} estadisticas={estadisticas} alVolver={volver} />;
  }
  if (props.diaAparte) return props.diaAparte;
  return <VistaLista {...props} actual={actual} estadisticas={estadisticas} />;
}

function VistaLista(props: PropsVista & { actual: Sesion; estadisticas: Estadisticas }) {
  const { actual, nav } = props;
  return (
    <>
      {props.selector}
      <Encabezado sesion={actual} estadisticas={props.estadisticas} />
      <PlanDelDia sesion={actual} ultimoAbierto={nav.ultimoAbierto} alAbrir={nav.abrir} />
      {props.agregar}
    </>
  );
}

function VistaCierre(props: PropsVista & { estadisticas: Estadisticas; alVolver: () => void }) {
  const { activa } = props;
  return (
    <>
      <Regreso alVolver={props.alVolver} />
      <ListaPasos
        titulo="Para cerrar"
        pasos={props.sesion.plan.cierre}
        hechos={activa.registro.cierre}
        alAlternar={activa.alternar('cierre')}
      />
      <Cierre
        registro={activa.registro}
        estadisticas={props.estadisticas}
        cambiar={activa.cambiar}
        alTerminar={activa.descanso.parar}
      />
    </>
  );
}

function Barra(props: PropsVista) {
  const { sesion, activa, nav } = props;
  const { vista } = nav;
  const { ejercicios } = sesion.plan;
  const destino = (e: EjercicioPlan | undefined, texto: (e: EjercicioPlan) => string) =>
    e && {
      texto: texto(e),
      ir: () => {
        nav.abrir({ en: 'ejercicio', id: e.id });
      },
    };
  const largo = (e: EjercicioPlan) =>
    `${e.bloque} · ${nombreEnUso(e, obtenerRegistroEjercicio(activa.registro, e.id))}`;
  const cierre = {
    texto: 'Cierre',
    ir: () => {
      nav.abrir({ en: 'cierre' });
    },
  };

  const abierto = ejercicioAbierto(props);
  if (abierto) {
    const i = ejercicios.indexOf(abierto);
    return (
      <BarraPasos
        anterior={destino(ejercicios[i - 1], (e) => e.bloque)}
        siguiente={destino(ejercicios[i + 1], largo) ?? cierre}
      />
    );
  }
  if (vista.en === 'calentamiento') {
    return <BarraPasos siguiente={destino(ejercicios[0], largo) ?? cierre} />;
  }
  if (vista.en === 'cierre') return null;
  // En otro día solo queda el reloj de una sesión que siga corriendo.
  if (props.diaAparte && estadoDeSesion(activa.registro) !== 'en_curso') return null;
  return (
    <BarraLista
      registro={activa.registro}
      estadisticas={calcularEstadisticas({ ...sesion, registro: activa.registro }, 'lb')}
      alEmpezar={activa.comenzar}
      alPausar={activa.pausar}
      alReanudar={activa.reanudar}
    />
  );
}
