import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // B2B Lead Router Logic
  app.post("/api/webhook/lead", (req, res) => {
    const lead = req.body;
    
    // Paso 7: Filtros antes de pasos caros (implementado aquí como lógica de enrutamiento)
    let route = "Review";
    let actions: string[] = [];

    // Ruta Alta (Paso 3)
    if (lead.companySize === 'large' && lead.urgency === 'high' && lead.hasBudget === true) {
      route = "High Priority";
      actions = ["Create task for Senior Sales Specialist", "Send urgent Slack notification", "Alert Teams channel"];
    } 
    // Ruta Media (Paso 4)
    else if (lead.companySize === 'medium' && lead.interestLevel === 'genuine') {
      route = "Medium Priority";
      actions = ["Add to standard CRM queue", "Assign to Sales Representative"];
    }
    // Ruta Baja (Paso 5)
    else if (lead.type === 'student' || lead.type === 'free_trial' || lead.hasBudget === false) {
      route = "Low Priority";
      actions = ["Send informational nurturing email", "Add to newsletter list"];
    }
    // Ruta Revisión (Paso 6)
    else {
      route = "Manual Review";
      actions = ["Notify Human Reviewer", "Flag for evaluation"];
    }

    res.json({
      success: true,
      route,
      actions,
      leadReceived: lead,
      timestamp: new Date().toISOString()
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
