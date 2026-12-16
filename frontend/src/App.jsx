import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/layout/Sidebar";
import Dashboard from "./pages/Dashboard";
import Workflows from "./pages/Workflows";
import AIAssistant from "./pages/AIAssistant";
import WorkflowBuilder from "./pages/WorkflowBuilder";

import "./styles/global.css";

function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/workflows" element={<Workflows />} />
            <Route path="/assistant" element={<AIAssistant />} />
            <Route path="/workflows/builder" element={<WorkflowBuilder />} />
            <Route
              path="/workflows/builder/:id"
              element={<WorkflowBuilder />}
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
