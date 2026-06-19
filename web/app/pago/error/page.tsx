export default function PagoErrorPage() {
  return (
    <main className="page">
      <section className="card">
        <div className="eyebrow">Mercado Pago</div>
        <h1 className="title status-error">No se completó el pago</h1>
        <p className="copy">La operación no fue aprobada. La app móvil actualizará el estado cuando reciba la confirmación.</p>
      </section>
    </main>
  );
}
