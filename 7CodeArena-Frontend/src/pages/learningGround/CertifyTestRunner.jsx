import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import axiosClient from '../../utils/axiosClient';
import TestTimerBar from '../../components/learningGround/certify/TestTimerBar';
import TestMCQSection from '../../components/learningGround/certify/TestMCQSection';
import TestCodingSection from '../../components/learningGround/certify/TestCodingSection';

const CertifyTestRunner = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(null);
  const [activeTab, setActiveTab] = useState({ type: 'mcq', index: 0 });
  const [savingStatus, setSavingStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const saveTimeoutRef = useRef(null);
  const attemptRef = useRef(null);
  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    attemptRef.current = attempt;
  }, [attempt]);

  useEffect(() => {
    let active = true;
    const loadAttempt = async () => {
      try {
        const { data } = await axiosClient.get(`/certify/attempt/${attemptId}`);
        if (!active) return;

        if (data.finished) {
          navigate(`/certify/result/${attemptId}`, { replace: true });
          return;
        }

        const loaded = data.attempt;
        setAttempt(loaded);

        if (loaded.mcqQuestions?.length > 0) {
          setActiveTab({ type: 'mcq', index: 0 });
        } else if (loaded.dsaQuestions?.length > 0) {
          setActiveTab({ type: 'dsa', index: 0 });
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to load certification test');
        navigate('/certify', { replace: true });
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAttempt();
    return () => {
      active = false;
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [attemptId, navigate]);

  const hasAttempt = Boolean(attempt);

  // Track tab switches
  useEffect(() => {
    if (!hasAttempt) return;
    const handleVisibility = async () => {
      if (document.hidden && !hasSubmittedRef.current) {
        try {
          const { data } = await axiosClient.post(`/certify/attempt/${attemptId}/event`, {
            type: 'tab_switch',
          });
          setAttempt((prev) =>
            prev ? { ...prev, tabSwitchCount: data.tabSwitchCount } : prev
          );
          toast('Tab switch recorded. Please stay on the test window.', { icon: '⚠️' });
        } catch {
          // Ignore transient event logging failures
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [attemptId, hasAttempt]);

  const scheduleAutoSave = useCallback(
    (nextAttempt) => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      setSavingStatus('Saving...');

      saveTimeoutRef.current = setTimeout(async () => {
        try {
          await axiosClient.patch(`/certify/attempt/${attemptId}/save`, {
            mcqAnswers: (nextAttempt.mcqQuestions || []).map((q) => ({
              questionId: q.questionId,
              selectedOptions: q.selectedOptions || [],
            })),
            dsaAnswers: (nextAttempt.dsaQuestions || []).map((p) => ({
              problemId: p.problemId,
              code: p.code || '',
              language: p.language,
            })),
          });
          setSavingStatus('All changes saved');
        } catch {
          setSavingStatus('Auto-save failed (retrying on next edit)');
        }
      }, 700);
    },
    [attemptId]
  );

  const handleMcqChange = (questionId, selectedOptions) => {
    setAttempt((prev) => {
      const next = {
        ...prev,
        mcqQuestions: prev.mcqQuestions.map((q) =>
          q.questionId === questionId ? { ...q, selectedOptions } : q
        ),
      };
      scheduleAutoSave(next);
      return next;
    });
  };

  const handleCodeChange = (problemId, code) => {
    setAttempt((prev) => {
      const next = {
        ...prev,
        dsaQuestions: prev.dsaQuestions.map((p) =>
          p.problemId === problemId ? { ...p, code } : p
        ),
      };
      scheduleAutoSave(next);
      return next;
    });
  };

  const handleLanguageChange = (problemId, language, starterCode) => {
    setAttempt((prev) => {
      const next = {
        ...prev,
        dsaQuestions: prev.dsaQuestions.map((p) =>
          p.problemId === problemId
            ? {
                ...p,
                language,
                code: starterCode !== undefined && !p.code?.trim() ? starterCode : p.code,
              }
            : p
        ),
      };
      scheduleAutoSave(next);
      return next;
    });
  };

  const handleSubmit = useCallback(
    async (autoSubmitted = false) => {
      if (hasSubmittedRef.current || submitting) return;
      hasSubmittedRef.current = true;
      setSubmitting(true);

      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

      const current = attemptRef.current;
      try {
        await axiosClient.post(`/certify/attempt/${attemptId}/submit`, {
          autoSubmitted,
          mcqAnswers: (current?.mcqQuestions || []).map((q) => ({
            questionId: q.questionId,
            selectedOptions: q.selectedOptions || [],
          })),
          dsaAnswers: (current?.dsaQuestions || []).map((p) => ({
            problemId: p.problemId,
            code: p.code || '',
            language: p.language,
          })),
        });

        toast.success(autoSubmitted ? 'Time expired! Test auto-submitted.' : 'Test submitted!');
        navigate(`/certify/result/${attemptId}`, { replace: true });
      } catch (err) {
        hasSubmittedRef.current = false;
        setSubmitting(false);
        toast.error(err.response?.data?.message || 'Submission failed. Please try again.');
      }
    },
    [attemptId, navigate, submitting]
  );

  if (loading || !attempt) {
    return (
      <div className="min-h-screen bg-[#0a0d14] text-gray-300 flex items-center justify-center">
        Loading your certification assessment...
      </div>
    );
  }

  const mcqList = attempt.mcqQuestions || [];
  const dsaList = attempt.dsaQuestions || [];

  const flatItems = [
    ...mcqList.map((q, i) => ({ type: 'mcq', index: i, label: `Q${i + 1}`, answered: (q.selectedOptions || []).length > 0 })),
    ...dsaList.map((p, i) => ({ type: 'dsa', index: i, label: `Code ${i + 1}`, answered: Boolean(p.code?.trim()) })),
  ];

  const currentFlatIndex = flatItems.findIndex(
    (item) => item.type === activeTab.type && item.index === activeTab.index
  );

  return (
    <div className="min-h-screen bg-[#0a0d14] text-gray-100 flex flex-col">
      <TestTimerBar
        title={attempt.track?.title}
        expiresAt={attempt.expiresAt}
        serverNow={attempt.serverNow}
        tabSwitchCount={attempt.tabSwitchCount}
        savingStatus={savingStatus}
        submitting={submitting}
        onExpire={() => handleSubmit(true)}
        onSubmitClick={() => {
          if (window.confirm('Are you sure you want to finish and submit your certification test?')) {
            handleSubmit(false);
          }
        }}
      />

      <div className="max-w-7xl w-full mx-auto px-4 md:px-8 py-6 flex-1 flex flex-col gap-6">
        {/* Question Navigator Pills */}
        <div className="flex flex-wrap items-center gap-2 bg-[#111622] border border-gray-800 rounded-xl p-3">
          {flatItems.map((item) => {
            const isActive = item.type === activeTab.type && item.index === activeTab.index;
            return (
              <button
                key={`${item.type}-${item.index}`}
                type="button"
                onClick={() => setActiveTab({ type: item.type, index: item.index })}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : item.answered
                    ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Active Question */}
        {activeTab.type === 'mcq' && mcqList[activeTab.index] && (
          <TestMCQSection
            questionItem={mcqList[activeTab.index]}
            questionNumber={activeTab.index + 1}
            onChangeAnswer={handleMcqChange}
          />
        )}

        {activeTab.type === 'dsa' && dsaList[activeTab.index] && (
          <TestCodingSection
            attemptId={attemptId}
            problemItem={dsaList[activeTab.index]}
            questionNumber={activeTab.index + 1}
            onCodeChange={handleCodeChange}
            onLanguageChange={handleLanguageChange}
          />
        )}

        {/* Prev / Next Navigation */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={currentFlatIndex <= 0}
            onClick={() => {
              const prev = flatItems[currentFlatIndex - 1];
              if (prev) setActiveTab({ type: prev.type, index: prev.index });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-sm font-semibold cursor-pointer"
          >
            <ChevronLeft size={16} /> Previous
          </button>

          {currentFlatIndex < flatItems.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                const next = flatItems[currentFlatIndex + 1];
                if (next) setActiveTab({ type: next.type, index: next.index });
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-bold text-white cursor-pointer"
            >
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                if (window.confirm('Submit your certification test now?')) {
                  handleSubmit(false);
                }
              }}
              className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-sm font-bold text-white cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Assessment'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CertifyTestRunner;
