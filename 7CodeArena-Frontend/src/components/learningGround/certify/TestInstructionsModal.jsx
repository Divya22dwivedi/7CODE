import { useState } from 'react';
import { X, Clock, ShieldAlert, Award, CheckCircle2 } from 'lucide-react';

const TestInstructionsModal = ({ track, user, isStarting, onClose, onStart }) => {
  const [candidateName, setCandidateName] = useState(
    user?.fullName || user?.username || ''
  );
  const [agreed, setAgreed] = useState(false);

  if (!track) return null;

  const isResume = track.userStatus === 'IN_PROGRESS';
  const totalMcq = track.mcqConfig?.count || 0;
  const totalDsa = track.dsaConfig?.count || 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isResume && !candidateName.trim()) return;
    if (!isResume && !agreed) return;
    onStart(track, candidateName.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl p-6 md:p-8 text-gray-800"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 cursor-pointer"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#0e4890] flex items-center justify-center font-black text-lg">
            {track.iconText || '</>'}
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              {track.category} Certification • {track.level}
            </span>
            <h2 className="text-2xl font-bold text-gray-900">{track.title}</h2>
          </div>
        </div>

        {track.description && (
          <p className="text-sm text-gray-600 mb-5 leading-relaxed">{track.description}</p>
        )}

        <div className="grid grid-cols-3 gap-3 mb-5 bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
          <div>
            <div className="text-xs text-gray-500 flex items-center justify-center gap-1">
              <Clock size={13} /> Duration
            </div>
            <div className="font-bold text-gray-900 mt-0.5">{track.durationMinutes} mins</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Questions</div>
            <div className="font-bold text-gray-900 mt-0.5">
              {totalMcq + totalDsa} ({totalMcq} MCQ{totalDsa > 0 ? `, ${totalDsa} Code` : ''})
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500 flex items-center justify-center gap-1">
              <Award size={13} /> Passing Score
            </div>
            <div className="font-bold text-emerald-700 mt-0.5">{track.passingPercentage}%</div>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 space-y-2 text-xs text-amber-900">
          <div className="font-bold flex items-center gap-1.5 text-sm">
            <ShieldAlert size={16} /> Assessment Guidelines
          </div>
          <ul className="list-disc pl-5 space-y-1">
            <li>The timer runs on the server; refreshing the page will not reset your time.</li>
            <li>Your answers auto-save continuously while attempting the test.</li>
            <li>Avoid switching browser tabs; tab switches are recorded during the test.</li>
            <li>
              Scoring at least <strong>{track.passingPercentage}%</strong> automatically generates
              your verified <strong>7CodeArena Certificate</strong>.
            </li>
            {track.cooldownHours > 0 && (
              <li>
                If you do not pass, you can retake after a{' '}
                <strong>{track.cooldownHours} hour</strong> cooldown.
              </li>
            )}
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isResume && (
            <>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Full Name for Certificate
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="Enter your full name as it should appear on the certificate"
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0e4890]"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 accent-[#0e4890]"
                  required
                />
                <span>
                  I confirm that I will complete this assessment honestly on my own without
                  external assistance.
                </span>
              </label>
            </>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isStarting || (!isResume && (!agreed || !candidateName.trim()))}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#0e4890] hover:bg-[#0b3a75] disabled:opacity-50 text-white text-sm font-bold transition-colors cursor-pointer"
            >
              <CheckCircle2 size={16} />
              {isStarting
                ? 'Starting...'
                : isResume
                ? 'Resume Assessment'
                : 'Start Certification Test'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TestInstructionsModal;
