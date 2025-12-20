import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import App from './App';

// Dynamically import Bootstrap JS only when needed
const loadBootstrapJS = () => {
  return import('bootstrap/dist/js/bootstrap.bundle.min.js');
};

// Load Bootstrap JS when the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  loadBootstrapJS();
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
