import React, { useState, useRef, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { Send, Bot, User, Loader2, Info } from 'lucide-react';

const Chat = () => {
  const { getToken } = useAuth();
  const { user } = useUser();
  const [messages, setMessages] = useState([
    { role: 'ai', content: "Hello! I'm Cloudy, your AI Document Assistant. Ask me anything about your uploaded documents!" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const token = await getToken();
      const res = await fetch('http://127.0.0.1:8000/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ query: userMessage })
      });

      if (!res.ok) throw new Error('Failed to fetch response');
      const data = await res.json();

      setMessages(prev => [...prev, {
        role: 'ai',
        content: data.answer,
        sources: data.sources_used
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'ai',
        content: "Sorry, I encountered an error while searching the documents. Please try again."
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] animate-fade-in-up pb-6">
      <header className="shrink-0">
        <h2 className="text-4xl font-bold text-white tracking-tight">Chat with Knowledge Base</h2>
        <p className="text-gray-400 mt-2 text-lg">Chat naturally with your entire document library.</p>
      </header>

      <div className="glass-panel rounded-lg flex-1 p-4 md:p-6 flex flex-col overflow-hidden">

        <div className="flex-1 overflow-y-auto custom-scrollbar mb-6 pr-2 space-y-6">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              {/* Avatar */}
              <div className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${msg.role === 'user'
                ? 'bg-zinc-800 text-white'
                : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
                }`}>
                {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>

              {/* Message Bubble */}
              <div className="flex-1 space-y-4">
                <div className={`inline-block px-5 py-3 rounded-2xl text-sm md:text-base leading-relaxed ${msg.role === 'user'
                  ? 'bg-zinc-800 text-white rounded-tr-none'
                  : 'bg-white/5 border border-zinc-800/50 text-gray-200 rounded-tl-none'
                  }`}>
                  <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                </div>

                {/* Sources / Citations */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-zinc-800">
                    {msg.citations.map((cite, i) => (
                      <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs font-mono">
                        <BookOpen className="w-3 h-3" />
                        {cite.source}
                        {cite.page && <span className="opacity-60">- Pg {cite.page}</span>}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-4 max-w-4xl mx-auto w-full p-2">
              <div className="w-10 h-10 rounded-md bg-zinc-900 text-white border border-zinc-800 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-white/5 border border-zinc-800/50 rounded-2xl rounded-tl-none px-5 py-4 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSend} className="shrink-0 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about your documents..."
            className="w-full glass-input rounded-2xl py-4 pl-6 pr-14 text-white placeholder-gray-500 focus:outline-none"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white hover:bg-zinc-200 text-black rounded-sm transition-colors disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
