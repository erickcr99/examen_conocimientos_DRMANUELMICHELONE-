// ─── Tema y estilos compartidos ───────────────────────────────────────────────
// Objetos de estilo inline reutilizables en toda la aplicación.
// Centralizar los estilos aquí evita duplicación y facilita cambios de diseño.

/** Botón de acción principal (controles del simulador) */
export const btnStyle = {
    background: "#4c1d95",
    color: "#facc15",
    border: "none",
    borderRadius: 6,
    padding: "6px 12px",
    cursor: "pointer",
    fontWeight: "bold",
    fontSize: 14,
};

/** Botón de paginación del catálogo */
export const pageBtnStyle = {
    background: "#4c1d95",
    color: "#facc15",
    border: "none",
    borderRadius: 6,
    padding: "6px 12px",
    cursor: "pointer",
    fontWeight: "bold",
    fontSize: 13,
};

/** Contenedor de sección con borde sutil */
export const sectionStyle = {
    background: "rgba(255,255,255,0.025)",
    border: "1px solid rgba(167,139,250,0.15)",
    borderRadius: 16,
    padding: "28px 32px",
    marginBottom: 24,
    lineHeight: 1.8,
    fontSize: 16,
};

/** Título de sección con fuente Space Grotesk */
export const sectionTitleStyle = {
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: 22,
    fontWeight: 700,
    color: "#facc15",
    margin: 0,
    display: "flex",
    alignItems: "center",
    gap: 10,
};

/** Texto resaltado en amarillo dorado */
export const hl = { color: "#facc15", fontWeight: 600 };

/** Texto de acento en violeta */
export const ac = { color: "#a78bfa", fontWeight: 600 };

/** Caja de reglas con borde dorado translúcido */
export const ruleBox = {
    background: "rgba(250,204,21,0.06)",
    border: "1px solid rgba(250,204,21,0.2)",
    borderRadius: 12,
    padding: "18px 22px",
    margin: "14px 0",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 14,
    lineHeight: 1.9,
    color: "#e2d9f3",
};
