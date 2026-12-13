import { Award, Clock, CheckCircle2, PlayCircle, RotateCcw } from 'lucide-react';

const formatRetryRemaining = (nextRetryAt) => {
  if (!nextRetryAt) return 'Cooldown active';
  const diffMs = new Date(nextRetryAt).getTime() - Date.now();
  if (diffMs <= 0) return 'Ready to retry';
  const hours = Math.ceil(diffMs / (1000 * 60 * 60));
  if (hours >= 24) {
    const days = Math.ceil(hours / 24);
    return `Retry in ${days}d`;
  }
  return `Retry in ${hours}h`;
};

const CertCard = ({ track, onSelectTrack, onViewCertificate }) => {
  const {
    title,
    iconText,
    level,
    durationMinutes,
    passingPercentage,
    mcqConfig,
    dsaConfig,
    userStatus,
    certificateId,
    nextRetryAt,
  } = track;

  const isPassed = userStatus === 'PASSED';
  const isInProgress = userStatus === 'IN_PROGRESS';
  const isCooldown = userStatus === 'FAILED_COOLDOWN' && nextRetryAt && new Date(nextRetryAt) > new Date();

  const totalMcq = mcqConfig?.count || 0;
  const totalDsa = dsaConfig?.count || 0;

  return (
    <div className="relative border border-gray-200 rounded-xl p-7 bg-white overflow-hidden group hover:shadow-lg transition-all flex flex-col justify-between min-h-[230px]">
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-gray-800">{title}</h3>
          </div>
          {isPassed && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 shrink-0">
              <CheckCircle2 size={14} /> Certified
            </span>
          )}
          {isInProgress && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 shrink-0">
              <PlayCircle size={14} /> In Progress
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mb-6">
          <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-medium">
            {level || 'Skill'}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock size={13} /> {durationMinutes} mins
          </span>
          <span>
            {totalMcq > 0 ? `${totalMcq} MCQ` : ''}
            {totalMcq > 0 && totalDsa > 0 ? ' + ' : ''}
            {totalDsa > 0 ? `${totalDsa} Coding` : ''}
          </span>
          <span>Pass: {passingPercentage}%</span>
        </div>
      </div>

      <div className="relative z-10 mt-auto">
        {isPassed ? (
          <button
            onClick={() => onViewCertificate(certificateId)}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-5 rounded transition-colors cursor-pointer"
          >
            <Award size={17} /> View Certificate
          </button>
        ) : isCooldown ? (
          <button
            disabled
            className="inline-flex items-center gap-2 border-2 border-gray-300 text-gray-400 font-bold py-2 px-5 rounded cursor-not-allowed bg-gray-50"
          >
            <RotateCcw size={16} /> {formatRetryRemaining(nextRetryAt)}
          </button>
        ) : (
          <button
            onClick={() => onSelectTrack(track)}
            className="border-2 border-gray-800 text-gray-800 font-bold py-2 px-6 rounded hover:bg-gray-800 hover:text-white transition-colors cursor-pointer"
          >
            {isInProgress ? 'Resume Test' : 'Get Certified'}
          </button>
        )}
      </div>

      {/* Background Watermark Icon */}
      <div className="absolute bottom-[-10px] right-4 opacity-10 select-none pointer-events-none">
        <span className="text-8xl font-black italic text-gray-400">{iconText || '</>'}</span>
      </div>
    </div>
  );
};

export default CertCard;
