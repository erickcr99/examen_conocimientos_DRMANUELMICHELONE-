import MiniGrid from "./MiniGrid";

/**
 * Muestra 4 ejemplos visuales de las reglas de Conway:
 * soledad, supervivencia, nacimiento y sobrepoblación.
 * Cada ejemplo muestra el estado antes y después de aplicar las reglas.
 */
export default function RulesIllustration() {
    const examples = [
        {
            label: "Soledad",
            desc: "0–1 vecinos → muere",
            grid: [[0, 0, 0], [0, 1, 0], [0, 1, 0]],
            next: [[0, 0, 0], [0, 0, 0], [0, 0, 0]],
            color: "#ef4444",
        },
        {
            label: "Sobrevive",
            desc: "2–3 vecinos → vive",
            grid: [[1, 1, 0], [0, 1, 0], [0, 0, 0]],
            next: [[1, 1, 0], [1, 1, 0], [0, 0, 0]],
            color: "#22c55e",
        },
        {
            label: "Nace",
            desc: "Exacto 3 vecinos → nace",
            grid: [[1, 0, 1], [0, 0, 0], [0, 1, 0]],
            next: [[0, 0, 0], [0, 1, 0], [0, 0, 0]],
            color: "#3b82f6",
        },
        {
            label: "Sobrepoblación",
            desc: "4+ vecinos → muere",
            grid: [[1, 1, 1], [1, 1, 0], [0, 0, 0]],
            next: [[1, 0, 1], [1, 0, 1], [0, 0, 0]],
            color: "#f97316",
        },
    ];

    return (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 16,
                margin: "18px 0",
            }}
        >
            {examples.map((ex, ei) => (
                <div
                    key={ei}
                    style={{
                        background: "rgba(0,0,0,0.2)",
                        borderRadius: 12,
                        padding: "14px 16px",
                        border: `1px solid ${ex.color}33`,
                        textAlign: "center",
                    }}
                >
                    <div
                        style={{
                            fontFamily: "'Space Grotesk'",
                            fontWeight: 700,
                            color: ex.color,
                            fontSize: 14,
                            marginBottom: 4,
                        }}
                    >
                        {ex.label}
                    </div>
                    <div style={{ fontSize: 12, color: "#a78bfa", marginBottom: 10 }}>{ex.desc}</div>
                    <div
                        style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}
                    >
                        <MiniGrid cells={ex.grid} />
                        <span style={{ color: "#facc15", fontSize: 18 }}>→</span>
                        <MiniGrid cells={ex.next} />
                    </div>
                </div>
            ))}
        </div>
    );
}
