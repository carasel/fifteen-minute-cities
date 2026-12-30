import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { reloadIfOutdated } from './latest.ts';
import { chooseLanguage, languages, TextContext } from './text/index.ts';
import { en } from './text/en.ts';
import './styles.css';

if (import.meta.env.PROD) void reloadIfOutdated();

const language = chooseLanguage();
const text = languages[language] ?? en;
document.documentElement.lang = language;
document.title = text.anyTitle;

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <TextContext.Provider value={text}>
      <App />
    </TextContext.Provider>
  </StrictMode>,
);
