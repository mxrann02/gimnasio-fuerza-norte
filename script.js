/* =========================================================
   JAVASCRIPT - Fuerza Norte Gym
   ========================================================= */

/* ----- 1. Datos del horario de clases -----
   Para cambiar una clase, edita aquí. Cada día es una lista.
   hora: "HH:MM" (24 h), dura: minutos, nivel: 1 bajo, 2 medio, 3 alto */
const clases = {
  1: [ // Lunes
    { hora: "06:00", nombre: "Funcional", coach: "Coach Iván", dura: 50, nivel: 3 },
    { hora: "07:00", nombre: "Spinning", coach: "Coach Dani", dura: 45, nivel: 2 },
    { hora: "09:00", nombre: "Movilidad", coach: "Coach Paola", dura: 45, nivel: 1 },
    { hora: "18:00", nombre: "Box", coach: "Coach Beto", dura: 60, nivel: 3 },
    { hora: "19:15", nombre: "Funcional", coach: "Coach Iván", dura: 50, nivel: 3 },
    { hora: "20:30", nombre: "Spinning", coach: "Coach Dani", dura: 45, nivel: 2 }
  ],
  2: [ // Martes
    { hora: "06:00", nombre: "Spinning", coach: "Coach Dani", dura: 45, nivel: 2 },
    { hora: "07:00", nombre: "Box", coach: "Coach Beto", dura: 60, nivel: 3 },
    { hora: "18:00", nombre: "Funcional", coach: "Coach Paola", dura: 50, nivel: 2 },
    { hora: "19:15", nombre: "Box", coach: "Coach Beto", dura: 60, nivel: 3 },
    { hora: "20:30", nombre: "Movilidad", coach: "Coach Paola", dura: 45, nivel: 1 }
  ],
  3: [ // Miércoles
    { hora: "06:00", nombre: "Funcional", coach: "Coach Iván", dura: 50, nivel: 3 },
    { hora: "07:00", nombre: "Spinning", coach: "Coach Dani", dura: 45, nivel: 2 },
    { hora: "09:00", nombre: "Movilidad", coach: "Coach Paola", dura: 45, nivel: 1 },
    { hora: "18:00", nombre: "Box", coach: "Coach Beto", dura: 60, nivel: 3 },
    { hora: "19:15", nombre: "Funcional", coach: "Coach Iván", dura: 50, nivel: 3 },
    { hora: "20:30", nombre: "Spinning", coach: "Coach Dani", dura: 45, nivel: 2 }
  ],
  4: [ // Jueves
    { hora: "06:00", nombre: "Spinning", coach: "Coach Dani", dura: 45, nivel: 2 },
    { hora: "07:00", nombre: "Box", coach: "Coach Beto", dura: 60, nivel: 3 },
    { hora: "18:00", nombre: "Funcional", coach: "Coach Paola", dura: 50, nivel: 2 },
    { hora: "19:15", nombre: "Box", coach: "Coach Beto", dura: 60, nivel: 3 },
    { hora: "20:30", nombre: "Movilidad", coach: "Coach Paola", dura: 45, nivel: 1 }
  ],
  5: [ // Viernes
    { hora: "06:00", nombre: "Funcional", coach: "Coach Iván", dura: 50, nivel: 3 },
    { hora: "07:00", nombre: "Spinning", coach: "Coach Dani", dura: 45, nivel: 2 },
    { hora: "18:00", nombre: "Box", coach: "Coach Beto", dura: 60, nivel: 3 },
    { hora: "19:15", nombre: "Spinning", coach: "Coach Dani", dura: 45, nivel: 2 }
  ],
  6: [ // Sábado
    { hora: "08:00", nombre: "Funcional en equipo", coach: "Coach Iván", dura: 60, nivel: 3 },
    { hora: "09:30", nombre: "Spinning", coach: "Coach Dani", dura: 45, nivel: 2 },
    { hora: "11:00", nombre: "Box para principiantes", coach: "Coach Beto", dura: 60, nivel: 2 }
  ],
  0: [] // Domingo: cerrado
};

