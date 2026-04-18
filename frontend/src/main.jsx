import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import SignUp from './views/SignUp.jsx'
import SignIn from './views/SignIn.jsx'
import Tools from './views/Tools.jsx'
import ConvertPage from './views/ConvertPage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/tools" element={<Tools />} />
        <Route path="/tools/:toolId" element={<ConvertPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
