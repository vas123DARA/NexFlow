import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  workflows: [],
  selectedWorkflow: null,
  saveStatus: "idle",
  loading: false,
  error: null,
};

const workflowSlice = createSlice({
  name: "workflows",
  initialState,

  reducers: {
    // Fetch workflows
    fetchWorkflowsRequest: (state) => {
      state.loading = true;
      state.error = null;
    },

    fetchWorkflowsSuccess: (state, action) => {
      state.loading = false;
      state.workflows = action.payload;
    },

    fetchWorkflowsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Create workflow
    createWorkflowRequest: (state) => {
      state.loading = true;
      state.saveStatus = "loading";
      state.error = null;
    },

    createWorkflowSuccess: (state, action) => {
      state.loading = false;
      state.saveStatus = "succeeded";
      state.workflows.unshift(action.payload);
    },

    createWorkflowFailure: (state, action) => {
      state.loading = false;
      state.saveStatus = "failed";
      state.error = action.payload;
    },

    // Update workflow
    updateWorkflowRequest: (state) => {
      state.loading = true;
      state.saveStatus = "loading";
      state.error = null;
    },

    updateWorkflowSuccess: (state, action) => {
      state.loading = false;
      state.saveStatus = "succeeded";

      const index = state.workflows.findIndex(
        (workflow) => workflow._id === action.payload._id,
      );

      if (index !== -1) {
        state.workflows[index] = action.payload;
      }

      if (state.selectedWorkflow?._id === action.payload._id) {
        state.selectedWorkflow = action.payload;
      }
    },

    updateWorkflowFailure: (state, action) => {
      state.loading = false;
      state.saveStatus = "failed";
      state.error = action.payload;
    },

    // Delete workflow
    deleteWorkflowRequest: (state) => {
      state.loading = true;
      state.error = null;
    },

    deleteWorkflowSuccess: (state, action) => {
      state.loading = false;

      state.workflows = state.workflows.filter(
        (workflow) => workflow._id !== action.payload,
      );

      if (state.selectedWorkflow?._id === action.payload) {
        state.selectedWorkflow = null;
      }
    },

    deleteWorkflowFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Select a workflow
    setSelectedWorkflow: (state, action) => {
      state.selectedWorkflow = action.payload;
    },

    // Clear errors
    clearWorkflowError: (state) => {
      state.error = null;
    },

    // Fetch a single workflow
    fetchWorkflowByIdRequest: (state) => {
      state.loading = true;
      state.error = null;
    },

    fetchWorkflowByIdSuccess: (state, action) => {
      state.loading = false;
      state.selectedWorkflow = action.payload;
    },

    fetchWorkflowByIdFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

export const {
  fetchWorkflowsRequest,
  fetchWorkflowsSuccess,
  fetchWorkflowsFailure,

  createWorkflowRequest,
  createWorkflowSuccess,
  createWorkflowFailure,

  updateWorkflowRequest,
  updateWorkflowSuccess,
  updateWorkflowFailure,

  deleteWorkflowRequest,
  deleteWorkflowSuccess,
  deleteWorkflowFailure,

  setSelectedWorkflow,
  clearWorkflowError,

  fetchWorkflowByIdRequest,
  fetchWorkflowByIdSuccess,
  fetchWorkflowByIdFailure,
} = workflowSlice.actions;

export default workflowSlice.reducer;
