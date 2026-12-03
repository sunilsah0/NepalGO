type Msg = { role: 'system' | 'user' | 'assistant'; content: string };

export async function askGroq(messages: Msg[], maxTokens = 1200): Promise<string> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error('NO_KEY');

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL ?? 'llama-3.3-70b-versatile',
      messages,
      max_tokens: maxTokens,
      temperature: 0.4,
    }),
  });

  if (res.status === 429) throw new Error('RATE_LIMIT');
  if (!res.ok) throw new Error(`GROQ_${res.status}`);

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}

export function groqErrorText(e: unknown) {
  const m = e instanceof Error ? e.message : '';
  if (m === 'NO_KEY') return 'The AI is not set up yet (GROQ_API_KEY is missing).';
  if (m === 'RATE_LIMIT') return 'The free AI is busy right now. Please try again in a minute.';
  return 'The AI could not answer. Check GROQ_API_KEY and GROQ_MODEL, then try again.';
}