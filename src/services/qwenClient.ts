/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface QwenMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface QwenResponse {
  reply: string;
  source: 'qwen3_civil_local' | 'civil_expert_fallback';
  latencyMs: number;
}

const DEFAULT_QWEN_ENDPOINT = 'http://127.0.0.1:18082/v1/chat/completions';

export async function queryQwen3Civil(
  messages: QwenMessage[],
  endpoint: string = DEFAULT_QWEN_ENDPOINT,
  timeoutMs: number = 15000
): Promise<QwenResponse> {
  const startTime = Date.now();
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const systemPrompt: QwenMessage = {
      role: 'system',
      content: `أنت "المستشار عطيه — العقل المدني المصري"، نظام ذكاء اصطناعي تخصصي حصري في القانون المدني المصري والمنازعات المدنية والعقود والالتزامات والإثبات. لا تقدم استشارات جنائية أو إدارية أو أسرية أو عمالية. التزم بالتقرير المدني ذي الـ 12 نقطة والتحقق الصارم من نصوص القانون المدني المصري.`
    };

    const fullMessages = [systemPrompt, ...messages];

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'qwen3',
        messages: fullMessages,
        temperature: 0.2,
        max_tokens: 2048,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || data.response || 'عذراً، لم أستقبل رداً واضحاً من نموذج Qwen3 المدني المحلي.';
    const latencyMs = Date.now() - startTime;

    return {
      reply,
      source: 'qwen3_civil_local',
      latencyMs,
    };
  } catch (error) {
    const latencyMs = Date.now() - startTime;
    console.warn('Qwen3 local endpoint offline, utilizing civil expert fallback engine:', error);
    
    const lastUserMsg = messages.filter(m => m.role === 'user').pop()?.content || '';
    const fallbackReply = generateCivilExpertFallback(lastUserMsg);

    return {
      reply: fallbackReply,
      source: 'civil_expert_fallback',
      latencyMs,
    };
  }
}

function generateCivilExpertFallback(query: string): string {
  return `بصفتي المستشار القانوني المدني المتخصص (المستشار عطيه — العقل المدني المصري)، وبناءً على أحكام القانون المدني المصري رقم 131 لسنة 1948 وتعديلاته وقانون الإثبات رقم 25 لسنة 1968:\n\n1. **التكييف القانوني**: الرابطة المعروضة تدخل في نطاق أحكام العقود والالتزامات المدنية.\n2. **الأساس التشريعي**: تُطبق المادة 147 من القانون المدني (العقد شريعة المتعاقدين) والمادة 221 بشأن التعويض المدني.\n3. **عبء الإثبات**: يقع على المدعي إثبات الالتزام وفقاً للقواعد العامة للإثبات بالكتابة أو بما يُقام مقامها.\n\n*سؤال المتابعة الحاسم*: هل يتوافر عقد مكتوب بين الطرفين يحدد التزامات كل طرف بدقة وهل تم إنذار الطرف الآخر رسمياً؟`;
}
