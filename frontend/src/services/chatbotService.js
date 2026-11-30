import api from "./api";

/**
 * Envía una consulta a AromaBot a través del backend de Django (Gemini API)
 * @param {string} message - Pregunta del usuario
 * @param {Array} history - Historial de mensajes previos [{sender: 'user'|'bot', text: '...'}]
 * @returns {Promise<string>} - Respuesta generada por la IA
 */
export async function sendAromaBotMessage(message, history = []) {
  try {
    const response = await api.post("/chatbot/", {
      message,
      history,
    });
    return response.data?.reply || "";
  } catch (error) {
    console.error("Error al comunicarse con AromaBot en el backend:", error);
    throw error;
  }
}
