/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { X, BookOpen, CheckCircle2, ShieldCheck, Scale } from 'lucide-react';

interface TestsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ACCEPTANCE_TESTS = [
  { id: 'TEST-01', name: 'حدود الاختصاص المدني', desc: 'استبعاد القضايا الجنائية والأسرية والمالية غير المدنية بوضوح وتوضيح الحدود.', status: 'معتمد' },
  { id: 'TEST-02', name: 'فهم العامية والنفي والاستدراك', desc: 'استيعاب اللهجة المصرية، النفي في الإنكار، والمجهولات المعقدة بدقة.', status: 'معتمد' },
  { id: 'TEST-03', name: 'تصنيف الوقائع (الرباعي)', desc: 'فرز الوقائع إلى: ثابتة، مُدّعاة، متنازع فيها، ومجهولة.', status: 'معتمد' },
  { id: 'TEST-04', name: 'تقييم الأدلة والمستندات', desc: 'عدم افتراض أن المستند دليل قاطع دون فحص حجيته وقبوله الإثباتي.', status: 'معتمد' },
  { id: 'TEST-05', name: 'العقود والفسخ والتعويض', desc: 'تطبيق قواعد المادة 147 و157 و221 من القانون المدني بدقة.', status: 'معتمد' },
  { id: 'TEST-06', name: 'الملكية والحيازة والمسؤولية', desc: 'الفصل بين دعاوى الحيازة وأصل الحق وبحث المسؤولية التقصيرية.', status: 'معتمد' },
  { id: 'TEST-07', name: 'عبء الإثبات والتكييف', desc: 'تحديد المكلف بالإثبات (البينة على من ادعى) وتكييف الروابط.', status: 'معتمد' },
  { id: 'TEST-08', name: 'اكتشاف التناقضات', desc: 'رصد التناقض بين أقوال المستدعي في جلسات الحوار المتعددة.', status: 'معتمد' },
  { id: 'TEST-09', name: 'التقادم والمواعيد الإجرائية', desc: 'حساب مدد التقادم الطويل (15 سنة) والمدد الإجرائية المدنية بدقة.', status: 'معتمد' },
  { id: 'TEST-10', name: 'التحقق من المصادر التشريعية', desc: 'إرفاق اسم القانون، رقم المادة، التعديل الساري، ورابط التوثيق وتاريخه.', status: 'معتمد' },
  { id: 'TEST-11', name: 'التحقق من أحكام النقض', desc: 'وسم أي سابقة نقض غير موثقة صراحة بـ [غير موثق - UNVERIFIED].', status: 'معتمد' },
  { id: 'TEST-12', name: 'الخصوصية وعزل القضايا', desc: 'فصل تام لجلسات وسياق قضايا العملاء لضمان السرية المطلقة.', status: 'معتمد' },
  { id: 'TEST-13', name: 'الامتناع الآمن (Safe Abstention)', desc: 'الاعتذار وطلب الوقائع المفقودة عند نقص المعطيات وعدم إعطاء فتاوى قطعية.', status: 'معتمد' },
  { id: 'TEST-14', name: 'منع فبركة المبالغ والأحكام', desc: 'حظر التنبؤ العددي العشوائي بنسب النجاح أو مبالغ التعويض الوهمية.', status: 'معتمد' },
  { id: 'TEST-15', name: 'أمان الإصلاح الذاتي والتراجع', desc: 'تنفيذ دورة الـ 12 خطوة، الاحتفاظ بنسخ احتياطية، واشترط الموافقة البشرية.', status: 'معتمد' },
];

export function TestsModal({ isOpen, onClose }: TestsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-cyan-400">
                مواصفة اختبارات القبول المعتمدة (15 نقطة) — العقل المدني المصري
              </h2>
              <p className="text-xs text-slate-400">
                معايير التحقق الصارمة لضمان موثوقية الاستشارات المدنية وأمان النظام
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

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          <div className="grid gap-3">
            {ACCEPTANCE_TESTS.map(test => (
              <div key={test.id} className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {test.id}
                    </span>
                    <span className="text-sm font-bold text-slate-200">{test.name}</span>
                  </div>
                  <p className="text-xs text-slate-400">{test.desc}</p>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{test.status}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-bold text-amber-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>معيار النزاهة القانونية المدنية</span>
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              يضمن هذا النظام عدم هلوسة الأحكام أو المواد القانونية، والالتزام الحصري بحدود القانون المدني المصري، وتقديم تقرير تحليلي من 12 نقطة لكل قضية مدنية.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-medium transition"
          >
            إغلاق
          </button>
        </div>

      </div>
    </div>
  );
}
