import api from "./api";

// Get all workflows
export const getWorkflows = async () => {
  const response = await api.get("/workflows");
  return response.data;
};

// Get a workflow by ID
export const getWorkflowById = async (id) => {
  const response = await api.get(`/workflows/${id}`);
  return response.data;
};

// Create a workflow
export const createWorkflow = async (workflowData) => {
  const response = await api.post("/workflows", workflowData);
  return response.data;
};

// Update a workflow
export const updateWorkflow = async (id, workflowData) => {
  const response = await api.put(`/workflows/${id}`, workflowData);
  return response.data;
};

// Delete a workflow
export const deleteWorkflow = async (id) => {
  const response = await api.delete(`/workflows/${id}`);
  return response.data;
};
