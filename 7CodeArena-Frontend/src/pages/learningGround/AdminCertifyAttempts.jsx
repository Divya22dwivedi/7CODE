import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import toast from 'react-hot-toast';
import { AlertTriangle, ExternalLink } from 'lucide-react';

import AdminCertifyLayout from '../../components/learningGround/certify/AdminCertifyLayout';
import axiosClient from '../../utils/axiosClient';

const STATUS_STYLE = {
  PASSED: 'bg-emerald-500/20 text-emerald-300',
  FAILED: 'bg-red-500/20 text-red-300',
  IN_PROGRESS: 'bg-amber-500/20 text-amber-300',
  EVALUATING: 'bg-blue-500/20 text-blue-300',
  EXPIRED: 'bg-gray-500/30 text-gray-300',
};

const AdminCertifyAttempts = () => {
  const [attempts, setAttempts] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadAttempts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/certify/admin/attempts', {
        params: { status: statusFilter, limit: 50 },
      });
      setAttempts(data.attempts || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load attempts');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadAttempts();
  }, [loadAttempts]);

  return (
    <AdminCertifyLayout
      title="Student Attempts & Integrity Logs"
      subtitle="Review recent test attempts, scores, and tab-switch activity"
    >
      <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 space-y-5">
        <div className="flex justify-end">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
          >
            <option value="all">All Attempt Statuses</option>
            <option value="PASSED">Passed</option>
            <option value="FAILED">Failed</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </div>

        {loading ? (
          <div className="text-gray-300 text-sm">Loading attempts...</div>
        ) : attempts.length === 0 ? (
          <div className="text-gray-300 text-sm">No attempts recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-white/20 text-xs uppercase text-gray-300">
                <tr>
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Track</th>
                  <th className="py-3 pr-4">Score</th>
                  <th className="py-3 pr-4">Tab Switches</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Started</th>
                  <th className="py-3 text-right">Certificate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {attempts.map((att) => (
                  <tr key={att._id}>
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-white">{att.candidateName}</div>
                      <div className="text-xs text-gray-400">
                        @{att.user?.username || 'unknown'}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-gray-200">{att.track?.title || '—'}</td>
                    <td className="py-3 pr-4 font-semibold">
                      {att.percentage ?? 0}%{' '}
                      <span className="text-xs text-gray-400">
                        ({att.earnedScore}/{att.totalScore})
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      {att.tabSwitchCount > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-xs font-bold">
                          <AlertTriangle size={12} /> {att.tabSwitchCount}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">0</span>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-bold ${
                          STATUS_STYLE[att.status] || 'bg-gray-500/20 text-gray-300'
                        }`}
                      >
                        {att.status}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-xs text-gray-300">
                      {new Date(att.startedAt).toLocaleString()}
                    </td>
                    <td className="py-3 text-right">
                      {att.certificate?.certificateId ? (
                        <Link
                          to={`/certify/verify/${att.certificate.certificateId}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-xs font-mono text-cyan-300 hover:underline"
                        >
                          {att.certificate.certificateId} <ExternalLink size={12} />
                        </Link>
                      ) : (
                        <span className="text-xs text-gray-500">—</span>
                      )}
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

export default AdminCertifyAttempts;
