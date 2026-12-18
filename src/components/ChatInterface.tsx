/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { Send, User, Sparkles, Scale, Cpu, CheckCircle2, AlertCircle, HelpCircle, FileText, Calendar, ShieldAlert } from 'lucide-react';
import { queryQwen3Civil, QwenMessage } from '../services/qwenClient';
import { analyzeEgyptianCivilCase, CivilCaseAnalysis } from '../services/civilIntelligence';

interface MessageItem {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  analysis?: CivilCaseAnalysis;
  source?: string;
  latencyMs?: number;
  timestamp: string;
}

const CIVIL_SUGGESTED_PROMPTS = [
  'مستأجر امتنع عن دفع الأجرة في عقد الإيجار القديم، ما هي الشروط القانونية للإخلاء؟',
  'بائع تراجع عن تسليم الشقة بعد توقيع عقد بيع ابتدائى وسداد جزء من الثمن، كيف أطالب بالفسخ والتعويض؟',
  'ما هو الفرق بين التقادم الطويل والتقادم الساقط في الديون المدنية طبقاً للقانون المدني المصري؟',
  'نزاع حول حيازة عقار وتعدي الجار على حدود الملكية، ما هي الدعوى الواجب رفعها؟'
];

export function ChatInterface() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'أهلاً بك. أنا "المستشار عطيه — العقل المدني المصري". نظامك التخصصي الحصري لفحص المنازعات والالتزامات والعقود المدنية طبقاً للقانون المدني المصري.\n\nيرجى طرح نزاعك أو استفسارك المدني لتقديم التقرير القانوني المتكامل (12 نقطة).',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input;
    if (!textToSend.trim() || isProcessing) return;

    const userMsgTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMessage: MessageItem = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: userMsgTime,
    };

    setMessages(prev => [...prev, userMessage]);
    if (!queryText) setInput('');
    setIsProcessing(true);

    // Analyze case through Egyptian Civil Intelligence Layer
    const analysis = analyzeEgyptianCivilCase(textToSend);

    // If out of scope, formulate direct polite refusal response
    if (!analysis.isCivilScope) {
      setTimeout(() => {
        const outMessage: MessageItem = {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: analysis.outOfScopeReason || 'هذا الاستفسار خارج الاختصاص المدني.',
          analysis,
          source: 'civil_scope_guard',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => [...prev, outMessage]);
        setIsProcessing(false);
      }, 500);
      return;
    }

    // Prepare Qwen3 messages
    const chatHistory: QwenMessage[] = messages.slice(-6).map(m => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text,
    }));
    chatHistory.push({ role: 'user', content: textToSend });

    try {
      const qwenRes = await queryQwen3Civil(chatHistory);
      
      const assistantMessage: MessageItem = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: qwenRes.reply,
        analysis,
        source: qwenRes.source,
        latencyMs: qwenRes.latencyMs,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage: MessageItem = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: 'عذراً، حدث خطأ أثناء الاتصال بنموذج Qwen3 المدني المحلي. تم تفعيل خبير القانون المدني الاحتياطي.',
        analysis,
        source: 'fallback_error',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col max-w-5xl mx-w-full w-full mx-auto p-2 sm:p-4 gap-4 overflow-hidden">
      
      {/* Chat Messages Container */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 pl-1">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            {/* Avatar */}
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-md ${
              msg.sender === 'user' 
                ? 'bg-gradient-to-br from-cyan-600 to-cyan-800 text-white' 
                : 'bg-gradient-to-br from-amber-500 to-amber-700 text-slate-950 font-bold'
            }`}>
              {msg.sender === 'user' ? <User className="w-5 h-5" /> : <Scale className="w-5 h-5" />}
            </div>

            {/* Message Bubble & Civil Intelligence Report */}
            <div className={`max-w-[88%] sm:max-w-[80%] space-y-3 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
              
              <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-lg ${
                msg.sender === 'user'
                  ? 'bg-cyan-950/80 border border-cyan-500/30 text-cyan-100 rounded-tr-none'
                  : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-none'
              }`}>
                <div className="whitespace-pre-wrap">{msg.text}</div>
                
                {/* Timestamp & Source */}
                <div className={`flex items-center gap-3 mt-2 pt-2 border-t text-[10px] ${
                  msg.sender === 'user' ? 'border-cyan-500/20 text-cyan-400/80' : 'border-slate-800 text-slate-400'
                }`}>
                  <span>{msg.timestamp}</span>
                  {msg.source && (
                    <span className="flex items-center gap-1">
                      <Cpu className="w-3 h-3" />
                      <span>{msg.source === 'qwen3_civil_local' ? 'Qwen3 Civil Local' : msg.source === 'civil_scope_guard' ? 'Scope Guard' : 'Expert Civil Fallback'}</span>
                    </span>
                  )}
                  {msg.latencyMs && <span>({msg.latencyMs}ms)</span>}
                </div>
              </div>

              {/* 12-Point Civil Intelligence Structured Report (if valid civil scope) */}
              {msg.analysis && msg.analysis.isCivilScope && (
                <div className="bg-slate-950/95 border border-amber-500/30 rounded-2xl p-4 text-xs space-y-4 text-slate-300 shadow-xl">
                  
                  {/* Report Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span className="font-bold text-amber-400">التقرير المدني المتكامل (12 نقطة) — القانون المدني المصري</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                      مؤشر الموثوقية: {Math.round(msg.analysis.confidenceScore * 100)}%
                    </span>
                  </div>

                  {/* Fact Ledger & Evidence Matrix */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-2">
                      <h4 className="font-bold text-cyan-400 flex items-center gap-1.5 text-xs">
                        <FileText className="w-3.5 h-3.5" /> 1. دفتر الوقائع (Fact Ledger)
                      </h4>
                      <div className="space-y-1 text-[11px] text-slate-300">
                        <p><strong className="text-emerald-400">ثابتة:</strong> {msg.analysis.factLedger.established[0]}</p>
                        <p><strong className="text-amber-400">مُدّعاة:</strong> {msg.analysis.factLedger.alleged[0]}</p>
                        <p><strong className="text-rose-400">مجهولة:</strong> {msg.analysis.factLedger.unknowns[0]}</p>
                      </div>
                    </div>

                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-2">
                      <h4 className="font-bold text-amber-400 flex items-center gap-1.5 text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 2 & 3. مصفوفة الأدلة والزمن
                      </h4>
                      <div className="space-y-1 text-[11px] text-slate-300">
                        <p><strong>المستند الأساسي:</strong> {msg.analysis.evidenceMatrix[0].documentName}</p>
                        <p><strong>الحجية:</strong> {msg.analysis.evidenceMatrix[0].admissibility}</p>
                      </div>
                    </div>
                  </div>

                  {/* Legal Characterization & Applicable Provisions */}
                  <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-2">
                    <h4 className="font-bold text-amber-400 flex items-center gap-1.5 text-xs">
                      <Scale className="w-3.5 h-3.5" /> 5 & 6. التكييف القانوني والمواد المطبقة
                    </h4>
                    <div className="space-y-1.5 text-[11px] text-slate-300">
                      <p><strong>التكييف الأساسي:</strong> {msg.analysis.legalCharacterization.primary}</p>
                      <div className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px]">
                        <span className="text-amber-400 font-bold">{msg.analysis.applicableProvisions[0].articleNumber}: </span>
                        <span className="text-slate-200">{msg.analysis.applicableProvisions[0].textSummary}</span>
                        <div className="text-[10px] text-slate-400 mt-1">المصدر: {msg.analysis.applicableProvisions[0].sourceUrl} ({msg.analysis.applicableProvisions[0].verificationDate})</div>
                      </div>
                    </div>
                  </div>

                  {/* Burden of Proof & Missing Evidence */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-1">
                      <h4 className="font-bold text-cyan-400 text-xs">7. عبء الإثبات</h4>
                      <p className="text-[11px] text-slate-300">{msg.analysis.burdenOfProof}</p>
                    </div>

                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-1">
                      <h4 className="font-bold text-rose-400 text-xs">11. سؤال المتابعة الحاسم</h4>
                      <p className="text-[11px] text-slate-200 font-medium">{msg.analysis.missingEvidenceAndFollowUp}</p>
                    </div>
                  </div>

                  {/* Professional Assessment */}
                  <div className="bg-amber-950/20 border border-amber-500/30 p-3 rounded-xl text-xs space-y-1">
                    <span className="font-bold text-amber-400">12. التقييم المهني النهائي:</span>
                    <p className="text-slate-200">{msg.analysis.professionalAssessment}</p>
                  </div>

                </div>
              )}

            </div>
          </div>
        ))}

        {isProcessing && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-amber-500 text-slate-950 font-bold flex items-center justify-center animate-pulse">
              <Scale className="w-5 h-5" />
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl text-xs text-slate-300 flex items-center gap-3">
              <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              <span>جاري التحليل المدني المتخصص وإعداد التقرير (12 نقطة)...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Civil Prompts Pill Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CIVIL_SUGGESTED_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            className="whitespace-nowrap px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 transition flex items-center gap-1.5 shrink-0"
          >
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>{prompt}</span>
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 shadow-xl flex items-center gap-2">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="اكتب نزاعك أو استفسارك المدني (عقود، إيجار، ملكية، إثبات، مسؤولية)..."
          rows={1}
          className="flex-1 bg-transparent border-0 text-slate-100 placeholder:text-slate-500 text-sm focus:outline-none resize-none px-3 py-2 max-h-32"
        />

        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || isProcessing}
          className="p-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold transition disabled:opacity-50 shadow-lg shadow-amber-500/20"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
