import { call, put, takeLatest } from "redux-saga/effects";

import {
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
  fetchWorkflowByIdRequest,
  fetchWorkflowByIdSuccess,
  fetchWorkflowByIdFailure,
} from "./workflowSlice";

import {
  getWorkflows,
  createWorkflow,
  updateWorkflow,
  deleteWorkflow,
  getWorkflowById,
} from "../../services/workflowService";

// Fetch all workflows
function* fetchWorkflowsSaga() {
  try {
    const response = yield call(getWorkflows);

    yield put(fetchWorkflowsSuccess(response.data));
  } catch (error) {
    yield put(
      fetchWorkflowsFailure(error.response?.data?.message || error.message),
    );
  }
}

// Create a workflow
function* createWorkflowSaga(action) {
  try {
    const response = yield call(createWorkflow, action.payload);

    yield put(createWorkflowSuccess(response.data));
  } catch (error) {
    yield put(
      createWorkflowFailure(error.response?.data?.message || error.message),
    );
  }
}

// Update a workflow
function* updateWorkflowSaga(action) {
  try {
    const { id, workflowData } = action.payload;

    const response = yield call(updateWorkflow, id, workflowData);

    yield put(updateWorkflowSuccess(response.data));
  } catch (error) {
    yield put(
      updateWorkflowFailure(error.response?.data?.message || error.message),
    );
  }
}

// Delete a workflow
function* deleteWorkflowSaga(action) {
  try {
    const response = yield call(deleteWorkflow, action.payload);

    yield put(deleteWorkflowSuccess(action.payload));
  } catch (error) {
    yield put(
      deleteWorkflowFailure(error.response?.data?.message || error.message),
    );
  }
}

function* fetchWorkflowByIdSaga(action) {
  try {
    const response = yield call(getWorkflowById, action.payload);

    yield put(fetchWorkflowByIdSuccess(response.data));
  } catch (error) {
    yield put(
      fetchWorkflowByIdFailure(error.response?.data?.message || error.message),
    );
  }
}

// Watch for workflow actions
export default function* workflowSaga() {
  yield takeLatest(fetchWorkflowsRequest.type, fetchWorkflowsSaga);
  yield takeLatest(createWorkflowRequest.type, createWorkflowSaga);
  yield takeLatest(updateWorkflowRequest.type, updateWorkflowSaga);
  yield takeLatest(deleteWorkflowRequest.type, deleteWorkflowSaga);
  yield takeLatest(fetchWorkflowByIdRequest.type, fetchWorkflowByIdSaga);
}
