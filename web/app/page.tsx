export default function LandingPage() {
  return (
    <main className="page">
      <section className="card">
        <div className="eyebrow">BD Buenísimo Joyería & Accesorios</div>
        <h1 className="title">Pagos seguros para la app móvil</h1>
        <p className="copy">
          Esta web existe para alojar las rutas de retorno y webhooks de Mercado Pago Checkout Pro.
          La operación principal continúa en la app móvil.
        </p>
        <div className="grid">
          <div className="tile">
            <strong>Retornos</strong>
            <span>/pago/exitoso, /pago/error y /pago/pendiente</span>
          </div>
          <div className="tile">
            <strong>Backend</strong>
            <span>/api/mercadopago/create-preference y /api/mercadopago/webhook</span>
          </div>
        </div>
      </section>
    </main>
  );
}
