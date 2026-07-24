import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { Send, Bot, User, BookOpen, Copy, Check, Filter, ChevronUp, ChevronDown } from 'lucide-react';
import { chatAPI } from '../services/chatService';
import { documentAPI } from '../services/documentService';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useParams, useNavigate, Link } from 'react-router-dom';

const INITIAL_MESSAGE = {
  role: 'ai',
  content: "Hello! I'm Cloudy, your AI Document Assistant. Ask me anything about your uploaded documents!",
  isSystem: true
};

const SUGGESTED_QUESTIONS = [
  "What are the key terms and conditions in my documents?",
  "Summarize the payment and billing clauses.",
  "Are there any indemnification or liability provisions?",
  "What confidentiality obligations are outlined?",
];

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handleCopy} className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md hover:bg-white/10 text-zinc-500 hover:text-zinc-300" title="Copy">
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
};

const MarkdownContent = ({ content }) => (
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    components={{
      p: ({ children }) => <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>,
      h1: ({ children }) => <h1 className="text-xl font-bold text-white mb-3 mt-4 first:mt-0">{children}</h1>,
      h2: ({ children }) => <h2 className="text-lg font-bold text-white mb-2 mt-3 first:mt-0">{children}</h2>,
      h3: ({ children }) => <h3 className="text-base font-semibold text-white mb-2 mt-3 first:mt-0">{children}</h3>,
      strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
      em: ({ children }) => <em className="italic text-zinc-300">{children}</em>,
      ul: ({ children }) => <ul className="list-disc list-inside mb-3 space-y-1 ml-1">{children}</ul>,
      ol: ({ children }) => <ol className="list-decimal list-inside mb-3 space-y-1 ml-1">{children}</ol>,
      li: ({ children }) => <li className="text-gray-300 leading-relaxed">{children}</li>,
      code: ({ inline, className, children }) => {
        if (inline) {
          return <code className="px-1.5 py-0.5 bg-zinc-800 border border-zinc-700 rounded text-sm text-indigo-300 font-mono">{children}</code>;
        }
        return (
          <pre className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 overflow-x-auto mb-3">
            <code className="text-sm font-mono text-zinc-300">{children}</code>
          </pre>
        );
      },
      blockquote: ({ children }) => <blockquote className="border-l-2 border-indigo-500/50 pl-4 my-3 text-zinc-400 italic">{children}</blockquote>,
      table: ({ children }) => <div className="overflow-x-auto mb-3"><table className="min-w-full border border-zinc-800 rounded-lg text-sm">{children}</table></div>,
      thead: ({ children }) => <thead className="bg-zinc-900">{children}</thead>,
      th: ({ children }) => <th className="px-3 py-2 text-left font-semibold text-zinc-300 border-b border-zinc-800">{children}</th>,
      td: ({ children }) => <td className="px-3 py-2 text-zinc-400 border-b border-zinc-800/50">{children}</td>,
      a: ({ href, children }) => <a href={href} className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2" target="_blank" rel="noopener noreferrer">{children}</a>,
      hr: () => <hr className="border-zinc-800 my-4" />,
    }}
  >
    {content}
  </ReactMarkdown>
);

