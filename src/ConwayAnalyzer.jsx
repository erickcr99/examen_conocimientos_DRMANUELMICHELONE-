import { useState, useMemo, useCallback, useRef } from "react";

// Engine
import {
    classifyBatch,
    countInitialCells,
    countLiveCells,
    SIM_SIZE,
} from "./engine/conway";

// Constantes
import {
    TYPE_COLORS,
    TYPE_LABELS,
    TYPE_LABELS_SHORT,
    TYPE_DESCRIPTIONS,
    TYPE_ICONS,
} from "./constants/types";

// Estilos
import {
    sectionStyle,
    sectionTitleStyle,
    pageBtnStyle,
    hl,
    ac,
    ruleBox,
} from "./styles/theme";

// Componentes
import PatternGrid from "./components/PatternGrid";
import SimulationPlayer from "./components/SimulationPlayer";
import MiniGrid from "./components/MiniGrid";
import RulesIllustration from "./components/RulesIllustration";
import FamousPatterns from "./components/FamousPatterns";
import Collapsible from "./components/Collapsible";

// ─── Constantes del analizador ────────────────────────────────────────────────
const BATCH = 256;
const PAGE_SIZE = 80;

// ─── Componente principal ─────────────────────────────────────────────────────

/**
 * Analizador exhaustivo de las 2^16 = 65,536 configuraciones 4×4
 * del Juego de la Vida de Conway.
 */
