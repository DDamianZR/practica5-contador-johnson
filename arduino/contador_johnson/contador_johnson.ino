/*
  Práctica 5: contador Johnson de 8 bits (anillo torcido) con Arduino UNO y LCD 16x2

  El registro de corrimiento de 8 bits vive en el arreglo Q[]. En cada flanco de reloj:
      Q0 <- NOT Q7      (retroalimentación invertida)
      Qi <- Q(i-1)      para i = 1..7
  Resultado: 2 x 8 = 16 estados. Primero se llena de unos (00000001, 00000011, ...),
  luego se vacía (11111110, 11111100, ...) y al pulso 16 vuelve solo a 00000000.

  Equivalente en hardware: un registro de 8 bits (74HC164, o dos 74HC194 en cascada,
  porque el 74HC194 es de 4 bits) con un inversor 74HC04 de Q7 a la entrada serie.

  Conexiones:
    D2       botón PASO (a GND, INPUT_PULLUP): reloj manual, un flanco por pulsación
    D3..D10  LEDs Q0..Q7 (cada uno con su resistencia de 220 ohms a GND)
    A5       potenciómetro VEL: a la izquierda reloj manual; al girarlo, automático
    D13      LED "L" de la placa: cambia de estado en cada flanco
    LCD 16x2 de 16 pines: RS=A0, E=A1, D4=A2, D5=A3, D6=D11, D7=D12, RW a GND,
             contraste (V0) al cursor de un potenciómetro de 10 k
    El botón RESET de la placa regresa el contador a 00000000.

  Monitor serie a 9600 baudios: cada 'p' que envíes es un pulso de reloj.
*/
#include <LiquidCrystal.h>

LiquidCrystal lcd(A0, A1, A2, A3, 11, 12);   // RS, E, D4, D5, D6, D7

const uint8_t PIN_PASO = 2;
const uint8_t PIN_Q[8] = {3, 4, 5, 6, 7, 8, 9, 10};   // Q0..Q7
const uint8_t PIN_VEL = A5;
const uint8_t PIN_LATIDO = LED_BUILTIN;               // D13
const unsigned long REBOTE_MS = 30;

bool Q[8] = {0, 0, 0, 0, 0, 0, 0, 0};   // salidas de los 8 flip-flops
unsigned int pulsos = 0;
bool latido = false;
unsigned long tReloj = 0;               // instante del último flanco automático
unsigned int perAnterior = 0;           // para detectar que cambió la velocidad

// Botón con antirrebote: acepta el cambio de inmediato y luego ignora el pin 30 ms.
struct Boton { uint8_t pin; bool nivel; unsigned long t; };
Boton bPaso = {PIN_PASO, false, 0};

// Devuelve 1 al presionar, -1 al soltar y 0 si no cambió.
int8_t leer(Boton &b) {
  bool n = digitalRead(b.pin) == LOW;
  if (n != b.nivel && millis() - b.t >= REBOTE_MS) { b.nivel = n; b.t = millis(); return n ? 1 : -1; }
  return 0;
}

// Periodo del reloj automático en ms (0 = reloj manual).
unsigned int periodo() {
  int v = analogRead(PIN_VEL);
  if (v < 24) return 0;
  return map(v, 24, 1023, 1500, 80);
}

uint8_t decimal() {
  uint8_t v = 0;
  for (uint8_t i = 0; i < 8; i++) if (Q[i]) v |= (1 << i);
  return v;
}

// Número de estado dentro de la secuencia (0 a 15).
uint8_t numEstado() {
  uint8_t unos = 0;
  for (uint8_t i = 0; i < 8; i++) if (Q[i]) unos++;
  return (Q[0] || unos == 0) ? unos : 16 - unos;
}

void imprimirBits(Print &p) {
  for (int8_t i = 7; i >= 0; i--) p.print(Q[i] ? 1 : 0);   // Q7..Q0
}

void mostrar() {
  for (uint8_t i = 0; i < 8; i++) digitalWrite(PIN_Q[i], Q[i] ? HIGH : LOW);
  digitalWrite(PIN_LATIDO, latido ? HIGH : LOW);

  uint8_t e = numEstado(), d = decimal();
  lcd.setCursor(0, 0);
  lcd.print(F("Johnson  E="));
  if (e < 10) lcd.print('0');
  lcd.print(e);
  lcd.print(F("/15"));
  lcd.setCursor(0, 1);
  lcd.print(F("Q="));
  imprimirBits(lcd);
  lcd.print(F(" ="));
  if (d < 100) lcd.print('0');
  if (d < 10) lcd.print('0');
  lcd.print(d);
}

void imprimirEstado() {
  Serial.print(F("n=")); Serial.print(pulsos);
  Serial.print(F(" E=")); Serial.print(numEstado());
  Serial.print(F(" Q7..Q0=")); imprimirBits(Serial);
  Serial.print(F(" dec=")); Serial.println(decimal());
}

// Flanco de subida del reloj común: los 8 flip-flops cargan su entrada D al mismo tiempo.
void flanco() {
  bool d0 = !Q[7];                                  // D0 = NOT Q7
  for (int8_t i = 7; i > 0; i--) Q[i] = Q[i - 1];   // Di = Q(i-1)
  Q[0] = d0;
  pulsos++;
  latido = !latido;
  mostrar();
  imprimirEstado();
  if (numEstado() == 0) Serial.println(F("-- secuencia completa: 16 pulsos, vuelve a 00000000 --"));
}

void setup() {
  pinMode(PIN_PASO, INPUT_PULLUP);
  for (uint8_t i = 0; i < 8; i++) pinMode(PIN_Q[i], OUTPUT);
  pinMode(PIN_LATIDO, OUTPUT);
  lcd.begin(16, 2);
  Serial.begin(9600);
  Serial.println(F("Practica 5: contador Johnson de 8 bits"));
  Serial.println(F("PASO=D2 VEL=A5. Envia 'p' para dar un pulso."));
  mostrar();
  imprimirEstado();
}

void loop() {
  if (leer(bPaso) == 1) flanco();               // reloj manual

  unsigned int per = periodo();                 // reloj automático

  if (per != perAnterior) {                     // al cambiar la velocidad no se acumulan pulsos atrasados

    perAnterior = per;

    if (per != 0 && millis() - tReloj > per) tReloj = millis() - per;

  }
  if (per == 0) tReloj = millis();
  else if (millis() - tReloj >= per) { tReloj += per; flanco(); }

  while (Serial.available()) {
    char c = Serial.read();
    if (c == 'p' || c == 'P') flanco();
  }
}
