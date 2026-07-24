const API_BASE_URL = 'http://127.0.0.1:8000';

export const generateAPI = {
  generateDocument: async (token, prompt, referenceFilenames) => {
    const res = await fetch(`${API_BASE_URL}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        prompt: prompt,
        reference_filenames: referenceFilenames
      })
    });
    if (!res.ok) throw new Error('Generation failed');
    const data = await res.json();
    return { generated_document: data.generated_document, sources_used: data.sources_used };
  }
};
