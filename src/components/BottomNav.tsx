// Barra inferior fija con las 2 pestañas: Mañana y Agregar.

export type Screen = "manana" | "agregar";

interface Props {
  current: Screen;
  onChange: (s: Screen) => void;
}

export default function BottomNav({ current, onChange }: Props) {
  return (
    <nav className="nav" aria-label="Navegación principal">
      <div className="nav__inner">
        <button
          type="button"
          className={"nav__btn" + (current === "manana" ? " is-active" : "")}
          aria-current={current === "manana" ? "page" : undefined}
          onClick={() => onChange("manana")}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Mañana
        </button>
        <button
          type="button"
          className={"nav__btn" + (current === "agregar" ? " is-active" : "")}
          aria-current={current === "agregar" ? "page" : undefined}
          onClick={() => onChange("agregar")}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          Agregar
        </button>
      </div>
    </nav>
  );
}
