const API_BASE_URL = "https://mindicador.cl/api";

// Elementos del DOM
const montoInput = document.querySelector("#monto");
const monedaSelect = document.querySelector("#moneda");
const btnConvertir = document.querySelector("#btn-convertir");
const resultadoEl = document.querySelector("#resultado");
const errorEl = document.querySelector("#error");
const graficoCanvas = document.querySelector("#grafico");

let grafico = null;
let cargando = false;

// ---------------------------
// Formateador CLP
// ---------------------------
const formatearCLP = (valor) =>
  valor.toLocaleString("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 2,
  });

// ---------------------------
// 1. CARGAR MONEDAS
// ---------------------------
async function cargarMonedas() {
  try {
    monedaSelect.innerHTML = "<option disabled selected>Cargando…</option>";

    const respuesta = await fetch(API_BASE_URL);
    if (!respuesta.ok) throw new Error("Error al cargar monedas");

    const data = await respuesta.json();

    // Filtrar indicadores útiles
    let indicadores = Object.values(data).filter((item) => {
      return (
        item.codigo &&
        item.valor &&
        (item.unidad_medida === "Pesos" || item.unidad_medida === "Dólar")
      );
    });

    // Ordenar por nombre
    indicadores.sort((a, b) => a.nombre.localeCompare(b.nombre));

    monedaSelect.innerHTML = "";

    indicadores.forEach((ind) => {
      const option = document.createElement("option");

      const codigoMayus = ind.codigo.toUpperCase();

      // Evitar nombre repetido (UF) (UF)
      const nombreLimpio = ind.nombre.includes(codigoMayus)
        ? ind.nombre
        : `${ind.nombre} (${codigoMayus})`;

      option.value = ind.codigo;
      option.textContent = nombreLimpio;

      monedaSelect.appendChild(option);
    });
  } catch (error) {
    console.error(error);
    monedaSelect.innerHTML =
      "<option disabled>Error al cargar las monedas</option>";
  }
}

// ---------------------------
// 2. OBTENER SERIE DE LA MONEDA
// ---------------------------
async function obtenerIndicador(moneda) {
  const url = `${API_BASE_URL}/${moneda}`;

  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error("Error al consultar indicador");

  return await respuesta.json();
}

// ---------------------------
// 3. GRAFICAR
// ---------------------------
function renderizarGrafico(indicador) {
  if (!indicador.serie || indicador.serie.length === 0) {
    errorEl.textContent = "No hay datos históricos disponibles.";
    return;
  }

  const ultimos10 = indicador.serie.slice(0, 10).reverse();

  const labels = ultimos10.map((p) =>
    new Date(p.fecha).toLocaleDateString("es-CL")
  );
  const valores = ultimos10.map((p) => p.valor);

  const data = {
    labels,
    datasets: [
      {
        label: `Últimos 10 días (${indicador.nombre})`,
        data: valores,
        borderColor: "rgb(56, 189, 248)",
        backgroundColor: "rgba(56, 189, 248, 0.2)",
        tension: 0.25,
        borderWidth: 2,
        pointRadius: 3,
      },
    ],
  };

  if (grafico) grafico.destroy();

  grafico = new Chart(graficoCanvas, {
    type: "line",
    data,
    options: {
      responsive: true,
      plugins: {
        legend: { labels: { color: "#fff" } },
      },
      scales: {
        x: { ticks: { color: "#fff" } },
        y: { ticks: { color: "#fff" } },
      },
    },
  });
}

// ---------------------------
// 4. CONVERSIÓN
// ---------------------------
async function manejarConversion() {
  if (cargando) return;

  resultadoEl.textContent = "";
  errorEl.textContent = "";
  btnConvertir.classList.add("loading");

  const monto = Number(montoInput.value);
  const moneda = monedaSelect.value;

  if (!monto || monto <= 0) {
    errorEl.textContent = "⚠️ Ingresa un monto válido.";
    btnConvertir.classList.remove("loading");
    return;
  }

  cargando = true;

  try {
    const indicador = await obtenerIndicador(moneda);

    if (!indicador.serie || indicador.serie.length === 0) {
      throw new Error("No hay datos disponibles para esta moneda.");
    }

    const valorActual = indicador.serie[0].valor;
    const resultado = monto / valorActual;

    resultadoEl.textContent = `${formatearCLP(monto)} equivalen a ${resultado.toFixed(
      2
    )} ${moneda.toUpperCase()}`;

    renderizarGrafico(indicador);
  } catch (error) {
    console.error(error);
    errorEl.textContent =
      "❌ Error al consultar la API. Intenta nuevamente.";
  }

  cargando = false;
  btnConvertir.classList.remove("loading");
}

// ---------------------------
// EVENTOS
// ---------------------------
btnConvertir.addEventListener("click", manejarConversion);
montoInput.addEventListener("keyup", (e) => {
  if (e.key === "Enter") manejarConversion();
});

// Cargar monedas al iniciar
cargarMonedas();
