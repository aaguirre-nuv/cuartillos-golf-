// Música del vídeo de presentación de la app, generada por código.
//
// Síntesis propia: no usa ninguna grabación, muestra ni instrumento de terceros, así que no hay licencia de
// nadie que respetar. Es una base alegre y suave en sol mayor: colchón de acordes, un bajo pulsado, notas
// tipo piano y, por ser la Final de Navidad, campanillas en algunos compases. No hay azar: dos ejecuciones
// dan el mismo WAV. Entra con un fundido corto y se apaga en los últimos 3 segundos.
//
// Uso:  node herramientas/video_app/musica.mjs --duracion 76 --salida <ruta>.wav
// Salida: WAV de 48 kHz, estéreo, 16 bits, con el pico a −6 dBFS.
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf("--" + n); return i >= 0 ? args[i + 1] : d; };
const salida = opt("salida");
if (!salida) { console.error("Falta --salida"); process.exit(2); }
const FS = 48000;
const DUR = Math.ceil(parseFloat(opt("duracion", "76")) + 0.5);
const N = FS * DUR;
const L = new Float32Array(N);
const R = new Float32Array(N);
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const suma = (i, s, pan) => { L[i] += s * Math.sqrt((1 - pan) / 2); R[i] += s * Math.sqrt((1 + pan) / 2); };

// Colchón: armónicos suaves, dos voces desafinadas, ataque y caída lentos.
function colchon(midi, t0, dur, nivel, pan) {
  const f = hz(midi), a = 0.9, r = 1.6;
  const i0 = Math.floor(t0 * FS), i1 = Math.min(N, Math.floor((t0 + dur + r) * FS));
  for (const [des, lado] of [[-4, -1], [4, 1]]) {
    const fd = f * 2 ** (des / 1200);
    for (let i = i0; i < i1; i++) {
      const t = (i - i0) / FS;
      let env = t < a ? 0.5 - 0.5 * Math.cos((Math.PI * t) / a) : 1;
      if (t > dur) env *= 0.5 + 0.5 * Math.cos((Math.PI * Math.min(r, t - dur)) / r);
      let s = 0;
      for (let h = 1; h <= 5; h++) s += Math.sin(2 * Math.PI * fd * h * t + h * 0.7) / h ** 2.1;
      suma(i, s * env * nivel, Math.max(-1, Math.min(1, pan + lado * 0.35)));
    }
  }
}
// Nota tipo piano: armónicos algo inarmónicos, ataque blando.
function nota(midi, t0, nivel, pan, caida = 1) {
  const f = hz(midi), i0 = Math.floor(t0 * FS), i1 = Math.min(N, i0 + Math.floor(4 * FS));
  for (let i = i0; i < i1; i++) {
    const t = (i - i0) / FS;
    let s = 0;
    for (let h = 1; h <= 6; h++) {
      const fh = f * h * Math.sqrt(1 + 0.0004 * h * h);
      if (fh > 9000) break;
      s += (Math.sin(2 * Math.PI * fh * t) * Math.exp(-t * caida * (0.9 + 0.75 * h))) / h ** 1.7;
    }
    suma(i, s * Math.min(1, t / 0.01) * nivel, pan);
  }
}
// Campanilla: parciales inarmónicos de campana pequeña, caída larga.
function campanilla(midi, t0, nivel, pan) {
  const f = hz(midi), i0 = Math.floor(t0 * FS), i1 = Math.min(N, i0 + Math.floor(3 * FS));
  const parciales = [[1, 1], [2.76, 0.5], [5.4, 0.25], [8.93, 0.12]];
  for (let i = i0; i < i1; i++) {
    const t = (i - i0) / FS;
    let s = 0;
    for (const [m, a] of parciales) s += a * Math.sin(2 * Math.PI * f * m * t) * Math.exp(-t * (1.6 + m * 0.6));
    suma(i, s * Math.min(1, t / 0.003) * nivel, pan);
  }
}
// Bajo pulsado, redondo.
function bajo(midi, t0, nivel) {
  const f = hz(midi), i0 = Math.floor(t0 * FS), i1 = Math.min(N, i0 + Math.floor(0.9 * FS));
  for (let i = i0; i < i1; i++) {
    const t = (i - i0) / FS;
    const s = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t)) * Math.exp(-t * 3.2);
    suma(i, s * Math.min(1, t / 0.008) * nivel, 0);
  }
}

