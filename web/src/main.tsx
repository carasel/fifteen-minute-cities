import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { reloadIfOutdated } from './latest.ts';
import './styles.css';

if (import.meta.env.PROD) void reloadIfOutdated();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