const Chat = () => {
  const { getToken } = useAuth();
  const { conversationId } = useParams();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [availableDocs, setAvailableDocs] = useState([]);
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [historyChats, setHistoryChats] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(conversationId || null);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    const fetchDocsAndChats = async () => {
      try {
        const token = await getToken();
        const [docs, chatHistory] = await Promise.all([
          documentAPI.fetchDocuments(token),
          chatAPI.getChats(token).catch(() => ({ chats: [] }))
        ]);
        setAvailableDocs(docs);
        if (chatHistory.chats) setHistoryChats(chatHistory.chats);
      } catch (err) {
        console.error("Failed to fetch initial data", err);
      }
    };
    fetchDocsAndChats();
  }, [getToken]);

  useEffect(() => {
    const loadConversation = async () => {
      if (!conversationId) {
        setMessages([INITIAL_MESSAGE]);
        setActiveConversationId(null);
        return;
      }
      try {
        const token = await getToken();
        const chatData = await chatAPI.getChatMessages(token, conversationId);
        if (chatData.messages && chatData.messages.length > 0) {
          setMessages([
            INITIAL_MESSAGE,
            ...chatData.messages.map(m => ({
              role: m.role === 'user' ? 'user' : 'ai',
              content: m.content
            }))
          ]);
        }
        setActiveConversationId(conversationId);
      } catch (err) {
        console.error("Failed to load conversation", err);
        navigate('/chat');
      }
    };
    loadConversation();
  }, [conversationId, getToken, navigate]);

  const toggleDocSelection = (doc) => {
    setSelectedDocs(prev =>
      prev.includes(doc) ? prev.filter(d => d !== doc) : [...prev, doc]
    );
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const token = await getToken();

      const history = messages
        .filter(m => !m.isSystem)
        .map(m => ({
          role: m.role,
          content: m.content
        }));

      const aiMsgIndex = messages.length + 1;
      setMessages(prev => [...prev, {
        role: 'ai',
        content: '',
        citations: []
      }]);

      await chatAPI.streamMessage(
        token,
        userMessage,
        history,
        selectedDocs.length > 0 ? selectedDocs : null,
        activeConversationId,
        (tokenText) => {
          setMessages(prev => {
            const updated = [...prev];
            const lastAi = updated[updated.length - 1];
            updated[updated.length - 1] = { ...lastAi, content: lastAi.content + tokenText };
            return updated;
          });
        },
        (sources) => {
          setMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = { ...updated[updated.length - 1], citations: sources };
            return updated;
          });
        },
        () => {
          setLoading(false);
          chatAPI.getChats(token).then(res => {
            if (res.chats) setHistoryChats(res.chats);
          }).catch(console.error);
        },
        (newConvId) => {
          if (!activeConversationId && newConvId) {
            setActiveConversationId(newConvId);
            window.history.replaceState(null, '', `/chat/${newConvId}`);
          }
        }
      );
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'ai',
        content: "Sorry, I encountered an error while searching the documents. Please try again."
      }]);
      setLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] animate-fade-in-up pb-6 gap-4">
      {/* History Sidebar */}
      <div className="w-64 shrink-0 glass-panel rounded-lg flex-col overflow-hidden hidden md:flex mt-[5.5rem]">
        <div className="p-4 border-b border-zinc-800 flex justify-between items-center">
          <h3 className="font-semibold text-white">Recent Chats</h3>
          <Link to="/chat" onClick={() => { setActiveConversationId(null); setMessages([INITIAL_MESSAGE]); }} className="text-xs text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 px-2 py-1 rounded">New Chat</Link>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
          {historyChats.map(chat => (
            <Link
              key={chat.id}
              to={`/chat/${chat.id}`}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm truncate transition-colors ${activeConversationId === chat.id ? 'bg-indigo-500/20 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                }`}
            >
              {chat.title}
            </Link>
          ))}
          {historyChats.length === 0 && (
            <p className="text-zinc-500 text-xs text-center mt-4">No recent chats</p>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="shrink-0">
          <h2 className="text-4xl font-bold text-white tracking-tight">Chat with Knowledge Base</h2>
          <p className="text-gray-400 mt-2 text-lg">Chat naturally with your entire document library.</p>
        </header>

        <div className="glass-panel rounded-lg flex-1 p-4 md:p-6 flex flex-col overflow-hidden mt-6">

          <div className="flex-1 overflow-y-auto custom-scrollbar mb-6 pr-2 space-y-6">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-4 group ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${msg.role === 'user'
                  ? 'bg-zinc-800 text-white'
                  : 'bg-zinc-900 text-zinc-300 border border-zinc-800'
                  }`}>
                  {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>

                <div className="flex-1 space-y-2">
                  <div className={`inline-block px-5 py-3 rounded-2xl text-sm md:text-base leading-relaxed ${msg.role === 'user'
                    ? 'bg-zinc-800 text-white rounded-tr-none'
                    : 'bg-white/5 border border-zinc-800/50 text-gray-200 rounded-tl-none'
                    }`}>
                    {msg.role === 'user' ? (
                      <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                    ) : (
                      <MarkdownContent content={msg.content} />
                    )}
                  </div>

                  {/* Actions bar for AI messages */}
                  {msg.role === 'ai' && !msg.isSystem && (
                    <div className="flex items-center gap-1 ml-1">
                      <CopyButton text={msg.content} />
                    </div>
                  )}

                  {/* Sources / Citations */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2 pt-3 border-t border-zinc-800">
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

            {messages.length === 1 && !loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto mt-4 px-2">
                {SUGGESTED_QUESTIONS.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setInput(q);
                      setTimeout(() => {
                        const form = document.querySelector('form');
                        if (form) form.requestSubmit();
                      }, 50);
                    }}
                    className="text-left p-4 rounded-xl bg-white/5 border border-zinc-800 text-zinc-300 hover:bg-white/10 hover:border-zinc-700 transition-all text-sm leading-relaxed"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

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

          {/* Filter Panel */}
          <div className="shrink-0 max-w-4xl mx-auto w-full px-2 mb-2">
            <div className="glass-panel rounded-xl overflow-hidden">
              <button
                onClick={() => setFilterOpen(!filterOpen)}
                className="w-full flex items-center justify-between px-4 py-2 text-sm text-zinc-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10"
              >
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  <span>
                    {selectedDocs.length === 0
                      ? 'Search all documents'
                      : `Searching ${selectedDocs.length} selected document${selectedDocs.length > 1 ? 's' : ''}`}
                  </span>
                </div>
                {filterOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>

              {filterOpen && availableDocs.length > 0 && (
                <div className="p-3 bg-zinc-900/50 border-t border-zinc-800/50 max-h-40 overflow-y-auto custom-scrollbar flex flex-wrap gap-2">
                  {availableDocs.map(doc => (
                    <button
                      key={doc}
                      onClick={() => toggleDocSelection(doc)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${selectedDocs.includes(doc)
                        ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                        : 'bg-zinc-800/50 text-zinc-400 border-zinc-700 hover:bg-zinc-800'
                        }`}
                    >
                      {doc}
                    </button>
                  ))}
                </div>
              )}
              {filterOpen && availableDocs.length === 0 && (
                <div className="p-3 bg-zinc-900/50 border-t border-zinc-800/50 text-sm text-zinc-500 text-center">
                  No documents available to filter.
                </div>
              )}
            </div>
          </div>

          <form onSubmit={handleSend} className="shrink-0 relative max-w-4xl mx-auto w-full px-2">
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
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white hover:bg-zinc-200 text-black rounded-lg transition-colors disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chat;

