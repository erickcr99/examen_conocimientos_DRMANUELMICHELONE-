/**
 * Grilla genérica que renderiza un array 2D de celdas (0 ó 1).
 * Usada por RulesIllustration y FamousPatterns.
 *
 * @param {{ cells: number[][] }} props
 */
export default function MiniGrid({ cells }) {
    return (
        <div
            style={{
                display: "inline-grid",
                gridTemplateColumns: `repeat(${cells[0].length}, 16px)`,
                gap: 1,
            }}
        >
            {cells.flat().map((c, i) => (
                <div
                    key={i}
                    style={{
                        width: 16,
                        height: 16,
                        borderRadius: 2,
                        backgroundColor: c ? "#facc15" : "#2d1b69",
                    }}
                />
            ))}
        </div>
    );
}
