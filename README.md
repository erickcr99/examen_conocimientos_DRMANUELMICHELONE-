# 🧬 Analizador del Juego de la Vida de Conway — Cuadrícula 4×4

Herramienta interactiva que analiza **exhaustivamente** las 2¹⁶ = **65,536 configuraciones únicas** posibles en una cuadrícula de 4×4 celdas del Juego de la Vida de Conway, clasificándolas y permitiendo explorar su evolución paso a paso.

---

## 🔬 ¿Qué hace este proyecto?

Para cada una de las 65,536 configuraciones posibles:

1. Se coloca el patrón 4×4 en el centro de una cuadrícula de **20×20** (para permitir expansión).
2. Se simula hasta **500 generaciones**, detectando ciclos mediante hashing de estados.
3. Se clasifica el resultado en una de cuatro categorías:

| Categoría | Descripción |
|---|---|
| ☠️ **Muerta** | Todas las celdas mueren en algún momento |
| 🟡 **Naturaleza muerta** | Se estabiliza en un estado fijo (período 1) |
| 💫 **Oscilador** | Entra en un ciclo periódico (período ≥ 2) |
| 🌀 **Compleja** | No se resuelve en 500 generaciones (gliders, etc.) |

---

## ✨ Características

- ▶️ **Análisis no bloqueante**: procesamiento por lotes con `setTimeout` para no congelar la UI
- 📊 **Estadísticas globales**: conteo y porcentaje por categoría
- 📈 **Distribución por población inicial**: tabla de comportamiento según densidad inicial (C(16,k) combinaciones)
- 💫 **Osciladores por período**: filtrado interactivo por período de oscilación
- 📋 **Catálogo paginado** de 65,536 configuraciones con miniaturas, filtros y ordenamiento
- 🎮 **Simulador paso a paso**: reproduce la evolución de cualquier configuración seleccionada con controles de reproducción
- 🧠 **Secciones educativas**: explicación de las reglas, tipos de patrones y patrones famosos

---

## 🚀 Instalación y uso

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo (con hot reload)
npm run dev

# Construir para producción
npm run build

# Previsualizar build de producción
npm run preview
```

---

## 🗂️ Estructura del proyecto

```
src/
├── ConwayAnalyzer.jsx      # Componente principal (orquestador)
├── engine/
│   └── conway.js           # Motor de simulación y clasificación
├── constants/
│   └── types.js            # Colores, etiquetas, íconos e iconos por tipo
├── styles/
│   └── theme.js            # Estilos reutilizables (inline)
├── components/
│   ├── PatternGrid.jsx      # Miniatura 4×4 de una configuración
│   ├── SimulationPlayer.jsx # Reproductor animado de la evolución
│   ├── MiniGrid.jsx         # Cuadrícula genérica auxiliar
│   ├── RulesIllustration.jsx# Ilustración interactiva de las reglas
│   ├── FamousPatterns.jsx   # Galería de patrones clásicos
│   └── Collapsible.jsx      # Sección desplegable/colapsable
└── main.jsx
```

---

## 🛠️ Stack tecnológico

- **React 19** — UI declarativa con hooks (`useState`, `useMemo`, `useCallback`, `useRef`)
- **Vite 8** — Bundler ultrarrápido con HMR
- **JavaScript puro** — Motor de simulación sin dependencias externas
- **CSS-in-JS (inline styles)** — Estilos dinámicos con tema oscuro/violeta

---

## 📐 Las Reglas del Juego de la Vida

El universo es una cuadrícula donde cada celda puede estar **viva** o **muerta**. En cada generación:

- **☠ Soledad**: celda viva con 0 o 1 vecinos → muere
- **✓ Supervivencia**: celda viva con 2 o 3 vecinos → sobrevive
- **☠ Sobrepoblación**: celda viva con 4+ vecinos → muere
- **★ Nacimiento**: celda muerta con exactamente 3 vecinos → nace

---

## 📚 Referencias

- [LifeWiki — conwaylife.com](https://conwaylife.com/wiki/)
- [Wikipedia: Conway's Game of Life](https://en.wikipedia.org/wiki/Conway%27s_Game_of_Life)
- Libro: *Game of Life: Mathematics and Computation* — disponible gratuitamente en línea