// ---------- La pieza ----------
const PULSO = 0.6;            // 100 pulsaciones por minuto
const COMPAS = PULSO * 4;     // 2,4 s por acorde
const AC = {                  // bajo y cuatro voces (MIDI)
  sol: [43, 55, 59, 62, 67],
  mim: [40, 55, 59, 64, 67],
  do: [36, 52, 55, 60, 64],
  re: [38, 54, 57, 62, 66],
  lam: [45, 57, 60, 64, 69],
  sim: [47, 54, 59, 62, 66],
};
const FRASES = [
  ["sol", "mim", "do", "re"],
  ["sol", "sim", "do", "re"],
  ["mim", "do", "sol", "re"],
  ["do", "re", "sim", "mim"],
  ["lam", "re", "sol", "sol"],
];
const ORDEN = [0, 1, 2, 4, 0, 3, 1, 4, 2, 0, 3, 4];
// Dibujos de melodía: [pulso dentro del compás, voz del acorde]; se tocan una octava más alta.
const DIBUJOS = [
  [[0, 4], [1, 3], [2, 2], [3, 3]],
  [[0, 2], [1.5, 4], [3, 3]],
  [[0, 4], [0.5, 3], [1, 2], [2, 4]],
  [[1, 3], [2, 4], [3, 2]],
  [[0, 3], [2, 4]],
];
const nAcordes = Math.floor((DUR - 3.5) / COMPAS);
let n = 0;
for (let f = 0; n < nAcordes; f++) {
  for (const nombre of FRASES[ORDEN[f % ORDEN.length]]) {
    if (n >= nAcordes) break;
    const t0 = 0.3 + n * COMPAS, ac = AC[nombre];
    ac.slice(1).forEach((m, k) => colchon(m, t0, COMPAS, 0.07, (k - 1.5) * 0.25));
    for (let p = 0; p < 4; p++) bajo(ac[0] + (p === 2 ? 7 : 0), t0 + p * PULSO, p === 0 ? 0.22 : 0.14);
    DIBUJOS[(n * 7 + 3) % DIBUJOS.length].forEach(([p, voz], k) =>
      nota(ac[voz] + 12, t0 + p * PULSO, 0.15 + 0.03 * ((n + k) % 2), ((k % 3) - 1) * 0.3));
    if (n % 4 === 3) [0, 0.5, 1].forEach((p, k) => campanilla(ac[2 + k] + 24, t0 + (2 + p) * PULSO, 0.05, 0.4 - k * 0.4));
    n++;
  }
}
// Final: sol con campanillas.
const tFin = 0.3 + nAcordes * COMPAS;
AC.sol.slice(1).forEach((m, k) => colchon(m, tFin, DUR - tFin - 1.6, 0.07, (k - 1.5) * 0.25));
bajo(43, tFin, 0.22);
[[0, 79], [0.15, 83], [0.3, 86], [0.45, 91]].forEach(([dt, m], k) => campanilla(m, tFin + dt, 0.06, ((k % 3) - 1) * 0.4));

// ---------- Reverberación sencilla (cuatro peines y dos pasa-todo por canal) ----------
function reverb(x, retardos, pasaTodo) {
  const y = new Float32Array(x.length);
  for (const d of retardos) {
    const b = new Float32Array(d); let p = 0, filtro = 0;
    for (let i = 0; i < x.length; i++) { const o = b[p]; filtro = o * 0.6 + filtro * 0.4; b[p] = x[i] + filtro * 0.78; p = (p + 1) % d; y[i] += o * 0.25; }
  }
  for (const d of pasaTodo) {
    const b = new Float32Array(d); let p = 0;
    for (let i = 0; i < y.length; i++) { const o = b[p]; const e = y[i] + o * 0.5; b[p] = e; p = (p + 1) % d; y[i] = o - e * 0.5; }
  }
  return y;
}
const wL = reverb(L, [2399, 2687, 2971, 3253], [487, 163]);
const wR = reverb(R, [2473, 2741, 3049, 3323], [521, 173]);

// Mezcla, fundidos y normalizado a −6 dBFS de pico.
let pico = 0, aL = 0, aR = 0;
for (let i = 0; i < N; i++) {
  const t = i / FS;
  const fin = t > DUR - 3 ? 0.5 + 0.5 * Math.cos((Math.PI * (t - (DUR - 3))) / 3) : 1;
  const ini = Math.min(1, t / 0.3);
  aL += 0.4 * (L[i] * 0.75 + wL[i] * 0.4 - aL);
  aR += 0.4 * (R[i] * 0.75 + wR[i] * 0.4 - aR);
  L[i] = aL * ini * fin; R[i] = aR * ini * fin;
  pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i]));
}
const g = 0.5 / pico;
const datos = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  datos.writeInt16LE(Math.round(L[i] * g * 32767), i * 4);
  datos.writeInt16LE(Math.round(R[i] * g * 32767), i * 4 + 2);
}
const cab = Buffer.alloc(44);
cab.write("RIFF", 0); cab.writeUInt32LE(36 + datos.length, 4); cab.write("WAVEfmt ", 8);
cab.writeUInt32LE(16, 16); cab.writeUInt16LE(1, 20); cab.writeUInt16LE(2, 22); cab.writeUInt32LE(FS, 24);
cab.writeUInt32LE(FS * 4, 28); cab.writeUInt16LE(4, 32); cab.writeUInt16LE(16, 34); cab.write("data", 36);
cab.writeUInt32LE(datos.length, 40);
fs.mkdirSync(path.dirname(path.resolve(salida)), { recursive: true });
fs.writeFileSync(salida, Buffer.concat([cab, datos]));
console.log(`${salida} · ${DUR} s · pico ${pico.toFixed(3)} → −6 dBFS`);
