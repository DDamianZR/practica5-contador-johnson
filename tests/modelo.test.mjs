import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearSim, filasTabla, tramosCarta } from '../kit/sim.js';
import { modelo, siguiente, secuencia, numEstado, decimal, bits } from '../src/modelo.js';

// Secuencia esperada (guía de conexiones original): paso -> Q7..Q0 y valor decimal.
const ESPERADA = [
  ['00000001', 1], ['00000011', 3], ['00000111', 7], ['00001111', 15], ['00011111', 31], ['00111111', 63],
  ['01111111', 127], ['11111111', 255], ['11111110', 254], ['11111100', 252], ['11111000', 248], ['11110000', 240],
  ['11100000', 224], ['11000000', 192], ['10000000', 128], ['00000000', 0],
];

test('la secuencia tiene los 16 estados del contador Johnson de 8 bits', () => {
  const s = secuencia(16);
  assert.deepEqual(s.map((x) => [x.bits, x.dec]), ESPERADA);
  assert.deepEqual(s.map((x) => x.e), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0]);
  assert.equal(new Set(s.map((x) => x.bits)).size, 16);
});
test('reinicio automático: al pulso 16 vuelve a 00000000 y el ciclo se repite', () => {
  const s = secuencia(48);
  assert.equal(s[15].bits, '00000000');
  for (let i = 0; i < 16; i++) { assert.equal(s[i].bits, s[i + 16].bits); assert.equal(s[i].bits, s[i + 32].bits); }
});
test('desde cualquier estado válido regresa a ese mismo estado en 16 pulsos', () => {
  let q = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let k = 0; k < 16; k++) {
    let r = q;
    for (let i = 0; i < 16; i++) r = siguiente(r);
    assert.deepEqual(r, q);
    assert.equal(numEstado(q), k);
    q = siguiente(q);
  }
});
test('entre estados consecutivos cambia un solo bit', () => {
  let q = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let k = 0; k < 16; k++) {
    const r = siguiente(q);
    assert.equal(r.filter((b, i) => b !== q[i]).length, 1);
    q = r;
  }
});
test('ecuaciones de entrada: D0 = NOT Q7 y Di = Q(i-1) en las 256 combinaciones', () => {
  for (let v = 0; v < 256; v++) {
    const q = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (v >> i) & 1);
    assert.deepEqual(siguiente(q), [q[7] ? 0 : 1, q[0], q[1], q[2], q[3], q[4], q[5], q[6]]);
    assert.equal(decimal(q), v);
    assert.equal(parseInt(bits(q), 2), v);
  }
});
test('tabla, carta de tiempos, LEDs y LCD salen del mismo historial', () => {
  const sim = crearSim(modelo);
  for (let i = 0; i < 9; i++) sim.pulsar('PASO');
  const filas = filasTabla(sim.hist, [{ k: 'n' }, { k: 'E' }, { k: 'Q0' }, { k: 'Q7' }, { k: 'DEC' }]);
  assert.deepEqual(filas.at(-1).celdas, [9, 9, 0, 1, 254]);
  assert.equal(filas.length, 10);
  const flancos = tramosCarta(sim.hist).filter((t) => t.flanco);
  assert.deepEqual(flancos.map((t) => t.v.DEC), [1, 3, 7, 15, 31, 63, 127, 255, 254]);
  const s = sim.salidas();
  assert.deepEqual(s.lcd, ['Johnson  E=09/15', 'Q=11111110 =254']);
  assert.ok(s.lcd.every((l) => l.length <= 16));
  assert.deepEqual([3, 4, 5, 6, 7, 8, 9, 10].map((p) => s.pines[`D${p}`]), [0, 1, 1, 1, 1, 1, 1, 1]);
});
test('el reloj automático obedece al potenciómetro y se detiene en cero', () => {
  const sim = crearSim(modelo);
  sim.pot('VEL', 1023); // 80 ms por pulso
  sim.avanzar(16 * 80 + 10);
  assert.equal(sim.n, 16);
  assert.equal(sim.senales().E, 0);
  sim.pot('VEL', 0); sim.avanzar(5000);
  assert.equal(sim.n, 16);
});
test('RESET de la placa regresa a 00000000', () => {
  const sim = crearSim(modelo);
  sim.enviar('ppppp'); sim.reiniciar();
  assert.equal(sim.senales().DEC, 0);
  assert.equal(sim.hist.length, 1);
});
