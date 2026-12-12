// Pantalla inicial: sirve para tener el link público funcionando.
// Después se reemplaza por las pantallas "Mañana" y "Agregar".
export default function App() {
  return (
    <main className="shell">
      <div className="logo" aria-hidden="true">
        ✓
      </div>
      <h1>Ya Anoté</h1>
      <p className="tagline">Lo que piden hoy, listo para mañana.</p>
      <p className="soon">Estamos armando tu checklist de mañana…</p>
    </main>
  );
}
