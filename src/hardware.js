// Montaje físico: de esta descripción salen el dibujo de la protoboard, la guía pin a pin,
// la tabla de pines y wokwi/diagram.json.
import { crearHW } from '../kit/hw.js';

const b = crearHW()
  .lcd()
  .pot('VEL', { col: 1, pin: 'A5', etiqueta: 'VEL (velocidad del reloj)', corto: 'VEL', nota: 'A la izquierda: reloj manual. Al girarlo: reloj automático' })
  .boton('PASO', { col: 8, pin: 'D2', etiqueta: 'PASO', color: 'amarillo', cable: 'amarillo', tecla: 'c', nota: 'Reloj manual: cada pulsación es un flanco' });
const colores = ['naranja', 'verde', 'azul', 'blanco', 'cafe', 'rosa', 'turquesa', 'naranja'];
for (let i = 0; i < 8; i++) b.led(`Q${i}`, { col: 13 + 2 * i, pin: `D${3 + i}`, color: 'rojo', cable: colores[i] });
b.pin('D13', 'Salida', 'LED integrado "L"', 'Cambia en cada flanco de reloj');

export const hw = b.fin();
