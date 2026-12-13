import React, { useState, useEffect } from 'react';
import axiosClient from '../../utils/axiosClient';
import { Trash2, Edit2, Plus, Save, X } from 'lucide-react';
import { useNavigate } from 'react-router';

import Header from '../../components/learningGround/Header';
import Footer from '../../components/learningGround/Footer';

export default function AdminAchievementManager() {  
  
  const [achievements, setAchievements] = useState([]);
  const [isEditing, setIsEditing] = useState(null);

  const allowedKeys = [
      'gamesWon', 
      'tournamentsWon', 
      'currentStreak', 
      'guildMember', 
      'problemsSolved', 
      'powerupsBought', 
      'coinsCollected'
  ];

  const rewardTypes = [
      'coins', 
      'eventTickets', 
      'sparkVoucher', 
      'ignitionVoucher', 
      'wildfireVoucher', 
      'supernovaVoucher', 
      'doubleXp', 
      'shield', 
      'timeExtension', 
      'hintBooster'
  ];

  const [formData, setFormData] = useState({
    key: 'gamesWon',
    title: '',
    description: '',
    image: '/achievement/',
    category: 'games',
    order: '',
    isActive: true,
    tier: 1,
    target: '',
    rewardType: 'coins',
    rewardValue: ''
  });

  const navigate = useNavigate();

  useEffect(() => { fetchAchievements(); }, []);

  const fetchAchievements = async () => {
    try {
        const res = await axiosClient.get('/achievement/admin/getachievement');
        setAchievements(res.data);
    } catch (err) {
        console.error("Error fetching achievements:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const payload = {
        key: formData.key,
        title: formData.title,
        description: formData.description,
        image: formData.image,
        category: formData.category,
        order: formData.order === '' ? 0 : Number(formData.order),
        isActive: formData.isActive,
        milestones: [
            {
                tier: Number(formData.tier),
                target: Number(formData.target),
                rewardType: formData.rewardType,
                rewardValue: Number(formData.rewardValue)
            }
        ]
    };

    try {
        if (isEditing) {
            await axiosClient.put(`/achievement/admin/updateachievement/${isEditing}`, payload);
        } else {
            await axiosClient.post('/achievement/admin/createachievement', payload);
        }

        resetForm();
        fetchAchievements();
    } catch (err) {
        console.error("Error saving achievement:", err);
        alert(err.response?.data?.error || "Something went wrong");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this achievement?")) {
        try {
            await axiosClient.delete(`/achievement/admin/deleteachievement/${id}`);
            fetchAchievements();
        } catch (err) {
            console.error("Error deleting achievement:", err);
        }
    }
  };

  const handleEditClick = (a) => {
      setIsEditing(a._id);
      const firstMilestone = a.milestones?.[0] || {};
      setFormData({
          key: a.key || 'gamesWon',
          title: a.title || '',
          description: a.description || '',
          image: a.image || '/achievement/',
          category: a.category || 'games',
          order: a.order ?? '',
          isActive: a.isActive ?? true,
          tier: firstMilestone.tier || 1,
          target: firstMilestone.target ?? '',
          rewardType: firstMilestone.rewardType || 'coins',
          rewardValue: firstMilestone.rewardValue ?? ''
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setIsEditing(null);
    setFormData({
      key: 'gamesWon', title: '', description: '', image: '/achievement/',
      category: 'games', order: '', isActive: true,
      tier: 1, target: '', rewardType: 'coins', rewardValue: ''
    });
  };

  return (
  <div className="min-h-screen flex flex-col">

    {/* HEADER */}
    <Header />

    {/* MAIN */}
    <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-6">

      <div className="max-w-7xl mx-auto">

        {/* TOP BAR */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Arena Achievement Manager</h1>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="bg-white/10 backdrop-blur-lg p-6 rounded-xl mb-10 border border-white/20 shadow-xl"
        >
          <h2 className="text-xl mb-4 flex items-center gap-2">
            {isEditing ? <Edit2 size={20}/> : <Plus size={20}/>}
            {isEditing ? 'Edit Achievement' : 'Create Achievement'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Key Field */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-purple-300">Achievement Key</label>
                <select
                  className="bg-slate-800 text-white p-2.5 rounded border border-white/20"
                  value={formData.key}
                  onChange={(e)=>setFormData({...formData, key: e.target.value})}
                >
                    {allowedKeys.map(k => <option key={k} value={k}>{k}</option>)}
                </select>
            </div>

            {/* Title Field */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-purple-300">Title</label>
                <input
                  className="bg-white/10 p-2.5 rounded border border-white/20"
                  placeholder="Enter achievement title"
                  value={formData.title}
                  onChange={(e)=>setFormData({...formData, title: e.target.value})}
                  required
                />
            </div>

            {/* Image Path Field */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-purple-300">Badge Image Path</label>
                <input
                  className="bg-white/10 p-2.5 rounded border border-white/20"
                  placeholder="/achievement/badge1.png"
                  value={formData.image}
                  onChange={(e)=>setFormData({...formData, image: e.target.value})}
                  required
                />
                <span className="text-[10px] text-gray-400">Public folder ke andar /achievement/ folder se path dein</span>
            </div>

            {/* Description Field */}
            <div className="flex flex-col gap-1 col-span-2">
                <label className="text-xs font-semibold text-purple-300">Description</label>
                <input
                  className="bg-white/10 p-2.5 rounded border border-white/20"
                  placeholder="Describe what user needs to do..."
                  value={formData.description}
                  onChange={(e)=>setFormData({...formData, description: e.target.value})}
                  required
                />
            </div>

            {/* Category Field */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-purple-300">Category</label>
                <select
                  className="bg-slate-800 text-white p-2.5 rounded border border-white/20"
                  value={formData.category}
                  onChange={(e)=>setFormData({...formData, category: e.target.value})}
                >
                  <option value="games">Games</option>
                  <option value="streak">Streak</option>
                  <option value="tournament">Tournament</option>
                  <option value="social">Social</option>
                  <option value="coding">Coding</option>
                  <option value="shop">Shop</option>
                  <option value="economy">Economy</option>
                  <option value="special">Special</option>
                </select>
            </div>

            {/* Order Field */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-purple-300">Sort Order</label>
                <input
                  type="number"
                  className="bg-white/10 p-2.5 rounded border border-white/20"
                  placeholder="Enter sort order (e.g. 0)"
                  value={formData.order}
                  onChange={(e)=>setFormData({...formData, order: e.target.value === '' ? '' : Number(e.target.value)})}
                />
            </div>

            {/* ACTIVE */}
            <div className="flex items-center gap-2 bg-white/10 p-3 rounded border border-white/20 mt-5 h-11 self-end">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e)=>setFormData({...formData, isActive: e.target.checked})}
                className="w-5 h-5 accent-green-400 cursor-pointer"
              />
              <label className="text-sm font-medium">Active Status</label>
            </div>
          </div>

          {/* MILESTONE SECTION WITH TIER */}
          <div className="mt-8">
            <h3 className="font-bold mb-3 text-lg text-purple-200">Achievement Milestone & Reward</h3>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-white/5 p-4 rounded-lg border border-white/10">
              
              {/* Tier Selector */}
              <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-purple-300">Tier Level (1-7)</label>
                  <select
                    className="bg-slate-800 text-white p-2.5 rounded border border-white/20"
                    value={formData.tier}
                    onChange={(e)=>setFormData({...formData, tier: Number(e.target.value)})}
                  >
                    {[1, 2, 3, 4, 5, 6, 7].map(t => <option key={t} value={t}>Tier {t}</option>)}
                  </select>
              </div>

              {/* Target Value */}
              <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-purple-300">Achievement Target Value</label>
                  <input
                    type="number"
                    className="bg-white/10 p-2.5 rounded border border-white/20"
                    placeholder="e.g., 10"
                    value={formData.target}
                    onChange={(e)=>setFormData({...formData, target: e.target.value === '' ? '' : Number(e.target.value)})}
                    required
                  />
              </div>

              {/* Reward Type */}
              <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-purple-300">Reward Type</label>
                  <select
                      className="bg-slate-800 text-white p-2.5 rounded border border-white/20"
                      value={formData.rewardType}
                      onChange={(e)=>setFormData({...formData, rewardType: e.target.value})}
                  >
                      {rewardTypes.map(rt => <option key={rt} value={rt}>{rt}</option>)}
                  </select>
              </div>

              {/* Reward Quantity */}
              <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-purple-300">Reward Quantity</label>
                  <input
                    type="number"
                    className="bg-white/10 p-2.5 rounded border border-white/20"
                    placeholder="e.g., 100"
                    value={formData.rewardValue}
                    onChange={(e)=>setFormData({...formData, rewardValue: e.target.value === '' ? '' : Number(e.target.value)})}
                    required
                  />
              </div>

            </div>
          </div>

          {/* ACTION */}
          <div className="mt-8 flex gap-3">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:opacity-90 transition shadow-lg"
            >
              <Save size={18}/> {isEditing ? 'Update Achievement' : 'Create Achievement'}
            </button>

            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-white/10 border border-white/20 px-4 rounded-lg hover:bg-white/20 transition flex items-center justify-center"
              >
                <X size={18}/>
              </button>
            )}
          </div>
        </form>

        {/* LIST */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {achievements.map(a => {
            const milestone = a.milestones?.[0] || {};
            return (
            <div
              key={a._id}
              className={`bg-white/10 backdrop-blur-lg rounded-xl overflow-hidden border ${
                a.isActive ? 'border-white/20' : 'border-red-500/40 opacity-70'
              } flex flex-col`}
            >
              <div className="h-28 flex flex-col items-center justify-center text-center p-3 relative bg-white/5 border-b border-white/10">
                {a.image && <img src={a.image} alt={a.title} className="w-10 h-10 object-contain mb-1 rounded" />}
                <span className="font-bold text-lg">{a.title}</span>

                <div
                  className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold ${
                    a.isActive ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                  }`}
                >
                  {a.isActive ? 'LIVE' : 'HIDDEN'}
                </div>
              </div>

              <div className="p-4 flex flex-col gap-1.5 text-sm text-gray-300">
                <p><strong>Key:</strong> {a.key}</p>
                <p><strong>Category:</strong> {a.category}</p>
                <p><strong>Order:</strong> {a.order}</p>
                <p><strong>Description:</strong> {a.description}</p>

                <div className="mt-2 text-xs bg-black/20 p-2.5 rounded">
                  <span className="font-semibold text-gray-400 block mb-1">Milestone Details:</span>
                  <div className="flex justify-between py-1">
                      <span>Tier {milestone.tier} (Target: {milestone.target})</span>
                      <span className="text-purple-300">+{milestone.rewardValue} {milestone.rewardType}</span>
                  </div>
                </div>

                <div className="mt-4 flex justify-end gap-3">
                  <button
                    onClick={()=>handleEditClick(a)}
                    className="p-2 bg-blue-600 rounded hover:bg-blue-500 text-white transition"
                  >
                    <Edit2 size={16}/>
                  </button>

                  <button
                    onClick={()=>handleDelete(a._id)}
                    className="p-2 bg-red-600 rounded hover:bg-red-500 text-white transition"
                  >
                    <Trash2 size={16}/>
                  </button>
                </div>
              </div>
            </div>
            );
          })}
        </div>

      </div>
    </div>

    {/* FOOTER */}
    <Footer />

  </div>
  );
}