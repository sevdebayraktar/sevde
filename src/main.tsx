import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

const rootEl = document.getElementById('root');

if (rootEl) {
  try {
    createRoot(rootEl).render(
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    );
  } catch (err) {
    rootEl.innerHTML = `<div style="padding:32px;font-family:sans-serif;max-width:560px;margin:40px auto;border:1px solid #e2e8f0;border-radius:12px;">
      <h2 style="margin:0 0 8px;">LingoTahta başlatılamadı</h2>
      <p style="color:#475569;font-size:14px;">${err instanceof Error ? err.message : 'Beklenmeyen hata'}</p>
    </div>`;
  }
}
