
(function () {
  const API_URL =
    "https://throbbing-snowflake-d91a.xneiikyz1.workers.dev";

  const MODEL = "glm-4.7-flash";

  async function getModels() {
    const response = await fetch(`${API_URL}/v1/models`);

    if (!response.ok) {
      throw new Error("Impossible de contacter Shinobi Engine.");
    }

    const data = await response.json();

    return (data.data || []).map(model => ({
      id: model.id,
      workers: 1,
      queued: 0,
      contextLength: model.context_length || 8192,
      maxTokens: model.top_provider?.max_completion_tokens || 1000
    }));
  }

  async function chat(messages, modelId) {
    if (!Array.isArray(messages) || messages.length === 0) {
      throw new Error("Aucun message à envoyer.");
    }

    const response = await fetch(
      `${API_URL}/v1/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: MODEL,
          messages: messages,
          temperature: 0.85,
          max_tokens: 1000,
          stream: false
        })
      }
    );

    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error("Réponse invalide du serveur Z.AI.");
    }

    if (!response.ok) {
      throw new Error(
        data.error?.message ||
        data.error ||
        `Erreur API : HTTP ${response.status}`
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
