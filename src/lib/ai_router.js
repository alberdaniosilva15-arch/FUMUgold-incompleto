// ═══════════════════════════════════════════════════════════
// FUMUGOLD — AI Router v2.0
// Tier 0: NVIDIA NIM (Enterprise)
// Tier 1: DeepSeek API Oficial + OpenRouter
// Tier 2: Groq Llama 3.1 70B — respostas rápidas (<1s)
// Tier 3: Gemini (Google AI Studio) — reserva premium
// Tier 4: Análise offline — zero rede
// ═══════════════════════════════════════════════════════════

// ── Modelos ───────────────────────────────────────────────
export const AI_MODELS = {
  // Tier 0 — Enterprise (NVIDIA NIM)
  NVIDIA_LLAMA70B: 'meta/llama-3.1-70b-instruct',

  // Tier 1 — Raciocínio profundo
  DEEPSEEK_CHAT:   'deepseek-chat',           // DeepSeek API directa
  DEEPSEEK_R1_OR:  'deepseek/deepseek-r1:free',    // OpenRouter
  DEEPSEEK_V3_OR:  'deepseek/deepseek-chat-v3-0324:free', // OpenRouter

  // Tier 2 — Velocidade (Groq)
  GROQ_LLAMA70B:   'llama-3.1-70b-versatile',
  GROQ_LLAMA8B:    'llama-3.1-8b-instant',
  GROQ_MIXTRAL:    'mixtral-8x7b-32768',
  GROQ_GEMMA:      'gemma2-9b-it',
  GROQ_R1_DISTILL: 'deepseek-r1-distill-llama-70b',

  // Tier 3 — Reserva Google
  GEMINI_FLASH:    'gemini-1.5-flash',
  GEMINI_PRO:      'gemini-1.5-pro',
};

// ── Leitura das chaves no top-level (Vite substitui em build time)
const _ENV_NVIDIA_KEY   = import.meta.env.VITE_NVIDIA_KEY      || '';
const _ENV_DEEPSEEK_KEY = import.meta.env.VITE_DEEPSEEK_KEY    || '';
const _ENV_OR_KEY       = import.meta.env.VITE_OPENROUTER_KEY  || '';
const _ENV_GROQ_KEY     = import.meta.env.VITE_GROQ_KEY        || '';
const _ENV_GOOGLE_KEY   = import.meta.env.VITE_GOOGLE_AI_KEY   || '';

// ── Classe AIRouter ───────────────────────────────────────
class AIRouter {
  constructor() {
    this._metrics = { calls: 0, errors: 0, avgMs: 0, byModel: {} };
  }

  // Getters de chave com fallback localStorage
  _nvidiaKey()   { return _ENV_NVIDIA_KEY   || localStorage.getItem('fg_nvidia_key')   || ''; }
  _deepseekKey() { return _ENV_DEEPSEEK_KEY || localStorage.getItem('fg_deepseek_key') || ''; }
  _orKey()       { return _ENV_OR_KEY       || localStorage.getItem('fg_openrouter_key') || ''; }
  _groqKey()     { return _ENV_GROQ_KEY     || localStorage.getItem('fg_groq_key')     || ''; }
  _googleKey()   { return _ENV_GOOGLE_KEY   || localStorage.getItem('fg_google_key')   || ''; }

