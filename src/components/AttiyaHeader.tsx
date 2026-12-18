/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Scale, Cpu, Wrench, BookOpen, ShieldCheck } from 'lucide-react';

interface AttiyaHeaderProps {
  onOpenRepairModal: () => void;
  onOpenTestsModal: () => void;
  qwenStatus: 'connected' | 'fallback' | 'checking';
}

export function AttiyaHeader({
  onOpenRepairModal,
  onOpenTestsModal,
  qwenStatus,
}: AttiyaHeaderProps) {
  return (
    <header className="bg-slate-900 border-b border-amber-500/30 text-white sticky top-0 z-30 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        
        {/* Brand / Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 text-slate-950 font-bold text-xl">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-amber-400 tracking-wide">
              المستشار عطيه — العقل المدني المصري
            </h1>
            <p className="text-xs text-slate-400">
              Exclusive Egyptian Civil Law Intelligence & Self-Repair System
            </p>
          </div>
        </div>

        {/* Status Indicators */}
        <div className="flex items-center gap-3 text-xs">
          <div className="hidden sm:flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span className="text-slate-300">Qwen3 المدني:</span>
            <span className={`font-medium ${qwenStatus === 'connected' ? 'text-emerald-400' : 'text-amber-400'}`}>
              {qwenStatus === 'connected' ? 'متصل محلياً (18082)' : 'وضع الخبير الاحتياطي'}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span className="text-slate-300">التخصص:</span>
            <span className="text-amber-300 font-medium">القانون المدني المصري حصرياً</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenTestsModal}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-medium border border-slate-700 transition shadow-sm"
          >
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>مواصفة اختبارات القبول (15)</span>
          </button>

          <button
            onClick={onOpenRepairModal}
            className="flex items-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-slate-950 px-4 py-2 rounded-xl text-xs font-bold transition shadow-lg shadow-amber-600/20 active:scale-95"
          >
            <Wrench className="w-4 h-4" />
            <span>فحص وإصلاح عقل المستشار عطيه</span>
          </button>
        </div>

      </div>
    </header>
  );
}
