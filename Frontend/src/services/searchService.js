const API_BASE_URL = 'http://127.0.0.1:8000';

export const searchAPI = {
  searchClauses: async (token, query) => {
    const res = await fetch(`${API_BASE_URL}/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ query: query.trim() })
    });
    if (!res.ok) throw new Error('Search failed');
    const data = await res.json();
    return data.results || [];
  }
};
