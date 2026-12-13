import React, { useState, useEffect } from 'react';
import axiosClient from '../../utils/axiosClient'; // Your configured axios
import { Trash2, Edit2, Plus, Save, X, Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router';

import Header from '../../components/learningGround/Header';
import Footer from '../../components/learningGround/Footer';

export default function AdminActionManager() {
    const [actions, setActions] = useState([]);
    const [isEditing, setIsEditing] = useState(null);
    const [formData, setFormData] = useState({
        title: '', color: '#22c55e', actionType: 'NAVIGATE', payload: '', order: 0, isActive: true
    });
    const navigate = useNavigate();

    useEffect(() => { fetchActions(); }, []);

    const fetchActions = async () => {
        const res = await axiosClient.get('/action/getallactionforadmin');
        setActions(res.data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isEditing) {
            await axiosClient.put(`/action/update/${isEditing}`, formData);
        } else {
            await axiosClient.post('/action/create', formData);
        }
        resetForm();
        fetchActions();
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this action card?")) {
            await axiosClient.delete(`/action/delete/${id}`);
            fetchActions();
        }
    };

    const resetForm = () => {
        setIsEditing(null);
        setFormData({ title: '', color: '#22c55e', actionType: 'NAVIGATE', payload: '', order: 0, isActive: true });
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
          <h1 className="text-3xl font-bold">Arena Action Manager</h1>

        </div>

        {/* --- FORM SECTION --- */}
        <form
          onSubmit={handleSubmit}
          className="bg-white/10 backdrop-blur-lg p-6 rounded-xl mb-10 border border-white/20 shadow-xl"
        >
          <h2 className="text-xl mb-4 flex items-center gap-2">
            {isEditing ? <Edit2 size={20}/> : <Plus size={20}/>}
            {isEditing ? 'Edit Action Card' : 'Create New Action Card'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              className="bg-white/10 p-2 rounded border border-white/20 focus:outline-none focus:border-blue-400"
              placeholder="Card Title (e.g. Play 1v1)"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              required
            />

            <select 
              className="bg-white/10 p-2 rounded border border-white/20"
              value={formData.actionType}
              onChange={(e) => setFormData({...formData, actionType: e.target.value})}
            >
              <option value="NAVIGATE">NAVIGATE (Change Page)</option>
              <option value="OVERLAY">OVERLAY (Open Modal)</option>
            </select>

            <input 
              className="bg-white/10 p-2 rounded border border-white/20"
              placeholder="Payload (e.g. PLAY_1V1)"
              value={formData.payload}
              onChange={(e) => setFormData({...formData, payload: e.target.value})}
              required
            />

            <div className="flex items-center gap-4">
              <label>Color:</label>
              <input 
                type="color" 
                className="w-12 h-10 rounded cursor-pointer bg-transparent"
                value={formData.color}
                onChange={(e) => setFormData({...formData, color: e.target.value})}
              />
            </div>

            <input 
              type="number"
              className="bg-white/10 p-2 rounded border border-white/20"
              placeholder="Order (0, 1, 2...)"
              value={formData.order}
              onChange={(e) => setFormData({...formData, order: e.target.value})}
            />

            {/* ACTIVE TOGGLE */}
            <div className="flex items-center gap-2 bg-white/10 p-2 rounded border border-white/20">
              <input 
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                className="w-5 h-5 accent-green-400 cursor-pointer"
              />
              <label htmlFor="isActive" className="cursor-pointer text-sm select-none">
                Active (Visible to Players)
              </label>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded font-bold flex items-center justify-center gap-2 hover:scale-[1.02] transition"
              >
                <Save size={18}/> {isEditing ? 'Update' : 'Create'}
              </button>

              {isEditing && (
                <button
                  onClick={resetForm}
                  className="bg-white/10 border border-white/20 p-2 rounded hover:bg-white/20 transition"
                >
                  <X size={18}/>
                </button>
              )}
            </div>
          </div>
        </form>

        {/* --- LIST SECTION --- */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {actions?.map(action => (
            <div
              key={action._id}
              className={`bg-white/10 backdrop-blur-lg rounded-xl overflow-hidden border ${
                action.isActive ? 'border-white/20' : 'border-red-500/40 opacity-75'
              } flex flex-col transition-all`}
            >
              <div
                style={{ backgroundColor: action.color }}
                className="h-24 flex items-center justify-center text-xl font-black uppercase text-center p-2 relative"
              >
                {action.title}

                <div
                  className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold ${
                    action.isActive ? 'bg-green-500' : 'bg-red-500'
                  }`}
                >
                  {action.isActive ? 'LIVE' : 'HIDDEN'}
                </div>
              </div>

              <div className="p-4 flex flex-col gap-1 text-sm text-gray-300">
                <p><strong>Type:</strong> {action.actionType}</p>
                <p><strong>Payload:</strong> {action.payload}</p>
                <p><strong>Order:</strong> {action.order}</p>
                <p>
                  <strong>Status:</strong>{' '}
                  {action.isActive
                    ? <span className="text-green-400">Visible</span>
                    : <span className="text-red-400">Hidden</span>}
                </p>

                <div className="mt-4 flex justify-end gap-3">
                  <button
                    onClick={() => { setIsEditing(action._id); setFormData(action); }}
                    className="p-2 bg-blue-600 rounded hover:bg-blue-500 transition"
                  >
                    <Edit2 size={16}/>
                  </button>

                  <button
                    onClick={() => handleDelete(action._id)}
                    className="p-2 bg-red-600 rounded hover:bg-red-500 transition"
                  >
                    <Trash2 size={16}/>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>

    {/* FOOTER */}
    <Footer />

  </div>
);
}