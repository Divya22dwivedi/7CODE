import { useSelector } from 'react-redux';
import { NavLink } from 'react-router';
import { ArrowLeft, ShieldAlert } from 'lucide-react';

import Header from '../Header';
import Footer from '../Footer';

const AdminCertifyLayout = ({
  title,
  subtitle,
  backTo = '/admin/certify',
  backLabel = 'Back to Certify Admin Panel',
  showBack = true,
  children,
}) => {
  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white flex items-center justify-center p-6">
          <div className="bg-white/10 backdrop-blur-lg border border-red-400/30 rounded-2xl p-8 max-w-md text-center">
            <ShieldAlert size={44} className="mx-auto text-red-400 mb-3" />
            <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
            <p className="text-sm text-gray-300 mb-6">
              Admin or Super Admin privileges are required to access the Certify Admin Panel.
            </p>
            <NavLink to="/certify" className="btn btn-primary btn-sm">
              Back to Certifications
            </NavLink>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          {showBack && (
            <NavLink
              to={backTo}
              className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-white mb-6 transition-colors"
            >
              <ArrowLeft size={16} /> {backLabel}
            </NavLink>
          )}

          {(title || subtitle) && (
            <div className="mb-8">
              {title && <h1 className="text-3xl md:text-4xl font-bold">{title}</h1>}
              {subtitle && <p className="text-gray-300 mt-2">{subtitle}</p>}
            </div>
          )}

          {children}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminCertifyLayout;
