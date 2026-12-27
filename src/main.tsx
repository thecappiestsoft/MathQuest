import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
import { getLang } from './game/i18n';
import { initTheme } from './ui/theme';
import './cappy-a11y.css';
import './cappy-a11y.js';

document.documentElement.lang = getLang();
initTheme();

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
