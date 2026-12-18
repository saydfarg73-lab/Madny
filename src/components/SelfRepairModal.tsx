/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { X, Wrench, ShieldAlert, CheckCircle2, RotateCcw, FileCode, Play } from 'lucide-react';
import { DiagnosticReport, runCivilSystemDiagnostic, executeCivilPatchApproval, executeCivilRollback } from '../services/selfRepairEngine';

interface SelfRepairModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SelfRepairModal({ isOpen, onClose }: SelfRepairModalProps) {
  const [report, setReport] = useState<DiagnosticReport>(() => runCivilSystemDiagnostic());
  const [actionStatus, setActionStatus] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  if (!isOpen) return null;

  const handleRunScan = () => {
    setIsScanning(true);
    setActionStatus(null);
    setTimeout(() => {
      setReport(runCivilSystemDiagnostic());
      setIsScanning(false);
      setActionStatus('تم اكتمال التشخيص المدني الشامل بنجاح ورصد المشاكل والرقع المقترحة.');
    }, 800);
  };

  const handleApprove = (patchId: string, approve: boolean) => {
    const res = executeCivilPatchApproval(patchId, approve);
    setActionStatus(res.message);
    setReport(prev => ({
      ...prev,
      proposedPatches: prev.proposedPatches.map(p => 
        p.patchId === patchId ? { ...p, status: approve ? 'applied' : 'rejected' } : p
      )
    }));
  };

  const handleRollbackAction = (patchId: string) => {
    const res = executeCivilRollback(patchId);
    setActionStatus(res.message);
    setReport(prev => ({
      ...prev,
      proposedPatches: prev.proposedPatches.map(p => 
        p.patchId === patchId ? { ...p, status: 'rolled_back' } : p
      )
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Wrench className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-amber-400">
                محرك الفحص والإصلاح الذاتي — العقل المدني المصري
              </h2>
              <p className="text-xs text-slate-400">
                دورة الصيانة والتشخيص الآمن لاختبارات القانون المدني (يتطلب موافقة بشرية صريحة)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Health & Scan Bar */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="text-center px-4 py-2 bg-slate-900 rounded-xl border border-slate-800">
                <span className="block text-2xl font-bold text-emerald-400">{report.systemHealthScore}%</span>
                <span className="text-[10px] text-slate-400">كفاءة النظام المدني</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-200">وقت التشخيص الأخير: {report.timestamp}</p>
                <p className="text-xs text-slate-400">الوحدات المفحوصة: {report.totalModulesInspected} وحدات تخصصية</p>
              </div>
            </div>

            <button
              onClick={handleRunScan}
              disabled={isScanning}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2.5 rounded-xl font-bold text-xs transition disabled:opacity-50 shadow-lg shadow-amber-500/20"
            >
              <Play className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'جاري الفحص التشخيصي المدني...' : 'إجراء فحص تشخيصي جديد'}</span>
            </button>
          </div>

          {actionStatus && (
            <div className="p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-xl text-cyan-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>{actionStatus}</span>
            </div>
          )}

          {/* Active Failures */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              <span>المشاكل والعيوب المكتشفة ({report.activeFailures.length})</span>
            </h3>

            <div className="grid gap-3">
              {report.activeFailures.map(fail => (
                <div key={fail.id} className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {fail.id}
                      </span>
                      <span className="text-xs font-semibold text-slate-300">{fail.moduleName}</span>
                    </div>
                    <p className="text-xs text-slate-300">{fail.description}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                    خطورة: {fail.severity}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Proposed Patches & Diffs */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
              <FileCode className="w-4 h-4" />
              <span>الرقع البرمجية المقترحة وفحوصات الانحدار القانونية</span>
            </h3>

            <div className="space-y-4">
              {report.proposedPatches.map(patch => (
                <div key={patch.patchId} className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                        {patch.patchId}
                      </span>
                      <span className="text-xs text-slate-400">الملف المستهدف: <code className="text-amber-300">{patch.targetFile}</code></span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        patch.status === 'applied' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                        patch.status === 'rejected' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                        patch.status === 'rolled_back' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                        'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {patch.status === 'applied' ? 'تم التطبيق بنجاح' :
                         patch.status === 'rejected' ? 'مرفوض' :
                         patch.status === 'rolled_back' ? 'تم التراجع (Rolled Back)' :
                         'بانتظار الموافقة البشرية'}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 font-medium">{patch.diffSummary}</p>

                  <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 font-mono text-[11px] text-slate-300 overflow-x-auto whitespace-pre">
                    {patch.exactDiff}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                    <div className="flex items-center gap-2 text-[11px] text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>اختبار الانحدار القانوني: {patch.regressionChecked ? 'مجتاز (0 تراجع)' : 'قيد الفحص'}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {patch.status === 'pending_approval' && (
                        <>
                          <button
                            onClick={() => handleApprove(patch.patchId, false)}
                            className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-medium transition"
                          >
                            رفض الرقعة
                          </button>
                          <button
                            onClick={() => handleApprove(patch.patchId, true)}
                            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm"
                          >
                            اعتماد وتطبيق الرقعة
                          </button>
                        </>
                      )}

                      {patch.status === 'applied' && (
                        <button
                          onClick={() => handleRollbackAction(patch.patchId)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 text-xs font-medium transition"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>تراجع (Rollback)</span>
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>قاعدة الأمان المدني: لا يتم تعديل أي وحدة إلا بعد مراجعة دقيقة وموافقة بشرية صريحة.</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-medium transition"
          >
            إغلاق
          </button>
        </div>

      </div>
    </div>
  );
}
