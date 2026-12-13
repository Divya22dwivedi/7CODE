import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router';
import { ShieldCheck, ShieldAlert, SearchX, ArrowLeft } from 'lucide-react';

import Header2 from '../../components/learningGround/Header';
import Footer2 from '../../components/learningGround/Footer';
import axiosClient from '../../utils/axiosClient';
import CertificateTemplate from '../../components/learningGround/certify/CertificateTemplate';
import CertificateActions from '../../components/learningGround/certify/CertificateActions';

const CertificateVerify = () => {
  const { certificateId } = useParams();
  const certRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const res = await axiosClient.get(
          `/certify/verify/${encodeURIComponent(certificateId)}`
        );
        if (active) setData(res.data);
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    verify();
    return () => {
      active = false;
    };
  }, [certificateId]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header2 />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 md:px-8 py-10">
        <Link
          to="/certify"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft size={16} /> Back to Certifications
        </Link>

        {loading ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-600">
            Verifying certificate authenticity...
          </div>
        ) : notFound || !data?.certificate ? (
          <div className="bg-white rounded-2xl border border-red-200 p-12 text-center">
            <SearchX size={48} className="mx-auto text-red-500 mb-3" />
            <h1 className="text-2xl font-bold text-gray-900">Certificate Not Found</h1>
            <p className="text-sm text-gray-600 mt-2">
              No valid 7CodeArena certificate matches ID{' '}
              <code className="font-mono font-bold">{certificateId}</code>.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div
              className={`rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4 ${
                data.valid
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              <div className="flex items-center gap-3">
                {data.valid ? (
                  <ShieldCheck size={28} className="text-emerald-600 shrink-0" />
                ) : (
                  <ShieldAlert size={28} className="text-red-600 shrink-0" />
                )}
                <div>
                  <h1 className="text-lg font-bold">
                    {data.valid
                      ? 'Verified Authentic 7CodeArena Certificate'
                      : 'This Certificate Has Been Revoked'}
                  </h1>
                  <p className="text-xs opacity-85">
                    Issued to <strong>{data.certificate.recipientName}</strong> (@
                    {data.certificate.username}) • ID:{' '}
                    <code className="font-mono">{data.certificate.certificateId}</code>
                  </p>
                </div>
              </div>

              <Link
                to={`/user/${data.certificate.username}`}
                className="text-xs font-bold underline"
              >
                View Candidate Profile
              </Link>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-sm">
              <CertificateTemplate certificate={data.certificate} certRef={certRef} />
              {data.valid && (
                <CertificateActions certificate={data.certificate} certRef={certRef} />
              )}
            </div>
          </div>
        )}
      </main>

      <Footer2 />
    </div>
  );
};

export default CertificateVerify;
