import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';
import { Award, XCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';

import Header2 from '../../components/learningGround/Header';
import Footer2 from '../../components/learningGround/Footer';
import axiosClient from '../../utils/axiosClient';
import CertificateTemplate from '../../components/learningGround/certify/CertificateTemplate';
import CertificateActions from '../../components/learningGround/certify/CertificateActions';

const CertifyResult = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const certRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchResult = async () => {
      try {
        const { data } = await axiosClient.get(`/certify/attempt/${attemptId}/result`);
        if (!active) return;
        setResult(data.result);

        if (data.result?.status === 'PASSED') {
          confetti({
            particleCount: 90,
            spread: 75,
            origin: { y: 0.6 },
          });
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to load assessment result');
        navigate('/certify', { replace: true });
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchResult();
    return () => {
      active = false;
    };
  }, [attemptId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header2 />
        <div className="flex-1 flex items-center justify-center text-gray-600 font-medium">
          Loading assessment result...
        </div>
        <Footer2 />
      </div>
    );
  }

  if (!result) return null;

  const isPassed = result.status === 'PASSED';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header2 />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 md:px-8 py-10">
        <button
          onClick={() => navigate('/certify')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900 mb-6 cursor-pointer"
        >
          <ArrowLeft size={16} /> Back to Certifications
        </button>

        {/* Summary Card */}
        <div
          className={`rounded-2xl border p-6 md:p-8 mb-8 bg-white shadow-sm ${
            isPassed ? 'border-emerald-200' : 'border-red-200'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {isPassed ? (
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Award size={32} />
                </div>
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
                  <XCircle size={32} />
                </div>
              )}
              <div>
                <span
                  className={`text-xs font-bold uppercase tracking-wider ${
                    isPassed ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {isPassed ? 'Assessment Passed' : 'Assessment Not Cleared'}
                </span>
                <h1 className="text-2xl font-bold text-gray-900">
                  {result.track?.title || 'Certification Assessment'}
                </h1>
              </div>
            </div>

            <div className="text-right">
              <div className="text-3xl font-black text-gray-900">{result.percentage}%</div>
              <div className="text-xs text-gray-500">
                Required: {result.passingPercentage}% ({result.earnedScore}/{result.totalScore} pts)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100 text-sm">
            <div>
              <div className="text-xs text-gray-500">Candidate</div>
              <div className="font-semibold text-gray-900">{result.candidateName}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500">MCQs Correct</div>
              <div className="font-semibold text-gray-900">
                {result.mcqCorrect} / {result.mcqTotal}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500">Coding Solved</div>
              <div className="font-semibold text-gray-900">
                {result.dsaSolved} / {result.dsaTotal}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500">Status</div>
              <div className="font-semibold flex items-center gap-1 text-gray-900">
                {isPassed ? (
                  <span className="text-emerald-700 inline-flex items-center gap-1">
                    <CheckCircle2 size={14} /> Certified
                  </span>
                ) : (
                  <span className="text-red-600">Try Again Later</span>
                )}
              </div>
            </div>
          </div>

          {!isPassed && result.nextRetryAt && (
            <div className="mt-5 p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
              You can retake this certification after{' '}
              <strong>{new Date(result.nextRetryAt).toLocaleString()}</strong>.
            </div>
          )}
        </div>

        {/* Certificate Render + Export */}
        {isPassed && result.certificate && (
          <section className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 text-center mb-4">
              Your Generated Certificate
            </h2>
            <CertificateTemplate certificate={result.certificate} certRef={certRef} />
            <CertificateActions certificate={result.certificate} certRef={certRef} />
          </section>
        )}
      </main>

      <Footer2 />
    </div>
  );
};

export default CertifyResult;
