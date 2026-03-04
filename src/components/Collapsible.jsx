import { useState } from "react";
import { sectionStyle, sectionTitleStyle } from "../styles/theme";

/**
 * Sección colapsable con botón de toggle.
 * El estado interno de apertura/cierre es local a este componente.
 *
 * @param {{ title: string, icon: string, defaultOpen?: boolean, children: React.ReactNode }} props
 */
export default function Collapsible({ title, icon, defaultOpen = false, children }) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <div style={{ ...sectionStyle, padding: 0, overflow: "hidden" }}>
            <button
                onClick={() => setOpen(!open)}
                style={{
                    width: "100%",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "20px 28px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    color: "#facc15",
                    textAlign: "left",
                }}
            >
                <span style={sectionTitleStyle}>
                    {icon} {title}
                </span>
                <span
                    style={{
                        fontSize: 20,
                        color: "#a78bfa",
                        transition: "transform 0.2s",
                        transform: open ? "rotate(180deg)" : "rotate(0)",
                    }}
                >
                    ▼
                </span>
            </button>
            {open && <div style={{ padding: "0 28px 24px" }}>{children}</div>}
        </div>
    );
}
