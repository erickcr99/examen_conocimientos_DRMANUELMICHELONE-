import MiniGrid from "./MiniGrid";
import { TYPE_COLORS, TYPE_LABELS } from "../constants/types";

/**
 * Muestra tarjetas de los patrones más icónicos del Juego de la Vida:
 * Bloque, Colmena, Blinker, Sapo y Glider.
 */
export default function FamousPatterns() {
    const patterns = [
        {
            name: "Bloque",
            desc: "Naturaleza muerta más simple. 4 celdas en cuadrado, permanece idéntica por siempre.",
            cells: [[1, 1], [1, 1]],
            type: "still",
        },
        {
            name: "Colmena",
            desc: "Naturaleza muerta de 6 celdas. Cada celda tiene exactamente 2 o 3 vecinos.",
            cells: [[0, 1, 1, 0], [1, 0, 0, 1], [0, 1, 1, 0]],
            type: "still",
        },
        {
            name: "Blinker",
            desc: "El oscilador más simple. Alterna entre horizontal y vertical con período 2.",
            cells: [[0, 1, 0], [0, 1, 0], [0, 1, 0]],
            type: "oscillator",
        },
        {
            name: "Sapo (Toad)",
            desc: "Oscilador de período 2. Dos filas desfasadas que \"respiran\".",
            cells: [[0, 1, 1, 1], [1, 1, 1, 0]],
            type: "oscillator",
        },
        {
            name: "Glider",
            desc: "El deslizador: se mueve en diagonal. Descubierto por Richard Guy en 1970, el patrón más icónico del Juego de la Vida.",
            cells: [[0, 1, 0], [0, 0, 1], [1, 1, 1]],
            type: "complex",
        },
    ];

    return (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 14,
                margin: "16px 0",
            }}
        >
            {patterns.map((p, i) => (
                <div
                    key={i}
                    style={{
                        background: "rgba(0,0,0,0.2)",
                        borderRadius: 12,
                        padding: "14px",
                        border: `1px solid ${TYPE_COLORS[p.type]}33`,
                        textAlign: "center",
                    }}
                >
                    <div
                        style={{
                            fontFamily: "'Space Grotesk'",
                            fontWeight: 700,
                            color: "#facc15",
                            fontSize: 15,
                            marginBottom: 4,
                        }}
                    >
                        {p.name}
                    </div>
                    <div style={{ display: "flex", justifyContent: "center", margin: "8px 0" }}>
                        <MiniGrid cells={p.cells} />
                    </div>
                    <div style={{ fontSize: 12, color: "#c4b5fd", lineHeight: 1.5 }}>{p.desc}</div>
                    <span
                        style={{
                            display: "inline-block",
                            marginTop: 6,
                            fontSize: 10,
                            fontFamily: "'JetBrains Mono'",
                            color: TYPE_COLORS[p.type],
                            background: TYPE_COLORS[p.type] + "22",
                            padding: "2px 8px",
                            borderRadius: 10,
                        }}
                    >
                        {TYPE_LABELS[p.type]}
                    </span>
                </div>
            ))}
        </div>
    );
}
