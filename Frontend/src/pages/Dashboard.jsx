import React, { useState, useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { UploadCloud, FileText, Loader2, Sparkles, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const { getToken } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [summarizing, setSummarizing] = useState(null);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);

  const fetchDocuments = async () => {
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
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = await getToken();
      const res = await fetch('http://127.0.0.1:8000/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      if (!res.ok) throw new Error('Upload failed');
      await fetchDocuments();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSummarize = async (filename) => {
    setSummarizing(filename);
    setSummary(null);
    setError(null);
    try {
      const token = await getToken();
      const res = await fetch('http://127.0.0.1:8000/summarize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ filename })
      });
      if (!res.ok) throw new Error('Failed to summarize');
      const data = await res.json();
      setSummary({ filename, text: data.summary });
    } catch (err) {
      setError(err.message);
    } finally {
      setSummarizing(null);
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 glass-panel rounded-lg p-8 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-md bg-zinc-900 border border-zinc-800 text-white flex items-center justify-center mb-6">
            <UploadCloud className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Upload Document</h3>
          <p className="text-gray-400 text-sm mb-8">PDF files only. Max size 50MB.</p>

          <label className="glass-button w-full py-3 px-6 rounded-xl text-white font-medium cursor-pointer relative overflow-hidden group">
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Uploading...
              </span>
            ) : (
              <span>Select File</span>
            )}
            <input type="file" accept=".pdf" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        </div>

        <div className="lg:col-span-2 glass-panel rounded-lg p-8 flex flex-col h-[500px]">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <FileText className="w-6 h-6 text-zinc-400" /> Existing Documents
          </h3>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-3">
            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-zinc-500 animate-spin" />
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
                  <button
                    onClick={() => handleSummarize(doc)}
                    disabled={summarizing === doc}
                    className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-zinc-200 text-black rounded-sm text-sm font-bold transition-colors disabled:opacity-50"
                  >
                    {summarizing === doc ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    Summarize
                  </button>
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
              <button onClick={() => setSummary(null)} className="text-zinc-400 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
                ✕
              </button>
            </div>
            <div className="p-6 overflow-y-auto text-gray-300 leading-relaxed whitespace-pre-wrap">
              {summary.text}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
