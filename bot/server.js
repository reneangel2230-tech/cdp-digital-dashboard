// Servidor HTTP de solo lectura para que el dashboard (index.html) consuma
// los datos en vivo del bot, en vez de mantenerlos hardcodeados por separado.
const express = require("express");
const cors = require("cors");
const { getCategoryProjects, getMetrics } = require("./data");

// La API es pública: no agregar aquí precios (quote) ni datos financieros.
function publicProject({ project }) {
  const { title, client, category, status, badge, progress, nextStep } = project;
  return { title, client, category, status, badge, progress, nextStep };
}

function startServer(port) {
  const app = express();
  app.use(cors());

  // Solo la categoría "cdp": los proyectos personales de "playa" no se publican.
  app.get("/api/dashboard", (_req, res) => {
    res.json({
      metrics: getMetrics("cdp"),
      projects: getCategoryProjects("cdp").map(publicProject),
      updatedAt: new Date().toISOString(),
    });
  });

  app.get("/health", (_req, res) => res.send("ok"));

  return app.listen(port, () => {
    console.log(`API del dashboard escuchando en el puerto ${port}`);
  });
}

module.exports = { startServer };
