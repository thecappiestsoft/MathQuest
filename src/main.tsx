import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import { getLang } from './game/i18n';
import { initTheme } from './ui/theme';

document.documentElement.lang = getLang();
initTheme();

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
