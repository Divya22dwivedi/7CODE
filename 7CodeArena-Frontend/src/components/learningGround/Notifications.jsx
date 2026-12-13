import { FaQuestionCircle } from 'react-icons/fa';

const Notifications = () => {
    // Data structure following the screenshots provided
    const notificationGroups = [
        {
            category: 'Announcements',
            items: [
                { id: 'imp_ann', label: 'Important Announcements', hasHelp: true, email: true, site: false },
                { id: 'feat_ann', label: 'Feature Announcements', hasHelp: true, email: true, site: false },
            ]
        },
        {
            category: 'Award',
            items: [
                { id: 'award_notif', label: 'Award Notification', hasHelp: false, email: true, site: true },
            ]
        },
        {
            category: 'Contest',
            items: [
                { id: 'global_rank', label: 'Global ranking updates', hasHelp: false, email: false, site: true },
                { id: 'badge_upd', label: 'Contest badge updates', hasHelp: false, email: false, site: true },
                { id: 'contest_ann', label: 'Contest announcements', hasHelp: false, email: true, site: true },
            ]
        },
        {
            category: 'Discuss',
            items: [
                { id: 'new_comm', label: 'New comment notifications', hasHelp: false, email: false, site: true },
            ]
        },
        {
            category: 'Other',
            items: [
                { id: 'other_notif', label: 'Other notifications', hasHelp: true, email: true, site: false },
            ]
        },
        {
            category: 'Promotions',
            items: [
                { id: 'thanks_promo', label: 'Thanksgiving promotion', hasHelp: false, email: true, site: false },
                { id: 'other_promo', label: 'Other promotions', hasHelp: true, email: true, site: false },
            ]
        },
        {
            category: 'Weekly Email',
            items: [
                { id: 'weekly_rec', label: 'Weekly recommendations', hasHelp: true, email: true, site: false },
            ]
        }
    ];

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-10">
            {/* Header with Column Labels */}
            <div className="p-6 flex items-center justify-between border-b border-gray-100">
                <h3 className="text-gray-500 font-medium text-sm">Notifications</h3>
                <div className="flex gap-16 mr-6">
                    <span className="text-gray-400 text-sm font-medium w-10 text-center">Email</span>
                    <span className="text-gray-400 text-sm font-medium w-10 text-center">Site</span>
                </div>
            </div>

            <div className="pb-6">
                {notificationGroups.map((group, gIdx) => (
                    <div key={gIdx}>
                        {/* Category Header */}
                        <div className="bg-[#f7f9fa] px-6 py-2">
                            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                                {group.category}
                            </span>
                        </div>

                        {/* Notification Items */}
                        <div className="px-6">
                            {group.items.map((item, iIdx) => (
                                <div 
                                    key={item.id} 
                                    className={`flex items-center justify-between py-4 ${
                                        iIdx !== group.items.length - 1 ? 'border-b border-gray-50' : ''
                                    }`}
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-gray-600">{item.label}</span>
                                        {item.hasHelp && (
                                            <FaQuestionCircle className="text-gray-400 text-xs cursor-help" />
                                        )}
                                    </div>

                                    <div className="flex gap-16 mr-6">
                                        {/* Email Checkbox */}
                                        <div className="w-10 flex justify-center">
                                            <input 
                                                type="checkbox" 
                                                checked={item.email}
                                                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                                readOnly
                                            />
                                        </div>
                                        {/* Site Checkbox */}
                                        <div className="w-10 flex justify-center">
                                            <input 
                                                type="checkbox" 
                                                checked={item.site}
                                                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}

                {/* Footer Disclaimer */}
                <div className="px-6 mt-8">
                    <p className="text-center text-xs text-gray-300">
                        For security purposes, some notifications, such as password changes and policy infractions, cannot be configured.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Notifications;