export default function ConwayAnalyzer() {
    const [results, setResults] = useState(null);
    const [progress, setProgress] = useState(0);
    const [analyzing, setAnalyzing] = useState(false);
    const [done, setDone] = useState(false);
    const [filter, setFilter] = useState("all");
    const [periodFilter, setPeriodFilter] = useState(0);
    const [page, setPage] = useState(0);
    const [selectedIdx, setSelectedIdx] = useState(null);
    const [sortBy, setSortBy] = useState("index");
    const resultsRef = useRef(null);

    // ── Iniciar análisis por lotes (no bloquea la UI) ──────────────────────────
    const startAnalysis = useCallback(() => {
        const res = new Array(65536);
        resultsRef.current = res;
        setResults(null);
        setDone(false);
        setAnalyzing(true);
        setProgress(0);
        setPage(0);
        setSelectedIdx(null);

        let current = 0;
        function processBatch() {
            current = classifyBatch(current, BATCH, res);
            setProgress(current);
            if (current < 65536) {
                setTimeout(processBatch, 0);
            } else {
                setResults([...res]);
                setAnalyzing(false);
                setDone(true);
            }
        }
        processBatch();
    }, []);

    // ── Estadísticas globales ──────────────────────────────────────────────────
    const stats = useMemo(() => {
        if (!results) return null;
        const s = { dead: 0, still: 0, oscillator: 0, complex: 0, totalPeriods: {}, byInitPop: {} };
        for (let i = 0; i < results.length; i++) {
            const r = results[i];
            s[r.type]++;
            if (r.type === "oscillator")
                s.totalPeriods[r.period] = (s.totalPeriods[r.period] || 0) + 1;
            const pop = countInitialCells(i);
            if (!s.byInitPop[pop])
                s.byInitPop[pop] = { dead: 0, still: 0, oscillator: 0, complex: 0, total: 0 };
            s.byInitPop[pop][r.type]++;
            s.byInitPop[pop].total++;
        }
        return s;
    }, [results]);

    // ── Lista filtrada y ordenada del catálogo ─────────────────────────────────
    const filtered = useMemo(() => {
        if (!results) return [];
        let list = results.map((r, i) => ({ ...r, idx: i }));
        if (filter !== "all") list = list.filter((r) => r.type === filter);
        if (filter === "oscillator" && periodFilter > 0)
            list = list.filter((r) => r.period === periodFilter);
        if (sortBy === "period") list.sort((a, b) => b.period - a.period);
        else if (sortBy === "deathGen") list.sort((a, b) => b.deathGen - a.deathGen);
        else if (sortBy === "pop") list.sort((a, b) => b.finalPop - a.finalPop);
        return list;
    }, [results, filter, periodFilter, sortBy]);

    const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
    const pageItems = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

    const sortedPeriods = useMemo(() => {
        if (!stats?.totalPeriods) return [];
        return Object.entries(stats.totalPeriods)
            .map(([p, c]) => [Number(p), c])
            .sort((a, b) => a[0] - b[0]);
    }, [stats]);

    // ── Render ─────────────────────────────────────────────────────────────────
    return (
        <div
            style={{
                minHeight: "100vh",
                background: "linear-gradient(145deg, #0c0520 0%, #1a0a3e 40%, #0f0728 100%)",
                color: "#e2d9f3",
                fontFamily: "'Crimson Pro', Georgia, serif",
            }}
        >
            <link
                href="https://fonts.googleapis.com/css2?family=Crimson+Pro:wght@400;600;700&family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@400;600;700&display=swap"
                rel="stylesheet"
            />

            {/* ═══ HEADER ═══ */}
            <header
                style={{
                    textAlign: "center",
                    padding: "44px 20px 32px",
                    borderBottom: "1px solid rgba(250,204,21,0.15)",
                    background: "linear-gradient(180deg, rgba(250,204,21,0.04) 0%, transparent 100%)",
                }}
            >
                <h1
                    style={{
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontSize: "clamp(28px, 5vw, 48px)",
                        fontWeight: 700,
                        color: "#facc15",
                        margin: 0,
                        letterSpacing: "-1px",
                        textShadow: "0 0 60px rgba(250,204,21,0.3)",
                    }}
                >
                    El Juego de la Vida de Conway
                </h1>
                <p style={{ fontSize: "clamp(14px, 2.5vw, 20px)", color: "#a78bfa", marginTop: 8 }}>
                    Análisis exhaustivo de las 2<sup>16</sup> = 65,536 configuraciones en cuadrícula 4×4
                </p>
            </header>

            <div style={{ maxWidth: 1200, margin: "0 auto", padding: "30px 20px" }}>

                {/* ═══ SECCIONES EDUCATIVAS ═══ */}
                <Collapsible title="¿Qué es el Juego de la Vida?" icon="🧬" defaultOpen={!done}>
                    <p>
                        El <span style={hl}>Juego de la Vida</span> es un <span style={ac}>autómata celular</span> creado por el matemático británico{" "}
                        <span style={hl}>John Horton Conway</span> en 1970. No es realmente un "juego" con jugadores: es una simulación donde
                        tú defines un estado inicial y luego observas cómo evoluciona siguiendo reglas simples. Lo extraordinario es que de estas
                        reglas tan sencillas emergen comportamientos increíblemente complejos — tanto que se ha demostrado que el Juego de la Vida
                        es <span style={ac}>Turing-completo</span>, es decir, puede computar cualquier cosa que una computadora pueda computar.
                    </p>
                    <p>
                        Conway lo diseñó buscando un autómata celular que fuera <span style={hl}>impredecible</span>: que no fuera obvio,
                        al ver una configuración inicial, si ésta crecería sin límite, moriría, o haría algo interesante. Lo logró con creces.
                        El juego fue popularizado por Martin Gardner en su columna «Mathematical Games» de la revista <em>Scientific American</em> en octubre de 1970,
                        y desde entonces ha fascinado a matemáticos, programadores y artistas por igual.
                    </p>
                    <p style={{ color: "#a78bfa", fontSize: 14, fontStyle: "italic", marginTop: 12 }}>
                        Dato curioso: muchos patrones famosos, como el Glider (deslizador), se descubrieron por prueba y error.
                        ¡Exactamente eso hacemos aquí, pero de forma exhaustiva con las 65,536 configuraciones posibles en una cuadrícula 4×4!
                    </p>
                </Collapsible>

                <Collapsible title="Las Reglas" icon="📐" defaultOpen={!done}>
                    <p>
                        El universo del Juego de la Vida es una cuadrícula infinita de celdas, donde cada celda puede estar{" "}
                        <span style={hl}>viva</span> (amarilla) o <span style={{ color: "#7c6ca8", fontWeight: 600 }}>muerta</span> (púrpura).
                        En cada <span style={ac}>generación</span> (paso de tiempo), todas las celdas se actualizan simultáneamente según estas reglas:
                    </p>
                    <div style={ruleBox}>
                        <div style={{ marginBottom: 8 }}><span style={{ color: "#ef4444" }}>☠ Muerte por soledad:</span> Una celda viva con <strong>0 o 1</strong> vecinos vivos → muere.</div>
                        <div style={{ marginBottom: 8 }}><span style={{ color: "#22c55e" }}>✓ Supervivencia:</span> Una celda viva con <strong>2 o 3</strong> vecinos vivos → sigue viva.</div>
                        <div style={{ marginBottom: 8 }}><span style={{ color: "#f97316" }}>☠ Muerte por sobrepoblación:</span> Una celda viva con <strong>4 o más</strong> vecinos vivos → muere.</div>
                        <div><span style={{ color: "#3b82f6" }}>★ Nacimiento:</span> Una celda muerta con <strong>exactamente 3</strong> vecinos vivos → nace (se vuelve viva).</div>
                    </div>
                    <p style={{ fontSize: 14, color: "#c4b5fd" }}>
                        Cada celda tiene 8 vecinos (las celdas ortogonales y diagonales adyacentes). Las reglas se aplican
                        a <em>todas</em> las celdas al mismo tiempo — el nuevo estado se calcula a partir del estado anterior completo.
                        Esto se conoce como actualización <span style={ac}>síncrona</span>.
                    </p>
                    <RulesIllustration />
                </Collapsible>

                <Collapsible title="Tipos de Patrones" icon="🔬" defaultOpen={!done}>
                    <p>Tras dejar evolucionar una configuración, su destino cae en una de estas categorías fundamentales:</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16, margin: "18px 0" }}>
                        {Object.entries(TYPE_DESCRIPTIONS).map(([k, desc]) => (
                            <div
                                key={k}
                                style={{
                                    background: `linear-gradient(135deg, ${TYPE_COLORS[k]}0a, ${TYPE_COLORS[k]}05)`,
                                    border: `1px solid ${TYPE_COLORS[k]}33`,
                                    borderRadius: 14,
                                    padding: "18px 20px",
                                }}
                            >
                                <div style={{ fontFamily: "'Space Grotesk'", fontWeight: 700, color: TYPE_COLORS[k], fontSize: 16, marginBottom: 8 }}>
                                    {TYPE_ICONS[k]} {TYPE_LABELS[k]}
                                </div>
                                <div style={{ fontSize: 14, lineHeight: 1.7, color: "#c4b5fd" }}>{desc}</div>
                            </div>
                        ))}
                    </div>
                </Collapsible>

                <Collapsible title="Patrones Famosos" icon="⭐" defaultOpen={!done}>
                    <p>
                        A lo largo de décadas, la comunidad ha descubierto miles de patrones fascinantes. Estos son algunos de los más emblemáticos,
                        varios de los cuales <span style={hl}>caben en una cuadrícula 4×4</span> y serán identificados por nuestro análisis:
                    </p>
                    <FamousPatterns />
                    <p style={{ fontSize: 14, color: "#a78bfa", marginTop: 8 }}>
                        El Glider fue uno de los primeros patrones descubiertos por prueba y error por Richard Guy. Se mueve
                        un cuadro en diagonal cada 4 generaciones. En nuestro análisis, los gliders aparecen como configuraciones "complejas"
                        porque se desplazan fuera de su posición original y nunca regresan al mismo estado en el mismo lugar.
                    </p>
                </Collapsible>

                <Collapsible title="¿Qué hace este proyecto?" icon="🔎" defaultOpen={!done}>
                    <p>
                        Este proyecto analiza <span style={hl}>exhaustivamente</span> las <span style={hl}>2¹⁶ = 65,536</span> configuraciones
                        posibles de una cuadrícula de 4×4 celdas. Cada celda puede estar viva o muerta, y con 16 celdas eso nos da
                        2 × 2 × 2 × … (16 veces) = 65,536 combinaciones únicas.
                    </p>
                    <p>Para cada configuración el algoritmo hace lo siguiente:</p>
                    <div style={ruleBox}>
                        <div><span style={hl}>1.</span> Se coloca el patrón 4×4 en el centro de una cuadrícula más grande de <strong>20×20</strong> (para dar espacio de expansión).</div>
                        <div><span style={hl}>2.</span> Se simula hasta <strong>500 generaciones</strong>, almacenando un hash de cada estado para detectar repeticiones.</div>
                        <div><span style={hl}>3.</span> Si todas las celdas mueren → <span style={{ color: TYPE_COLORS.dead }}>Muerta</span> (se registra en qué generación).</div>
                        <div><span style={hl}>4.</span> Si se detecta un estado ya visto → es un ciclo. Período = 1 → <span style={{ color: TYPE_COLORS.still }}>Naturaleza muerta</span>; período ≥ 2 → <span style={{ color: TYPE_COLORS.oscillator }}>Oscilador</span>.</div>
                        <div><span style={hl}>5.</span> Si tras 500 generaciones no se resuelve → <span style={{ color: TYPE_COLORS.complex }}>Compleja</span>.</div>
                    </div>
                    <p style={{ fontSize: 14, color: "#c4b5fd" }}>
                        Haz clic en cualquier configuración del catálogo para ver su simulación paso a paso con controles de reproducción.
                        Puedes filtrar por tipo, por período de oscilación, y ordenar por distintos criterios.
                    </p>
                </Collapsible>

                {/* ═══ BOTÓN DE INICIO ═══ */}
                {!analyzing && !done && (
                    <div style={{ textAlign: "center", padding: "40px 0" }}>
                        <button
                            onClick={startAnalysis}
                            onMouseOver={(e) => (e.target.style.transform = "scale(1.05)")}
                            onMouseOut={(e) => (e.target.style.transform = "scale(1)")}
                            style={{
                                background: "linear-gradient(135deg, #facc15, #f59e0b)",
                                color: "#1a0a3e",
                                border: "none",
                                borderRadius: 14,
                                padding: "20px 56px",
                                fontSize: 22,
                                fontWeight: 700,
                                fontFamily: "'Space Grotesk', sans-serif",
                                cursor: "pointer",
                                boxShadow: "0 0 50px rgba(250,204,21,0.35)",
                                transition: "transform 0.2s",
                            }}
                        >
                            ▶ Iniciar Análisis de las 65,536 Configuraciones
                        </button>
                    </div>
                )}

                {/* ═══ BARRA DE PROGRESO ═══ */}
                {analyzing && (
                    <div style={{ textAlign: "center", padding: "50px 0" }}>
                        <div
                            style={{
                                width: "100%", maxWidth: 500, height: 14,
                                background: "#1e1145", borderRadius: 7,
                                margin: "0 auto 16px", overflow: "hidden",
                            }}
                        >
                            <div
                                style={{
                                    height: "100%",
                                    width: `${(progress / 65536) * 100}%`,
                                    background: "linear-gradient(90deg, #facc15, #f59e0b)",
                                    borderRadius: 7,
                                    transition: "width 0.1s",
                                    boxShadow: "0 0 20px rgba(250,204,21,0.4)",
                                }}
                            />
                        </div>
                        <p style={{ fontFamily: "'JetBrains Mono', monospace", color: "#a78bfa", fontSize: 15 }}>
                            Analizando... {progress.toLocaleString()} / 65,536 ({((progress / 65536) * 100).toFixed(1)}%)
                        </p>
                        <p style={{ fontSize: 14, color: "#7c6ca8", marginTop: 8 }}>
                            Simulando cada configuración hasta 500 generaciones en una cuadrícula 20×20...
                        </p>
                    </div>
                )}

                {/* ═══ RESULTADOS ═══ */}
                {done && stats && (
                    <>
                        {/* Encabezado de resultados */}
                        <div style={{ ...sectionStyle, textAlign: "center", background: "rgba(250,204,21,0.03)" }}>
                            <h2 style={{ ...sectionTitleStyle, justifyContent: "center", fontSize: 26 }}>
                                📊 Resultados del Análisis
                            </h2>
                            <p style={{ color: "#c4b5fd", maxWidth: 700, margin: "0 auto", fontSize: 15, lineHeight: 1.7 }}>
                                Se analizaron las <strong style={hl}>65,536</strong> configuraciones posibles. Haz clic en una tarjeta de categoría para filtrar,
                                y en cualquier patrón del catálogo para ver su simulación paso a paso.
                            </p>
                        </div>

                        {/* Tarjetas resumen */}
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
                            {Object.entries(TYPE_LABELS).map(([k, v]) => (
                                <div
                                    key={k}
                                    style={{
                                        background: `linear-gradient(135deg, ${TYPE_COLORS[k]}11, ${TYPE_COLORS[k]}08)`,
                                        border: `1px solid ${TYPE_COLORS[k]}33`,
                                        borderRadius: 14,
                                        padding: "22px 24px",
                                        cursor: "pointer",
                                        transition: "all 0.2s",
                                        outline: filter === k ? `2px solid ${TYPE_COLORS[k]}` : "none",
                                    }}
                                    onClick={() => { setFilter(filter === k ? "all" : k); setPage(0); setPeriodFilter(0); }}
                                >
                                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 34, fontWeight: 700, color: TYPE_COLORS[k] }}>
                                        {stats[k].toLocaleString()}
                                    </div>
                                    <div style={{ fontSize: 15, color: "#c4b5fd", marginTop: 4, fontWeight: 600 }}>{v}</div>
                                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: "#7c6ca8", marginTop: 2 }}>
                                        {((stats[k] / 65536) * 100).toFixed(2)}%
                                    </div>
                                    <div style={{ fontSize: 12, color: "#9380b5", marginTop: 8, lineHeight: 1.5 }}>
                                        {k === "dead" && "Configuraciones que pierden todas sus celdas vivas."}
                                        {k === "still" && "Se estabilizan sin cambiar jamás."}
                                        {k === "oscillator" && "Entran en un ciclo repetitivo infinito."}
                                        {k === "complex" && "No se resuelven en 500 generaciones."}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Distribución por población inicial */}
                        <Collapsible title="Distribución por Población Inicial" icon="📈" defaultOpen={false}>
                            <p style={{ fontSize: 14, color: "#c4b5fd", marginBottom: 14 }}>
                                ¿Influye el número de celdas vivas iniciales en el destino del patrón?
                                Esta tabla muestra cuántas configuraciones de cada tamaño caen en cada categoría.
                                Nota que hay C(16,k) configuraciones con k celdas vivas (distribución combinatoria).
                            </p>
                            <div style={{ overflowX: "auto" }}>
                                <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
                                    <thead>
                                        <tr>
                                            {["Celdas vivas", "Total configs", "Muertas", "N. Muertas", "Osciladores", "Complejas"].map((h, i) => (
                                                <th key={i} style={{ padding: "8px 10px", textAlign: "right", borderBottom: "1px solid rgba(250,204,21,0.2)", color: "#facc15", fontSize: 11 }}>{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {Array.from({ length: 17 }, (_, k) => {
                                            const d = stats.byInitPop[k];
                                            if (!d) return null;
                                            return (
                                                <tr key={k} style={{ background: k % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent" }}>
                                                    <td style={{ padding: "6px 10px", textAlign: "right", color: "#facc15" }}>{k}</td>
                                                    <td style={{ padding: "6px 10px", textAlign: "right", color: "#e2d9f3" }}>{d.total}</td>
                                                    <td style={{ padding: "6px 10px", textAlign: "right", color: TYPE_COLORS.dead }}>{d.dead}</td>
                                                    <td style={{ padding: "6px 10px", textAlign: "right", color: TYPE_COLORS.still }}>{d.still}</td>
                                                    <td style={{ padding: "6px 10px", textAlign: "right", color: TYPE_COLORS.oscillator }}>{d.oscillator}</td>
                                                    <td style={{ padding: "6px 10px", textAlign: "right", color: TYPE_COLORS.complex }}>{d.complex}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                            <p style={{ fontSize: 13, color: "#9380b5", marginTop: 12, lineHeight: 1.6 }}>
                                Observación: las configuraciones con pocas celdas (0–2) mueren casi siempre por soledad. La mayor diversidad de comportamientos
                                aparece entre 4 y 10 celdas vivas. Con 14–16 celdas, la sobrepoblación domina y muchas mueren rápidamente.
                                Las naturalezas muertas tienden a concentrarse en densidades intermedias.
                            </p>
                        </Collapsible>

                        {/* Osciladores por período */}
                        {sortedPeriods.length > 0 && (
                            <div style={{ ...sectionStyle, background: "rgba(59,130,246,0.04)", borderColor: "rgba(59,130,246,0.2)" }}>
                                <h3 style={{ ...sectionTitleStyle, color: "#3b82f6" }}>💫 Osciladores por Período</h3>
                                <p style={{ fontSize: 14, color: "#93c5fd", marginBottom: 14, lineHeight: 1.7 }}>
                                    El <span style={{ color: "#3b82f6", fontWeight: 600 }}>período</span> indica cuántas generaciones tarda un oscilador en volver a su estado original.
                                    Los de período 2 (como el Blinker y el Sapo) son los más comunes. Períodos más altos son progresivamente más raros y fascinantes.
                                    Haz clic en un período para filtrar el catálogo y explorar solo esos osciladores.
                                </p>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                                    {sortedPeriods.map(([p, c]) => (
                                        <button
                                            key={p}
                                            onClick={() => { setFilter("oscillator"); setPeriodFilter(periodFilter === p ? 0 : p); setPage(0); }}
                                            style={{
                                                background: periodFilter === p ? "#3b82f6" : "rgba(59,130,246,0.15)",
                                                color: periodFilter === p ? "#fff" : "#93c5fd",
                                                border: "1px solid rgba(59,130,246,0.3)",
                                                borderRadius: 8,
                                                padding: "6px 14px",
                                                cursor: "pointer",
                                                fontFamily: "'JetBrains Mono', monospace",
                                                fontSize: 13,
                                            }}
                                        >
                                            Período {p}: {c} config{c !== 1 ? "s" : ""}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* ═══ CATÁLOGO ═══ */}
                        <div style={{ ...sectionStyle, background: "rgba(250,204,21,0.02)" }}>
                            <h3 style={sectionTitleStyle}>📋 Catálogo de Configuraciones</h3>
                            <p style={{ fontSize: 14, color: "#c4b5fd", marginBottom: 16, lineHeight: 1.7 }}>
                                Explora las <strong style={hl}>{filtered.length.toLocaleString()}</strong> configuraciones
                                {filter !== "all" && <> filtradas por <strong style={{ color: TYPE_COLORS[filter] }}>{TYPE_LABELS[filter]}</strong></>}
                                {periodFilter > 0 && <> (período {periodFilter})</>}.
                                Cada miniatura muestra el estado inicial de la cuadrícula 4×4: las celdas amarillas están vivas, las púrpura están muertas.
                                Haz <strong style={hl}>clic</strong> en cualquiera para abrir el simulador interactivo y ver cómo evoluciona generación a generación.
                            </p>

                            {/* Barra de ordenamiento */}
                            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginBottom: 16 }}>
                                <span style={{ color: "#7c6ca8", fontSize: 13 }}>Ordenar por:</span>
                                {[["index", "Índice"], ["period", "Período"], ["deathGen", "Gen. muerte"], ["pop", "Población"]].map(([k, v]) => (
                                    <button
                                        key={k}
                                        onClick={() => { setSortBy(k); setPage(0); }}
                                        style={{
                                            background: sortBy === k ? "#facc1533" : "rgba(255,255,255,0.05)",
                                            color: sortBy === k ? "#facc15" : "#a78bfa",
                                            border: "1px solid " + (sortBy === k ? "#facc1555" : "rgba(255,255,255,0.1)"),
                                            borderRadius: 6,
                                            padding: "4px 12px",
                                            fontSize: 12,
                                            fontFamily: "'JetBrains Mono', monospace",
                                            cursor: "pointer",
                                        }}
                                    >
                                        {v}
                                    </button>
                                ))}
                                {filter !== "all" && (
                                    <button
                                        onClick={() => { setFilter("all"); setPeriodFilter(0); setPage(0); }}
                                        style={{
                                            background: "rgba(239,68,68,0.15)", color: "#f87171",
                                            border: "1px solid rgba(239,68,68,0.3)", borderRadius: 6,
                                            padding: "4px 12px", fontSize: 12,
                                            fontFamily: "'JetBrains Mono', monospace", cursor: "pointer",
                                        }}
                                    >
                                        ✕ Quitar filtro
                                    </button>
                                )}
                            </div>

                            {/* Grilla de patrones */}
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: 8, marginBottom: 20 }}>
                                {pageItems.map((item) => (
                                    <div
                                        key={item.idx}
                                        onClick={() => setSelectedIdx(selectedIdx === item.idx ? null : item.idx)}
                                        style={{
                                            background: selectedIdx === item.idx ? "rgba(250,204,21,0.15)" : "rgba(255,255,255,0.03)",
                                            border: `1px solid ${selectedIdx === item.idx ? "#facc1566" : "rgba(255,255,255,0.06)"}`,
                                            borderRadius: 10,
                                            padding: "10px 8px 8px",
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            gap: 4,
                                            cursor: "pointer",
                                            transition: "all 0.15s",
                                        }}
                                    >
                                        <PatternGrid idx={item.idx} cellSize={9} />
                                        <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: TYPE_COLORS[item.type], fontWeight: 700 }}>
                                            {TYPE_LABELS_SHORT[item.type]}{item.period > 1 ? ` P${item.period}` : ""}
                                        </span>
                                        <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 8, color: "#7c6ca8" }}>#{item.idx}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Paginación */}
                            {totalPages > 1 && (
                                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                                    <button onClick={() => setPage(0)} disabled={page === 0} style={{ ...pageBtnStyle, opacity: page === 0 ? 0.3 : 1 }}>⏮</button>
                                    <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} style={{ ...pageBtnStyle, opacity: page === 0 ? 0.3 : 1 }}>◀</button>
                                    <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 13, color: "#a78bfa", padding: "0 8px" }}>
                                        Pág {page + 1} / {totalPages}
                                    </span>
                                    <button onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1} style={{ ...pageBtnStyle, opacity: page >= totalPages - 1 ? 0.3 : 1 }}>▶</button>
                                    <button onClick={() => setPage(totalPages - 1)} disabled={page >= totalPages - 1} style={{ ...pageBtnStyle, opacity: page >= totalPages - 1 ? 0.3 : 1 }}>⏭</button>
                                </div>
                            )}
                        </div>

                        {/* ═══ DETALLE DEL PATRÓN SELECCIONADO ═══ */}
                        {selectedIdx !== null && results[selectedIdx] && (
                            <div
                                style={{
                                    background: "rgba(250,204,21,0.04)",
                                    border: "1px solid rgba(250,204,21,0.2)",
                                    borderRadius: 16,
                                    padding: "28px",
                                    marginBottom: 32,
                                }}
                            >
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 32, alignItems: "flex-start" }}>
                                    {/* Info del patrón */}
                                    <div style={{ textAlign: "center", minWidth: 200 }}>
                                        <h3 style={{ fontFamily: "'Space Grotesk'", color: "#facc15", margin: "0 0 12px", fontSize: 20 }}>
                                            Configuración #{selectedIdx}
                                        </h3>
                                        <PatternGrid idx={selectedIdx} cellSize={20} />
                                        <div style={{ marginTop: 14, fontFamily: "'JetBrains Mono'", fontSize: 14 }}>
                                            <div style={{ color: TYPE_COLORS[results[selectedIdx].type], fontWeight: 700, fontSize: 16, marginBottom: 6 }}>
                                                {TYPE_ICONS[results[selectedIdx].type]} {TYPE_LABELS[results[selectedIdx].type]}
                                            </div>
                                            {results[selectedIdx].period > 1 && (
                                                <div style={{ color: "#93c5fd" }}>Período: {results[selectedIdx].period} generaciones</div>
                                            )}
                                            {results[selectedIdx].type === "dead" && (
                                                <div style={{ color: "#f87171" }}>Muere en generación {results[selectedIdx].deathGen}</div>
                                            )}
                                            {results[selectedIdx].finalPop > 0 && (
                                                <div style={{ color: "#a78bfa" }}>Población final: {results[selectedIdx].finalPop} celdas</div>
                                            )}
                                            <div style={{ color: "#7c6ca8", marginTop: 4 }}>
                                                Celdas iniciales: {countInitialCells(selectedIdx)} de 16
                                            </div>
                                        </div>

                                        {/* Explicación contextual */}
                                        <div
                                            style={{
                                                marginTop: 14, padding: "12px 16px",
                                                background: "rgba(0,0,0,0.2)", borderRadius: 10,
                                                fontSize: 13, color: "#c4b5fd", lineHeight: 1.65, textAlign: "left",
                                            }}
                                        >
                                            <div style={{ fontFamily: "'Space Grotesk'", fontWeight: 600, color: "#a78bfa", fontSize: 12, marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>
                                                ¿Qué pasó?
                                            </div>
                                            {results[selectedIdx].type === "dead" && (
                                                <>Esta configuración no logró sobrevivir. Tras {results[selectedIdx].deathGen} {results[selectedIdx].deathGen === 1 ? "generación" : "generaciones"}, todas las celdas murieron
                                                    {results[selectedIdx].deathGen === 1 ? ". En la primera generación, ninguna celda tenía las condiciones necesarias (2–3 vecinos) para sobrevivir, y ninguna celda muerta tenía exactamente 3 vecinos para nacer." : " por una combinación acumulada de soledad y sobrepoblación."}</>
                                            )}
                                            {results[selectedIdx].type === "still" && (
                                                <>Esta configuración es perfectamente estable. Cada celda viva tiene exactamente 2 o 3 vecinos vivos (así que no muere), y ninguna celda muerta adyacente tiene exactamente 3 vecinos vivos (así que no nace ninguna nueva). Este equilibrio se mantiene por siempre — es una naturaleza muerta.</>
                                            )}
                                            {results[selectedIdx].type === "oscillator" && (
                                                <>Esta configuración oscila con período {results[selectedIdx].period}: después de {results[selectedIdx].period} generación{results[selectedIdx].period > 1 ? "es" : ""} regresa exactamente al mismo estado. Esto se repite infinitamente. Observa en la simulación cómo las celdas "respiran" entre los estados del ciclo.</>
                                            )}
                                            {results[selectedIdx].type === "complex" && (
                                                <>Esta configuración no se estabilizó ni murió tras 500 generaciones de simulación. Puede contener un deslizador (glider) que se aleja indefinidamente, tener un período extremadamente largo, o generar estructuras que se expanden. Observa la simulación para entender su comportamiento.</>
                                            )}
                                        </div>
                                    </div>

                                    {/* Simulación en vivo */}
                                    <div style={{ flex: 1, minWidth: 250 }}>
                                        <h4 style={{ fontFamily: "'Space Grotesk'", color: "#a78bfa", margin: "0 0 6px" }}>Simulación en vivo</h4>
                                        <p style={{ fontSize: 12, color: "#7c6ca8", marginBottom: 12, lineHeight: 1.5 }}>
                                            La cuadrícula muestra una ventana de 10×10 celdas centrada en el patrón original.
                                            Las celdas amarillas están vivas. Usa ▶ para reproducir automáticamente o los botones ◀ ▶ para avanzar generación por generación.
                                            El área púrpura más clara indica la posición original del patrón 4×4.
                                        </p>
                                        <SimulationPlayer idx={selectedIdx} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Botón volver al inicio */}
                        <div style={{ textAlign: "center", paddingBottom: 40 }}>
                            <button
                                onClick={() => { setDone(false); setResults(null); setFilter("all"); setPeriodFilter(0); setSelectedIdx(null); }}
                                style={{
                                    background: "rgba(250,204,21,0.1)", color: "#facc15",
                                    border: "1px solid rgba(250,204,21,0.3)", borderRadius: 10,
                                    padding: "10px 32px", fontSize: 15,
                                    fontFamily: "'Space Grotesk', sans-serif", cursor: "pointer",
                                }}
                            >
                                ↻ Volver al inicio
                            </button>
                        </div>
                    </>
                )}
            </div>

            {/* ═══ FOOTER ═══ */}
            <footer
                style={{
                    textAlign: "center", padding: "28px 20px", marginTop: 20,
                    borderTop: "1px solid rgba(250,204,21,0.1)", color: "#5b4d80", fontSize: 13,
                }}
            >
                <p style={{ marginBottom: 4 }}>Juego de la Vida de Conway — Análisis exhaustivo 4×4 — 2¹⁶ = 65,536 configuraciones</p>
                <p style={{ fontSize: 11 }}>Simulación en cuadrícula 20×20, hasta 500 generaciones por configuración</p>
                <p style={{ fontSize: 11, marginTop: 4 }}>
                    Referencia: <span style={{ color: "#a78bfa" }}>conwaylife.com</span> — Libro gratuito: «Game of Life: Mathematics and Computation»
                </p>
            </footer>
        </div>
    );
}
