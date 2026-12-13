import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import toast from 'react-hot-toast';
import { Search, ShieldOff, RotateCcw, ExternalLink } from 'lucide-react';

import AdminCertifyLayout from '../../components/learningGround/certify/AdminCertifyLayout';
import axiosClient from '../../utils/axiosClient';

const AdminCertifyCertificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);

  const loadCertificates = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/certify/admin/certificates', {
        params: { search, status: statusFilter, limit: 50 },
      });
      setCertificates(data.certificates || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load certificates');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadCertificates();
  }, [loadCertificates]);

  const handleRevoke = async (cert) => {
    const reason = window.prompt(
      `Enter revocation reason for ${cert.certificateId}:`,
      'Revoked by administrator'
    );
    if (reason === null) return;

    setBusyId(cert.certificateId);
    try {
      await axiosClient.patch(
        `/certify/admin/certificates/${encodeURIComponent(cert.certificateId)}/revoke`,
        { reason }
      );
      toast.success(`Certificate ${cert.certificateId} revoked`);
      await loadCertificates();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to revoke certificate');
    } finally {
      setBusyId(null);
    }
  };

  const handleRestore = async (cert) => {
    setBusyId(cert.certificateId);
    try {
      await axiosClient.patch(
        `/certify/admin/certificates/${encodeURIComponent(cert.certificateId)}/restore`
      );
      toast.success(`Certificate ${cert.certificateId} restored`);
      await loadCertificates();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to restore certificate');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminCertifyLayout
      title="Issued Certificates Manager"
      subtitle="Verify, inspect, revoke, or restore student certificates"
    >
      <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID, name, username, track..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-sm text-white"
          >
            <option value="all">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="REVOKED">Revoked Only</option>
          </select>
        </div>

        {loading ? (
          <div className="text-gray-300 text-sm">Loading certificates...</div>
        ) : certificates.length === 0 ? (
          <div className="text-gray-300 text-sm">No matching certificates found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-white/20 text-xs uppercase text-gray-300">
                <tr>
                  <th className="py-3 pr-4">Certificate ID</th>
                  <th className="py-3 pr-4">Recipient</th>
                  <th className="py-3 pr-4">Track</th>
                  <th className="py-3 pr-4">Score</th>
                  <th className="py-3 pr-4">Issued</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {certificates.map((cert) => (
                  <tr key={cert._id}>
                    <td className="py-3 pr-4 font-mono text-xs text-cyan-300">
                      {cert.certificateId}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-white">{cert.recipientName}</div>
                      <div className="text-xs text-gray-400">@{cert.username}</div>
                    </td>
                    <td className="py-3 pr-4 text-gray-200">{cert.trackTitle}</td>
                    <td className="py-3 pr-4 font-semibold">{cert.scorePercentage}%</td>
                    <td className="py-3 pr-4 text-xs text-gray-300">
                      {new Date(cert.issuedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-bold ${
                          cert.status === 'ACTIVE'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-red-500/20 text-red-300'
                        }`}
                      >
                        {cert.status}
                      </span>
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <Link
                        to={`/certify/verify/${cert.certificateId}`}
                        target="_blank"
                        className="btn btn-ghost btn-xs text-cyan-300 gap-1"
                      >
                        Verify <ExternalLink size={12} />
                      </Link>
                      {cert.status === 'ACTIVE' ? (
                        <button
                          onClick={() => handleRevoke(cert)}
                          disabled={busyId === cert.certificateId}
                          className="btn btn-error btn-xs gap-1"
                        >
                          <ShieldOff size={12} /> Revoke
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRestore(cert)}
                          disabled={busyId === cert.certificateId}
                          className="btn btn-success btn-xs gap-1"
                        >
                          <RotateCcw size={12} /> Restore
                        </button>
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

export default AdminCertifyCertificates;
