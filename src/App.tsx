import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { PortfolioPage } from '@/pages/PortfolioPage';

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<PortfolioPage />} />
          <Route path="/projects" element={<Navigate to="/#projects" replace />} />
          <Route path="/arsenal" element={<Navigate to="/#arsenal" replace />} />
          <Route path="/activity" element={<Navigate to="/#activity" replace />} />
          <Route path="/contact" element={<Navigate to="/#contact" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
