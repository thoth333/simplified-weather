import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import './app/base.css';

createRoot(document.getElementById('app')!).render(<App />);
