import { all, fork } from "redux-saga/effects";

import workflowSaga from "./workflow/workflowSaga";

export default function* rootSaga() {
  yield all([fork(workflowSaga)]);
}
