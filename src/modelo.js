// Modelo único del contador Johnson de 8 bits (anillo torcido). De aquí salen la protoboard, el LCD,
// la tabla de estados, la carta de tiempos, el circuito lógico y el monitor serie.
import { periodoVel, dos } from '../kit/arduino.js';

export const N = 8;
export const ESTADOS = 2 * N; // 16

// Ecuaciones de entrada: D0 = NOT Q7 (retroalimentación invertida) y Di = Q(i-1).
export const siguiente = (q) => [q[N - 1] ? 0 : 1, ...q.slice(0, N - 1)];
export const decimal = (q) => q.reduce((s, b, i) => s + (b << i), 0);
export const bits = (q) => [...q].reverse().join(''); // Q7..Q0
// Número de estado (0 a 15) dentro de la secuencia: primero se llena de unos y luego se vacía.
export function numEstado(q) {
  const unos = q.reduce((s, b) => s + b, 0);
  return q[0] || unos === 0 ? unos : ESTADOS - unos;
}
const linea = (n, q) => `n=${n} E=${numEstado(q)} Q7..Q0=${bits(q)} dec=${decimal(q)}`;

function flanco(est) {
  const q = siguiente(est.q);
  const n = est.n + 1;
  const serie = [linea(n, q)];
  if (numEstado(q) === 0) serie.push('-- secuencia completa: 16 pulsos, vuelve a 00000000 --');
  return { est: { q, n, latido: est.latido ? 0 : 1 }, serie, flanco: true };
}

export const modelo = {
  entradas: { PASO: { tipo: 'boton' }, VEL: { tipo: 'pot', ini: 0 } },
  inicial: () => ({ q: [0, 0, 0, 0, 0, 0, 0, 0], n: 0, latido: 0 }),
  arranque: () => ['Practica 5: contador Johnson de 8 bits', "PASO=D2 VEL=A5. Envia 'p' para dar un pulso.", 'n=0 E=0 Q7..Q0=00000000 dec=0'],
  boton: (est, id) => (id === 'PASO' ? flanco(est) : null),
  tick: (est) => flanco(est),
  periodo: (est, ent) => periodoVel(ent.VEL),
  periodoDe: periodoVel,
  // Por Serial: cada 'p' es un pulso de reloj.
  texto(est, txt) {
    const pasos = [];
    let e = est;
    for (const c of txt) if (c === 'p' || c === 'P') { const r = flanco(e); e = r.est; pasos.push(r); }
    return pasos;
  },
  senales(est) {
    const s = {};
    est.q.forEach((v, i) => { s[`Q${i}`] = v; });
    s.D0 = est.q[N - 1] ? 0 : 1;
    s.E = numEstado(est.q);
    s.DEC = decimal(est.q);
    return s;
  },
  salidas(est) {
    const pines = { D13: est.latido };
    est.q.forEach((v, i) => { pines[`D${3 + i}`] = v; });
    return { pines, lcd: [`Johnson  E=${dos(numEstado(est.q))}/15`, `Q=${bits(est.q)} =${String(decimal(est.q)).padStart(3, '0')}`] };
  },
  resumen: (est) => `estado ${numEstado(est.q)} de 0 a 15   Q7..Q0 = ${bits(est.q)}   decimal = ${decimal(est.q)}   pulsos = ${est.n}`,
};

// Secuencia de k pulsos desde ceros: [{ e, bits, dec }].
export function secuencia(k) {
  let q = [0, 0, 0, 0, 0, 0, 0, 0];
  const fuera = [];
  for (let i = 0; i < k; i++) { q = siguiente(q); fuera.push({ e: numEstado(q), bits: bits(q), dec: decimal(q) }); }
  return fuera;
}