const nombresDias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];


/* ----- 2. Utilidades de tiempo ----- */
// Convierte "18:30" en minutos desde medianoche (1110)
function aMinutos(texto) {
  const [h, m] = texto.split(":").map(Number);
  return h * 60 + m;
}

// Convierte 18:30 en "6:30 pm" para mostrarlo bonito
function formatoHora(texto) {
  let [h, m] = texto.split(":").map(Number);
  const sufijo = h >= 12 ? "pm" : "am";
  h = h % 12 || 12;
  return h + ":" + String(m).padStart(2, "0") + " " + sufijo;
}

// Igual que formatoHora, pero con "am/pm" más pequeño para la tabla
function formatoHoraTabla(texto) {
  const [hora, sufijo] = formatoHora(texto).split(" ");
  return hora + "<small>" + sufijo + "</small>";
}

function textoFalta(minutos) {
  if (minutos < 60) return "en " + minutos + " min";
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return "en " + h + " h" + (m ? " " + m + " min" : "");
}

// Hora del negocio: siempre usamos la hora de Sonora (America/Hermosillo),
// aunque quien visite la página esté en otra ciudad o en Estados Unidos.
// toLocaleString convierte la hora actual a la zona de Sonora y new Date la vuelve a leer.
const ZONA_NEGOCIO = "America/Hermosillo";
function horaDelNegocio() {
  return new Date(new Date().toLocaleString("en-US", { timeZone: ZONA_NEGOCIO }));
}

const ahora = horaDelNegocio();
const diaHoy = ahora.getDay();
const minutoHoy = ahora.getHours() * 60 + ahora.getMinutes();


/* ----- 3. Pintar las clases de un día ----- */
const lista = document.getElementById("clases-dia");
const botonesDia = document.querySelectorAll("#dias button");

function mostrarDia(dia) {
  const delDia = clases[dia] || [];
  lista.innerHTML = "";

  if (delDia.length === 0) {
    lista.innerHTML = '<li class="sin-clases">No hay clases este día.</li>';
    return;
  }

  let siguienteMarcada = false;

  delDia.forEach((c) => {
    const inicio = aMinutos(c.hora);
    const fin = inicio + c.dura;
    let clase = "clase";
    let estado = "";

    // Solo marcamos estados si estamos viendo el día de hoy
    if (dia === diaHoy) {
      if (minutoHoy >= fin) {
        clase += " terminada";
        estado = "Terminó";
      } else if (minutoHoy >= inicio) {
        clase += " en-curso";
        estado = "En curso";
      } else if (!siguienteMarcada) {
        clase += " siguiente";
        estado = "Siguiente, " + textoFalta(inicio - minutoHoy);
        siguienteMarcada = true;
      }
    }

    const li = document.createElement("li");
    li.className = clase;
    li.innerHTML = `
      <span class="clase-hora">${formatoHoraTabla(c.hora)}</span>
      <span>
        <span class="clase-nombre">${c.nombre}</span><br>
        <span class="clase-coach">${c.coach}, ${c.dura} min</span>
      </span>
      <span class="intensidad" data-nivel="${c.nivel}" role="img" aria-label="Intensidad ${c.nivel} de 3"><i></i><i></i><i></i></span>
      <span class="clase-estado">${estado}</span>
    `;
    lista.appendChild(li);
  });
}

// Pestañas de días
botonesDia.forEach((boton) => {
  const dia = Number(boton.dataset.dia);
  if (dia === diaHoy) boton.classList.add("es-hoy");

  boton.addEventListener("click", () => {
    botonesDia.forEach((b) => b.setAttribute("aria-selected", "false"));
    boton.setAttribute("aria-selected", "true");
    mostrarDia(dia);
  });
});

// Al abrir: el día de hoy (si es domingo, mostramos el lunes)
const diaInicial = diaHoy === 0 ? 1 : diaHoy;
document.querySelector(`#dias button[data-dia="${diaInicial}"]`).click();


