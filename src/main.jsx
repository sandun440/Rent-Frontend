import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import './index.css'
import App from './App.jsx'
import axios from 'axios'
import { ThemeProvider } from './context/ThemeContext.jsx'

axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL || "https://rent-backend-pw7s.onrender.com";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <ToastContainer position="top-right" autoClose={3000} />
      <App />
    </ThemeProvider>
  </StrictMode>,
)

