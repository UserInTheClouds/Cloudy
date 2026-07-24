import React, { useState, useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { PenTool, Loader2, CheckSquare, Square, FileText, Sparkles, Copy, Check, Download } from 'lucide-react';
import { documentAPI } from '../services/documentService';
import { generateAPI } from '../services/generateService';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const GenerateDoc = () => {
  const { getToken } = useAuth();

  const [documents, setDocuments] = useState([]);
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [history, setHistory] = useState([]);
  const [activeHistoryId, setActiveHistoryId] = useState(null);

  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState('');
  const [sources, setSources] = useState([]);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await getToken();
        const [docs, genData] = await Promise.all([
          documentAPI.fetchDocuments(token),
          documentAPI.getGenerations(token).catch(() => ({ generations: [] }))
        ]);
        setDocuments(docs);
        if (genData.generations) {
          setHistory(genData.generations.filter(g => g.type === 'Generation'));
        }
      } catch (err) {
        console.error("Failed to load data", err);
      }
    };
    fetchData();
  }, [getToken]);

  const toggleDoc = (doc) => {
    setSelectedDocs(prev =>
      prev.includes(doc) ? prev.filter(d => d !== doc) : [...prev, doc]
    );
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || generating) return;

    setGenerating(true);
    setResult('');
    setSources([]);
    setError(null);

    try {
      const token = await getToken();
      const generated = await generateAPI.generateDocument(token, prompt, selectedDocs);
      setResult(generated.generated_document);
      setSources(generated.sources_used);

      // Refresh history
      documentAPI.getGenerations(token).then(res => {
        if (res.generations) setHistory(res.generations.filter(g => g.type === 'Generation'));
      }).catch(console.error);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([result], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'generated_document.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const loadHistoryItem = (item) => {
    setActiveHistoryId(item.id);
    setPrompt(item.input || '');
    setResult(item.result || '');
    setSources([]);
  };

  return (
    <div className="flex gap-6 animate-fade-in-up pb-10 min-h-[calc(100vh-6rem)]">
      {/* History Sidebar */}
      <div className="w-64 shrink-0 glass-panel rounded-lg flex-col overflow-hidden hidden md:flex mt-[5.5rem] h-[calc(100vh-10rem)]">
        <div className="p-4 border-b border-zinc-800 flex justify-between items-center">
          <h3 className="font-semibold text-white">Past Generations</h3>
          <button onClick={() => { setActiveHistoryId(null); setResult(''); setPrompt(''); setSources([]); setSelectedDocs([]); }} className="text-xs text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 px-2 py-1 rounded">New</button>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
          {history.map(item => (
            <button
              key={item.id}
              onClick={() => loadHistoryItem(item)}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm truncate transition-colors ${activeHistoryId === item.id ? 'bg-indigo-500/20 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                }`}
            >
              {item.input}
            </button>
          ))}
          {history.length === 0 && (
            <p className="text-zinc-500 text-xs text-center mt-4">No recent drafts</p>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-8">
        <header>
          <h2 className="text-4xl font-bold text-white tracking-tight">Generate Document</h2>
          <p className="text-gray-400 mt-2 text-lg">Draft new proposals or contracts using your existing knowledge base.</p>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-panel p-6 rounded-lg border-zinc-800">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-zinc-400" /> References
              </h3>
              <p className="text-sm text-gray-400 mb-4">Select previous documents to use as context for your new draft.</p>

              <div className="space-y-2 max-h-[250px] overflow-y-auto custom-scrollbar pr-2">
                {documents.length === 0 ? (
                  <p className="text-gray-500 text-sm italic">No documents available.</p>
                ) : (
                  documents.map((doc, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleDoc(doc)}
                      className={`w-full text-left p-3 rounded-lg border flex items-center justify-between transition-all ${selectedDocs.includes(doc)
                        ? 'bg-zinc-800 border-zinc-700 text-white'
                        : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                        }`}
                    >
                      <span className="truncate text-sm font-medium flex-1">{doc}</span>
                      {selectedDocs.includes(doc) ? <CheckSquare className="w-5 h-5 text-zinc-400" /> : <Square className="w-5 h-5 opacity-50" />}
                    </button>
                  ))
                )}
              </div>
            </div>

            <form onSubmit={handleGenerate} className="glass-panel p-6 rounded-lg border-zinc-800">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <PenTool className="w-5 h-5 text-zinc-400" /> Instructions
              </h3>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="E.g., Draft a new vendor agreement for TechCorp based on the selected previous agreements, but change the payment terms to Net-60."
                className="w-full h-32 glass-input p-4 rounded-xl text-white placeholder-gray-500 resize-none mb-4 custom-scrollbar"
                required
              />

              <button
                type="submit"
                disabled={generating || !prompt.trim() || selectedDocs.length === 0}
                className="w-full bg-white hover:bg-zinc-200 py-3 rounded-lg text-black font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
              >
                {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                {generating ? 'Generating Draft...' : 'Generate Document'}
              </button>
              {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
            </form>
          </div>

          <div className="lg:col-span-2 glass-panel p-6 rounded-lg flex flex-col min-h-[500px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white">Generated Draft</h3>
              {result && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors text-sm"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                </div>
              )}
            </div>
            {result ? (
              <>
                <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 text-gray-200 leading-relaxed">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      p: ({ children }) => <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>,
                      h1: ({ children }) => <h1 className="text-2xl font-bold text-white mb-3 mt-5 first:mt-0">{children}</h1>,
                      h2: ({ children }) => <h2 className="text-xl font-bold text-white mb-2 mt-4 first:mt-0">{children}</h2>,
                      h3: ({ children }) => <h3 className="text-lg font-semibold text-white mb-2 mt-3 first:mt-0">{children}</h3>,
                      strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
                      ul: ({ children }) => <ul className="list-disc list-inside mb-3 space-y-1 ml-1">{children}</ul>,
                      ol: ({ children }) => <ol className="list-decimal list-inside mb-3 space-y-1 ml-1">{children}</ol>,
                      li: ({ children }) => <li className="text-gray-300 leading-relaxed">{children}</li>,
                      blockquote: ({ children }) => <blockquote className="border-l-2 border-indigo-500/50 pl-4 my-3 text-zinc-400 italic">{children}</blockquote>,
                      table: ({ children }) => <div className="overflow-x-auto mb-3"><table className="min-w-full border border-zinc-800 rounded-lg text-sm">{children}</table></div>,
                      thead: ({ children }) => <thead className="bg-zinc-900">{children}</thead>,
                      th: ({ children }) => <th className="px-3 py-2 text-left font-semibold text-zinc-300 border-b border-zinc-800">{children}</th>,
                      td: ({ children }) => <td className="px-3 py-2 text-zinc-400 border-b border-zinc-800/50">{children}</td>,
                      hr: () => <hr className="border-zinc-800 my-4" />,
                    }}
                  >
                    {result}
                  </ReactMarkdown>
                </div>
                {sources && sources.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-zinc-800 shrink-0">
                    <h4 className="text-sm font-semibold text-zinc-400 mb-2 flex items-center gap-2">
                      <FileText className="w-4 h-4" /> Sources Cited
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {sources.map((src, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs font-mono">
                          {src.source} - Pg {src.page}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-4">
                <PenTool className="w-16 h-16 opacity-50" />
                <p className="text-lg">Select references and provide instructions to generate a draft.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GenerateDoc;

