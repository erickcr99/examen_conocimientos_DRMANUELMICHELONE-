import { useState, useEffect, useRef } from "react";
import {
    indexToPattern,
    createGrid,
    placePattern,
    stepGrid,
    countLiveCells,
    SIM_SIZE,
    OFFSET,
} from "../engine/conway";
import { btnStyle } from "../styles/theme";

/**
 * Reproductor interactivo de la simulación de un patrón.
 * Pre-computa hasta 150 generaciones y permite reproducirlas
 * con controles de: inicio, anterior, play/pausa, siguiente, fin.
 *
 * @param {{ idx: number }} props
 */
export default function SimulationPlayer({ idx }) {
    const [gen, setGen] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [history, setHistory] = useState([]);
    const intervalRef = useRef(null);

    // Precalcula el historial de generaciones al cambiar el patrón
    useEffect(() => {
        const pattern = indexToPattern(idx);
        const grid = createGrid(SIM_SIZE);
        placePattern(grid, pattern);

        const hist = [grid];
        let current = grid;
        for (let g = 0; g < 150; g++) {
            const next = stepGrid(current, SIM_SIZE);
            hist.push(next);
            if (countLiveCells(next, SIM_SIZE) === 0) break;
            current = next;
        }
        setHistory(hist);
        setGen(0);
        setPlaying(false);
    }, [idx]);

    // Controla el intervalo de reproducción automática
    useEffect(() => {
        if (playing) {
            intervalRef.current = setInterval(() => {
                setGen((g) => {
                    if (g >= history.length - 1) {
                        setPlaying(false);
                        return g;
                    }
                    return g + 1;
                });
            }, 200);
        }
        return () => clearInterval(intervalRef.current);
    }, [playing, history.length]);

    if (!history.length) return null;

    const grid = history[gen];
    const viewR1 = Math.max(0, OFFSET - 3);
    const viewR2 = Math.min(SIM_SIZE, OFFSET + 7);
    const viewC1 = Math.max(0, OFFSET - 3);
    const viewC2 = Math.min(SIM_SIZE, OFFSET + 7);
    const cellSize = 18;

    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            {/* Cuadrícula de simulación */}
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: `repeat(${viewC2 - viewC1}, ${cellSize}px)`,
                    gap: "1px",
                    background: "rgba(255,255,255,0.05)",
                    borderRadius: 6,
                    padding: 2,
                }}
            >
                {Array.from({ length: (viewR2 - viewR1) * (viewC2 - viewC1) }, (_, i) => {
                    const r = viewR1 + Math.floor(i / (viewC2 - viewC1));
                    const c = viewC1 + (i % (viewC2 - viewC1));
                    const alive = grid[r][c];
                    const inOriginal =
                        r >= OFFSET && r < OFFSET + 4 && c >= OFFSET && c < OFFSET + 4;
                    return (
                        <div
                            key={i}
                            style={{
                                width: cellSize,
                                height: cellSize,
                                backgroundColor: alive
                                    ? "#facc15"
                                    : inOriginal && gen === 0
                                        ? "#3d2b79"
                                        : "#1a0f3d",
                                borderRadius: 2,
                            }}
                        />
                    );
                })}
            </div>

            {/* Controles */}
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button onClick={() => setGen(0)} style={btnStyle}>⏮</button>
                <button onClick={() => setGen(Math.max(0, gen - 1))} style={btnStyle}>◀</button>
                <button
                    onClick={() => setPlaying(!playing)}
                    style={{ ...btnStyle, width: 60, background: playing ? "#dc2626" : "#16a34a" }}
                >
                    {playing ? "⏸" : "▶"}
                </button>
                <button
                    onClick={() => setGen(Math.min(history.length - 1, gen + 1))}
                    style={btnStyle}
                >▶</button>
                <button onClick={() => setGen(history.length - 1)} style={btnStyle}>⏭</button>
            </div>

            {/* Contador de generación */}
            <div style={{ fontFamily: "'JetBrains Mono', monospace", color: "#a78bfa", fontSize: 13 }}>
                Gen {gen} / {history.length - 1} — Celdas vivas: {countLiveCells(grid, SIM_SIZE)}
            </div>
        </div>
    );
}
