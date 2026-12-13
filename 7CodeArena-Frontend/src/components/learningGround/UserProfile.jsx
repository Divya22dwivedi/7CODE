import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useParams, useNavigate } from 'react-router';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import Header2 from './Header';
import Footer2 from './Footer';
import axiosClient from '../../utils/axiosClient';
import { fetchOtherUserProfile } from '../../authSlice';
import { Helmet } from 'react-helmet-async';

const ProfilePage = () => {
    const { user, loading: isBackgroundSyncing } = useSelector(
        (state) => state.auth
    );

    const [stats, setStats] = useState({
        easy: 0,
        medium: 0,
        hard: 0,
        total: 0
    });

    const [submissions, setSubmissions] = useState([]);
    const [activeTab, setActiveTab] = useState('Recent AC');
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const { username } = useParams();
    const dispatch = useDispatch();

    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                const { data } = await axiosClient.get(
                    '/problem/problemSolvedByUser'
                );

                const solvedList = Array.isArray(data)
                    ? data
                    : data.problems || [];

                setSubmissions(solvedList);

                const counts = solvedList.reduce(
                    (acc, prob) => {
                        const diff =
                            prob.difficulty?.toLowerCase() || 'easy';

                        acc[diff] = (acc[diff] || 0) + 1;
                        acc.total += 1;

                        return acc;
                    },
                    {
                        easy: 0,
                        medium: 0,
                        hard: 0,
                        total: 0
                    }
                );

                setStats(counts);
            } catch (error) {
                console.error(
                    'Error fetching profile data',
                    error
                );
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchProfileData();
    }, [user]);

    const totalProblems = 3300;

    const chartData = [
        {
            name: 'Solved',
            value: stats.total
        },
        {
            name: 'Remaining',
            value: Math.max(
                0,
                totalProblems - stats.total
            )
        }
    ];

    const COLORS = ['#ffa116', '#f3f4f6'];

    return (
    <div className="min-h-screen bg-[#fafafa] text-[#262626] font-sans antialiased">

        {/* ================= SEO ================= */}
        <Helmet>
            <title>
                {user?.username
                    ? `${user.username} - User Profile | 7CodeArena`
                    : 'User Profile | 7CodeArena'}
            </title>

            <meta
                name="description"
                content={`View ${
                    user?.username || 'user'
                }'s coding profile on 7CodeArena. Track solved problems, coding stats, and skill progress.`}
            />

            <meta
                name="robots"
                content="index, follow"
            />

            {user && (
                <script type="application/ld+json">
                    {JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'Person',
                        name: user.username,
                        alternateName: user.username,
                        url: `https://7codearena.com/profile/${user.username}`,
                        image: user.avatar?.url || '',
                        description: `Software developer and member of the 7CodeArena community with ${stats.total} problems solved.`
                    })}
                </script>
            )}
        </Helmet>

        {/* ================= ANIMATIONS ================= */}
        <style>
            {`
                @keyframes profilePulse {
                    0% {
                        opacity: 1;
                        filter: brightness(1);
                    }

                    50% {
                        opacity: 0.7;
                        filter: brightness(1.2);
                    }

                    100% {
                        opacity: 1;
                        filter: brightness(1);
                    }
                }

                .animate-profile-pulse {
                    animation: profilePulse 2s infinite ease-in-out;
                }
            `}
        </style>

        {/* ================= HEADER ================= */}
        <div className="relative z-[100]">
            <Header2 />
        </div>

        {/* =====================================================
            PROFILE AREA
            Overlay is relative to this container only
        ===================================================== */}
        <div className="relative">

            {/* ================= BLURRED CONTENT ================= */}
            <div className="blur-[7px] select-none pointer-events-none">

                <main className="max-w-[1200px] mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">

                    {/* ================= LEFT SIDEBAR ================= */}
                    <aside className="w-full md:w-[300px] shrink-0 flex flex-col gap-5">

                        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">

                            <div className="flex gap-4 items-start mb-5">

                                <div
                                    className={`w-20 h-20 rounded-xl overflow-hidden border border-gray-100 shadow-sm shrink-0 ${
                                        isBackgroundSyncing
                                            ? 'animate-profile-pulse'
                                            : ''
                                    }`}
                                >
                                    {user?.avatar?.url ? (
                                        <img
                                            src={user.avatar.url}
                                            alt="avatar"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600 text-white text-3xl">
                                            👤
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">

                                    <h2 className="text-xl font-bold truncate leading-tight">
                                        {user?.username}
                                    </h2>

                                    <p className="text-sm text-gray-400 truncate mb-2">
                                        {user?.username}
                                    </p>

                                    <p className="text-sm font-medium">
                                        Rank{' '}
                                        <span className="font-bold text-gray-900">
                                            ~5,234,120
                                        </span>
                                    </p>

                                </div>
                            </div>

                            <button
                                className="w-full py-1.5 bg-[#f2f3f4] text-gray-700 rounded-lg text-sm font-semibold mb-6"
                            >
                                Edit Profile
                            </button>

                            <div className="space-y-4">

                                <h3 className="text-sm font-bold text-gray-800">
                                    Community Stats
                                </h3>

                                <StatItem
                                    label="Views"
                                    value="0"
                                    icon="👁️"
                                />

                                <StatItem
                                    label="Solution"
                                    value="0"
                                    icon="✅"
                                />

                                <StatItem
                                    label="Discuss"
                                    value="0"
                                    icon="💬"
                                />

                                <StatItem
                                    label="Reputation"
                                    value="0"
                                    icon="⭐"
                                />

                            </div>

                            <div className="mt-8 pt-6 border-t border-gray-100">

                                <h3 className="text-sm font-bold text-gray-800 mb-3">
                                    Languages
                                </h3>

                                <div className="flex justify-between items-center">

                                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                                        JavaScript
                                    </span>

                                    <span className="text-xs font-bold text-gray-400">
                                        {stats.total} problems
                                    </span>

                                </div>

                            </div>

                            <div className="mt-8 pt-6 border-t border-gray-100">

                                <h3 className="text-sm font-bold text-gray-800 mb-4">
                                    Skills
                                </h3>

                                <SkillItem
                                    label="Advanced"
                                    color="bg-rose-500"
                                    count={0}
                                />

                                <SkillItem
                                    label="Intermediate"
                                    color="bg-amber-500"
                                    count={0}
                                />

                                <SkillItem
                                    label="Fundamental"
                                    color="bg-emerald-500"
                                    count={0}
                                />

                            </div>

                        </div>

                    </aside>

                    {/* ================= RIGHT CONTENT ================= */}
                    <section className="flex-1 min-w-0 space-y-6">

                        {/* STATS */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                            <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-10">

                                <div className="relative w-32 h-32 flex-shrink-0">

                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <PieChart>

                                            <Pie
                                                data={chartData}
                                                innerRadius={54}
                                                outerRadius={60}
                                                stroke="none"
                                                dataKey="value"
                                                startAngle={90}
                                                endAngle={-270}
                                            >
                                                {chartData.map(
                                                    (entry, index) => (
                                                        <Cell
                                                            key={`cell-${index}`}
                                                            fill={COLORS[index]}
                                                            cornerRadius={10}
                                                        />
                                                    )
                                                )}
                                            </Pie>

                                        </PieChart>
                                    </ResponsiveContainer>

                                    <div className="absolute inset-0 flex flex-col items-center justify-center">

                                        <span className="text-2xl font-bold">
                                            {stats.total}
                                        </span>

                                        <span className="text-[10px] text-gray-400 font-bold uppercase">
                                            Solved
                                        </span>

                                    </div>

                                </div>

                                <div className="flex-1 space-y-5">

                                    <DiffBar
                                        label="Easy"
                                        solved={stats.easy}
                                        total={812}
                                        color="text-emerald-500"
                                        barBg="bg-emerald-500"
                                    />

                                    <DiffBar
                                        label="Med."
                                        solved={stats.medium}
                                        total={1645}
                                        color="text-amber-500"
                                        barBg="bg-amber-500"
                                    />

                                    <DiffBar
                                        label="Hard"
                                        solved={stats.hard}
                                        total={704}
                                        color="text-rose-500"
                                        barBg="bg-rose-500"
                                    />

                                </div>

                            </div>

                            {/* BADGES */}
                            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">

                                <div className="flex justify-between items-center mb-6">

                                    <span className="text-sm font-bold text-gray-400">
                                        Badges
                                    </span>

                                    <span className="text-xl font-bold">
                                        0
                                    </span>

                                </div>

                                <div className="flex flex-col items-center justify-center opacity-20 grayscale">

                                    <div className="text-5xl mb-2">
                                        🛡️
                                    </div>

                                    <span className="text-[9px] font-bold text-center uppercase tracking-tight">
                                        LeetCode Challenge
                                    </span>

                                </div>

                            </div>

                        </div>

                        {/* HEATMAP */}
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">

                            <div className="flex justify-between items-center mb-6">

                                <h3 className="text-sm font-bold text-gray-800">
                                    {stats.total} submissions in the past year
                                </h3>

                                <div className="flex gap-4 text-[11px] text-gray-400">

                                    <span>
                                        Total active days: 0
                                    </span>

                                    <span>
                                        Max streak: 0
                                    </span>

                                </div>

                            </div>

                            <div className="flex gap-[3px] overflow-x-auto pb-2">

                                {Array.from({ length: 53 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="flex flex-col gap-[3px]"
                                    >
                                        {Array.from({ length: 7 }).map(
                                            (_, j) => (
                                                <div
                                                    key={j}
                                                    className="w-[10px] h-[10px] bg-[#ebedf0] rounded-[2px]"
                                                />
                                            )
                                        )}
                                    </div>
                                ))}

                            </div>

                        </div>

                        {/* TABS */}
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">

                            <div className="flex border-b border-gray-100 text-[13px] font-semibold">

                                {[
                                    'Recent AC',
                                    'List',
                                    'Solutions',
                                    'Discuss'
                                ].map((tab) => (

                                    <button
                                        key={tab}
                                        className="px-6 py-4"
                                    >
                                        {tab}
                                    </button>

                                ))}

                            </div>

                            <div className="min-h-[300px]" />

                        </div>

                    </section>

                </main>

            </div>

            {/* =====================================================
                COMING SOON
                NOT FIXED — stays attached to profile section
            ===================================================== */}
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
                    overflow-hidden
                "
            >

                <div
                    className="
                        text-center
                        px-8
                        max-w-xl
                        pointer-events-none
                    "
                >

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
                            text-xs
                            font-bold
                            tracking-[3px]
                            text-white
                        "
                    >
                        USER PROFILE
                    </div>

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
                        The profile experience is currently under development.
                        Your coding progress, achievements, and community
                        activity will be available here soon.
                    </p>

                </div>

            </div>

        </div>

        {/* ================= FOOTER ================= */}
        <div className="relative z-[100]">
            <Footer2 />
        </div>

    </div>
);
};


// =====================================================
// HELPER COMPONENTS
// =====================================================

const ListCard = ({
    title,
    count,
    icon,
    isPrivate
}) => (
    <div className="flex items-center gap-4 p-4 rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer group transition-all">

        <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center text-2xl group-hover:scale-105 transition-transform">
            {icon}
        </div>

        <div className="flex-1">

            <h4 className="text-sm font-bold text-gray-800 flex items-center gap-2">

                {title}

                {isPrivate && (
                    <span className="text-[10px] opacity-40">
                        🔒
                    </span>
                )}

            </h4>

            <p className="text-xs text-gray-400 font-medium">
                {count} Questions
            </p>

        </div>

        <div className="text-gray-300">
            ›
        </div>

    </div>
);


const StatItem = ({
    label,
    value,
    icon
}) => (
    <div className="flex justify-between items-center text-[13px]">

        <div className="flex items-center gap-2 text-gray-500">

            <span className="text-base">
                {icon}
            </span>

            {label}

        </div>

        <span className="font-bold text-gray-800">
            {value}
        </span>

    </div>
);


const SkillItem = ({
    label,
    color,
    count
}) => (
    <div className="mb-4">

        <div className="flex items-center gap-2 mb-1">

            <div
                className={`w-1.5 h-1.5 rounded-full ${color}`}
            />

            <span className="text-[13px] font-bold text-gray-700">
                {label}
            </span>

            <span className="ml-auto text-[11px] font-bold text-gray-400">
                x{count}
            </span>

        </div>

        <p className="text-[11px] text-gray-300 ml-3 font-medium">
            Not enough data
        </p>

    </div>
);


const DiffBar = ({
    label,
    solved,
    total,
    color,
    barBg
}) => (
    <div className="flex items-center">

        <span
            className={`text-[12px] w-10 font-semibold ${color}`}
        >
            {label}
        </span>

        <div className="flex-1 mx-4 h-[6px] bg-gray-100 rounded-full overflow-hidden">

            <div
                className={`h-full ${barBg} transition-all duration-1000 ease-out`}
                style={{
                    width: `${(solved / total) * 100}%`
                }}
            />

        </div>

        <div className="text-[13px] font-bold text-gray-800 min-w-[55px] text-right">

            {solved}

            <span className="text-gray-300 font-normal">
                /{total}
            </span>

        </div>

    </div>
);


export default ProfilePage;