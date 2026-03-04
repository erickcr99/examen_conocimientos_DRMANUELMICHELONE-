import { useMemo } from "react";
import { indexToPattern } from "../engine/conway";

/**
 * Renderiza la cuadrícula 4x4 de un patrón dado por su índice.
 *
 * @param {{ idx: number, cellSize?: number, showBorder?: boolean }} props
 */
export default function PatternGrid({ idx, cellSize = 10, showBorder = true }) {
    const pattern = useMemo(() => indexToPattern(idx), [idx]);

    return (
        <div
            style={{
                display: "grid",
                gridTemplateColumns: `repeat(4, ${cellSize}px)`,
                gridTemplateRows: `repeat(4, ${cellSize}px)`,
                gap: "1px",
                border: showBorder ? "1px solid rgba(255,255,255,0.1)" : "none",
                borderRadius: 3,
                overflow: "hidden",
            }}
        >
            {pattern.flat().map((cell, i) => (
                <div
                    key={i}
                    style={{
                        width: cellSize,
                        height: cellSize,
                        backgroundColor: cell ? "#facc15" : "#2d1b69",
                    }}
                />
            ))}
        </div>
    );
}
