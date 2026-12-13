import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import toast from 'react-hot-toast';
import { Award, ExternalLink, ArrowLeft } from 'lucide-react';

import Header2 from '../../components/learningGround/Header';
import Footer2 from '../../components/learningGround/Footer';
import axiosClient from '../../utils/axiosClient';

const MyCertificates = () => {
  const [loading, setLoading] = useState(true);
  const [certificates, setCertificates] = useState([]);

  useEffect(() => {
    let active = true;
    const fetchCertificates = async () => {
      try {
        const { data } = await axiosClient.get('/certify/my-certificates');
        if (active) setCertificates(data.certificates || []);
      } catch (err) {
        if (active) toast.error(err.response?.data?.message || 'Failed to load your certificates');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchCertificates();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header2 />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-8 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Link
              to="/certify"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900 mb-2"
            >
              <ArrowLeft size={16} /> Back to Certification Tests
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">My Certificates</h1>
          </div>

          <Link
            to="/certify"
            className="px-4 py-2 rounded-lg bg-[#0e4890] hover:bg-[#0b3a75] text-white text-sm font-bold"
          >
            Take New Certification
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-44 rounded-xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : certificates.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center">
            <Award size={44} className="mx-auto text-gray-400 mb-3" />
            <h2 className="text-xl font-bold text-gray-800">No Certificates Earned Yet</h2>
            <p className="text-sm text-gray-500 mt-1 mb-5">
              Complete any Role or Skill certification test to earn your verified certificate.
            </p>
            <Link
              to="/certify"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0e4890] text-white text-sm font-bold"
            >
              Explore Certifications
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certificates.map((cert) => (
              <div
                key={cert._id}
                className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0e4890]">
                      {cert.category} • {cert.level}
                    </span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded ${
                        cert.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {cert.status}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 mb-1">{cert.trackTitle}</h3>
                  <p className="text-xs text-gray-500 mb-3">
                    Issued to <strong>{cert.recipientName}</strong> • Score:{' '}
                    <strong>{cert.scorePercentage}%</strong>
                  </p>
                  <p className="text-xs font-mono text-gray-500 mb-5">
                    ID: {cert.certificateId}
                  </p>
                </div>

                <Link
                  to={`/certify/verify/${cert.certificateId}`}
                  className="inline-flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-sm font-bold transition-colors"
                >
                  View & Download <ExternalLink size={14} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer2 />
    </div>
  );
};

export default MyCertificates;
