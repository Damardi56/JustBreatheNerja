export default async function handler(req, res) {
  // Solo aceptamos peticiones POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const { tipo, nombre, telefono, detalle, metodo_pago, fecha, notas } = req.body || {};

    const apiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.NOTIFY_EMAIL;

    if (!apiKey || !toEmail) {
      return res.status(500).json({ error: "Faltan RESEND_API_KEY o NOTIFY_EMAIL en Vercel" });
    }

    const esBono = tipo === "bono";
    const asunto = esBono
      ? `Nuevo pedido de bono: ${nombre || "Alumno"}`
      : `Nueva reserva: ${detalle || "Clase"} (${fecha || "Sin fecha"})`;

    const html = `
      <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #222;">
        <h2>${esBono ? "Nuevo pedido de bono" : "Nueva reserva de clase"}</h2>
        <p><strong>Nombre:</strong> ${nombre || "-"}</p>
        <p><strong>Teléfono / WhatsApp:</strong> ${telefono || "-"}</p>
        <p><strong>Detalle:</strong> ${detalle || "-"}</p>
        ${fecha ? `<p><strong>Día y hora:</strong> ${fecha}</p>` : ""}
        <p><strong>Método de pago:</strong> ${metodo_pago || "-"}</p>
        ${notas ? `<p><strong>Notas:</strong> ${notas}</p>` : ""}
      </div>
    `;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "JustBreatheNerja <onboarding@resend.dev>",
        to: [toEmail],
        subject: asunto,
        html,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: "Error en Resend", details: data });
    }

    return res.status(200).json({ ok: true, data });
  } catch (error) {
    return res.status(500).json({ error: "Error interno del servidor", details: error.message });
  }
}