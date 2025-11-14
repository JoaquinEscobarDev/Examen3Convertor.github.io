const API_BASE_URL = "https://mindicador.cl/api";

const montoInput = document.querySelector("#monto");
const monedaSelect = document.querySelector("#moneda");
const btnConvertir = document.querySelector("#btn-convertir");
const resultadoEl = document.querySelector("#resultado");
const errorEl = document.querySelector("#error");
const graficoCanvas = document.querySelector("#grafico");

let grafico;

// Formatea monto en CLP
const formatearCLP = (valor) =>
  new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 2,
  }).format(valor);

// ---------------------------
// 1. OBTENER TODAS LAS MONEDAS
// ---------------------------
async function cargarMonedas() {
  try {
    const respuesta = await fetch(API_BASE_URL);
    const data = await respuesta.json();

    // Filtrar solo indicadores útiles para convertir
    const indicadores = Object.values(data).filter((item) => {
      return (
        item.codigo &&
        item.valor &&
        (item.unidad_medida === "Pesos" || item.unidad_medida === "Dólar")
      );
    });

    // Rellenar select dinámicamente
    indicadores.forEach((ind) => {
      const option = document.createElement("option");
      option.value = ind.codigo;
      option.textContent = `${ind.nombre} (${ind.codigo.toUpperCase()})`;
      monedaSelect.appendChild(option);
    });
  } catch (e) {
    console.error(e);
    errorEl.textContent =
      "No se pudieron cargar las monedas desde mindicador.cl";
  }
}

// ---------------------------
// 2. OBTENER VALORES HISTÓRICOS
// ---------------------------
async function obtenerIndicador(moneda) {
  const url = `${API_BASE_URL}/${moneda}`;

  const respuesta = await fetch(url);
  if (!respuesta.ok) {
    throw new Error(`Error al consultar ${moneda}`);
  }

  return await respuesta.json();
}

// ---------------------------
// 3. RENDERIZAR GRÁFICO
// ---------------------------
function renderizarGrafico(indicador) {
  const serie = indicador.serie.slice(0, 10).reverse();

  const labels = serie.map((punto) =>
    new Date(punto.fecha).toLocaleDateString("es-CL")
  );
  const valores = serie.map((punto) => punto.valor);

  const data = {
    labels,
    datasets: [
      {
        label: `Últimos 10 días (${indicador.nombre})`,
        data: valores,
        borderColor: "rgb(56, 189, 248)",
        backgroundColor: "rgba(56, 189, 248, 0.2)",
        tension: 0.25,
      },
    ],
  };

  if (grafico) grafico.destroy();
  grafico = new Chart(graficoCanvas, { type: "line", data });
}

// ---------------------------
// 4. CONVERSIÓN
// ---------------------------
async function manejarConversion() {
  resultadoEl.textContent = "";
  errorEl.textContent = "";

  const monto = Number(montoInput.value);
  const moneda = monedaSelect.value;

  if (!monto || monto <= 0) {
    errorEl.textContent = "Ingresa un monto mayor que 0.";
    return;
  }

  try {
    const indicador = await obtenerIndicador(moneda);
    const valorActual = indicador.serie[0].valor;

    const resultado = monto / valorActual;

    resultadoEl.textContent = `${formatearCLP(
      monto
    )} equivalen a ${resultado.toFixed(2)} ${moneda.toUpperCase()}`;

    renderizarGrafico(indicador);
  } catch (error) {
    console.error(error);
    errorEl.textContent = "Error consultando la API. Intenta más tarde.";
  }
}

// EVENTOS
btnConvertir.addEventListener("click", manejarConversion);
montoInput.addEventListener("keyup", (e) => e.key === "Enter" && manejarConversion());

// Cargar monedas al inicio
cargarMonedas();
