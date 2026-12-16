import { configureStore } from "@reduxjs/toolkit";
import createSagaMiddleware from "redux-saga";

import workflowReducer from "./workflow/workflowSlice";
import rootSaga from "./rootSaga";

const sagaMiddleware = createSagaMiddleware();

const store = configureStore({
  reducer: {
    workflows: workflowReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      thunk: false,
    }).concat(sagaMiddleware),
});

sagaMiddleware.run(rootSaga);

export default store;
