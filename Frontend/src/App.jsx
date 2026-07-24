import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { SignedIn, SignedOut } from '@clerk/clerk-react'
import AuthSync from './components/AuthSync'
import Layout from './components/Layout'
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import Chat from './pages/Chat'
import GenerateDoc from './pages/GenerateDoc'
import SearchClauses from './pages/SearchClauses'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <AuthSync />
      
      <SignedOut>
        <LandingPage />
      </SignedOut>
      
      <SignedIn>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="chat" element={<Chat />} />
            <Route path="chat/:conversationId" element={<Chat />} />
            <Route path="generate" element={<GenerateDoc />} />
            <Route path="search" element={<SearchClauses />} />
          </Route>
        </Routes>
      </SignedIn>
    </BrowserRouter>
  )
}

export default App
