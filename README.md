# Freedom System · Trading Hub

App web para la comunidad: diario de operaciones, análisis de rendimiento, registro emocional y Zona Zen.
Sitio estático (HTML + CSS + JS, sin build ni dependencias). Los datos se guardan en `localStorage` del dispositivo.

## Abrirla

Necesita servirse por HTTP (con doble clic el JavaScript no corre):

```
python -m http.server 8731 --directory freedom-system-app
```

y abrir http://localhost:8731

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Estructura, intro de arranque y barra lateral |
| `app.css` | Estilos (paleta oficial: `#010a03`, `#00ff41`, `#ff2442`, `#3d8bff`) |
| `app.js` | Datos, vistas (Inicio, Operaciones, Análisis, Emociones, Zona Zen), gráficos SVG y sonido |
| `games.js` | Los cinco juegos de la Zona Zen |
| `halcon.png` | Copia de `freedom-system/marca/logo-oscuro-512.png` |

## Secciones

- **Intro**: pantalla negra → línea de luz → polvo que converge → halcón con destello → nombre → «Pulsa para empezar» (Enter/clic) con acorde y flash. `Esc` o «Saltar» la omiten.
- **Operaciones**: P/L y múltiplo R se calculan solos (entrada, salida, stop, tamaño, valor por punto, comisiones). Emoción antes/después y «respeté el plan». Exportar CSV, copia JSON y restaurar.
- **Análisis**: P/L, profit factor, expectativa, drawdown, rachas, curva de capital, por día/hora/setup/activo, P/L medio según emoción al entrar, coste de saltarse el plan y calendario mensual.
- **Emociones**: check-in con 12 emociones, intensidad, momento y disparadores; recomienda un juego. Si la emoción es negativa e intensa (≥6) lleva directo a la Zona Zen.
- **Regla de enfriamiento**: aviso en Inicio tras dos pérdidas seguidas hoy o un check-in negativo intenso en las últimas 3 h.
- **Zona Zen**: respiración resonante (6/min, caja, suspiro doble), plástico de burbujas, jardín zen, bloques de flujo (sin game over) y gemas (combina tres, sin reloj).

## Pendiente antes de abrirla a la comunidad

Es un prototipo de un solo usuario: no hay cuentas, servidor ni sincronización entre dispositivos.
Para la comunidad hacen falta autenticación, base de datos por usuario y alojamiento con HTTPS.