  // URLs das APIs
  _nvidiaUrl()   { return 'https://integrate.api.nvidia.com/v1/chat/completions'; }
  _deepseekUrl() { return 'https://api.deepseek.com/chat/completions'; }
  _orUrl()       { return 'https://openrouter.ai/api/v1/chat/completions'; }
  _groqUrl()     { return 'https://api.groq.com/openai/v1/chat/completions'; }
  _geminiUrl(model) { return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this._googleKey()}`; }

  // ── Método central ────────────────────────────────────
  async chat(opts = {}) {
    const {
      messages,
      systemPrompt  = '',
      intent        = 'general',
      maxTokens     = 800,
      temperature   = 0.3,
      stream        = false,
      onChunk,
      onDone,
    } = opts;

    const t0 = Date.now();
    this._metrics.calls++;

    const tier = this._selectTier(intent);
    let result;
    let usedModel = '';

    try {
      switch (tier) {
        case 0:
          ({ result, usedModel } = await this._callNvidia(messages, systemPrompt, maxTokens, temperature, stream, onChunk, onDone));
          break;
        case 1:
          ({ result, usedModel } = await this._callDeepSeekDirect(messages, systemPrompt, maxTokens, temperature, stream, onChunk, onDone));
          break;
        case 2:
          ({ result, usedModel } = await this._callGroq(messages, systemPrompt, maxTokens, temperature, stream, onChunk, onDone, AI_MODELS.GROQ_LLAMA70B));
          break;
        case 3:
          ({ result, usedModel } = await this._callGemini(messages, systemPrompt, maxTokens, temperature));
          break;
        default:
          ({ result, usedModel } = await this._callGroq(messages, systemPrompt, maxTokens, temperature, stream, onChunk, onDone, AI_MODELS.GROQ_GEMMA));
      }
    } catch (e) {
      this._metrics.errors++;
      result = await this._fallbackCascade(messages, systemPrompt, maxTokens, temperature, e.message, stream, onChunk, onDone);
      usedModel = result.model || 'fallback';
    }

    const elapsed = Date.now() - t0;
    this._updateMetrics(usedModel, elapsed);

    return { content: result.content || result, model: usedModel, ms: elapsed };
  }

  // ── Selector de tier ─────────────────────────────────
  _selectTier(intent) {
    // Tier 0: NVIDIA NIM (Enterprise) — só se tiver chave válida
    if (this._nvidiaKey()) return 0;

    // Tier 2: Groq (mais rápido e gratuito) para intenções rápidas OU como default
    if (this._groqKey()) {
      // Raciocínio clínico profundo → prefere DeepSeek se disponível
      if (['clinical_reason', 'dosage', 'diagnosis'].includes(intent)) {
        if (this._deepseekKey() || this._orKey()) return 1;
      }
      return 2; // Groq para tudo o resto (velocidade)
    }

    // Tier 1: DeepSeek / OpenRouter
    if (this._deepseekKey() || this._orKey()) return 1;

    // Tier 3: Google Gemini
    if (this._googleKey()) return 3;

    // Tier 4: offline
    return 4;
  }

  // ── Tier 0: NVIDIA NIM ───────────────────────────────
  async _callNvidia(messages, systemPrompt, maxTokens, temperature, stream, onChunk, onDone) {
    const key = this._nvidiaKey();
    if (!key) throw new Error('NVIDIA key não configurada');
    const allMsgs = systemPrompt ? [{ role: 'system', content: systemPrompt }, ...messages] : messages;
    const res = await fetch(this._nvidiaUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
      body: JSON.stringify({ model: AI_MODELS.NVIDIA_LLAMA70B, messages: allMsgs, max_tokens: maxTokens, temperature, stream }),
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) throw new Error(`NVIDIA NIM ${res.status}`);
    if (stream && res.body) {
      const content = await this._readStream(res.body, onChunk, onDone, false);
      return { result: { content }, usedModel: AI_MODELS.NVIDIA_LLAMA70B };
    }
    const data = await res.json();
    return { result: { content: data.choices?.[0]?.message?.content || '' }, usedModel: AI_MODELS.NVIDIA_LLAMA70B };
  }

  // ── Tier 1a: DeepSeek API Directa ────────────────────
  async _callDeepSeekDirect(messages, systemPrompt, maxTokens, temperature, stream, onChunk, onDone) {
    const key = this._deepseekKey();
    if (!key) {
      // Fallback para OpenRouter se não tiver chave directa
      return this._callDeepSeekViaOR(messages, systemPrompt, maxTokens, temperature, stream, onChunk, onDone);
    }
    const allMsgs = systemPrompt ? [{ role: 'system', content: systemPrompt }, ...messages] : messages;
    const res = await fetch(this._deepseekUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
      body: JSON.stringify({ model: AI_MODELS.DEEPSEEK_CHAT, messages: allMsgs, max_tokens: maxTokens, temperature, stream }),
      signal: AbortSignal.timeout(45000),
    });
    if (!res.ok) {
      // Se a API directa falhar, tenta OpenRouter
      return this._callDeepSeekViaOR(messages, systemPrompt, maxTokens, temperature, stream, onChunk, onDone);
    }
    if (stream && res.body) {
      const content = await this._readStream(res.body, onChunk, onDone, false);
      return { result: { content }, usedModel: AI_MODELS.DEEPSEEK_CHAT };
    }
    const data = await res.json();
    const content = this._stripThink(data.choices?.[0]?.message?.content || '');
    return { result: { content }, usedModel: AI_MODELS.DEEPSEEK_CHAT };
  }

  // ── Tier 1b: DeepSeek via OpenRouter ─────────────────
  async _callDeepSeekViaOR(messages, systemPrompt, maxTokens, temperature, stream, onChunk, onDone) {
    const key = this._orKey();
    if (!key) throw new Error('Nem DeepSeek directo nem OpenRouter disponíveis');
    const allMsgs = systemPrompt ? [{ role: 'system', content: systemPrompt }, ...messages] : messages;
    const res = await fetch(this._orUrl(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
        'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'https://fumugold.app',
        'X-Title': 'FumuGold ARIA',
      },
      body: JSON.stringify({ model: AI_MODELS.DEEPSEEK_R1_OR, messages: allMsgs, max_tokens: maxTokens, temperature, stream }),
      signal: AbortSignal.timeout(45000),
    });
    if (!res.ok) throw new Error(`OpenRouter ${res.status}`);
    if (stream && res.body) {
      const content = await this._readStream(res.body, onChunk, onDone, true);
      return { result: { content }, usedModel: AI_MODELS.DEEPSEEK_R1_OR };
    }
    const data = await res.json();
    const content = this._stripThink(data.choices?.[0]?.message?.content || '');
    return { result: { content }, usedModel: AI_MODELS.DEEPSEEK_R1_OR };
  }

  // ── Tier 2: Groq ─────────────────────────────────────
  async _callGroq(messages, systemPrompt, maxTokens, temperature, stream, onChunk, onDone, model) {
    const key = this._groqKey();
    if (!key) throw new Error('Groq key não configurada');
    const allMsgs = systemPrompt ? [{ role: 'system', content: systemPrompt }, ...messages] : messages;
    const res = await fetch(this._groqUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
      body: JSON.stringify({ model, messages: allMsgs, max_tokens: maxTokens, temperature, stream }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`Groq ${res.status}`);
    if (stream && res.body) {
      const content = await this._readStream(res.body, onChunk, onDone, false);
      return { result: { content }, usedModel: model };
    }
    const data = await res.json();
    return { result: { content: data.choices?.[0]?.message?.content || '' }, usedModel: model };
  }

  // ── Tier 3: Gemini (Google AI Studio) ────────────────
  async _callGemini(messages, systemPrompt, maxTokens, temperature) {
    const key = this._googleKey();
    if (!key) throw new Error('Google AI key não configurada');

    // Converte messages para formato Gemini
    const contents = messages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const body = {
      contents,
      generationConfig: { maxOutputTokens: maxTokens, temperature },
    };
    if (systemPrompt) {
      body.systemInstruction = { parts: [{ text: systemPrompt }] };
    }

    const res = await fetch(this._geminiUrl(AI_MODELS.GEMINI_FLASH), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) throw new Error(`Gemini ${res.status}`);
    const data = await res.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return { result: { content }, usedModel: AI_MODELS.GEMINI_FLASH };
  }

  // ── Fallback cascade completo ─────────────────────────
  async _fallbackCascade(messages, systemPrompt, maxTokens, temperature, prevError, stream, onChunk, onDone) {
    // 1) Groq Gemma
    if (!prevError.includes('Groq') && this._groqKey()) {
      try { return (await this._callGroq(messages, systemPrompt, maxTokens, temperature, stream, onChunk, onDone, AI_MODELS.GROQ_GEMMA)).result; } catch {}
    }
    // 2) Groq Llama 8B
    if (this._groqKey()) {
      try { return (await this._callGroq(messages, systemPrompt, Math.min(maxTokens, 400), temperature, false, null, null, AI_MODELS.GROQ_LLAMA8B)).result; } catch {}
    }
    // 3) DeepSeek V3 via OpenRouter
    if (this._orKey()) {
      try {
        const allMsgs = systemPrompt ? [{ role: 'system', content: systemPrompt }, ...messages] : messages;
        const res = await fetch(this._orUrl(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${this._orKey()}`, 'HTTP-Referer': 'https://fumugold.app' },
          body: JSON.stringify({ model: AI_MODELS.DEEPSEEK_V3_OR, messages: allMsgs, max_tokens: Math.min(maxTokens, 600), temperature }),
          signal: AbortSignal.timeout(20000),
        });
        if (res.ok) { const d = await res.json(); return { content: d.choices?.[0]?.message?.content || '', model: AI_MODELS.DEEPSEEK_V3_OR }; }
      } catch {}
    }
    // 4) Gemini Flash
    if (this._googleKey()) {
      try { return (await this._callGemini(messages, systemPrompt, Math.min(maxTokens, 800), temperature)).result; } catch {}
    }
    // 5) Resposta offline
    const lastMsg = messages[messages.length - 1]?.content || '';
    return { content: this._offlineResponse(lastMsg), model: 'offline' };
  }

  // ── Stream reader ─────────────────────────────────────
  async _readStream(body, onChunk, onDone, filterThink = false) {
    const reader  = body.getReader();
    const decoder = new TextDecoder();
    let   buffer  = '';
    let   full    = '';
    let   inThink = false;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const json = line.slice(6).trim();
        if (json === '[DONE]') { onDone?.(); return full; }
        try {
          const delta = JSON.parse(json).choices?.[0]?.delta?.content || '';
          if (!delta) continue;
          if (filterThink) {
            let out = '', i = 0;
            while (i < delta.length) {
              if (!inThink && delta.slice(i, i+7) === '<think>') { inThink = true; i += 7; continue; }
              if (inThink  && delta.slice(i, i+8) === '</think>') { inThink = false; i += 8; continue; }
              if (!inThink) out += delta[i];
              i++;
            }
            if (out) { full += out; onChunk?.(out); }
          } else {
            full += delta;
            onChunk?.(delta);
          }
        } catch {}
      }
    }
    onDone?.();
    return full;
  }

  // ── Resposta offline ──────────────────────────────────
  _offlineResponse(prompt) {
    const p   = (prompt || '').toLowerCase();
    const now = new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
    if (/malária|paludismo/.test(p))
      return `▸ ARIA (offline) · ${now}\n\n**Malária** — Protocolo Angola:\n• Arteméter + Lumefantrina (AL) 3 dias\n• Artesunato IV formas graves\n• Realizar TDR antes de tratar\n• Crianças < 5 anos: dose ajustada por peso`;
    if (/dose|dosagem|peso/.test(p))
      return `▸ ARIA (offline) · ${now}\n\nSem acesso à IA online. Use o calculador de dosagem local.`;
    return `▸ ARIA (offline) · ${now}\n\nSem conexão à IA. Verifica as chaves em Configurações → Integrações.\n\nPara emergências clínicas, consulta os protocolos locais.`;
  }

  _stripThink(text = '') { return text.replace(/<think>[\s\S]*?<\/think>/g, '').trim(); }

  _updateMetrics(model, ms) {
    this._metrics.avgMs = Math.round((this._metrics.avgMs * (this._metrics.calls - 1) + ms) / this._metrics.calls);
    if (!this._metrics.byModel[model]) this._metrics.byModel[model] = { calls: 0, avgMs: 0 };
    const m = this._metrics.byModel[model];
    m.calls++;
    m.avgMs = Math.round((m.avgMs * (m.calls - 1) + ms) / m.calls);
  }

  getMetrics() { return this._metrics; }

  // Diagnóstico: testa todas as chaves configuradas
  async diagnose() {
    const status = {
      nvidia:   !!this._nvidiaKey(),
      deepseek: !!this._deepseekKey(),
      openrouter: !!this._orKey(),
      groq:     !!this._groqKey(),
      google:   !!this._googleKey(),
    };
    console.table(status);
    return status;
  }
}

