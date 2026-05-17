import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import MainPage from "./pages/MainPage";
import TaskEditPage from "./pages/TaskEditPage";
import TaskDetailPage from "./pages/TaskDetailPage";
import SettingsPage from "./pages/SettingsPage";
import TitleBar from "./components/layout/TitleBar";
import BackgroundLayer from "./components/layout/BackgroundLayer";
import { useSettingsStore } from "./stores/useSettingsStore";
import { useClockStore } from "./stores/useClockStore";

function App() {
  const isDarkMode = useSettingsStore((s) => s.settings.is_dark_mode);
  const startClock = useClockStore((s) => s.startClock);
  const loadSettings = useSettingsStore((s) => s.loadSettings);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    startClock();
  }, [startClock]);

  return (
    <BackgroundLayer>
      <TitleBar />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/edit" element={<TaskEditPage />} />
          <Route path="/edit/:taskId" element={<TaskEditPage />} />
          <Route path="/detail/:taskId" element={<TaskDetailPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" richColors />
    </BackgroundLayer>
  );
}

export default App;
