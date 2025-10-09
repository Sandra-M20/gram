import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

console.log('🎯 Starting GramConnect...');

try {
  const rootElement = document.getElementById('root');
  
  if (!rootElement) {
    throw new Error('Root element not found');
  }
  
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  
  console.log('✅ App rendered successfully');
} catch (error) {
  console.error('❌ Fatal error:', error);
  document.body.innerHTML = `
    <div style="padding: 2rem; background: #dc3545; color: white; font-family: monospace;">
      <h1>⚠️ Application Error</h1>
      <p><strong>Error:</strong> ${error.message}</p>
      <p><strong>Check the console for details.</strong></p>
      <button onclick="location.reload()" style="padding: 0.5rem 1rem; margin-top: 1rem; cursor: pointer;">
        Reload Page
      </button>
    </div>
  `;
}
