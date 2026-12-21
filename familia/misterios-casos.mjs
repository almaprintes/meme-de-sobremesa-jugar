export default [
 {
  "title": "No es mi voz",
  "tag": "Identidades · La noche de la mudanza",
  "intro": "La tía Inés murió hace una semana. Esta noche habéis vuelto a su casa a recoger a Siroco, su gato. No pensáis quedaros: traéis el transportín y dejáis la puerta de la calle entornada. Mientras buscáis al gato, encontráis una nota de Inés pegada al reloj del recibidor: «Si el reloj se para, dadle cuerda antes de medianoche». Miráis la hora en el móvil: las once y cincuenta y siete. En ese momento se corta el tic-tac. Suena el móvil. Número oculto.",
  "first": [
   "Número oculto",
   "Soy yo, Inés. No hagáis caso a la nota del reloj. Siroco está en el sótano. Abrid la puerta verde y dejad el móvil en el umbral. Yo lo llamaré."
  ],
  "private": [
   "Mensaje programado · Inés",
   "Si alguien llama diciendo que soy yo, preguntadle por qué Siroco se esconde cuando oye mi voz por teléfono. Solo acude cuando le digo su nombre dos veces en persona. Si lo oís maullar, fijaos de dónde viene."
  ],
  "decision": "¿Cómo comprobáis quién está al otro lado?",
  "branches": [
   {
    "choice": "Preguntar por Siroco",
    "kind": "call",
    "from": "Número oculto",
    "message": "¿Que se esconde? No digáis tonterías. Siroco. Siroco. ¿Lo oís? Está aquí. Abrid la puerta.",
    "detail": "Tras el segundo «Siroco» oís un maullido. No viene del sótano: sale de detrás del reloj. Si el gato está aquí, ¿quién acaba de pediros que abráis la puerta?"
   },
   {
    "choice": "Examinar el reloj del recibidor",
    "kind": "text",
    "from": "Un número sin nombre",
    "message": "No toquéis el reloj. Siroco acaba de salir del sótano. La puerta verde está abierta.",
    "detail": "La puerta verde sigue cerrada. La voz acaba de mentir. Detrás del reloj encontráis a Siroco hecho un ovillo y otra nota de Inés: «Mientras el reloj ande, la voz no podrá cruzar el umbral»."
   }
  ],
  "final": "Queda un minuto. ¿Qué hacéis?",
  "answers": [
   [
    "Dar cuerda al reloj",
    "La voz se queda al otro lado",
    "Al dar cuerda al reloj, la llamada se corta a mitad de una palabra. Siroco sale de su escondite y se mete solo en el transportín. Cerráis la puerta al salir. Esta vez ya no suena el móvil.",
    true
   ],
   [
    "Abrir la puerta verde",
    "La puerta se abre hacia dentro",
    "No hay escalera. Detrás de la puerta está el recibidor, idéntico, salvo que alguien acaba de daros la espalda y lleva vuestro teléfono. La voz necesitaba que le abrierais desde este lado.",
    false
   ],
   [
    "Colgar y salir sin tocar nada",
    "La llamada sigue abierta",
    "Al volver por la puerta de la calle, entráis otra vez en el recibidor. En el móvil siguen siendo las once y cincuenta y siete. La llamada no necesitaba que descolgarais: necesitaba que dejarais el reloj parado.",
    false
   ]
  ]
 },
 {
  "title": "La habitación cinco",
  "tag": "Memoria · Una pensión junto al mar",
  "intro": "La antigua pensión lleva veinte años cerrada. Hoy, antes de entregar las llaves, habéis venido a buscar la última grabación de vuestra abuela. La lluvia borra la carretera y en el libro de huéspedes hay una línea recién escrita: «Habitación cinco. Una persona. Sigue esperando». En la pared solo están las llaves del uno al cuatro.",
  "first": [
   "Recepción",
   "Les habla la recepción. La grabación de su abuela está en la cinco. No suban por la escalera principal. Sigan la campanilla del ascensor."
  ],
  "private": [
   "Borrador recuperado · Abuela",
   "Si alguien vuelve preguntando por la cinco: no pongas una llave en el cuadro. Abre la ventana del rellano. Al cuarto toque se oirá el mar de verdad, no el del disco."
  ],
  "decision": "¿Dónde buscáis antes de moveros?",
  "branches": [
   {
    "choice": "Revisar el libro de huéspedes",
    "kind": "text",
    "from": "Registro automático",
    "message": "Si la habitación cinco solicita equipaje, no se lo suban. No alojamos a nadie desde la última tormenta.",
    "detail": "Entre las páginas encontráis el plano original. Donde debería estar la cinco solo hay una ventana al mar. En los márgenes alguien anotó: «La campanilla llama; el mar responde»."
   },
   {
    "choice": "Asomarse al hueco del ascensor",
    "kind": "call",
    "from": "Recepción",
    "message": "¿No lo oyen? Tres campanadas. A la cuarta ya pueden abrir las puertas.",
    "detail": "El ascensor no tiene cabina. En el hueco hay un altavoz reproduciendo oleaje, y un cable que sube hasta la ventana del rellano. La cuarta campanada todavía no ha sonado."
   }
  ],
  "final": "Se oye la tercera campanada. ¿Qué abrís?",
  "answers": [
   [
    "Las puertas del ascensor",
    "No hay nadie para recibiros",
    "El altavoz se apaga y la pensión queda muda. Por el interfono oís vuestra propia petición de subir a la cinco. Habéis seguido la campanilla que os quería lejos de la ventana.",
    false
   ],
   [
    "La ventana del rellano",
    "Por fin se oye el mar",
    "La cuarta campanada se pierde bajo el oleaje real. En el alféizar aparece una cinta envuelta en tela. Al darle al botón, vuestra abuela se ríe: «Ya era hora de que abrierais para que entrara aire».",
    true
   ],
   [
    "El cuadro de llaves",
    "Se registra otro huésped",
    "Al abrir el cuadro aparece un gancho con vuestro apellido. El libro anota que habéis llegado y vuelve a repetirse la primera campanada. La abuela os había advertido que no tocarais las llaves.",
    false
   ]
  ]
 },
 {
  "title": "Mañana, a esta hora",
  "tag": "Tiempo · La grabación imposible",
  "intro": "Habéis quedado en la casa para grabar un mensaje que escucharéis dentro de diez años. Antes de empezar, el teléfono muestra una alerta: «Grabación recibida mañana, 22:08». Dura siete segundos. La reproducís y oís una taza romperse, una puerta cerrarse y una voz de vuestra propia mesa diciendo: «Esta vez no contestéis igual». La taza sigue entera.",
  "first": [
   "Mañana · 22:08",
   "Poned la taza en el alféizar. Cuando vuelva a llamar, repetid exactamente lo que yo diga. Es la única manera de que mañana no vuelva a empezar."
  ],
  "private": [
   "Mensaje programado · Tu nombre",
   "No lo repitas. La primera vez me oyó decir una frase que nunca habría dicho por mi cuenta. Luego me llamó usándola como saludo. Si podemos hablar sin que nos oiga, igual deja de adelantarse."
  ],
  "decision": "Antes de que vuelva a sonar, ¿qué ponéis a prueba?",
  "branches": [
   {
    "choice": "Cambiar la taza de sitio sin hablar",
    "kind": "call",
    "from": "Mañana · 22:08",
    "message": "¿Habéis puesto la taza en el alféizar? Bien. Ahora va a caerse.",
    "detail": "La habíais guardado en un armario y no se cae. De pronto queda claro: la llamada no conoce lo que hacéis en silencio; solo repite lo que oye."
   },
   {
    "choice": "Consultar la grabadora sin reproducirla",
    "kind": "text",
    "from": "Grabadora · Vista previa",
    "message": "Audio recibido: solo canal de voz. No hay señal de vídeo.",
    "detail": "En el historial están las frases que dijisteis al llegar, pero no aparece ningún ruido de la habitación. La voz recibe lo que decís al aparato, no lo que pasa en la casa."
   }
  ],
  "final": "Vuelve a entrar la llamada. ¿Cómo rompéis la repetición?",
  "answers": [
   [
    "Repetir exactamente la frase",
    "La cinta vuelve al principio",
    "La voz aprende vuestro nuevo saludo y lo repite con vuestro tono. La taza aparece otra vez entera en la mesa. Le habéis dado la frase que necesitaba para reiniciar la escena.",
    false
   ],
   [
    "Reproducir la grabación junto al micrófono",
    "Vuestra voz ocupa la línea",
    "La grabación dice lo mismo, solo que ahora os nombra a todos. Habéis alimentado la llamada con más voces. La hora salta hacia atrás.",
    false
   ],
   [
    "Descolgar, guardar silencio y cerrar la puerta despacio",
    "Mañana llega una sola vez",
    "Sin ninguna frase que copiar, la llamada termina antes de siete segundos. Sujetáis la taza con la mano y cerráis la puerta sin golpe. El reloj pasa a las 22:09. Por fin podéis grabar vuestro propio mensaje.",
    true
   ]
  ]
 }
];
