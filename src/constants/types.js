// ─── Constantes de tipos de patrones de Conway ────────────────────────────────
// Define los 4 posibles destinos de una configuración y sus metadatos visuales.

/** Colores asociados a cada tipo de patrón */
export const TYPE_COLORS = {
    dead: "#ef4444",
    still: "#22c55e",
    oscillator: "#3b82f6",
    complex: "#f97316",
};

/** Etiquetas completas para mostrar en la UI */
export const TYPE_LABELS = {
    dead: "Muerta",
    still: "Naturaleza muerta",
    oscillator: "Oscilador",
    complex: "Compleja (>500 gen)",
};

/** Etiquetas abreviadas para espacios reducidos (tarjetas del catálogo) */
export const TYPE_LABELS_SHORT = {
    dead: "Muerta",
    still: "N. Muerta",
    oscillator: "Oscilador",
    complex: "Compleja",
};

/** Descripciones largas para la sección educativa "Tipos de Patrones" */
export const TYPE_DESCRIPTIONS = {
    dead:
        "La configuración pierde todas sus celdas vivas. Puede morir en la primera generación (por soledad o sobrepoblación) o tras varias generaciones de actividad. La cuadrícula vacía (índice 0) es trivialmente muerta. Configuraciones con muy pocas celdas aisladas tienden a morir inmediatamente.",
    still:
        "La configuración alcanza un estado estable que no cambia nunca más (período 1). Cada celda viva tiene exactamente 2 o 3 vecinos vivos, y ninguna celda muerta tiene exactamente 3 vecinos vivos. Ejemplos clásicos: el Bloque (2×2), la Colmena, el Bote y la Barra de pan.",
    oscillator:
        "La configuración entra en un ciclo repetitivo de período ≥ 2, alternando entre estados de forma infinita. El período indica cuántas generaciones tarda en volver al mismo estado. El más famoso es el Blinker (período 2). Períodos más altos son progresivamente más raros.",
    complex:
        "Tras 500 generaciones no se ha encontrado un ciclo ni ha muerto. Puede incluir deslizadores (gliders) que se alejan indefinidamente, patrones que crecen, o configuraciones con períodos extremadamente largos.",
};

/** Emojis representativos de cada tipo */
export const TYPE_ICONS = {
    dead: "💀",
    still: "🪨",
    oscillator: "💫",
    complex: "🚀",
};
