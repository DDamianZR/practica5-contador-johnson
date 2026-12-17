# Práctica 5: Contador Johnson de 8 bits

Contador Johnson (anillo torcido) de 8 bits implementado en un **Arduino UNO**, con el conteo en una pantalla **LCD 16x2**. El registro de corrimiento vive en el sketch; el circuito físico son 8 LEDs, un pulsador, un potenciómetro y el LCD.

**Simulador en línea:** https://ddamianzr.github.io/practica5-contador-johnson/

La página incluye la protoboard interactiva con el LCD, el circuito lógico equivalente con flip-flops D, la tabla de estados, la carta de tiempos, la guía de conexiones imprimible y el sketch. Todo sale de un solo modelo (`src/modelo.js`).

## Funcionamiento

En cada flanco de reloj: `Q0 ← NOT Q7` y `Qi ← Q(i−1)`. Con 8 flip-flops son 16 estados y el pulso 16 vuelve solo a `00000000`.

| Estado | Q7…Q0 | Decimal | | Estado | Q7…Q0 | Decimal |
|---|---|---|---|---|---|---|
| 0 | 00000000 | 0 | | 8 | 11111111 | 255 |
| 1 | 00000001 | 1 | | 9 | 11111110 | 254 |
| 2 | 00000011 | 3 | | 10 | 11111100 | 252 |
| 3 | 00000111 | 7 | | 11 | 11111000 | 248 |
| 4 | 00001111 | 15 | | 12 | 11110000 | 240 |
| 5 | 00011111 | 31 | | 13 | 11100000 | 224 |
| 6 | 00111111 | 63 | | 14 | 11000000 | 192 |
| 7 | 01111111 | 127 | | 15 | 10000000 | 128 |

## Conexiones

| Pin | Va a | Nota |
|---|---|---|
| 2 | Botón PASO → GND | `INPUT_PULLUP`; cada pulsación es un flanco |
| 3 … 10 | LEDs Q0 … Q7 | cada LED con 220 Ω a GND |
| A5 | Cursor del potenciómetro VEL | a la izquierda: reloj manual; al girarlo: automático |
| A0, A1, A2, A3, 11, 12 | LCD: RS, E, D4, D5, D6, D7 | `LiquidCrystal lcd(A0, A1, A2, A3, 11, 12)`; RW a GND, V0 al potenciómetro de contraste |
| 13 | LED "L" de la placa | cambia en cada flanco |

El botón RESET de la placa regresa el contador a `00000000`. La guía hoyo por hoyo está en la sección **Armado** de la página (botón *Imprimir guía*).

## Archivos

- `arduino/contador_johnson/contador_johnson.ino`: sketch (librería `LiquidCrystal`, incluida en el Arduino IDE; Monitor Serie a 9600 baudios, cada `p` es un pulso).
- `wokwi/diagram.json`: el mismo hardware para [Wokwi](https://wokwi.com/projects/new/arduino-uno).
- `src/`: modelo, hardware y contenido de la página. `kit/`: componentes comunes a las 10 prácticas (copia de [practicas-dsd](https://github.com/DDamianZR/practicas-dsd)).
- `tests/`: `npm test` (Node 20 o superior, sin dependencias).

## Pruebas

`npm test` verifica los 16 estados de la secuencia, el reinicio automático, que entre estados vecinos cambie un solo bit, que el cableado dibujado sea eléctricamente correcto y que el sketch, compilado con g++ contra un Arduino simulado, produzca los mismos LEDs, la misma pantalla y el mismo Monitor Serie que el modelo de la página (se omite si no hay g++).

Nota sobre el enunciado: el 74HC194 que sugiere es de 4 bits; para 8 bits se necesitan dos en cascada o un 74HC164. Aquí quedan como equivalente teórico.

Para verlo en local: `npx serve .` o `python -m http.server` y abrir la dirección que indique (los módulos ES no cargan con `file://`).

Las otras prácticas: https://ddamianzr.github.io/practicas-dsd/