/* ----- 4. Recuadro "Ahora en el gym" (portada) ----- */
(function actualizarAhora() {
  const caja = document.getElementById("ahora");
  const etiqueta = document.getElementById("ahora-etiqueta");
  const nombre = document.getElementById("ahora-clase");
  const detalle = document.getElementById("ahora-detalle");
  const deHoy = clases[diaHoy] || [];

  const enCurso = deHoy.find((c) => minutoHoy >= aMinutos(c.hora) && minutoHoy < aMinutos(c.hora) + c.dura);
  const proxima = deHoy.find((c) => aMinutos(c.hora) > minutoHoy);

  if (enCurso) {
    caja.classList.add("en-vivo");
    etiqueta.textContent = "En curso ahora";
    nombre.textContent = enCurso.nombre + " con " + enCurso.coach.replace("Coach ", "");
    detalle.textContent = proxima
      ? "Después: " + proxima.nombre + " a las " + formatoHora(proxima.hora)
      : "Es la última clase de hoy";
  } else if (proxima) {
    etiqueta.textContent = "Siguiente clase " + textoFalta(aMinutos(proxima.hora) - minutoHoy);
    nombre.textContent = proxima.nombre + ", " + formatoHora(proxima.hora);
    detalle.textContent = "Con " + proxima.coach + ". El área de pesas está abierta.";
  } else {
    etiqueta.textContent = "Hoy ya no hay clases";
    const manana = (diaHoy + 1) % 7;
    const primera = (clases[manana] || [])[0];
    nombre.textContent = primera ? "Mañana: " + primera.nombre : "Te esperamos el lunes";
    detalle.textContent = primera
      ? "A las " + formatoHora(primera.hora) + " con " + primera.coach
      : "Primera clase: Funcional a las 6:00 am";
  }
})();


/* ----- 5. Planes: mensual, trimestral, anual ----- */
// Precio total de cada plan según el periodo
const precios = {
  mensual:    { pesas: 450,  completo: 650,  estudiante: 380 },
  trimestral: { pesas: 1250, completo: 1800, estudiante: 1050 },
  anual:      { pesas: 4500, completo: 6500, estudiante: 3800 }
};
const textoPeriodo = { mensual: "al mes", trimestral: "cada 3 meses", anual: "al año" };
const meses = { mensual: 1, trimestral: 3, anual: 12 };

function mostrarPrecios(periodo) {
  document.querySelectorAll(".monto").forEach((el) => {
    const plan = el.dataset.plan;
    el.textContent = "$" + precios[periodo][plan].toLocaleString("es-MX");

    // Cuánto ahorras contra pagar mes por mes
    const ahorro = precios.mensual[plan] * meses[periodo] - precios[periodo][plan];
    const caja = document.querySelector(`[data-ahorro="${plan}"]`);
    caja.textContent = ahorro > 0 ? "Ahorras $" + ahorro.toLocaleString("es-MX") : "";
  });
  document.querySelectorAll("[data-por]").forEach((el) => (el.textContent = textoPeriodo[periodo]));
}

document.querySelectorAll(".periodo button").forEach((boton) => {
  boton.addEventListener("click", () => {
    document.querySelectorAll(".periodo button").forEach((b) => b.setAttribute("aria-checked", "false"));
    boton.setAttribute("aria-checked", "true");
    mostrarPrecios(boton.dataset.periodo);
  });
});


/* ----- 6. Horario de apertura: marcar hoy ----- */
document.querySelectorAll("#horario-apertura tr").forEach((fila) => {
  if (fila.dataset.dias.split(",").map(Number).includes(diaHoy)) fila.classList.add("hoy");
});


/* ----- 7. Menú de celular ----- */
const botonMenu = document.getElementById("boton-menu");
const navegacion = document.getElementById("navegacion");
botonMenu.addEventListener("click", () => {
  const abierto = navegacion.classList.toggle("abierta");
  botonMenu.setAttribute("aria-expanded", abierto);
});
navegacion.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    navegacion.classList.remove("abierta");
    botonMenu.setAttribute("aria-expanded", "false");
  })
);
