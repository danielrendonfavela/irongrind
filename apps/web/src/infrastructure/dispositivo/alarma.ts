import type { Alarma } from '@irongrind/core';

/** Tres tonos cortos, el último más agudo, y vibración donde exista (iOS no la tiene). */
export function crearAlarma(): Alarma {
  let audio: AudioContext | null = null;

  function tono(contexto: AudioContext, retraso: number, frecuencia: number) {
    const oscilador = contexto.createOscillator();
    const volumen = contexto.createGain();
    const inicio = contexto.currentTime + retraso;
    oscilador.frequency.value = frecuencia;
    volumen.gain.setValueAtTime(0.0001, inicio);
    volumen.gain.exponentialRampToValueAtTime(0.3, inicio + 0.02);
    volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.2);
    oscilador.connect(volumen).connect(contexto.destination);
    oscilador.start(inicio);
    oscilador.stop(inicio + 0.22);
  }

  return {
    preparar() {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') void audio.resume();
    },
    sonar() {
      if (audio) {
        tono(audio, 0, 880);
        tono(audio, 0.25, 880);
        tono(audio, 0.5, 1175);
      }
      if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
    },
  };
}
