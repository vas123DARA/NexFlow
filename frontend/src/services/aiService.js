import api from "./api";

export const generateWorkflow = async (prompt) => {
  const response = await api.post("/ai/generate-workflow", {
    prompt,
  });

  return response.data;
};
