require("dotenv").config();

const express = require("express");
const OpenAI = require("openai");
const { CopilotClient, RuntimeConnection } = require("@microsoft/copilot-sdk");
const os = require("os");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
const copilotClient = new CopilotClient({
  mode: "empty",
  runtime: RuntimeConnection.forDefault({
    baseDirectory: process.env.COPILOT_HOME || path.join(os.homedir(), ".copilot")
  })
});
let copilotStartPromise;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

async function getOpenRouterReply(prompt) {
  const client = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
    defaultHeaders: {
      "HTTP-Referer": "http://localhost:3000",
      "X-Title": "Google Copilot Wrapper"
    }
  });

  const completion = await client.chat.completions.create({
    model: process.env.OPENROUTER_MODEL || "meta-llama/llama-3.2-3b-instruct:free",
    max_tokens: 400,
    reasoning: { effort: "none" },
    messages: [{ role: "user", content: prompt }]
  });

  return {
    reply: completion.choices[0]?.message?.content,
    model: completion.model,
    finishReason: completion.choices[0]?.finish_reason
  };
}

async function getCopilotReply(prompt) {
  if (!copilotStartPromise) {
    copilotStartPromise = copilotClient.start().catch((error) => {
      copilotStartPromise = undefined;
      throw error;
    });
  }
  await copilotStartPromise;

  const session = await copilotClient.createSession({
    model: process.env.COPILOT_MODEL || "auto",
    tools: { availableTools: [] }
  });
  const sessionId = session.sessionId;

  try {
    const response = await session.sendAndWait({ prompt });
    return response?.data?.content;
  } finally {
    try {
      await session.disconnect();
    } finally {
      await copilotClient.deleteSession(sessionId);
    }
  }
}

app.post("/api/chat", async (req, res) => {
  const { prompt, provider = "openrouter" } = req.body || {};

  if (typeof prompt !== "string" || prompt.trim().length === 0) {
    return res.status(400).json({ error: "Digite uma pergunta antes de pesquisar." });
  }

  if (provider !== "openrouter" && provider !== "copilot") {
    return res.status(400).json({ error: "Selecione um provedor válido." });
  }

  if (prompt.length > 500) {
    return res.status(400).json({ error: "A pergunta deve ter no máximo 500 caracteres." });
  }

  if (provider === "openrouter" && !process.env.OPENROUTER_API_KEY) {
    return res.status(500).json({
      error: "O OpenRouter não está configurado. Adicione OPENROUTER_API_KEY ao arquivo .env."
    });
  }

  try {
    const result = provider === "openrouter"
      ? await getOpenRouterReply(prompt)
      : { reply: await getCopilotReply(prompt), model: process.env.COPILOT_MODEL || "auto" };
    const reply = result.reply;
    if (typeof reply !== "string" || !reply.trim()) {
      console.error(`${provider} retornou uma resposta sem texto.`, {
        model: result.model,
        finish_reason: result.finishReason
      });
      return res.status(502).json({
        error: "O modelo não retornou uma resposta. Tente novamente."
      });
    }

    return res.json({ reply });
  } catch (error) {
    console.error(`Falha ao consultar ${provider}:`, error);
    return res.status(502).json({
      error: provider === "copilot"
        ? "Não foi possível acessar o GitHub Copilot. Verifique a autenticação da sua conta e tente novamente."
        : "Não foi possível obter uma resposta do OpenRouter agora. Tente novamente em instantes."
    });
  }
});

app.listen(port, () => {
  console.log(`Google Copilot disponível em http://localhost:${port}`);
});
