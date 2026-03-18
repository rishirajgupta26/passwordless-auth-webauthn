import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx'; // ✅ Added .jsx extension
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  // This will show up in the console if your index.html is broken
  console.error("CRITICAL: Element with id 'root' not found. Check index.html!");
} else {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
