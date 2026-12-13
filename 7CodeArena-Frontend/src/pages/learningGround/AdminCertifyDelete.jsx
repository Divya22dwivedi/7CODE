import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Archive, RotateCcw } from 'lucide-react';

import AdminCertifyLayout from '../../components/learningGround/certify/AdminCertifyLayout';
import axiosClient from '../../utils/axiosClient';

const AdminCertifyDelete = () => {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadTracks = async () => {
    try {
      const { data } = await axiosClient.get('/certify/admin/tracks');
      setTracks(data.tracks || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch tracks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTracks();
  }, []);

  const handleArchive = async (track) => {
    if (!window.confirm(`Archive "${track.title}"? Existing issued certificates remain valid.`)) {
      return;
    }
    setBusyId(track._id);
    try {
      await axiosClient.delete(`/certify/admin/tracks/${track._id}`);
      toast.success('Track archived');
      await loadTracks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to archive track');
    } finally {
      setBusyId(null);
    }
  };

  const handleRestore = async (track) => {
    setBusyId(track._id);
    try {
      await axiosClient.patch(`/certify/admin/tracks/${track._id}/restore`);
      toast.success('Track restored');
      await loadTracks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to restore track');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminCertifyLayout
      title="Archive / Restore Certification Tracks"
      subtitle="Archiving hides a track from new students while preserving previously earned certificates"
    >
      <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
        {loading ? (
          <div className="text-gray-300 text-sm">Loading tracks...</div>
        ) : tracks.length === 0 ? (
          <div className="text-gray-300 text-sm">No certification tracks found.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {tracks.map((track) => (
              <div
                key={track._id}
                className="bg-slate-900/60 border border-white/15 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs text-gray-400 font-mono">{track.slug}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-bold ${
                        track.isActive
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-gray-500/30 text-gray-300'
                      }`}
                    >
                      {track.isActive ? 'Active' : 'Archived'}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">{track.title}</h3>
                  <p className="text-xs text-gray-300 mt-1">
                    {track.category} • {track.level} • {track.issuedCount || 0} certificates issued
                  </p>
                </div>

                <div>
                  {track.isActive ? (
                    <button
                      onClick={() => handleArchive(track)}
                      disabled={busyId === track._id}
                      className="btn btn-error btn-sm w-full gap-2"
                    >
                      <Archive size={14} /> Archive Track
                    </button>
                  ) : (
                    <button
                      onClick={() => handleRestore(track)}
                      disabled={busyId === track._id}
                      className="btn btn-success btn-sm w-full gap-2"
                    >
                      <RotateCcw size={14} /> Restore Track
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminCertifyLayout>
  );
};

export default AdminCertifyDelete;
