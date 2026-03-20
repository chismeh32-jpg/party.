// ╔══════════════════════════════════════════════════════════════╗
// ║  SCRIPT DE CODIFICACIÓN — encode-data.js                     ║
// ║  Ejecuta con: node encode-data.js                            ║
// ║  Genera los 6 archivos .json ofuscados listos para subir.    ║
// ╚══════════════════════════════════════════════════════════════╝
//
// INSTRUCCIONES:
//  1. Pon tus arrays de datos en la sección DATA más abajo.
//  2. Ejecuta: node encode-data.js
//  3. Se generarán los archivos en la carpeta /data/
//  4. Sube esos archivos a tu servidor/hosting.
//
// NOTA: Si no tienes Node, puedes usar la consola del navegador:
//   const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(tuArray))));
//   console.log(encoded);
//   // Luego copia el resultado y pégalo en el archivo .json

const fs = require('fs');
const path = require('path');

// ── Función de codificación ──────────────────────────────────
function encode(data) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}

// ── TUS DATOS ────────────────────────────────────────────────
// Sustituye/amplía estos arrays con tu contenido completo.

const DATA = {

  // data/nunca.json
  nunca: [
    "he visto las fotos del ex de alguien del grupo sin que lo supieran",
    "he fingido no haber leído un mensaje para tener ventaja en la situación",
    "he hablado mal de alguien del grupo a sus espaldas — y están aquí ahora mismo",
    "he tenido un pensamiento sobre alguien de esta habitación que nunca diría en voz alta",
    "he quedado con alguien solo para no estar solo/a y no me importó nada",
    "he mandado capturas de conversaciones privadas a otras personas",
    "he inventado que tenía planes para no ver a alguien de este grupo",
    "he dado like a una foto de alguien que dije que me daba igual",
    "he borrado la prueba de algo antes de dejar el móvil a alguien",
    "he actuado como si no me importara algo que me estaba comiendo por dentro"
  ],

  // data/probable.json
  probable: [
    "escribirle a su ex a las 3am después de esta noche",
    "tener guardadas fotos de alguien con quien 'no tiene nada'",
    "estar enamorado/a de alguien de este grupo y no decirlo",
    "haber hablado mal de alguien del grupo con otro miembro del grupo",
    "tener una conversación activa ahora mismo que no nos enseñaría",
    "haber usado a alguien para olvidar a otra persona",
    "haber hecho ghosting a alguien que realmente le gustaba por miedo",
    "acabar esta noche con alguien inesperado del grupo",
    "seguir teniendo sentimientos por alguien que dijo que ya había superado",
    "ser el primero en contar lo que ha pasado esta noche mañana por la mañana"
  ],

  // data/verdades.json
  verdades: [
    "¿Hay alguien en este grupo del que hayas tenido pensamientos que nunca confesarías?",
    "¿Cuál es la mayor mentira que has dicho para quedar bien delante de alguien de aquí?",
    "¿Has hablado mal de alguien de esta habitación con otra persona que también está aquí?",
    "¿Tienes guardada alguna conversación de alguien del grupo que ellos creerían borrada?",
    "¿Hay algo que hayas hecho esta semana que cambiaría cómo te ven los demás si lo supieran?",
    "¿A quién del grupo le mandarías un mensaje esta noche si supieras que no hay consecuencias?",
    "¿Cuál es el secreto más gordo que guardas de alguien de este grupo?",
    "¿Has fingido alguna vez que no te gustaba alguien de aquí para no quedar en evidencia?",
    "¿Cuál es la cosa más desleal que has hecho y que nadie de este grupo sabe?",
    "¿Hay alguien aquí con quien hayas tenido tensión sexual sin que haya pasado nada? ¿Quién?"
  ],

  // data/retos.json
  retos: [
    "Muestra al grupo el último mensaje que has dejado en visto sin responder — y lee lo que dice",
    "Deja que alguien del grupo abra tu Instagram y vea a las últimas 5 personas que has buscado",
    "Escribe un mensaje de texto sincero a alguien de tus contactos y mándalo ahora mismo delante de todos",
    "Di en voz alta quién del grupo te parece más atractivo/a físicamente",
    "Muestra tu última foto del carrete (la que sea, sin filtros, sin borrar nada)",
    "Confiesa algo que hayas hecho que cambiaría cómo te ve alguien de este grupo",
    "Deja que alguien del grupo dicte un mensaje y tú lo mandas a quien ellos elijan",
    "Di cuál es el cotilleo más gordo que sabes de alguien de este grupo",
    "Lee en voz alta la última nota de voz que tienes guardada en el móvil",
    "Di qué harías esta noche si supieras que mañana nadie se va a acordar de nada"
  ],

  // data/yosino.json
  yosino: [
    { text: "¿Hay alguien en este grupo con quien hayas tenido tensión y nunca lo hayáis hablado?", cat: "Salseo" },
    { text: "¿Mandarías ahora mismo un mensaje a alguien de tus contactos que llevas tiempo ignorando?", cat: "Situaciones" },
    { text: "¿Es red flag que alguien hable de su ex en la primera cita?", cat: "Red flags" },
    { text: "¿Crees que en este grupo hay parejas secretas o historias que no se han contado?", cat: "Debate" },
    { text: "¿Saldrías con alguien que todos tus amigos desaprueban?", cat: "Preferencias" },
    { text: "¿Le dirías a alguien del grupo algo que llevas tiempo pensando pero nunca te has atrevido?", cat: "Situaciones" },
    { text: "¿Es posible que alguien de aquí esté enamorado/a de alguien de este mismo grupo?", cat: "Debate" },
    { text: "¿Perdonarías a alguien que te mintió pero con buena intención?", cat: "Debate" },
    { text: "¿Es red flag que alguien revise el móvil de su pareja sin permiso?", cat: "Red flags" },
    { text: "¿Cambiarías algo de cómo actúas con alguien de este grupo si supieras que les gustas?", cat: "Situaciones" }
  ],

  // data/impostor.json — muestra reducida, añade más según tu array original
  impostor: [
    { cat: "Redes sociales",        word: "TikTok"       },
    { cat: "Redes sociales",        word: "Instagram"    },
    { cat: "Redes sociales",        word: "Twitter/X"    },
    { cat: "Videojuegos",           word: "Fortnite"     },
    { cat: "Videojuegos",           word: "Minecraft"    },
    { cat: "Comida rápida",         word: "McDonald's"   },
    { cat: "Comida rápida",         word: "Burger King"  },
    { cat: "Artistas urbanos",      word: "Bad Bunny"    },
    { cat: "Artistas urbanos",      word: "Quevedo"      },
    { cat: "Series internacionales",word: "Breaking Bad" }
  ]
};

// ── Generación de archivos ────────────────────────────────────
const outputDir = path.join(__dirname, 'data');
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

Object.entries(DATA).forEach(([name, content]) => {
  const encoded  = encode(content);
  const filePath = path.join(outputDir, `${name}.json`);
  fs.writeFileSync(filePath, encoded, 'utf8');
  console.log(`✅ Generado: data/${name}.json (${encoded.length} chars)`);
});

console.log('\n🎉 Todos los archivos generados en /data/');
console.log('📋 Súbelos a tu servidor junto con index.html, app.js y sw.js\n');
