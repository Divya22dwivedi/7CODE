import { NavLink, Outlet } from 'react-router';
import React, { useState } from 'react';
import { FaCamera } from 'react-icons/fa';
import { useSelector } from 'react-redux';
import Header2 from './Header';
import Footer2 from './Footer';
import AvatarOverlay from './AvatarOverlay';

const EditProfileLayout = () => {
    const { user } = useSelector((state) => state.auth);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const menuItems = [
        { name: 'Basic Info', path: '/profile', icon: '⚙️' },
        { name: 'Account', path: '/profile/account', icon: '⚙️' },
        { name: 'Privacy', path: '/profile/privacy', icon: '💳' },
        { name: 'Notifications', path: '/profile/notifications', icon: '🔔' },
    ];

    return (
        <div className="min-h-screen bg-[#fafafa] flex flex-col">

            {/* ================= HEADER ================= */}
            <div className="relative z-[100]">
                <Header2 />
            </div>

            {/* =================================================
                PROFILE CONTENT
                Only this area will be blurred
               ================================================= */}
            <div className="relative flex-1">

                {/* ORIGINAL PROFILE CONTENT */}
                <div className="filter blur-[7px] pointer-events-none select-none">

                    {/* Header Banner Section */}
                    <div className="w-full h-40 bg-[#282828] relative border-b border-gray-800">
                        <div className="max-w-[1100px] mx-auto h-full flex items-end pb-6 px-6">
                            <div className="flex items-center gap-6 translate-y-12">

                                {/* Avatar */}
                                <div
                                    className="relative w-32 h-32 bg-[#4a90e2] rounded-xl border-4 border-white shadow-md overflow-hidden"
                                >
                                    {user?.avatar?.url ? (
                                        <img
                                            src={user.avatar.url}
                                            alt="avatar"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600 text-white text-5xl">
                                            👤
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center">
                                        <FaCamera className="text-white text-2xl mb-1" />
                                        <span className="text-white text-xs font-medium">
                                            Edit
                                        </span>
                                    </div>
                                </div>

                                <div className="mb-2">
                                    <h2 className="text-2xl font-bold text-white leading-none">
                                        {user?.username}
                                    </h2>

                                    <p className="text-gray-400 text-xs mt-2 uppercase tracking-tight">
                                        LestCode / {user?.username}
                                    </p>
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* Main Profile Area */}
                    <div className="max-w-[1100px] mx-auto px-6 mt-20 flex flex-col md:flex-row gap-10 pb-20">

                        {/* Sidebar */}
                        <aside className="w-full md:w-64 flex flex-col gap-1">

                            <h3 className="text-[11px] font-bold text-gray-400 px-4 mb-3 uppercase tracking-[0.1em]">
                                Account
                            </h3>

                            {menuItems.map((item) => (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    className={({ isActive }) => `
                                        flex items-center gap-3 px-4 py-3 rounded-lg
                                        text-sm font-medium transition-all
                                        ${
                                            isActive
                                                ? 'bg-[#eff6ff] text-[#2563eb]'
                                                : 'text-gray-500 hover:bg-gray-100'
                                        }
                                    `}
                                >
                                    <span className="opacity-70">
                                        {item.icon}
                                    </span>

                                    {item.name}
                                </NavLink>
                            ))}

                        </aside>

                        {/* Main Content */}
                        <section className="flex-1">
                            <Outlet />
                        </section>

                    </div>

                </div>

                {/* =================================================
                    COMING SOON OVERLAY
                    Header/Footer ke andar NAHI hai
                   ================================================= */}
                <div
                    className="
                        absolute
                        inset-0
                        z-[50]
                        flex
                        items-center
                        justify-center
                        bg-black/45
                        backdrop-blur-[8px]
                    "
                >
                    <div className="text-center px-8 max-w-xl">

                        {/* Badge */}
                        <div
                            className="
                                inline-block
                                px-5
                                py-2
                                mb-5
                                rounded-full
                                bg-white/10
                                border
                                border-white/25
                                text-white
                                text-xs
                                font-bold
                                tracking-[3px]
                            "
                        >
                            PROFILE SETTINGS
                        </div>

                        {/* Title */}
                        <h1
                            className="
                                text-5xl
                                md:text-7xl
                                font-extrabold
                                tracking-tight
                                text-white
                                drop-shadow-[0_4px_25px_rgba(0,0,0,0.8)]
                            "
                        >
                            Coming Soon
                        </h1>

                        {/* Description */}
                        <p
                            className="
                                mt-5
                                text-base
                                md:text-lg
                                leading-relaxed
                                text-white/70
                                max-w-lg
                                mx-auto
                            "
                        >
                            Profile settings are currently under development.
                            You will soon be able to manage your account,
                            privacy, notifications, and profile information.
                        </p>

                    </div>
                </div>

            </div>

            {/* ================= FOOTER ================= */}
            <div className="relative z-[100] bg-black border-t border-gray-800">
                <Footer2 />
            </div>

            {/* Avatar Modal */}
            {isModalOpen && (
                <AvatarOverlay
                    onClose={() => setIsModalOpen(false)}
                />
            )}

        </div>
    );
};

export default EditProfileLayout;