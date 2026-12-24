# Nochebuena Trivia Familiar 🎄

Juego multijugador de trivia para la cena de Nochebuena (13 a 65+ años) con pantalla proyectada en TV y controles móviles de 4 botones (`A / B / C / D`) vía código QR.

## Características
- **2 dinámicas:** *Choque de Generaciones* (52 preguntas) y *Consenso Familiar* (48 preguntas) — **100 preguntas** sin repetirse entre partidas.
- **3 niveles de dificultad:** Fácil (`500 pts`), Media (`1,000 pts`) y Difícil (`1,500 pts`) con puntaje proporcional por velocidad + Comodín x2.
- **2 modalidades:** *Todos contra todos* y *Por familias* (promedio justo).
- **20 integrantes pre-cargados** en orden alfabético con foto recortada transparente + opción para agregar invitados.
- **Avance 100% automático** (Pregunta → Respuesta → Ganador y marcador con fotos → Siguiente pregunta → Podio final con confeti).

## Opción 1: Subirlo gratis a Internet (Render — Recomendado)
Ideal para que cualquiera se una escaneando el QR de la TV, ya sea con Wi-Fi o datos móviles:

1. Sube esta carpeta a un repositorio en tu cuenta de **GitHub**.
2. Entra a [render.com](https://render.com) → **New +** → **Blueprint** (o **Web Service**).
3. Selecciona tu repositorio `nochebuena-trivia`. Render detectará `render.yaml` automáticamente.
4. Haz clic en **Apply / Deploy** (plan Free).
5. Cuando esté en línea, abre `https://tu-app.onrender.com/tv` en la TV o laptop conectada por HDMI. El código QR apuntará automáticamente a `https://tu-app.onrender.com/play?room=XXXX`.

## Opción 2: Correrlo en tu laptop (Wi-Fi de casa, sin internet)
```bash
npm install
npm start
```
Abre `http://localhost:3000/tv` en tu navegador conectado a la TV por HDMI. El QR se generará automáticamente con la IP de tu Wi-Fi local para que todos los celulares en la misma red puedan escanearlo.
