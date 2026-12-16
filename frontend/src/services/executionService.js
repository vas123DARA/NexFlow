import api from "./api";

export const runWorkflow = async (workflowId) => {
  const response = await api.post(`/executions/${workflowId}/run`);

  return response.data;
};

export const getWorkflowExecutions = async (workflowId) => {
  const response = await api.get(`/executions/${workflowId}/history`);

  return response.data;
};
