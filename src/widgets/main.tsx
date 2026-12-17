import { createRoot } from 'react-dom/client';
import '../app/base.css';
import { Gallery } from './Gallery';

createRoot(document.getElementById('app')!).render(<Gallery />);
