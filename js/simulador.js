/* simulador.js
    Entregable 2 - Simulador de Salidas Ciclistas
    Interacción DOM + Eventos + LocalStorage
*/

/* ---------- CONSTANTES Y DATOS BASE ---------- */
const CALORIAS_POR_KM = 30;
const VELOCIDAD_BASE_KMH = 18;
const TERRAIN_SPEED_MOD = {
  llano: 1.0,
  colinas: 0.85,
  montana: 0.7,
  mixto: 0.9
};

const TALLERES = [
  { nombre: "Taller Bicifix", ciudad: "Centro", contacto: "555-111" },
  { nombre: "ReparaBike", ciudad: "Norte", contacto: "555-222" },
  { nombre: "CicloTech", ciudad: "Sur", contacto: "555-333" }
];

/* ---------- ESTADO ---------- */
let salidas = JSON.parse(localStorage.getItem("salidas")) || [];

/* ---------- FUNCIONES ---------- */
function procesarSalida(distancia, terreno, necesitaParada) {
  const mod = TERRAIN_SPEED_MOD[terreno];
  const velocidadEstim = VELOCIDAD_BASE_KMH * mod;
  const tiempoHoras = distancia / velocidadEstim;

  const horas = Math.floor(tiempoHoras);
  const minutos = Math.round((tiempoHoras - horas) * 60);

  const caloriasEstim = Math.round(distancia * CALORIAS_POR_KM);

  let recomendacion = "No requiere parada técnica.";
  if (necesitaParada) {
    const taller = TALLERES[0];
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
document.addEventListener("DOMContentLoaded", () => {
  actualizarHistorial();

  const form = document.getElementById("formSalida");
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const distancia = parseFloat(document.getElementById("distancia").value);
    const terreno = document.getElementById("terreno").value;
    const parada = document.getElementById("parada").checked;

    if (!distancia || distancia <= 0) {
      alert("Por favor ingrese una distancia válida.");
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
