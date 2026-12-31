
(function () {
  const API_URL = "https://oai.aihorde.net/v1";

  let availableModels = [];

  async function getModels() {
    const response = await fetch(`${API_URL}/models`);

    if (!response.ok) {
      throw new Error("Impossible de récupérer les modèles AI Horde.");
    }

    const data = await response.json();

    availableModels = (data.data || [])
      .map(model => ({
        id: model.id,
        workers: model.x_horde?.workers || 0,
        queued: model.x_horde?.queued || 0,
        contextLength: model.context_length || 0,
        maxTokens: model.top_provider?.max_completion_tokens || 0
      }))
      .filter(model =>
        model.workers > 0 &&
        model.contextLength >= 8192 &&
        model.maxTokens >= 1000
      )
      .sort((a, b) =>
        b.workers - a.workers ||
        b.maxTokens - a.maxTokens ||
        b.contextLength - a.contextLength
      );

    if (availableModels.length === 0) {
      throw new Error(
        "Aucun modèle disponible ne possède actuellement " +
        "au moins 8192 tokens de contexte et 1000 tokens de génération."
      );
    }

    return availableModels;
  }

  async function chat(messages, modelId) {
    if (!modelId) {
      throw new Error("Aucun modèle IA sélectionné.");
    }

    const model = availableModels.find(m => m.id === modelId);

    if (!model) {
      throw new Error("Le modèle sélectionné n'est plus disponible.");
    }

    // On réserve une marge pour le contexte envoyé.
    const maxTokens = Math.min(1400, model.maxTokens);

    const response = await fetch(
      `${API_URL}/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Title": "Shinobi Engine AI"
        },
        body: JSON.stringify({
          model: model.id,
          messages: messages,
          temperature: 0.85,
          max_tokens: maxTokens,
          stream: false,
          horde: {
            context_fit: "truncate_oldest",
            include_reasoning: false
          }
        })
      }
    );

    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error("Réponse invalide du serveur AI Horde.");
    }

    if (!response.ok) {
      throw new Error(
        data.error?.message ||
        `Erreur AI Horde : HTTP ${response.status}`
      );
    }

    const answer = data.choices?.[0]?.message?.content;

    if (!answer || !answer.trim()) {
      throw new Error("Le modèle n'a renvoyé aucun texte.");
    }

    return answer;
  }

  window.ShinobiAI = {
    getModels,
    chat
  };
})();
