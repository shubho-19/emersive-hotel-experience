import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProvider } from './state/appState';
import { hasWebgl } from './lib/webgl';
import { App } from './App';
import './styles/tokens.css';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider initialWebgl={hasWebgl() ? 'pending' : 'unsupported'}>
      <App />
    </AppProvider>
  </StrictMode>,
);
