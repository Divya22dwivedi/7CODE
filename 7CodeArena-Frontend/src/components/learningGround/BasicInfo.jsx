import { useSelector, useDispatch } from 'react-redux';
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { updateProfile } from '../../authSlice';
import { Country, State, City } from 'country-state-city';

const BasicInfo = () => {
    const { user, loading } = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    const [editingKey, setEditingKey] = useState(null);
    const [tempValue, setTempValue] = useState("");

    const startEditing = (key, currentValue) => {
        setEditingKey(key);
        // Only Website is handled as an array
        if (key === 'website') {
            setTempValue(Array.isArray(currentValue) ? [...currentValue] : currentValue ? [currentValue] : []);
        } else {
            setTempValue(typeof currentValue === 'object' ? JSON.stringify(currentValue) : currentValue || "");
        }
    };

    const handleSave = async (key, overrideValue = null) => {
        const valueToSave = overrideValue !== null ? overrideValue : tempValue;
        const resultAction = await dispatch(updateProfile({ [key]: valueToSave }));

        if (updateProfile.fulfilled.match(resultAction)) {
            setEditingKey(null);
            toast.success(`${key.charAt(0).toUpperCase() + key.slice(1)} updated!`);
        } else {
            toast.error(resultAction.payload || 'Failed to update');
        }
    };

    const sections = [
        { label: 'Name', key: 'username', value: user?.username, placeholder: 'Enter username', points: '+2' },
        { label: 'Gender', key: 'gender', value: user?.gender, placeholder: 'Not provided', points: '+2' },
        { label: 'Location', key: 'location', value: user?.location, placeholder: 'Your location', points: '+2' },
        { label: 'Birthday', key: 'birthday', value: user?.birthday, placeholder: 'Your birthday', points: '+2' },
        { label: 'Summary', key: 'summary', value: user?.summary, placeholder: 'Tell us about yourself (interests, experience, etc.)', points: '+2' },
        { label: 'Website', key: 'website', value: user?.website, placeholder: 'Your blog portfolio, etc.', points: '+2' },
        { label: 'Github', key: 'github', value: user?.github, placeholder: 'Your Github username or url', points: '+2' },
        { label: 'LinkedIn', key: 'linkedin', value: user?.linkedin, placeholder: 'Your LinkedIn username or url', points: '+2' },
        { label: 'X (formerly Twitter)', key: 'twitter', value: user?.twitter, placeholder: 'Your X (formerly Twitter) username or url', points: '+2' },
    ];

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden max-w-4xl mx-auto mt-8">
            <div className="p-6">
                <h3 className="text-gray-900 font-semibold text-lg mb-6">Basic Info</h3>
                <div className="divide-y divide-gray-100">
                    {sections.map((item) => (
                        <DetailRow
                            key={item.key}
                            {...item}
                            keyName={item.key}
                            isEditing={editingKey === item.key}
                            tempValue={tempValue}
                            setTempValue={setTempValue}
                            onEdit={() => startEditing(item.key, item.value)}
                            onSave={(val) => handleSave(item.key, val)}
                            onCancel={() => setEditingKey(null)}
                            loading={loading && editingKey === item.key}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

const DetailRow = ({ label, keyName, value, points, placeholder, isEditing, tempValue, setTempValue, onEdit, onSave, onCancel, loading }) => {
    const [isAddingLink, setIsAddingLink] = useState(false);
    const [newLink, setNewLink] = useState("");
    const [editingIndex, setEditingIndex] = useState(null);

    const renderInput = () => {
        // --- WEBSITE LOGIC (Complex/Multi-link) ---
        if (keyName === 'website') {
            const links = Array.isArray(tempValue) ? tempValue : [];
            return (
                <div className="w-full space-y-3">
                    {links.map((link, index) => (
                        <div key={index} className="flex flex-col gap-2">
                            {editingIndex === index ? (
                                <div className="space-y-2">
                                    <input
                                        autoFocus
                                        className="w-full max-w-md text-sm border border-gray-300 rounded-md px-3 py-1.5 outline-none focus:ring-1 focus:ring-blue-400 bg-gray-50"
                                        value={link}
                                        onChange={(e) => {
                                            const updated = [...links];
                                            updated[index] = e.target.value;
                                            setTempValue(updated);
                                        }}
                                    />
                                    <div className="flex gap-2">
                                        <button onClick={() => setEditingIndex(null)} className="bg-[#2db55d] text-white text-[10px] font-bold px-3 py-1 rounded-md">Update</button>
                                        <button onClick={() => setEditingIndex(null)} className="bg-gray-100 text-gray-700 text-[10px] font-bold px-3 py-1 rounded-md">Cancel</button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3 group/link">
                                    <span className="text-sm text-blue-500 hover:underline">{link}</span>
                                    <div className="flex gap-2 opacity-0 group-hover/link:opacity-100 transition-opacity">
                                        <button onClick={() => setEditingIndex(index)} className="text-gray-400 hover:text-blue-500 text-xs">✎</button>
                                        <button 
                                            onClick={() => setTempValue(links.filter((_, i) => i !== index))}
                                            className="text-gray-400 hover:text-red-500 text-xs"
                                        >
                                            ✖
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}

                    {isAddingLink ? (
                        <div className="space-y-3">
                            <input
                                autoFocus
                                className="w-full max-w-md text-sm border border-gray-300 rounded-md px-3 py-1.5 outline-none focus:ring-1 focus:ring-blue-400 bg-gray-50"
                                value={newLink}
                                onChange={(e) => setNewLink(e.target.value)}
                                placeholder="https://"
                            />
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => { if(newLink) { setTempValue([...links, newLink]); setNewLink(""); setIsAddingLink(false); } }} 
                                    className="bg-[#2db55d] text-white text-xs font-semibold px-4 py-1.5 rounded-md"
                                >
                                    Add
                                </button>
                                <button onClick={() => { setIsAddingLink(false); setNewLink(""); }} className="bg-gray-100 text-gray-700 text-xs font-semibold px-4 py-1.5 rounded-md">Cancel</button>
                            </div>
                        </div>
                    ) : (
                        <button onClick={() => setIsAddingLink(true)} className="text-blue-500 text-sm font-medium flex items-center gap-1">
                            <span className="text-lg">+</span> Add
                        </button>
                    )}

                    {!isAddingLink && editingIndex === null && (
                        <div className="flex gap-2 mt-4">
                            <button onClick={() => onSave()} className="bg-[#2db55d] text-white text-xs font-semibold px-4 py-1.5 rounded-md">Save</button>
                            <button onClick={onCancel} className="bg-gray-100 text-gray-700 text-xs font-semibold px-4 py-1.5 rounded-md">Cancel</button>
                        </div>
                    )}
                </div>
            );
        }

        if (keyName === 'gender') {
            return (
                <select className="w-full max-w-xs text-sm border border-gray-300 rounded-md px-3 py-1.5 outline-none focus:ring-1 focus:ring-blue-400 bg-gray-50" value={tempValue} onChange={(e) => setTempValue(e.target.value)}>
                    <option value="">Select...</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                </select>
            );
        }

        if (keyName === 'summary') {
            return (
                <textarea
                    rows={5}
                    placeholder={placeholder}
                    className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-blue-400 bg-gray-50 resize-none"
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                />
            );
        }

        if (keyName === 'location') {
            const loc = tempValue ? JSON.parse(tempValue) : { country: '', state: '', city: '' };
            const selectStyle = "flex-1 min-w-[120px] border border-gray-300 rounded-md p-1.5 text-sm bg-gray-50 outline-none focus:ring-1 focus:ring-blue-400 disabled:opacity-50 disabled:bg-gray-100";
            return (
                <div className="flex flex-row gap-2 w-full max-w-3xl">
                    <select className={selectStyle} value={loc.country} onChange={(e) => setTempValue(JSON.stringify({country: e.target.value, state:'', city:''}))}>
                        <option value="">Country/Region</option>
                        {Country.getAllCountries().map(c => <option key={c.isoCode} value={c.isoCode}>{c.name}</option>)}
                    </select>
                    <select disabled={!loc.country} className={selectStyle} value={loc.state} onChange={(e) => setTempValue(JSON.stringify({...loc, state: e.target.value, city:''}))}>
                        <option value="">State/Province</option>
                        {loc.country && State.getStatesOfCountry(loc.country).map(s => <option key={s.isoCode} value={s.isoCode}>{s.name}</option>)}
                    </select>
                    <select disabled={!loc.state} className={selectStyle} value={loc.city} onChange={(e) => setTempValue(JSON.stringify({...loc, city: e.target.value}))}>
                        <option value="">City/Town</option>
                        {loc.country && loc.state && City.getCitiesOfState(loc.country, loc.state).map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                    </select>
                </div>
            );
        }

        if (keyName === 'birthday') {
            const bday = tempValue ? JSON.parse(tempValue) : { month: 'January', day: '1', year: '2000' };
            const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            const currentYear = new Date().getFullYear();
            const years = Array.from({length: 100}, (_, i) => currentYear - i);
            return (
                <div className="flex gap-2 w-full max-w-md">
                    <select className="flex-1 border border-gray-300 rounded-md p-1.5 text-sm bg-gray-50" value={bday.month} onChange={(e) => setTempValue(JSON.stringify({...bday, month: e.target.value}))}>
                        {months.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <select className="w-20 border border-gray-300 rounded-md p-1.5 text-sm bg-gray-50" value={bday.day} onChange={(e) => setTempValue(JSON.stringify({...bday, day: e.target.value}))}>
                        {Array.from({length: 31}, (_, i) => i + 1).map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <select className="w-28 border border-gray-300 rounded-md p-1.5 text-sm bg-gray-50" value={bday.year} onChange={(e) => setTempValue(JSON.stringify({...bday, year: e.target.value}))}>
                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                </div>
            );
        }

        return (
            <input
                autoFocus
                className="w-full max-w-md text-sm border border-gray-300 rounded-md px-3 py-1.5 outline-none focus:ring-1 focus:ring-blue-400 bg-gray-50"
                value={tempValue}
                onChange={(e) => setTempValue(e.target.value)}
                placeholder={placeholder}
            />
        );
    };

    const getDisplayValue = () => {
        if (!value || (keyName === 'website' && Array.isArray(value) && value.length === 0)) return placeholder;
        try {
            if (keyName === 'location') {
                const l = JSON.parse(value);
                const country = Country.getCountryByCode(l.country)?.name || "";
                const state = State.getStateByCodeAndCountry(l.state, l.country)?.name || "";
                return [l.city, state, country].filter(Boolean).join(", ") || placeholder;
            }
            if (keyName === 'birthday') {
                const b = JSON.parse(value);
                return `${b.month} ${b.day}, ${b.year}`;
            }
            if (keyName === 'website') return Array.isArray(value) ? value.join(", ") : value;
        } catch (e) { return value; }
        return value;
    };

    return (
        <div className="py-5 flex flex-col md:flex-row md:items-start group min-h-[72px]">
            <div className="w-full md:w-1/4 text-sm text-gray-700 pt-1 mb-1 md:mb-0">{label}</div>
            <div className="flex-1 flex flex-col items-start gap-3">
                {isEditing ? (
                    <div className="w-full">
                        {renderInput()}
                        {keyName !== 'website' && (
                            <div className="flex gap-2 mt-4">
                                <button onClick={() => onSave()} className="bg-[#2db55d] text-white text-xs font-semibold px-4 py-1.5 rounded-md">Save</button>
                                <button onClick={onCancel} className="bg-gray-100 text-gray-700 text-xs font-semibold px-4 py-1.5 rounded-md">Cancel</button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center justify-between w-full">
                        <span className={`text-sm ${!value ? 'text-gray-300' : 'text-gray-900'} whitespace-pre-wrap`}>{getDisplayValue()}</span>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-1.5 opacity-60">
                                <span className="text-sm">🗄️</span>
                                <span className="text-[12px] font-bold text-gray-500">{points}</span>
                            </div>
                            <button onClick={onEdit} className="text-blue-500 text-sm font-medium opacity-0 group-hover:opacity-100 transition-all">Edit</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BasicInfo;