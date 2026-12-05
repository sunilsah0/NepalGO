type Msg = { role: 'system' | 'user' | 'assistant'; content: string };

const FALLBACK_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];

export async function askGroq(messages: Msg[], maxTokens = 1200): Promise<string> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error('NO_KEY');

  const models = [...new Set([process.env.GROQ_MODEL, ...FALLBACK_MODELS].filter(Boolean))] as string[];

  for (const model of models) {
    const body: Record<string, unknown> = {
      model,
      messages,
      max_completion_tokens: maxTokens,
      temperature: 0.4,
    };
    if (model.startsWith('openai/gpt-oss')) {
      body.reasoning_effort = 'low';
      body.max_completion_tokens = maxTokens + 1500; // room for the model's thinking
    }

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
    });

    if (res.status === 429) throw new Error('RATE_LIMIT');

    if (res.ok) {
      const data = await res.json();
      const text: string = data.choices?.[0]?.message?.content ?? '';
      if (text.trim()) return text;
      console.error(`Groq returned empty text for ${model}`);
      continue;
    }

    console.error(`Groq ${res.status} for ${model}: ${(await res.text()).slice(0, 300)}`);
    if (res.status === 400 || res.status === 403 || res.status === 404) continue; // model problem, try the next one
    throw new Error(`GROQ_${res.status}`);
  }

  throw new Error('GROQ_NO_MODEL');
}

export function groqErrorKey(e: unknown): 'aiNoKey' | 'aiBusy' | 'aiFailed' {
  const m = e instanceof Error ? e.message : '';
  if (m === 'NO_KEY') return 'aiNoKey';
  if (m === 'RATE_LIMIT') return 'aiBusy';
  return 'aiFailed';
}