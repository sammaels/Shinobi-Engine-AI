
(function () {
  const API_URL = "https://oai.aihorde.net/v1";

  async function getModels() {
    const response = await fetch(`${API_URL}/models`);

    if (!response.ok) {
      throw new Error("Impossible de récupérer les modèles IA.");
    }

    const data = await response.json();

    return (data.data || []).map(model => ({
      id: model.id,
      workers: model.x_horde?.workers || 0,
      maxTokens: model.top_provider?.max_completion_tokens || 512
    }));
  }

  async function chat(messages, model) {
    if (!model) {
      throw new Error("Aucun modèle IA sélectionné.");
    }

    const response = await fetch(
      `${API_URL}/chat/completions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Title": "Shinobi Engine AI"
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.8,
          max_tokens: 300,
          stream: false
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message || "Erreur du serveur IA."
      );
    }

    const answer = data.choices?.[0]?.message?.content;

    if (!answer) {
      throw new Error("Aucune réponse reçue.");
    }

    return answer;
  }

  window.ShinobiAI = {
    getModels,
    chat
  };
})();
