import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { Plus, Edit, Archive, Award, Activity, ListChecks } from 'lucide-react';

import AdminCertifyLayout from '../../components/learningGround/certify/AdminCertifyLayout';
import axiosClient from '../../utils/axiosClient';

const CertifyAdminPanel = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let active = true;
    const loadSummary = async () => {
      try {
        const { data } = await axiosClient.get('/certify/admin/attempts?limit=1');
        if (active && data?.stats) setStats(data.stats);
      } catch {
        // Non-blocking overview stats
      }
    };
    loadSummary();
    return () => {
      active = false;
    };
  }, []);

  const adminOptions = [
    {
      id: 'create',
      title: 'Create Track',
      description: 'Add a new Role or Skill certification track with timer, pass % and question pool',
      icon: Plus,
      color: 'btn-success',
      bgColor: 'bg-success/20',
      route: '/admin/certify/create',
    },
    {
      id: 'questions',
      title: 'Track Questions',
      description: 'Open any track (Python, Java, MongoDB, DSA) to add, edit, or remove questions',
      icon: ListChecks,
      color: 'btn-accent',
      bgColor: 'bg-accent/20',
      route: '/admin/certify/questions',
    },
    {
      id: 'update',
      title: 'Update Track',
      description: 'Edit existing certification rules, duration, passing criteria, and questions',
      icon: Edit,
      color: 'btn-warning',
      bgColor: 'bg-warning/20',
      route: '/admin/certify/update',
    },
    {
      id: 'manage',
      title: 'Archive / Restore',
      description: 'Archive retired certification tracks or restore archived tracks cleanly',
      icon: Archive,
      color: 'btn-error',
      bgColor: 'bg-error/20',
      route: '/admin/certify/manage',
    },
    {
      id: 'certificates',
      title: 'Issued Certificates',
      description: 'Search earned certificates, verify authenticity, revoke or restore IDs',
      icon: Award,
      color: 'btn-info',
      bgColor: 'bg-info/20',
      route: '/admin/certify/certificates',
    },
    {
      id: 'attempts',
      title: 'Student Attempts',
      description: 'Monitor student exam attempts, scores, pass/fail outcomes, and tab-switch flags',
      icon: Activity,
      color: 'btn-primary',
      bgColor: 'bg-primary/20',
      route: '/admin/certify/attempts',
    },
  ];

  return (
    <AdminCertifyLayout showBack={false}>
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-3">Certify Admin Panel</h1>
        <p className="text-gray-300 text-lg">
          Manage certification tracks, issued certificates, and student assessment attempts
        </p>
      </div>

      {/* Live Overview Metrics */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-6xl mx-auto mb-10">
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4 text-center">
            <div className="text-xs uppercase tracking-wider text-gray-300">Active Tracks</div>
            <div className="text-2xl font-black text-white mt-1">
              {stats.activeTracks} / {stats.totalTracks}
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4 text-center">
            <div className="text-xs uppercase tracking-wider text-gray-300">Active Certificates</div>
            <div className="text-2xl font-black text-emerald-300 mt-1">
              {stats.activeCertificates}
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4 text-center">
            <div className="text-xs uppercase tracking-wider text-gray-300">Passed / Failed</div>
            <div className="text-2xl font-black text-white mt-1">
              {stats.passedAttempts} / {stats.failedAttempts}
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl p-4 text-center">
            <div className="text-xs uppercase tracking-wider text-gray-300">Pass Rate</div>
            <div className="text-2xl font-black text-cyan-300 mt-1">{stats.passRate}%</div>
          </div>
        </div>
      )}

      {/* Action Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {adminOptions.map((option) => {
          const IconComponent = option.icon;
          return (
            <div
              key={option.id}
              className="card bg-white/10 backdrop-blur-lg border border-white/20 shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-300"
            >
              <div className="card-body items-center text-center p-8">
                <div className={`${option.bgColor} p-4 rounded-full mb-4`}>
                  <IconComponent size={32} className="text-white" />
                </div>
                <h2 className="card-title text-xl mb-2 text-white">{option.title}</h2>
                <p className="text-gray-300 text-sm mb-6">{option.description}</p>
                <div className="card-actions mt-auto">
                  <NavLink to={option.route} className={`btn ${option.color} btn-wide`}>
                    {option.title}
                  </NavLink>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AdminCertifyLayout>
  );
};

export default CertifyAdminPanel;
