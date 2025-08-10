/* simulador.js
   Entregable 1 - Simulador de Salidas Ciclistas
   - Usa prompt / confirm / alert.
   - Usa variables, constantes, arrays.
   - Incluye funciones (entrada → procesamiento → salida).
   - Usa condicionales y bucles.
   - Interacción principal vía Consola JS.
*/

/* ---------- CONSTANTES Y DATOS BASE ---------- */
const CALORIAS_POR_KM = 30; // valor aproximado de calorías por km (variable simplificada)
const VELOCIDAD_BASE_KMH = 18; // velocidad promedio base en km/h en terreno llano
const TERRAIN_SPEED_MOD = {
  "llano": 1.0,
  "colinas": 0.85,
  "montana": 0.7,
  "mixto": 0.9
};

// Array con talleres sugeridos (usamos para recomendaciones)
const TALLERES = [
  { nombre: "Taller Bicifix", ciudad: "Centro", contacto: "555-111" },
  { nombre: "ReparaBike", ciudad: "Norte", contacto: "555-222" },
  { nombre: "CicloTech", ciudad: "Sur", contacto: "555-333" }
];

/* ---------- VARIABLES (estado del simulador) ---------- */
let salidas = []; // array donde guardamos cada salida ingresada

/* ---------- FUNCIONES ---------- */

/* validarNumero: valida que la entrada sea un numero positivo; devuelve null si cancelar */
function validarNumero(input) {
  if (input === null) return null;
  const num = Number(input);
  if (Number.isNaN(num) || num <= 0) {
    return NaN;
  }
  return num;
}

/* obtenerEntradaSalida: pide al usuario los datos mediante prompt, devuelve objeto o null si canceló */
function obtenerEntradaSalida() {
  // Distancia
  let rawDist = prompt("Ingrese la distancia de la salida en km (ej: 12.5):");
  let distancia = validarNumero(rawDist);
  if (distancia === null) {
    console.warn("Ingreso de distancia cancelado por el usuario.");
    return null;
  }
  while (Number.isNaN(distancia)) {
    rawDist = prompt("Valor inválido. Ingrese la distancia en km (número mayor que 0):");
    distancia = validarNumero(rawDist);
    if (distancia === null) return null;
  }

  // Tipo de terreno (ofrecemos opciones)
  const opcionesTerreno = Object.keys(TERRAIN_SPEED_MOD).join(", ");
  let terreno = prompt(`Seleccione tipo de terreno (${opcionesTerreno}). Escribe: llano, colinas, montana, mixto`).toLowerCase();
  if (terreno === null) {
    console.warn("Ingreso de terreno cancelado por el usuario.");
    return null;
  }
  // validar y normalizar
  while (!TERRAIN_SPEED_MOD.hasOwnProperty(terreno)) {
    terreno = prompt(`Opción inválida. Escribe uno de: ${opcionesTerreno}`).toLowerCase();
    if (terreno === null) return null;
  }

  // Confirmar si quiere incluir una pausa técnica (stop)
  const necesitaParada = confirm("¿Planeas hacer alguna parada técnica en la ruta? (Aceptar = sí, Cancelar = no)");

  // Devolvemos un objeto con los datos de entrada
  return {
    distancia,
    terreno,
    necesitaParada
  };
}

/* procesarSalida: recibe entrada y calcula tiempo estimado y calorías; devuelve resultado */
function procesarSalida(entrada) {
  // velocidad estimada según terreno
  const mod = TERRAIN_SPEED_MOD[entrada.terreno];
  const velocidadEstim = VELOCIDAD_BASE_KMH * mod; // km/h

  // tiempo en horas
  const tiempoHoras = entrada.distancia / velocidadEstim;
  // convertir a horas y minutos para presentación
  const horas = Math.floor(tiempoHoras);
  const minutos = Math.round((tiempoHoras - horas) * 60);

  // calorías estimadas (simplificado)
  const caloriasEstim = Math.round(entrada.distancia * CALORIAS_POR_KM);

  // recomendación de taller (ejemplo: si necesita parada, sugerir el primero)
  let recomendacion = "No requiere parada técnica recomendada.";
  if (entrada.necesitaParada) {
    // sugerimos el taller con menor índice (simple demo)
    const taller = TALLERES[0];
    recomendacion = `Sugerencia: ${taller.nombre} (${taller.ciudad}) - contacto ${taller.contacto}`;
  }

  return {
    distancia: entrada.distancia,
    terreno: entrada.terreno,
    velocidadEstim: Number(velocidadEstim.toFixed(2)),
    tiempoHoras: Number(tiempoHoras.toFixed(3)),
    tiempoPresentacion: `${horas}h ${minutos}m`,
    calorias: caloriasEstim,
    recomendacion
  };
}

