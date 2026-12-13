import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router'
import { Provider } from "react-redux"
import { store } from "./reduxstore/store.js"
import { GoogleOAuthProvider } from '@react-oauth/google'
// 1. Import HelmetProvider
import { HelmetProvider } from 'react-helmet-async'
import UserAuthGate from "./pages/auth/UserAuthGate"


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      {/* 2. Wrap the app with HelmetProvider */}
      <HelmetProvider>
        <GoogleOAuthProvider clientId="608009619156-bmnbctki2h4lkffp5un574c9gcbo8ubn.apps.googleusercontent.com" useFedCM={true}>
          
          <BrowserRouter>
            <UserAuthGate>
              <App />
            </UserAuthGate>
          </BrowserRouter>
          
        </GoogleOAuthProvider>
      </HelmetProvider>
    </Provider>
  </StrictMode>,
)