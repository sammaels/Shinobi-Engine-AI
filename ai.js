
(() => {
  "use strict";

  const API_URL = "https://oai.aihorde.net/v1";
  let availableModels = [];

  async function getModels() {
    const response = await fetch(API_URL + "/models", {
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("AI Horde : erreur HTTP " + response.status);
    }

    const data = await response.json();

    if (!Array.isArray(data.data)) {
      throw new Error("La liste des modèles reçue est invalide.");
    }

    availableModels = data.data
      .map(model => ({
        id: model.id,
        workers: Number(model.x_horde?.workers || 0),
        queued: Number(model.x_horde?.queued || 0),
        contextLength: Number(model.context_length || 0),
        maxTokens: Number(model.top_provider?.max_completion_tokens || 0)
      }))
      .filter(model =>
        model.id &&
        model.workers > 0 &&
        model.contextLength >= 8192 &&
        model.maxTokens >= 1000
      )
      .sort((a, b) =>
        b.workers - a.workers ||
        a.queued - b.queued ||
        b.maxTokens - a.maxTokens ||
        b.contextLength - a.contextLength
      );

    if (availableModels.length === 0) {
      throw new Error(
        "Aucun modèle disponible avec au moins 8192 tokens de contexte " +
        "et 1000 tokens de génération."
      );
    }

    return availableModels;
  }

  async function chat(messages, modelId) {
    const model = availableModels.find(item => item.id === modelId);

    if (!model) {
      throw new Error("Le modèle sélectionné n'est plus disponible.");
    }

    const response = await fetch(API_URL + "/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Title": "Shinobi Engine AI"
      },
      body: JSON.stringify({
        model: model.id,
        messages,
        temperature: 0.85,
        max_tokens: Math.min(1400, model.maxTokens),
        stream: false,
        horde: {
          context_fit: "truncate_oldest",
          include_reasoning: false
        }
      })
    });

    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error("AI Horde a renvoyé une réponse illisible.");
    }

    if (!response.ok) {
      throw new Error(
        data.error?.message ||
        "Erreur AI Horde HTTP " + response.status
      );
    }

    const answer = data.choices?.[0]?.message?.content;

    if (typeof answer !== "string" || !answer.trim()) {
      throw new Error("Le modèle n'a renvoyé aucun texte.");
    }

    return answer.trim();
  }

  window.ShinobiAI = {
    getModels,
    chat
  };
})();