// ── Singleton ─────────────────────────────────────────────
export const aiRouter = new AIRouter();

// ── Helpers de alto nível ────────────────────────────────

/** Raciocínio clínico profundo (DeepSeek / NVIDIA) */
export function clinicalReason(messages, systemPrompt, opts = {}) {
  return aiRouter.chat({ messages, systemPrompt, intent: 'clinical_reason', maxTokens: 1200, temperature: 0.2, ...opts });
}

/** Resposta rápida (Groq <1s) */
export function quickReply(messages, systemPrompt, opts = {}) {
  return aiRouter.chat({ messages, systemPrompt, intent: 'quick_reply', maxTokens: 400, temperature: 0.4, ...opts });
}

/** Resposta WhatsApp (curta, directa) */
export function waReply(clientMsg, context = '', opts = {}) {
  return aiRouter.chat({
    messages: [{ role: 'user', content: clientMsg }],
    systemPrompt: `És a ARIA da FumuGold. Resposta CURTA (2-3 frases) em Português de Angola. ${context}`,
    intent: 'wa_reply', maxTokens: 200, temperature: 0.5, ...opts,
  });
}

/** Cálculo de dosagem */
export function dosageReason(prompt, patientContext = '') {
  return aiRouter.chat({
    messages: [{ role: 'user', content: prompt }],
    systemPrompt: `És um farmacologista clínico. Calculas dosagens baseadas em peso, idade e condição. ${patientContext}`,
    intent: 'dosage', maxTokens: 500, temperature: 0.1,
  });
}

/** Guardar chave Groq (persistência manual) */
export function saveGroqKey(key) {
  try { localStorage.setItem('fg_groq_key', key); return true; } catch { return false; }
}

/** Guardar chave OpenRouter */
export function saveOpenRouterKey(key) {
  try { localStorage.setItem('fg_openrouter_key', key); return true; } catch { return false; }
}

/** Guardar chave DeepSeek */
export function saveDeepSeekKey(key) {
  try { localStorage.setItem('fg_deepseek_key', key); return true; } catch { return false; }
}

/** Guardar chave Google Gemini */
export function saveGoogleKey(key) {
  try { localStorage.setItem('fg_google_key', key); return true; } catch { return false; }
}