/* mostrarResultado: muestra por consola y por alert un resumen de la salida */
function mostrarResultado(resultado) {
  const texto = 
    `Resumen de salida:\n` +
    `- Distancia: ${resultado.distancia} km\n` +
    `- Terreno: ${resultado.terreno}\n` +
    `- Velocidad estimada: ${resultado.velocidadEstim} km/h\n` +
    `- Tiempo estimado: ${resultado.tiempoPresentacion} (${resultado.tiempoHoras} h)\n` +
    `- Calorías aprox.: ${resultado.calorias} kcal\n\n` +
    `${resultado.recomendacion}`;

  // Mostrar en consola (recomendado por consigna)
  console.groupCollapsed("Salida registrada");
  console.log(texto);
  console.groupEnd();

  // Mostrar alert para retroalimentación inmediata
  alert(texto);
}

/* registrarSalida: guarda el resultado en el array 'salidas' */
function registrarSalida(resultado) {
  salidas.push({
    fecha: new Date().toLocaleString(),
    distancia: resultado.distancia,
    terreno: resultado.terreno,
    tiempo: resultado.tiempoPresentacion,
    calorias: resultado.calorias,
    recomendacion: resultado.recomendacion
  });
}

/* mostrarResumenConsola: muestra un resumen de todas las salidas guardadas usando console.table */
function mostrarResumenConsola() {
  console.log("----- Resumen de todas las salidas registradas -----");
  if (salidas.length === 0) {
    console.log("No hay salidas registradas.");
    return;
  }
  console.table(salidas);
  // mostrar estadísticas simples: total distancia y calorías
  let totalDist = 0;
  let totalCal = 0;
  for (let i = 0; i < salidas.length; i++) {
    totalDist += salidas[i].distancia;
    totalCal += salidas[i].calorias;
  }
  console.log(`Distancia total registrada: ${totalDist.toFixed(2)} km`);
  console.log(`Calorías totales estimadas: ${totalCal} kcal`);
}

/* iniciarSimulador: función principal que orquesta el flujo (entrada → procesar → salida) */
function iniciarSimulador() {
  console.clear();
  console.log("Bienvenido al Simulador de Salidas Ciclistas (Entrega 1)");

  // Pedir al usuario cuántas salidas quiere simular (ejemplo de ciclo for)
  let rawCount = prompt("¿Cuántas salidas deseas registrar ahora? (escribe un número entero, ej: 2). Presiona Cancel para salir.");
  const countNum = validarNumero(rawCount);
  if (countNum === null) {
    alert("Simulador cancelado. No se registraron salidas.");
    return;
  }
  if (Number.isNaN(countNum) || !Number.isInteger(Number(countNum))) {
    alert("Número inválido. Se usará 1 salida por defecto.");
  }
  const cantidad = (Number.isInteger(Number(countNum)) && countNum > 0) ? Number(countNum) : 1;

  for (let i = 0; i < cantidad; i++) {
    console.log(`--- Registro de salida ${i + 1} de ${cantidad} ---`);
    const entrada = obtenerEntradaSalida();
    if (entrada === null) {
      console.log("Entrada cancelada. Se interrumpe el registro de salidas.");
      break;
    }
    const resultado = procesarSalida(entrada);
    // registrar en array y mostrar
    registrarSalida(resultado);
    mostrarResultado(resultado);
    // preguntar si desea continuar (ejemplo con confirm)
    const seguir = confirm("¿Deseas registrar otra salida? (Aceptar = sí, Cancelar = no)");
    if (!seguir) {
      console.log("Usuario decidió no continuar con más registros.");
      break;
    }
  }

  // Al final, mostrar resumen por consola
  mostrarResumenConsola();
  alert("Simulación finalizada. Revisa la Consola para ver el resumen completo.");
}

/* ---------- Exponer la función para ejecutarla desde la consola o botón ---------- */
window.iniciarSimulador = iniciarSimulador;

/* ---------- Autoejecución al cargar la página (opcional) ---------- */
// Si prefieres que el simulador NO inicie automáticamente, comenta la siguiente línea.
// iniciarSimulador(); // <-- descomenta si quieres auto-ejecución al cargar

/* ---------- Adición: Conectar el botón en el HTML si existe ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('btnIniciar');
  if (btn) {
    btn.addEventListener('click', () => iniciarSimulador());
  }
});
