
(function () {
  const API_URL = "https://oai.stablehorde.net/v1";

  async function getModels() {
    const response = await fetch(`${API_URL}/models`);

    if (!response.ok) {
      throw new Error("Impossible de récupérer les modèles IA.");
    }

    const data = await response.json();

    return (data.data || [])
      .map(model => ({
        id: model.id,
        name: model.id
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
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: model,
          messages: messages,
          temperature: 0.8,
          max_tokens: 500,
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
      throw new Error("Le modèle n'a retourné aucune réponse.");
    }

    return answer;
  }

  window.ShinobiAI = {
    getModels,
    chat
  };
})();

