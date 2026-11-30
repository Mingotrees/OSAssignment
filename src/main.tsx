import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './ui/App';
import ErrorBoundary from './ui/ErrorBoundary';

// ErrorBoundary wraps the whole app, so a crash shows a 'Try again' screen instead of a blank page.
createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode><ErrorBoundary><App /></ErrorBoundary></StrictMode>
);
