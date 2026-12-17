// Guiones que se ejecutan igual en el modelo de la página y en el sketch compilado.
const pulsos = (k) => Array.from({ length: k }, () => ['pulsar', 'PASO']);
export const escenarios = [
  { nombre: 'secuencia completa con el botón: 16 pulsos y uno más', pasos: pulsos(17) },
  { nombre: 'reloj automático con el potenciómetro', pasos: [
    ['pot', 'VEL', 1023], ['esperar', 280], ['esperar', 160], ['pot', 'VEL', 0], ['esperar', 600],
    ['pot', 'VEL', 500], ['esperar', 2600], ['pulsar', 'PASO'] ] },
  { nombre: 'pulsos por el monitor serie y reinicio de la placa', pasos: [
    ['enviar', 'pppp'], ['enviar', 'pppppppppppp'], ['enviar', 'xp'], ['reiniciar'], ['enviar', 'p'], ['pulsar', 'PASO'] ] },
];
