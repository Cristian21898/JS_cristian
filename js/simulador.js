/* simulador.js - Proyecto Final */

/* ---------- CONSTANTES ---------- */
const CALORIAS_POR_KM = 30;
const VELOCIDAD_BASE_KMH = 18;
const TERRAIN_SPEED_MOD = {
  llano: 1.0,
  colinas: 0.85,
  montana: 0.7,
  mixto: 0.9
};

/* ---------- ESTADO ---------- */
let talleres = [];
let salidas = JSON.parse(localStorage.getItem("salidas")) || [];

/* ---------- FUNCIONES ---------- */
async function cargarTalleres() {
  try {
    const res = await fetch("data/talleres.json");
    talleres = await res.json();
  } catch (error) {
    console.error("Error al cargar talleres:", error);
  }
}

function procesarSalida(distancia, terreno, necesitaParada) {
  const mod = TERRAIN_SPEED_MOD[terreno];
  const velocidadEstim = VELOCIDAD_BASE_KMH * mod;
  const tiempoHoras = distancia / velocidadEstim;

  const horas = Math.floor(tiempoHoras);
  const minutos = Math.round((tiempoHoras - horas) * 60);

  const caloriasEstim = Math.round(distancia * CALORIAS_POR_KM);

  let recomendacion = "No requiere parada técnica.";
  if (necesitaParada && talleres.length > 0) {
    const taller = talleres[0]; // Simulamos el primero como recomendación
    recomendacion = `Sugerencia: ${taller.nombre} (${taller.ciudad}) - ${taller.contacto}`;
  }

  return {
    fecha: new Date().toLocaleString(),
    distancia,
    terreno,
    tiempo: `${horas}h ${minutos}m`,
    calorias: caloriasEstim,
    recomendacion
  };
}

function mostrarResultado(resultado) {
  const contenedor = document.getElementById("resultadoActual");
  contenedor.innerHTML = `
    <p><strong>Distancia:</strong> ${resultado.distancia} km</p>
    <p><strong>Terreno:</strong> ${resultado.terreno}</p>
    <p><strong>Tiempo estimado:</strong> ${resultado.tiempo}</p>
    <p><strong>Calorías:</strong> ${resultado.calorias} kcal</p>
    <p><strong>${resultado.recomendacion}</strong></p>
  `;

  // Usamos SweetAlert2 como retroalimentación
  Swal.fire({
    title: "¡Salida registrada!",
    text: `Distancia: ${resultado.distancia} km - Tiempo: ${resultado.tiempo}`,
    icon: "success",
    confirmButtonText: "Ok"
  });
}

function actualizarHistorial() {
  const tbody = document.querySelector("#tablaHistorial tbody");
  tbody.innerHTML = "";
  salidas.forEach(salida => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${salida.fecha}</td>
      <td>${salida.distancia}</td>
      <td>${salida.terreno}</td>
      <td>${salida.tiempo}</td>
      <td>${salida.calorias}</td>
      <td>${salida.recomendacion}</td>
    `;
    tbody.appendChild(tr);
  });
}

/* ---------- EVENTOS ---------- */
document.addEventListener("DOMContentLoaded", async () => {
  await cargarTalleres();
  actualizarHistorial();

  const form = document.getElementById("formSalida");
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const distancia = parseFloat(document.getElementById("distancia").value);
    const terreno = document.getElementById("terreno").value;
    const parada = document.getElementById("parada").checked;

    if (!distancia || distancia <= 0) {
      Swal.fire({
        title: "Error",
        text: "Por favor ingresa una distancia válida.",
        icon: "error"
      });
      return;
    }

    const resultado = procesarSalida(distancia, terreno, parada);
    salidas.push(resultado);
    localStorage.setItem("salidas", JSON.stringify(salidas));

    mostrarResultado(resultado);
    actualizarHistorial();

    form.reset();
  });
});