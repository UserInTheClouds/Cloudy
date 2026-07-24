const API_BASE_URL = 'http://127.0.0.1:8000';

export const documentAPI = {
  getGenerations: async (token) => {
    const res = await fetch(`${API_BASE_URL}/history/generations`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to fetch generations');
    return await res.json();
  },

  fetchDocuments: async (token) => {
    const res = await fetch(`${API_BASE_URL}/documents`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to fetch documents');
    const data = await res.json();
    return data.documents || [];
  },
  
  uploadDocument: async (token, file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const res = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData
    });
    if (!res.ok) throw new Error('Upload failed');
    return true;
  },
  
  summarizeDocument: async (token, filename) => {
    const res = await fetch(`${API_BASE_URL}/summarize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ filename })
    });
    if (!res.ok) throw new Error('Failed to summarize document');
    const data = await res.json();
    return { summary: data.summary, sources_used: data.sources_used };
  },

  deleteDocument: async (token, filename) => {
    const res = await fetch(`${API_BASE_URL}/documents/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error('Failed to delete document');
    return res.json();
  }
};
