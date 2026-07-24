const API_BASE_URL = 'http://127.0.0.1:8000';

export const chatAPI = {
  getChats: async (token) => {
    const res = await fetch(`${API_BASE_URL}/history/chats`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to fetch chats');
    return await res.json();
  },

  getChatMessages: async (token, conversationId) => {
    const res = await fetch(`${API_BASE_URL}/history/chats/${conversationId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to fetch messages');
    return await res.json();
  },

  sendMessage: async (token, query, history, filter_filenames, conversation_id) => {
    const res = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ query, history, filter_filenames, conversation_id })
    });
    if (!res.ok) throw new Error('Failed to get response');
    return await res.json();
  },

  streamMessage: async (token, query, history, filter_filenames, conversation_id, onToken, onSources, onDone, onConversationId) => {
    const res = await fetch(`${API_BASE_URL}/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ query, history, filter_filenames, conversation_id })
    });
    if (!res.ok) throw new Error('Failed to get streaming response');

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n\n');
      buffer = lines.pop();

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const parsed = JSON.parse(line.slice(6));
            if (parsed.type === 'sources') onSources(parsed.data);
            else if (parsed.type === 'token') onToken(parsed.data);
            else if (parsed.type === 'conversation_id' && onConversationId) onConversationId(parsed.data);
            else if (parsed.type === 'done') onDone();
          } catch (e) { /* skip malformed chunks */ }
        }
      }
    }
  }
};
