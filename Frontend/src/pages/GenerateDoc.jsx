import React, { useState, useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { PenTool, Loader2, CheckSquare, Square, FileText, Sparkles } from 'lucide-react';

const GenerateDoc = () => {
  const { getToken } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const token = await getToken();
        const res = await fetch('http://127.0.0.1:8000/documents', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setDocuments(data.documents || []);
        }
      } catch (err) {
        console.error("Failed to load docs", err);
      }
    };
    fetchDocs();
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
    setError(null);

    try {
      const token = await getToken();
      const res = await fetch('http://127.0.0.1:8000/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          prompt: prompt,
          reference_filenames: selectedDocs
        })
      });

      if (!res.ok) throw new Error('Generation failed');
      const data = await res.json();
      setResult(data.generated_document);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in-up pb-10">
      <header>
        <h2 className="text-4xl font-bold text-white tracking-tight">Generate Document</h2>
        <p className="text-gray-400 mt-2 text-lg">Draft new proposals or contracts using your existing knowledge base.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
              className="w-full bg-white hover:bg-zinc-200 py-3 rounded-sm text-black font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
            >
              {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
              {generating ? 'Generating Draft...' : 'Generate Document'}
            </button>
            {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
          </form>
        </div>

        <div className="lg:col-span-2 glass-panel p-6 rounded-lg flex flex-col min-h-[500px]">
          <h3 className="text-xl font-bold text-white mb-4">Generated Draft</h3>
          {result ? (
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 text-gray-200 whitespace-pre-wrap leading-relaxed">
              {result}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-4">
              <PenTool className="w-16 h-16 opacity-50" />
              <p className="text-lg">Select references and provide instructions to generate a draft.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GenerateDoc;
