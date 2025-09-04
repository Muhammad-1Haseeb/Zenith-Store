import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { Toaster } from 'react-hot-toast';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error("Could not find root element");
const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <App />
    <Toaster 
      position="bottom-right"
      toastOptions={{
        className: '',
        style: {
          margin: '1rem',
          border: '1px solid #e5e7eb',
          padding: '12px',
          color: '#111827',
        },
        success: {
          duration: 3000,
          iconTheme: {
            primary: '#16a34a',
            secondary: 'white',
          },
        },
        error: {
          duration: 5000,
          iconTheme: {
            primary: '#dc2626',
            secondary: 'white',
          },
        },
      }}
    />
  </React.StrictMode>
);