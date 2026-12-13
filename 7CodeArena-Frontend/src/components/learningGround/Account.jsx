import { useSelector } from 'react-redux';
import { FaLinkedin, FaGoogle, FaGithub, FaFacebook } from 'react-icons/fa';

const Account = () => {
    const { user } = useSelector((state) => state.auth);

    const socialAccounts = [
        { name: 'LinkedIn', icon: <FaLinkedin className="text-[#0077b5] text-xl" />, status: 'Not Connected', points: '+10', canConnect: true },
        { name: 'Google', icon: <FaGoogle className="text-[#ea4335] text-xl" />, status: 'Connected', points: null, canConnect: false },
        { name: 'Github', icon: <FaGithub className="text-[#333] text-xl" />, status: 'Not Connected', points: '+10', canConnect: true },
        { name: 'Facebook', icon: <FaFacebook className="text-[#1877f2] text-xl" />, status: 'Not Connected', points: '+10', canConnect: true },
    ];

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-10">
            <div className="p-6">
                {/* Account Information Section */}
                <h3 className="text-gray-500 font-medium mb-6">Account Information</h3>
                
                <div className="space-y-0">
                    {/* LeetCode ID Row */}
                    <div className="py-4 flex items-center justify-between border-b border-gray-100">
                        <span className="text-sm text-gray-500 w-1/3">LeetCode ID</span>
                        <span className="text-sm text-gray-700 flex-1">{user?.username}</span>
                        <button className="text-[#007aff] text-sm font-medium hover:underline">Edit</button>
                    </div>

                    {/* Email Row */}
                    <div className="py-4 flex items-center justify-between border-b border-gray-100">
                        <span className="text-sm text-gray-500 w-1/3">Email</span>
                        <div className="flex-1 flex items-center gap-2">
                            <span className="text-sm text-gray-700">{user?.email}</span>
                            <span className="bg-green-100 text-green-600 text-[10px] px-1.5 py-0.5 rounded font-bold">Primary</span>
                        </div>
                        <button className="text-[#007aff] text-sm font-medium hover:underline">Edit</button>
                    </div>

                    {/* Password Row */}
                    <div className="py-4 flex items-center justify-between">
                        <span className="text-sm text-gray-500 w-1/3">Password</span>
                        <div className="flex-1">
                            <button className="text-[#007aff] text-sm font-medium hover:underline">Change Password</button>
                        </div>
                    </div>
                </div>

                {/* Social Account Section */}
                <h3 className="text-gray-500 font-medium mt-10 mb-6">Social Account</h3>
                <div className="space-y-0">
                    {socialAccounts.map((social, index) => (
                        <div key={index} className="py-4 flex items-center justify-between border-t border-gray-100 first:border-t-0">
                            <div className="w-1/3 flex items-center gap-3">
                                {social.icon}
                                <span className="text-sm text-gray-700 font-medium">{social.name}</span>
                            </div>
                            
                            <div className="flex-1">
                                <span className={`text-sm ${social.status === 'Connected' ? 'text-gray-900 font-medium' : 'text-gray-400'}`}>
                                    {social.status}
                                </span>
                            </div>

                            <div className="flex items-center gap-4">
                                {social.points && (
                                    <div className="flex items-center gap-1 text-gray-400">
                                        <span className="text-xs">🗄️</span>
                                        <span className="text-[11px] font-bold">{social.points}</span>
                                    </div>
                                )}
                                <button className={`text-sm font-medium hover:underline ${social.canConnect ? 'text-[#007aff]' : 'text-[#007aff]'}`}>
                                    {social.canConnect ? 'Connect' : 'Disconnect'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Danger Zone */}
                <div className="mt-12 pt-8 border-t border-gray-100">
                    <button className="px-4 py-2 border border-red-500 text-red-500 text-sm rounded-md hover:bg-red-50 transition-colors">
                        Delete Account
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Account;