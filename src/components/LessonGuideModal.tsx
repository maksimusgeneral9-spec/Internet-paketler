import React from 'react';
import { X, Users, ClipboardList, ShieldCheck, Clock } from 'lucide-react';
import { LESSON_GUIDE } from '../data/gameData';

interface LessonGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const LessonGuideModal: React.FC<LessonGuideModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-guide-title"
    >
      <div
        className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <span className="text-xs font-medium text-sky-700">
              Muǵallim hám oqıwshılar ushın qollanba · {LESSON_GUIDE.duration}
            </span>
            <h2 id="lesson-guide-title" className="text-lg font-bold text-slate-900">
              «Paketler poshtası» sabaq qádeleri hám roller
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Jabıw"
            className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Roles */}
          <section>
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
              <Users className="h-4 w-4 text-sky-700" aria-hidden="true" />
              <span>Rollerdi bólistiriw</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {LESSON_GUIDE.roles.map((role) => (
                <div key={role.title} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                  <span className="text-[11px] font-semibold text-sky-700 font-mono-tabular">
                    {role.count}
                  </span>
                  <h3 className="mt-1 text-sm font-bold text-slate-900">{role.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{role.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Timing & Steps */}
          <section>
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
              <Clock className="h-4 w-4 text-sky-700" aria-hidden="true" />
              <span>Oyındı ótkeriw tártibi (12 minut)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {LESSON_GUIDE.steps.map((step) => (
                <div key={step.title} className="rounded-lg border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{step.title}</span>
                    <span className="text-xs font-mono-tabular text-slate-500">{step.time}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{step.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Classroom Materials & Rules */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2.5">
                <ClipboardList className="h-4 w-4 text-sky-700" aria-hidden="true" />
                <span>Tayarlıq ushın kerekli zatlar</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-600">
                {LESSON_GUIDE.materials.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-sky-600 font-bold" aria-hidden="true">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2.5">
                <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Sabaqtaǵı qısqa qádeler</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-600">
                {LESSON_GUIDE.rules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold" aria-hidden="true">·</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
