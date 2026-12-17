import { iniciarPractica } from '../kit/app.js';
import { modelo, secuencia } from './modelo.js';
import { hw } from './hardware.js';
import { contenido } from './contenido.js';

const pulsos = (k) => Array.from({ length: k }, () => ['pulsar', 'PASO']);
const ESPERADA = ['00000001', '00000011', '00000111', '00001111', '00011111', '00111111', '01111111', '11111111',
  '11111110', '11111100', '11111000', '11110000', '11100000', '11000000', '10000000', '00000000'];

iniciarPractica({
  num: 5,
  titulo: 'Contador Johnson de 8 bits',
  subtitulo: 'Anillo torcido de 16 estados con Arduino UNO y pantalla LCD',
  modelo,
  hw,
  sketch: { ruta: 'arduino/contador_johnson/contador_johnson.ino', nombre: 'contador_johnson.ino', librerias: 'LiquidCrystal (ya viene con el Arduino IDE)' },
  ayuda: 'El botón <b>PASO</b> da un flanco de reloj por pulsación. Gira el potenciómetro <b>VEL</b> para que el contador corra solo. El botón <b>RESET</b> de la placa lo regresa a 00000000. Teclas: <kbd>C</kbd> o <kbd>espacio</kbd> pulso, <kbd>A</kbd> reloj automático, <kbd>R</kbd> reinicio.',
  controles: {
    paso: { id: 'PASO', etiqueta: 'Pulso de reloj' },
    velocidad: 'VEL',
    demos: [
      { nombre: 'Llenar de unos (8 pulsos)', pasos: [['reiniciar'], ...pulsos(8)] },
      { nombre: 'Secuencia completa (16 pulsos)', pasos: [['reiniciar'], ...pulsos(16)] },
      { nombre: 'Dos vueltas con el reloj automático', pasos: [['reiniciar'], ['pot', 'VEL', 900], ['espera', 6400], ['pot', 'VEL', 0]] },
    ],
  },
  tabla: {
    titulo: 'Tabla de estados',
    leyenda: 'Estado del contador Johnson después de cada pulso de reloj',
    columnas: [
      { k: 'n', t: 'Pulso', fmt: String },
      { k: 'E', t: 'Estado', fmt: String, ayuda: 'Número de estado dentro de la secuencia, de 0 a 15' },
      { k: 'Q7', t: 'Q7', grupo: 'b' }, { k: 'Q6', t: 'Q6' }, { k: 'Q5', t: 'Q5' }, { k: 'Q4', t: 'Q4' },
      { k: 'Q3', t: 'Q3' }, { k: 'Q2', t: 'Q2' }, { k: 'Q1', t: 'Q1' }, { k: 'Q0', t: 'Q0' },
      { k: 'DEC', t: 'Decimal', grupo: 'b2', fmt: String },
    ],
    nota: 'Cada renglón es un flanco de reloj. El estado 0 se repite cada 16 pulsos: el contador se reinicia solo.',
  },
  serie: { ejemplo: 'pppp', nota: 'Cada <code>p</code> que envíes es un pulso de reloj.' },
  carta: {
    senales: [
      { k: 'CLK', tipo: 'clk' },
      { k: 'Q0' }, { k: 'Q1' }, { k: 'Q2' }, { k: 'Q3' }, { k: 'Q4' }, { k: 'Q5' }, { k: 'Q6' }, { k: 'Q7' },
      { k: 'E', etq: 'Estado', tipo: 'bus' },
    ],
    intro: 'Se dibuja con el mismo historial que llena la tabla. Cada salida es una onda cuadrada de 16 pulsos de periodo (8 en alto y 8 en bajo), desfasada un pulso respecto a la anterior: por eso entre dos estados seguidos solo cambia un bit.',
  },
  logica: {
    titulo: 'Circuito lógico equivalente',
    intro: 'Un registro de corrimiento de 8 flip-flops D con reloj común. La entrada del primero es la salida <b>negada</b> del último: esa retroalimentación invertida es lo que convierte al registro en contador Johnson.',
    w: 944, h: 240,
    dibujar(e) {
      const x0 = 96; const paso = 98; const y = 74;
      const ff = Array.from({ length: 8 }, (_, i) => e.ffd(x0 + i * paso, y, { nombre: `FF${i}`, q: `Q${i}`, qn: i === 7 }));
      for (let i = 0; i < 7; i++) e.cable(`Q${i}`, [ff[i].q, ff[i + 1].d]);
      ff.forEach((f, i) => {
        // LED de cada salida
        e.union(`Q${i}`, f.q[0] + 21, f.q[1]);
        e.cable(`Q${i}`, [f.q, [f.q[0] + 21, f.q[1]], [f.q[0] + 21, y - 14]]);
        e.texto(f.q[0] + 21, y - 20, `Q${i} (D${3 + i})`, { cls: 'tenue', ancla: 'middle' });
        // Reloj y borrado comunes
        e.union(null, f.clk[0] - 14, 190);
        e.cable(null, [[f.clk[0] - 14, 190], [f.clk[0] - 14, f.clk[1]], f.clk]);
        e.union(null, f.clr[0], 216);
        e.cable(null, [[f.clr[0], 216], f.clr]);
      });
      // Retroalimentación invertida: Q̅7 regresa a D0
      const xr = ff[7].qn[0] + 64;
      e.cable('D0', [ff[7].qn, [xr, ff[7].qn[1]], [xr, y - 46], [x0 - 26, y - 46], [x0 - 26, ff[0].d[1]], ff[0].d]);
      e.texto((x0 + xr) / 2, y - 52, 'D0 = Q̅7  (retroalimentación invertida)', { ancla: 'middle' });
      const tClk = e.terminal(62, 190, 'CLK', null);
      e.cable(null, [tClk, [ff[7].clk[0] - 14, 190]]);
      const tClr = e.terminal(62, 216, 'RESET', null);
      e.cable(null, [tClr, [ff[7].clr[0], 216]]);
    },
    extra: (h) => [
      h('h3', { text: 'Ecuaciones' }),
      h('p', { html: '<code>D0 = Q̅7</code> &nbsp; <code>Di = Q(i−1)</code> para i = 1…7. Con N = 8 flip-flops el contador recorre <b>2N = 16</b> estados.' }),
    ],
  },
  contenido,
  pruebas() {
    const s = secuencia(33);
    const filas = ESPERADA.map((esp, i) => ({
      celdas: [i + 1, i + 1 === 16 ? 0 : i + 1, `<code>${esp}</code>`, `<code>${s[i].bits}</code>`, parseInt(esp, 2), s[i].dec],
      ok: s[i].bits === esp && s[i].dec === parseInt(esp, 2) && s[i].e === (i + 1) % 16,
    }));
    filas.push({ celdas: [32, 0, '<code>00000000</code>', `<code>${s[31].bits}</code>`, 0, s[31].dec], ok: s[31].bits === '00000000' });
    filas.push({ celdas: [33, 1, '<code>00000001</code>', `<code>${s[32].bits}</code>`, 1, s[32].dec], ok: s[32].bits === '00000001' });
    return { cab: ['Pulso', 'Estado', 'Q7…Q0 esperado', 'Obtenido', 'Decimal esperado', 'Decimal obtenido'], filas };
  },
});
