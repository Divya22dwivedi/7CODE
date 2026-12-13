import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import toast from 'react-hot-toast';
import { Edit3, Search, ListChecks } from 'lucide-react';

import AdminCertifyLayout from '../../components/learningGround/certify/AdminCertifyLayout';
import axiosClient from '../../utils/axiosClient';

const AdminCertifyUpdateList = () => {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    const loadTracks = async () => {
      try {
        const { data } = await axiosClient.get('/certify/admin/tracks');
        if (active) setTracks(data.tracks || []);
      } catch (err) {
        if (active) toast.error(err.response?.data?.message || 'Failed to load tracks');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadTracks();
    return () => {
      active = false;
    };
  }, []);

  const filtered = tracks.filter(
    (t) =>
      !search.trim() ||
      t.title?.toLowerCase().includes(search.toLowerCase()) ||
      t.slug?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminCertifyLayout
      title="Update Certification Tracks"
      subtitle="Select a certification track below to update its rules, duration, or question pool"
    >
      <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="relative w-full max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search track by title or slug..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
            />
          </div>
          <NavLink to="/admin/certify/create" className="btn btn-success btn-sm">
            + Create Track
          </NavLink>
        </div>

        {loading ? (
          <div className="text-gray-300 text-sm">Loading certification tracks...</div>
        ) : filtered.length === 0 ? (
          <div className="text-gray-300 text-sm">No certification tracks found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-white/20 text-xs uppercase text-gray-300">
                <tr>
                  <th className="py-3 pr-4">Title</th>
                  <th className="py-3 pr-4">Category / Level</th>
                  <th className="py-3 pr-4">Questions</th>
                  <th className="py-3 pr-4">Pass %</th>
                  <th className="py-3 pr-4">Issued</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filtered.map((track) => (
                  <tr key={track._id}>
                    <td className="py-3 pr-4 font-semibold text-white">
                      {track.title}
                      <div className="text-xs font-mono text-gray-400">{track.slug}</div>
                    </td>
                    <td className="py-3 pr-4 text-gray-200">
                      {track.category} • {track.level}
                    </td>
                    <td className="py-3 pr-4 text-gray-200">
                      <div>
                        Target: {track.mcqConfig?.count || 0} MCQ / {track.dsaConfig?.count || 0} Code
                      </div>
                      <div className="text-xs text-cyan-300">
                        Added: {track.dedicatedMcqCount || 0} MCQ / {track.dedicatedCodingCount || 0} Code
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-gray-200">{track.passingPercentage}%</td>
                    <td className="py-3 pr-4 font-semibold text-emerald-300">
                      {track.issuedCount || 0}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-bold ${
                          track.isActive
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-gray-500/30 text-gray-300'
                        }`}
                      >
                        {track.isActive ? 'Active' : 'Archived'}
                      </span>
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <NavLink
                        to={`/admin/certify/tracks/${track._id}/questions`}
                        className="btn btn-info btn-xs gap-1"
                      >
                        <ListChecks size={13} /> Questions
                      </NavLink>
                      <NavLink
                        to={`/admin/certify/update/${track._id}`}
                        className="btn btn-warning btn-xs gap-1"
                      >
                        <Edit3 size={13} /> Edit
                      </NavLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminCertifyLayout>
  );
};

export default AdminCertifyUpdateList;
