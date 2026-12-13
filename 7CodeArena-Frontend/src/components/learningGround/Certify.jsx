import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Award, Search, ShieldCheck } from 'lucide-react';

import Header2 from './Header';
import Footer2 from './Footer';
import axiosClient from '../../utils/axiosClient';
import CertCard from './certify/CertCard';
import TestInstructionsModal from './certify/TestInstructionsModal';

const CertifyPage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [starting, setStarting] = useState(false);
  const [verifyInput, setVerifyInput] = useState('');

  useEffect(() => {
    let active = true;
    const fetchTracks = async () => {
      try {
        const { data } = await axiosClient.get('/certify/tracks');
        if (active) {
          setTracks(data.tracks || []);
        }
      } catch (err) {
        console.error('Failed to load certification tracks:', err);
        if (active) toast.error('Could not load certification tracks');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchTracks();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleSelectTrack = (track) => {
    if (!isAuthenticated) {
      navigate('/accounts/login?redirectTo=/certify');
      return;
    }
    setSelectedTrack(track);
  };

  const handleStartTest = async (track, candidateName) => {
    setStarting(true);
    try {
      const { data } = await axiosClient.post(`/certify/start/${track.slug}`, {
        candidateName,
      });

      if (data.completedOnExpiry) {
        navigate(`/certify/result/${data.attemptId}`);
        return;
      }

      setSelectedTrack(null);
      navigate(`/certify/test/${data.attemptId}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to start certification test';
      toast.error(msg);
      if (err.response?.data?.certificateId) {
        navigate(`/certify/verify/${err.response.data.certificateId}`);
      }
    } finally {
      setStarting(false);
    }
  };

  const handleVerifySearch = (e) => {
    e.preventDefault();
    const trimmed = verifyInput.trim().toUpperCase();
    if (!trimmed) return;
    navigate(`/certify/verify/${encodeURIComponent(trimmed)}`);
  };

  const roleCerts = tracks.filter((t) => t.category === 'Role');
  const skillCerts = tracks.filter((t) => t.category === 'Skill');

  return (
    <div className="min-h-screen bg-white font-sans">
      <Header2 />

      {/* 1. Header Tab */}
      <div className="border-b border-gray-200 px-6 md:px-12 py-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-sm font-semibold text-gray-500">Certification Tests</span>
          <h1 className="text-3xl font-bold mt-1 text-gray-900">Get Certified</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleVerifySearch} className="flex items-center">
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
                placeholder="Verify Certificate ID..."
                className="pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-l-lg focus:outline-none focus:ring-1 focus:ring-[#0e4890]"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2 text-sm font-semibold bg-gray-900 text-white rounded-r-lg hover:bg-gray-800 cursor-pointer flex items-center gap-1"
            >
              <ShieldCheck size={15} /> Verify
            </button>
          </form>

          {isAuthenticated && (
            <button
              onClick={() => navigate('/certify/my-certificates')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0e4890] hover:bg-[#0b3a75] text-white text-sm font-bold transition-colors cursor-pointer"
            >
              <Award size={16} /> My Certificates
            </button>
          )}
        </div>
      </div>

      {/* 2. Hero Blue Banner */}
      <section className="bg-[#0e4890] text-white py-12 px-6 md:px-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h2 className="text-xl font-bold mb-3">Stand out from the crowd</h2>
          <p className="text-sm text-blue-100 leading-relaxed">
            Get certified in technical skills by taking the 7CodeArena Certification Test
          </p>
        </div>
        <div>
          <h2 className="text-xl font-bold mb-3">Standardised Assessment</h2>
          <p className="text-sm text-blue-100 leading-relaxed">
            Assessments are organised around specific roles and skills with timed MCQ and coding
            challenges evaluated automatically
          </p>
        </div>
        <div>
          <h2 className="text-xl font-bold mb-3">Enrich your profile</h2>
          <p className="text-sm text-blue-100 leading-relaxed">
            Upon clearing an assessment, your verified 7CodeArena certificate is generated
            automatically for employers and LinkedIn
          </p>
        </div>
      </section>

      {/* 3. Tracks Sections */}
      <main className="px-6 md:px-12 py-10 bg-gray-50 min-h-[420px]">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-56 rounded-xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : tracks.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <Award size={40} className="mx-auto text-gray-400 mb-3" />
            <h3 className="text-lg font-bold text-gray-800">No Certification Tracks Available</h3>
            <p className="text-sm text-gray-500 mt-1">
              Check back soon or ask an administrator to publish certification tracks.
            </p>
          </div>
        ) : (
          <>
            {roleCerts.length > 0 && (
              <div className="mb-12">
                <h2 className="text-xl font-bold mb-6 text-gray-900">Get Your Roles Certified</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {roleCerts.map((track) => (
                    <CertCard
                      key={track._id}
                      track={track}
                      onSelectTrack={handleSelectTrack}
                      onViewCertificate={(certId) => navigate(`/certify/verify/${certId}`)}
                    />
                  ))}
                </div>
              </div>
            )}

            {skillCerts.length > 0 && (
              <div>
                <h2 className="text-xl font-bold mb-6 text-gray-900">Get Your Skills Certified</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {skillCerts.map((track) => (
                    <CertCard
                      key={track._id}
                      track={track}
                      onSelectTrack={handleSelectTrack}
                      onViewCertificate={(certId) => navigate(`/certify/verify/${certId}`)}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {selectedTrack && (
        <TestInstructionsModal
          track={selectedTrack}
          user={user}
          isStarting={starting}
          onClose={() => !starting && setSelectedTrack(null)}
          onStart={handleStartTest}
        />
      )}

      <Footer2 />
    </div>
  );
};

export default CertifyPage;
