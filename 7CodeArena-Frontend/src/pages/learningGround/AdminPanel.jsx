import { Plus, Edit, Trash2, Video } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router';

import Header from '../../components/learningGround/Header';
import Footer from '../../components/learningGround/Footer';

function AdminPanel() {
  const navigate = useNavigate();

  const adminOptions = [
    {
      id: 'create',
      title: 'Create Problem',
      description: 'Add a new coding problem to the platform',
      icon: Plus,
      color: 'btn-success',
      bgColor: 'bg-success/10',
      route: '/admin/create/problem'
    },
    {
      id: 'update',
      title: 'Update Problem',
      description: 'Edit existing problems and their details',
      icon: Edit,
      color: 'btn-warning',
      bgColor: 'bg-warning/10',
      route: '/admin/update'
    },
    {
      id: 'delete',
      title: 'Delete Problem',
      description: 'Remove problems from the platform',
      icon: Trash2,
      color: 'btn-error',
      bgColor: 'bg-error/10',
      route: '/admin/delete/problem'
    },
    {
     id: 'video',
        title: 'Video Problem',
        description: 'Upload And Delete Videos',
        icon: Video,
        color: 'btn-success',
        bgColor: 'bg-success/10',
        route: '/admin/uploadanddelete/video'
    }
  ];
  return (
  <div className="min-h-screen flex flex-col">

    {/* 🔹 HEADER */}
    <Header />

    {/* 🔹 MAIN WITH GRADIENT */}
    <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">

      <div className="container mx-auto px-4 py-8">

        

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Admin Panel</h1>
          <p className="text-gray-300 text-lg">
            Manage coding problems on your platform
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {adminOptions.map((option) => {
            const IconComponent = option.icon;

            return (
              <div
                key={option.id}
                className="card bg-white/10 backdrop-blur-lg border border-white/20 shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-300"
              >
                <div className="card-body items-center text-center p-8">

                  {/* Icon */}
                  <div className={`${option.bgColor} p-4 rounded-full mb-4`}>
                    <IconComponent size={32} className="text-white" />
                  </div>

                  {/* Title */}
                  <h2 className="card-title text-xl mb-2 text-white">
                    {option.title}
                  </h2>

                  {/* Description */}
                  <p className="text-gray-300 mb-6">
                    {option.description}
                  </p>

                  {/* Button */}
                  <div className="card-actions">
                    <NavLink
                      to={option.route}
                      className={`btn ${option.color} btn-wide`}
                    >
                      {option.title}
                    </NavLink>
                  </div>

                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>

    {/* 🔹 FOOTER */}
    <Footer />

  </div>
);
}

export default AdminPanel;
