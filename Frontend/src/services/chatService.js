const API_BASE_URL = 'http://127.0.0.1:8000';

export const chatAPI = {
  sendMessage: async (token, query, history) => {
    const res = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ query, history })
    });
    if (!res.ok) throw new Error('Failed to get response');
    return await res.json();
  }
};
