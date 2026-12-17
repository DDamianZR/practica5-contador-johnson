// Texto de la práctica: objetivo, marco teórico, resultados y cierre.
export const contenido = {
  objetivo: `<p>Implementar un contador Johnson de 8 bits con un Arduino UNO y mostrar el conteo en una pantalla LCD: el estado dentro de la secuencia, los 8 bits del registro y su valor decimal.</p>`,
  teoria: [
    { t: 'Del registro de corrimiento al contador', html: `<p>Un registro de corrimiento se vuelve contador cuando su salida se regresa a su entrada. Si la última salida se conecta tal cual a la primera entrada, un único 1 da vueltas por el registro: es el <b>contador de anillo</b>, que con N flip-flops tiene N estados.</p>
<p>El <b>contador Johnson</b> (o anillo torcido) regresa la última salida <em>negada</em>: <code>D0 = Q̅7</code>. Partiendo de ceros, el registro primero se llena de unos, uno por pulso, y luego se vacía con ceros. El ciclo completo tiene <b>2N estados</b>: 16 con 8 flip-flops.</p>` },
    { t: 'Propiedades de la secuencia', html: `<ul>
<li>Entre dos estados consecutivos cambia <b>un solo bit</b>, como en el código Gray. Por eso al decodificarlo no aparecen pulsos espurios.</li>
<li>Cada salida es una onda cuadrada simétrica de periodo 16 pulsos, desfasada un pulso de la anterior: el contador divide la frecuencia del reloj entre 16.</li>
<li>Cada estado se decodifica con una sola compuerta AND de 2 entradas, sin importar N. Por ejemplo, el estado 0 es <code>Q̅0·Q̅7</code> y el estado 8 es <code>Q0·Q7</code>.</li>
<li>Aprovecha 16 de los 256 estados posibles de 8 flip-flops. Los otros 240 no son válidos: si un circuito físico cae en uno (por ruido al encender), puede quedarse en un ciclo equivocado. Por eso los diseños reales arrancan con un borrado o añaden lógica de autocorrección.</li></ul>` },
    { t: 'Cómo lo hace el Arduino UNO', html: `<p>El registro es el arreglo <code>Q[8]</code>. La función <code>flanco()</code> guarda primero <code>!Q[7]</code>, recorre el arreglo del último al primero (<code>Q[i] = Q[i-1]</code>) y al final escribe el bit guardado en <code>Q[0]</code>: lo mismo que ocho flip-flops D con reloj común. El reloj es el botón PASO o un temporizador con <code>millis()</code> cuya frecuencia fija el potenciómetro. Como el registro siempre arranca en ceros y solo cambia en <code>flanco()</code>, nunca cae en un estado no válido.</p>
<p>La pantalla usa la librería <code>LiquidCrystal</code> en modo de 4 bits: <code>LiquidCrystal lcd(A0, A1, A2, A3, 11, 12)</code>. Se reescribe solo cuando el contador cambia.</p>` },
  ],
  equivalente: [
    ['74HC164', 'Registro de corrimiento de 8 bits, entrada serie y salidas paralelas', 'El arreglo <code>Q[8]</code> y la función <code>flanco()</code>'],
    ['2 × 74HC194', 'Registro universal de 4 bits; dos en cascada dan los 8 bits', 'Alternativa al 74HC164: el 74HC194 solo no alcanza'],
    ['74HC04', 'Inversor', 'La retroalimentación <code>D0 = !Q[7]</code>'],
    ['NE555 o generador de pulsos', 'Señal de reloj', 'El botón PASO y el temporizador con <code>millis()</code>'],
  ],
  resultados: `<p>Lo que pide el procedimiento del enunciado y dónde queda:</p>
<ol>
<li><b>Investigar el contador y su retroalimentación, y dibujar un diagrama.</b> Marco teórico y sección "Circuito lógico": 8 flip-flops D con <code>D0 = Q̅7</code>.</li>
<li><b>Configurar el IDE.</b> En el Arduino IDE: <i>Herramientas → Placa → Arduino UNO</i> y <i>Herramientas → Puerto</i>, el puerto COM que aparece al conectar el USB. Monitor Serie a 9600 baudios.</li>
<li><b>Cablear registro y display.</b> Guía de conexiones numerada, hoyo por hoyo. El registro está dentro del Arduino; el cableado son los 8 LEDs, el botón, el potenciómetro y el LCD.</li>
<li><b>Programar.</b> El sketch hace la inicialización (<code>setup</code>), el reloj (botón o <code>millis()</code>), el desplazamiento con retroalimentación (<code>flanco</code>), el reinicio al terminar la secuencia (el pulso 16 regresa a 00000000 sin código adicional, porque es parte de la secuencia) y la actualización del display (<code>mostrar</code>).</li>
<li><b>Subir y verificar la salida.</b> La tabla de abajo compara los 16 estados con la secuencia teórica. En el LCD se lee, por ejemplo, <code>Johnson  E=09/15</code> y <code>Q=11111110 =254</code>.</li>
</ol>`,
  decisiones: [
    'El enunciado sugiere un 74HC194, que es de <b>4 bits</b>. Para 8 bits harían falta dos en cascada o un registro de 8 bits como el 74HC164. Con la autorización de la profesora el registro se implementa dentro del Arduino y los integrados quedan como equivalente teórico.',
    'Un contador Johnson de 8 bits tiene 16 estados, no 8 ni 256. La pantalla muestra el número de estado (0 a 15), los bits Q7…Q0 y el valor decimal del registro.',
    'Q0 es el flip-flop que recibe la retroalimentación y los LEDs van de Q0 (izquierda) a Q7 (derecha), así que el llenado se ve avanzar de izquierda a derecha. En el LCD y en la tabla los bits se escriben Q7…Q0 para que el valor decimal se lea como un número binario normal.',
    'No hay botón de borrado: el botón RESET de la placa reinicia el sketch y deja el contador en 00000000.',
    'Se agregó un potenciómetro para el reloj automático; totalmente a la izquierda el reloj es manual (botón PASO).',
  ],
  problemas: [
    { p: 'Al copiar el arreglo de Q0 hacia Q7 todos los flip-flops tomaban el mismo valor en un pulso.', s: 'Se guarda primero <code>!Q[7]</code> y el arreglo se recorre de Q7 a Q0, para que cada posición copie el valor anterior de su vecina.' },
    { p: 'Un toque del pulsador avanzaba varios estados por el rebote.', s: 'Antirrebote por software: se acepta el primer cambio y se ignora el pin durante 30 ms.' },
    { p: 'La pantalla parpadeaba si se limpiaba y se reescribía en cada vuelta de <code>loop()</code>.', s: 'Se reescribe solo cuando hay un flanco y sin <code>lcd.clear()</code>: las dos líneas tienen ancho fijo y se sobrescriben.' },
    { p: 'El LCD encendía pero no mostraba caracteres.', s: 'Faltaba ajustar el contraste: se gira el potenciómetro del pin V0 hasta que aparece el texto.' },
    { p: 'Faltaban pines: 8 LEDs, el botón y los 6 del LCD no caben en D2–D13.', s: 'El LCD usa A0–A3 como pines digitales para RS, E, D4 y D5, y solo D11 y D12 del lado digital.' },
  ],
  conclusiones: `<p>Con solo cambiar la conexión de retroalimentación, el registro de corrimiento de las prácticas anteriores se convierte en un contador: al regresar Q7 negada, los 8 flip-flops recorren 16 estados, se llenan de unos y se vacían, y el pulso 16 los deja de nuevo en ceros sin ninguna lógica de reinicio.</p>
<p>La tabla y la carta de tiempos confirman las dos propiedades que lo hacen útil: entre estados vecinos cambia un solo bit y cada salida es el reloj dividido entre 16 con un desfase de un pulso. El costo es que usa un flip-flop por cada dos estados, mucho más que un contador binario, y que en hardware hay que cuidar los estados no válidos.</p>`,
};
