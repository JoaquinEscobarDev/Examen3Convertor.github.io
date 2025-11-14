# Conversor de Monedas – API mindicador.cl

Aplicación web que permite convertir pesos chilenos (CLP) a distintas monedas disponibles en la API oficial de **mindicador.cl**, mostrando además un gráfico con los últimos 10 días de la moneda seleccionada.

## 🚀 Funcionalidades

- Obtención de datos en tiempo real desde https://mindicador.cl/api  
- Conversión de CLP según la moneda seleccionada  
- Select autogenerado con las monedas útiles para conversión  
- Gráfico dinámico de los últimos 10 días con Chart.js  
- Manejo de errores con try/catch  
- Interfaz moderna con animaciones y efectos visuales  
- Diseño responsive para dispositivos móviles (incluido iPhone 5)

## 📁 Estructura del proyecto

index.html
css/
style.css
js/
main.js


## 🛠 Tecnologías utilizadas

- HTML5  
- CSS3 (flexbox, animaciones, media queries)  
- JavaScript (fetch API, async/await, ES Modules)  
- Chart.js  
- API de mindicador.cl  

## ▶️ Cómo usar

1. Ingresa un monto en pesos chilenos (CLP).
2. Selecciona la moneda a convertir.
3. Haz clic en **Convertir**.
4. Se mostrará el resultado y el gráfico histórico.
