import { useState } from 'react'
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/clerk-react'
import AuthSync from './components/AuthSync'
import './App.css'

function App() {
  return (
    <div className='bg-black text-white w-screen min-h-screen text-4xl p-8'>
      <AuthSync />

      <header className='flex justify-between items-center mb-8 border-b border-gray-700 pb-4'>
        <h1>AI Document Assistant</h1>
        <div className="text-xl">
          <SignedOut>
            <SignInButton mode="modal" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded" />
          </SignedOut>
          <SignedIn>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
        </div>
      </header>

      <main className="text-xl text-gray-400">
        <p>Analyse, generate and talk about your documents.</p>
      </main>
    </div>
  )
}

export default App
