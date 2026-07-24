import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { UploadCloud, FileText, Loader2, Sparkles, AlertCircle, CheckCircle2, Copy, Check, Trash2 } from 'lucide-react';
import { documentAPI } from '../services/documentService';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const Dashboard = () => {
  const { getToken } = useAuth();
  
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [summarizing, setSummarizing] = useState(null);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [deleting, setDeleting] = useState(null);
  
  const fileInputRef = useRef(null);

  const fetchDocuments = async () => {
    try {
      const token = await getToken();
      const docs = await documentAPI.fetchDocuments(token);
      setDocuments(docs);
    } catch (err) {
      console.error(err);
      setError("Failed to load documents");
    } finally {
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [getToken]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploading(true);
      setError(null);
      setUploadSuccess(false);
      try {
        const token = await getToken();
        await documentAPI.uploadDocument(token, file);
        await fetchDocuments();
        if (fileInputRef.current) fileInputRef.current.value = '';
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 3000);
      } catch (err) {
        setError(err.message);
      } finally {
        setUploading(false);
      }
    }
  };

  const handleSummarize = async (filename) => {
    setSummarizing(filename);
    setError(null);
    setSummary(null);
    try {
      const token = await getToken();
      const res = await documentAPI.summarizeDocument(token, filename);
      setSummary({ filename, content: res.summary, sources: res.sources_used });
    } catch (err) {
      setError(err.message);
    } finally {
      setSummarizing(null);
    }
  };

  const handleDelete = async (filename) => {
    if (!window.confirm(`Are you sure you want to delete "${filename}"?`)) return;
    
    setDeleting(filename);
    setError(null);
    try {
      const token = await getToken();
      await documentAPI.deleteDocument(token, filename);
      await fetchDocuments();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(null);
    }
  };

  const clearSummary = () => {
    setSummary(null);
    setCopied(false);
  };

  const handleCopySummary = () => {
    if (summary) {
      navigator.clipboard.writeText(summary.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in-up pb-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl font-bold text-white tracking-tight">Dashboard</h2>
          <p className="text-zinc-400 mt-2 text-lg">Manage your indexed documents and view recent activity.</p>
        </div>
      </header>
      
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5" />
          <p>{error}</p>
        </div>
      )}

      {uploadSuccess && (
        <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-xl flex items-center gap-3 animate-fade-in-up">
          <CheckCircle2 className="w-5 h-5" />
          <p>Document uploaded and indexed successfully!</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div
          className={`lg:col-span-1 rounded-lg p-8 flex flex-col items-center justify-center text-center transition-all duration-200 ${
            isDragging
              ? 'border-2 border-dashed border-white/40 bg-white/5'
              : 'glass-panel'
          }`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files[0];
            if (file) handleFileChange({ target: { files: [file] } });
          }}
        >
          <div className="w-16 h-16 rounded-md bg-zinc-900 border border-zinc-800 text-white flex items-center justify-center mb-6">
            <UploadCloud className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Upload Document</h3>
          <p className="text-gray-400 mb-6 text-sm">{isDragging ? 'Drop your file here!' : 'Drag & drop or click to upload (PDF/DOCX, Max 50MB)'}</p>
          
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden" 
            accept=".pdf,.docx"
          />
          
          <button 
            onClick={handleUploadClick}
            disabled={uploading}
            className="w-full bg-white hover:bg-zinc-200 text-black py-3 rounded-lg font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
            {uploading ? 'Processing...' : 'Select File'}
          </button>
        </div>

        <div className="lg:col-span-2 glass-panel rounded-lg p-8 flex flex-col h-[500px]">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <FileText className="w-6 h-6 text-zinc-400" /> Existing Documents
          </h3>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-3">
            {loadingDocs ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4 animate-pulse">
                    <div className="w-10 h-10 bg-zinc-800 rounded-md" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-zinc-800 rounded w-3/4" />
                      <div className="h-3 bg-zinc-800 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : documents.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <FileText className="w-12 h-12 mb-4 opacity-50" />
                <p>No documents uploaded yet.</p>
              </div>
            ) : (
              documents.map((doc, idx) => (
                <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between hover:bg-white/10 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-zinc-900 border border-zinc-800 rounded-md text-zinc-300">
                      <FileText className="w-6 h-6" />
                    </div>
                    <span className="text-gray-200 font-medium truncate">{doc}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleSummarize(doc)}
                      disabled={summarizing === doc || deleting === doc}
                      className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-zinc-200 text-black rounded-lg text-sm font-bold transition-colors disabled:opacity-50"
                    >
                      {summarizing === doc ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      Summarize
                    </button>
                    <button
                      onClick={() => handleDelete(doc)}
                      disabled={deleting === doc || summarizing === doc}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-colors disabled:opacity-50"
                      title="Delete document"
                    >
                      {deleting === doc ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {summary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-in fade-in">
          <div className="glass-panel w-full max-w-2xl rounded-lg overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-900">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="text-zinc-400" /> Summary: {summary.filename}
              </h3>
              <div className="flex items-center gap-2">
                <button onClick={handleCopySummary} className="text-zinc-400 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors" title="Copy summary">
                  {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                </button>
                <button onClick={clearSummary} className="text-zinc-400 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                  ✕
                </button>
              </div>
            </div>
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-[rgba(0,0,0,0.3)]">
              <div className="text-gray-300 leading-relaxed font-sans">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    p: ({ children }) => <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>,
                    h1: ({ children }) => <h1 className="text-xl font-bold text-white mb-3 mt-4 first:mt-0">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-lg font-bold text-white mb-2 mt-3 first:mt-0">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-base font-semibold text-white mb-2 mt-3 first:mt-0">{children}</h3>,
                    strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
                    ul: ({ children }) => <ul className="list-disc list-inside mb-3 space-y-1 ml-1">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal list-inside mb-3 space-y-1 ml-1">{children}</ol>,
                    li: ({ children }) => <li className="text-gray-300 leading-relaxed">{children}</li>,
                    blockquote: ({ children }) => <blockquote className="border-l-2 border-indigo-500/50 pl-4 my-3 text-zinc-400 italic">{children}</blockquote>,
                    hr: () => <hr className="border-zinc-800 my-4" />,
                  }}
                >
                  {summary.content}
                </ReactMarkdown>
              </div>
              {summary.sources && summary.sources.length > 0 && (
                <div className="mt-6 pt-4 border-t border-zinc-800">
                  <h4 className="text-sm font-semibold text-zinc-400 mb-2 flex items-center gap-2">
                    <FileText className="w-4 h-4" /> Sources Cited
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {summary.sources.map((src, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs font-mono">
                        {src.source} - Pg {src.page}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

