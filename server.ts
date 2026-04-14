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

  // ── Chaves de IA (validação mínima ao subir o servidor)
  const AI_PROVIDERS = {
    openrouter: process.env.OPENROUTER_API_KEY,
    gemini: process.env.GEMINI_API_KEY,
    groq: process.env.GROQ_API_KEY,
  } as const;

  Object.entries(AI_PROVIDERS).forEach(([name, key]) => {
    if (!key) console.warn(`[AVISO] ${name.toUpperCase()}_API_KEY não definida`);
  });

  // Proxy para OpenRouter (IA) - Protege a API KEY
  app.post("/api/ai/chat", async (req, res) => {
    const providerKey = AI_PROVIDERS.openrouter;
    if (!providerKey) {
      return res.status(500).json({ error: "OPENROUTER_API_KEY não configurada" });
    }

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${providerKey}`, // chave correta do OpenRouter
          "HTTP-Referer": "https://fumugold.app",
          "X-Title": "FumuGold CRM",
        },
        body: JSON.stringify(req.body),
      });
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Erro na comunicação com a IA" });
    }
  });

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
    console.log(`FumuGold Server running on http://localhost:${PORT}`);
  });
}

startServer();
