
const Privacy = () => {
    const privacyItems = [
        {
            label: 'Can companies contact you with job opportunities?',
            description: 'We will only send your contact information to interested partner companies to connect you with job opportunities.',
            subDescription: 'We respect your privacy and will never give or sell your personal information to third parties without your explicit consent.',
            status: 'Yes'
        },
        {
            label: 'Join study plan leaderboard',
            description: 'Will no longer join the leaderboard after turning off, the changes will be applied at the start of each week.',
            status: 'Yes'
        },
        {
            label: 'Display my submission history',
            description: 'After closing, your submission history data and information will not be displayed on your profile page to others.',
            status: 'Yes'
        }
    ];

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-10">
            <div className="p-6">
                <h3 className="text-gray-500 font-medium mb-6">Privacy</h3>
                
                <div className="space-y-0">
                    {privacyItems.map((item, index) => (
                        <div key={index} className="py-6 flex items-start justify-between border-t border-gray-100 first:border-t-0 group">
                            {/* Left Column: Label */}
                            <div className="w-1/3 pr-4">
                                <span className="text-sm text-gray-600 leading-relaxed">
                                    {item.label}
                                </span>
                            </div>

                            {/* Middle Column: Description and Status */}
                            <div className="flex-1 pr-8">
                                <p className="text-sm text-gray-400 leading-relaxed mb-4">
                                    {item.description}
                                </p>
                                {item.subDescription && (
                                    <p className="text-sm text-gray-400 leading-relaxed mb-4">
                                        {item.subDescription}
                                    </p>
                                )}
                                <p className="text-sm font-bold text-gray-700">
                                    {item.status}
                                </p>
                            </div>

                            {/* Right Column: Edit Action */}
                            <div className="flex items-start">
                                <button className="text-[#007aff] text-sm font-medium hover:underline">
                                    Edit
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Privacy;