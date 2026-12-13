import React, { useState, useEffect } from "react";
import axiosClient from "../../utils/axiosClient";
import { useNavigate } from "react-router";

import Header from "../../components/learningGround/Header";
import Footer from "../../components/learningGround/Footer";
import { UniversalGameCard } from "../../components/battleArena/UniversalGameCard"; // Ensure path matches your structure

import {
  PlusCircle,
  Trash2,
  Edit3,
  Save,
  Filter,
  Layers,
  Award,
  Scroll,
  ListOrdered
} from "lucide-react";

const INITIAL_FORM_STATE = {
  name: "",
  prize: 100,
  entryFee: 50,
  levelRequired: 1,
  bg: "#d11727",
  type: "battle",
  isActive: true,
  bgImage: "",
  nameImage: "",
  matchMakingImage: "",
  emblemIcon: "",
  totalBundles: 0,
  winsRequiredForEmblem: 1,
  ruleType: "standard",
  rules: {
    winning: {
      description: "",
      pointsOrScore: 0
    },
    losing: {
      description: "",
      penalty: 0
    }
  },
  prerequisites: {
    topics: "",
    minMatchesPlayed: 0,
    minMatchesWon: 0,
    minTournamentsWon: 0,
    requiredEmblems: "",
    requiredTrophies: "",
    requiredRank: "",
    customConditions: ""
  }
};

export default function AdminRoomManager() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);

  const navigate = useNavigate();

  // --- FETCH ROOMS ---
  const fetchData = async () => {
    setLoading(true);
    try {
      const roomRes = await axiosClient.get(`/rooms/getallroom?all=true&type=${typeFilter}`);
      setRooms(roomRes.data.data || []);
    } catch (err) {
      console.error("Fetch error:", err);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [typeFilter]);

  // --- HANDLERS ---
  const handleEditClick = (room) => {
    setEditingId(room._id);
    setFormData({
      name: room.name || "",
      prize: room.prize ?? 100,
      entryFee: room.entryFee ?? 50,
      levelRequired: room.levelRequired ?? 1,
      bg: room.bg || "#d11727",
      type: room.type || "battle",
      isActive: room.isActive !== undefined ? room.isActive : true,
      bgImage: room.bgImage || "",
      nameImage: room.nameImage || "",
      matchMakingImage: room.matchMakingImage || "",
      emblemIcon: room.emblemIcon || "",
      totalBundles: room.totalBundles ?? 0,
      winsRequiredForEmblem: room.winsRequiredForEmblem ?? 1,
      ruleType: room.ruleType || "standard",
      rules: {
        winning: {
          description: room.rules?.winning?.description || "",
          pointsOrScore: room.rules?.winning?.pointsOrScore ?? 0
        },
        losing: {
          description: room.rules?.losing?.description || "",
          penalty: room.rules?.losing?.penalty ?? 0
        }
      },
      prerequisites: {
        topics: (room.prerequisites?.topics || []).join(", "),
        minMatchesPlayed: room.prerequisites?.minMatchesPlayed ?? 0,
        minMatchesWon: room.prerequisites?.minMatchesWon ?? 0,
        minTournamentsWon: room.prerequisites?.minTournamentsWon ?? 0,
        requiredEmblems: (room.prerequisites?.requiredEmblems || []).join(", "),
        requiredTrophies: (room.prerequisites?.requiredTrophies || []).join(", "),
        requiredRank: (room.prerequisites?.requiredRank || []).join(", "),
        customConditions: (room.prerequisites?.customConditions || []).join(", ")
      }
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM_STATE);
  };

  const splitCommaString = (val) => {
    if (!val) return [];
    return val
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name: formData.name,
      prize: Number(formData.prize),
      entryFee: Number(formData.entryFee),
      levelRequired: Number(formData.levelRequired),
      bg: formData.bg,
      type: formData.type,
      isActive: formData.isActive,
      bgImage: formData.bgImage || null,
      nameImage: formData.nameImage || null,
      matchMakingImage: formData.matchMakingImage || null,
      emblemIcon: formData.emblemIcon || null,
      totalBundles: Number(formData.totalBundles),
      winsRequiredForEmblem: Number(formData.winsRequiredForEmblem),
      ruleType: formData.ruleType,
      rules: {
        winning: {
          description: formData.rules.winning.description,
          pointsOrScore: Number(formData.rules.winning.pointsOrScore)
        },
        losing: {
          description: formData.rules.losing.description,
          penalty: Number(formData.rules.losing.penalty)
        }
      },
      prerequisites: {
        topics: splitCommaString(formData.prerequisites.topics),
        minMatchesPlayed: Number(formData.prerequisites.minMatchesPlayed),
        minMatchesWon: Number(formData.prerequisites.minMatchesWon),
        minTournamentsWon: Number(formData.prerequisites.minTournamentsWon),
        requiredEmblems: splitCommaString(formData.prerequisites.requiredEmblems),
        requiredTrophies: splitCommaString(formData.prerequisites.requiredTrophies),
        requiredRank: splitCommaString(formData.prerequisites.requiredRank),
        customConditions: splitCommaString(formData.prerequisites.customConditions)
      }
    };

    try {
      if (editingId) {
        await axiosClient.put(`/rooms/update/${editingId}`, payload);
      } else {
        await axiosClient.post(`/rooms/create`, payload);
      }
      fetchData();
      cancelEdit();
      alert("Success!");
    } catch (err) {
      alert("Action failed: " + (err.response?.data?.message || err.message));
    }
  };

  const deleteRoom = async (id) => {
    if (!window.confirm("Delete this room permanently?")) return;
    try {
      await axiosClient.delete(`/rooms/delete/${id}`);
      fetchData();
    } catch (err) {
      alert("Delete failed: " + (err.response?.data?.message || err.message));
    }
  };

  // Convert raw form data to card prop format
  const previewItem = {
    ...formData,
    winsRequired: `${formData.winsRequiredForEmblem || 1} Wins`,
    onlinePlayers: 0
  };

  // Standard card dimension props for UniversalGameCard
  const defaultPositionProps = {
    position: "center",
    baseCardStyle: {
      width: "340px",
      height: "440px",
      borderRadius: "24px",
      position: "relative",
      padding: "20px"
    }
  };

  // Filtered rooms list
  const filteredRooms = rooms.filter((room) => {
    if (statusFilter === "active") return room.isActive === true;
    if (statusFilter === "inactive") return room.isActive === false;
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-white font-sans">
      <Header />

      <main className="flex-1 bg-gradient-to-br from-slate-950 via-slate-900 to-purple-950 p-6 lg:p-10">
        <h1 className="text-3xl font-extrabold mb-8 flex items-center gap-3 text-purple-400">
          {editingId ? <Edit3 className="text-blue-400" /> : <PlusCircle className="text-emerald-400" />}
          {editingId ? "Edit Arena Room" : "Arena Room Creator & Manager"}
        </h1>

        <div className="flex flex-col xl:flex-row gap-8 items-start mb-12">
          {/* FORM SECTION */}
          <form
            onSubmit={handleSubmit}
            className="flex-1 w-full bg-slate-900/90 border border-white/10 rounded-2xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl flex flex-col gap-6"
          >
            {/* 1. BASIC INFORMATION */}
            <div className="border-b border-white/10 pb-4">
              <h2 className="text-lg font-semibold text-purple-300 flex items-center gap-2 mb-4">
                <Layers size={18} /> Basic Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div style={styles.inputGroup}>
                  <label>Room Name *</label>
                  <input
                    style={styles.input}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. AAMCHI MUMBAI KERNEL"
                    required
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Room Category (Type) *</label>
                  <select
                    style={styles.input}
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    required
                  >
                    <option value="battle">Battle</option>
                    <option value="tournament">Tournament</option>
                    <option value="Avatar">Avatar</option>
                    <option value="puzzle">Puzzle</option>
                    <option value="friend">Friend</option>
                    <option value="webDevelopment">Web Development</option>
                    <option value="event">Event</option>
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label>Prize (Coins) *</label>
                  <input
                    style={styles.input}
                    type="number"
                    value={formData.prize}
                    onChange={(e) => setFormData({ ...formData, prize: e.target.value })}
                    required
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Entry Fee (Coins) *</label>
                  <input
                    style={styles.input}
                    type="number"
                    value={formData.entryFee}
                    onChange={(e) => setFormData({ ...formData, entryFee: e.target.value })}
                    required
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Required Level</label>
                  <input
                    style={styles.input}
                    type="number"
                    value={formData.levelRequired}
                    onChange={(e) => setFormData({ ...formData, levelRequired: e.target.value })}
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Total Bundles</label>
                  <input
                    style={styles.input}
                    type="number"
                    value={formData.totalBundles}
                    onChange={(e) => setFormData({ ...formData, totalBundles: e.target.value })}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-6">
                <div style={styles.inputGroup} className="w-48">
                  <label>Card Color (Fallback)</label>
                  <input
                    type="color"
                    value={formData.bg}
                    onChange={(e) => setFormData({ ...formData, bg: e.target.value })}
                    className="w-full h-10 rounded cursor-pointer border border-white/20 bg-transparent"
                  />
                </div>

                <label className="flex items-center gap-2 cursor-pointer mt-5">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 accent-purple-600 rounded"
                  />
                  <span className="text-sm font-medium">Room Is Active & Visible</span>
                </label>
              </div>
            </div>

            {/* 2. IMAGE ASSETS */}
            <div className="border-b border-white/10 pb-4">
              <h2 className="text-lg font-semibold text-purple-300 flex items-center gap-2 mb-4">
                <Award size={18} /> Asset Paths (Public Folder)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div style={styles.inputGroup}>
                  <label>Name Image Path</label>
                  <input
                    style={styles.input}
                    value={formData.nameImage}
                    onChange={(e) => setFormData({ ...formData, nameImage: e.target.value })}
                    placeholder="/nameLogos/room1-nameLogo.png"
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Background Image Path</label>
                  <input
                    style={styles.input}
                    value={formData.bgImage}
                    onChange={(e) => setFormData({ ...formData, bgImage: e.target.value })}
                    placeholder="/backgrounds/room1-bg.png"
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Match Making Image Path</label>
                  <input
                    style={styles.input}
                    value={formData.matchMakingImage}
                    onChange={(e) => setFormData({ ...formData, matchMakingImage: e.target.value })}
                    placeholder="/matchmaking/room1-match.png"
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Emblem Icon Path</label>
                  <input
                    style={styles.input}
                    value={formData.emblemIcon}
                    onChange={(e) => setFormData({ ...formData, emblemIcon: e.target.value })}
                    placeholder="/emblems/room1-emblem.webp"
                  />
                </div>
              </div>
            </div>

            {/* 3. RULES & GAMEPLAY */}
            <div className="border-b border-white/10 pb-4">
              <h2 className="text-lg font-semibold text-purple-300 flex items-center gap-2 mb-4">
                <Scroll size={18} /> Rules & Emblem Criteria
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div style={styles.inputGroup}>
                  <label>Rule Type *</label>
                  <select
                    style={styles.input}
                    value={formData.ruleType}
                    onChange={(e) => setFormData({ ...formData, ruleType: e.target.value })}
                  >
                    <option value="standard">Standard</option>
                    <option value="negative_marking">Negative Marking</option>
                    <option value="time_attack">Time Attack</option>
                    <option value="survival">Survival</option>
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label>Match Wins to Unlock Emblem</label>
                  <input
                    style={styles.input}
                    type="number"
                    value={formData.winsRequiredForEmblem}
                    onChange={(e) => setFormData({ ...formData, winsRequiredForEmblem: e.target.value })}
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Winning Rule Description</label>
                  <input
                    style={styles.input}
                    value={formData.rules.winning.description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        rules: { ...formData.rules, winning: { ...formData.rules.winning, description: e.target.value } }
                      })
                    }
                    placeholder="e.g. Reach 100 points first"
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Win Score / Points</label>
                  <input
                    style={styles.input}
                    type="number"
                    value={formData.rules.winning.pointsOrScore}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        rules: { ...formData.rules, winning: { ...formData.rules.winning, pointsOrScore: e.target.value } }
                      })
                    }
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Losing Rule Description</label>
                  <input
                    style={styles.input}
                    value={formData.rules.losing.description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        rules: { ...formData.rules, losing: { ...formData.rules.losing, description: e.target.value } }
                      })
                    }
                    placeholder="e.g. Lose all health"
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Loss Penalty</label>
                  <input
                    style={styles.input}
                    type="number"
                    value={formData.rules.losing.penalty}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        rules: { ...formData.rules, losing: { ...formData.rules.losing, penalty: e.target.value } }
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {/* 4. PREREQUISITES & TOPICS */}
            <div>
              <h2 className="text-lg font-semibold text-purple-300 flex items-center gap-2 mb-4">
                <ListOrdered size={18} /> Prerequisites & Covered Topics
              </h2>
              <div className="flex flex-col gap-4">
                <div style={styles.inputGroup}>
                  <label>Covered Topics (Comma Separated)</label>
                  <input
                    style={styles.input}
                    value={formData.prerequisites.topics}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        prerequisites: { ...formData.prerequisites, topics: e.target.value }
                      })
                    }
                    placeholder="HTML Basics, Flexbox, Async/Await"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div style={styles.inputGroup}>
                    <label>Min Matches Played</label>
                    <input
                      style={styles.input}
                      type="number"
                      value={formData.prerequisites.minMatchesPlayed}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          prerequisites: { ...formData.prerequisites, minMatchesPlayed: e.target.value }
                        })
                      }
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label>Min Matches Won</label>
                    <input
                      style={styles.input}
                      type="number"
                      value={formData.prerequisites.minMatchesWon}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          prerequisites: { ...formData.prerequisites, minMatchesWon: e.target.value }
                        })
                      }
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label>Min Tournaments Won</label>
                    <input
                      style={styles.input}
                      type="number"
                      value={formData.prerequisites.minTournamentsWon}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          prerequisites: { ...formData.prerequisites, minTournamentsWon: e.target.value }
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div style={styles.inputGroup}>
                    <label>Required Emblems (Comma Separated)</label>
                    <input
                      style={styles.input}
                      value={formData.prerequisites.requiredEmblems}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          prerequisites: { ...formData.prerequisites, requiredEmblems: e.target.value }
                        })
                      }
                      placeholder="SyntaxMaster, BugHunter"
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label>Required Trophies (Comma Separated)</label>
                    <input
                      style={styles.input}
                      value={formData.prerequisites.requiredTrophies}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          prerequisites: { ...formData.prerequisites, requiredTrophies: e.target.value }
                        })
                      }
                      placeholder="GoldCup, ChampionShield"
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label>Required Ranks (Comma Separated)</label>
                    <input
                      style={styles.input}
                      value={formData.prerequisites.requiredRank}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          prerequisites: { ...formData.prerequisites, requiredRank: e.target.value }
                        })
                      }
                      placeholder="Silver, Gold"
                    />
                  </div>

                  <div style={styles.inputGroup}>
                    <label>Custom Conditions (Comma Separated)</label>
                    <input
                      style={styles.input}
                      value={formData.prerequisites.customConditions}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          prerequisites: { ...formData.prerequisites, customConditions: e.target.value }
                        })
                      }
                      placeholder="Completed Tutorial, Verified Profile"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex gap-4 pt-4 border-t border-white/10">
              <button
                type="submit"
                className={`flex-1 py-3 px-6 rounded-lg font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                  editingId ? "bg-blue-600 hover:bg-blue-500" : "bg-emerald-600 hover:bg-emerald-500"
                }`}
              >
                {editingId ? <><Save size={18} /> Update Room</> : <><PlusCircle size={18} /> Create Room</>}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="py-3 px-6 rounded-lg font-bold bg-slate-700 hover:bg-slate-600 transition cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* EXACT UNIVERSAL GAME CARD PREVIEW */}
          <div className="w-full xl:w-[380px] flex flex-col items-center sticky top-6">
            <h3 className="text-lg font-semibold text-slate-300 mb-4">Live Preview</h3>
            
            <div className="relative group">
              <UniversalGameCard
                item={previewItem}
                mode={formData.type}
                playerLevel={99}
                currentStage={1}
                totalStages={5}
                positionProps={defaultPositionProps}
                onSelectCenter={() => {}}
              />

              {/* Status Indicator Chip */}
              <div
                className={`absolute top-2 left-2 z-20 px-2 py-0.5 rounded text-[10px] font-bold ${
                  formData.isActive ? "bg-emerald-500 text-white" : "bg-red-500 text-white"
                }`}
              >
                {formData.isActive ? "ACTIVE" : "INACTIVE"}
              </div>
            </div>
          </div>
        </div>

        {/* FILTER BAR */}
        <div className="p-4 rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-md flex flex-wrap gap-6 items-center justify-between mb-8">
          <div className="flex items-center gap-2 font-semibold text-purple-300">
            <Filter size={18} />
            <span>Filter Rooms:</span>
            <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-white font-normal">
              Showing {filteredRooms.length} of {rooms.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Type</span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-slate-800 text-white text-sm border border-white/20 rounded-md p-2 outline-none focus:border-purple-500 cursor-pointer"
              >
                <option value="all">All Categories</option>
                <option value="battle">Battle</option>
                <option value="tournament">Tournament</option>
                <option value="Avatar">Avatar</option>
                <option value="puzzle">Puzzle</option>
                <option value="friend">Friend</option>
                <option value="webDevelopment">Web Development</option>
                <option value="event">Event</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Status</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-800 text-white text-sm border border-white/20 rounded-md p-2 outline-none focus:border-purple-500 cursor-pointer"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active (Live)</option>
                <option value="inactive">Inactive (Hidden)</option>
              </select>
            </div>
          </div>
        </div>

        {/* DATABASE LISTING (EXACT UNIVERSAL GAME CARDS GRID) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-8 justify-items-center">
          {filteredRooms.length > 0 ? (
            filteredRooms.map((room, index) => {
              const formattedItem = {
                ...room,
                winsRequired: `${room.winsRequiredForEmblem || 1} Wins`,
                onlinePlayers: 0
              };

              return (
                <div key={room._id} className="relative group flex flex-col items-center">
                  
                  {/* Exact Universal Game Card */}
                  <div className={`transition-all duration-300 rounded-[24px] ${!room.isActive ? "opacity-60 grayscale-[30%]" : ""}`}>
                    <UniversalGameCard
                      item={formattedItem}
                      mode={room.type || "battle"}
                      playerLevel={99}
                      currentStage={index + 1}
                      totalStages={filteredRooms.length}
                      positionProps={defaultPositionProps}
                      onSelectCenter={() => handleEditClick(room)}
                    />
                  </div>

                  {/* Status Tag Overlay */}
                  <div
                    className={`absolute top-3 left-4 z-20 px-2 py-0.5 rounded text-[10px] font-bold ${
                      room.isActive ? "bg-emerald-500 text-white" : "bg-red-500 text-white"
                    }`}
                  >
                    {room.isActive ? "LIVE" : "HIDDEN"}
                  </div>

                  {/* Admin Floating Action Buttons */}
                  <div className="absolute top-3 right-4 z-20 flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditClick(room);
                      }}
                      className="p-2 bg-blue-600/90 hover:bg-blue-500 text-white rounded-lg shadow-lg backdrop-blur-md transition cursor-pointer"
                      title="Edit Room"
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteRoom(room._id);
                      }}
                      className="p-2 bg-red-600/90 hover:bg-red-500 text-white rounded-lg shadow-lg backdrop-blur-md transition cursor-pointer"
                      title="Delete Room"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full py-16 text-center text-gray-400 bg-slate-900/40 rounded-2xl border border-dashed border-white/10 w-full">
              No rooms found matching the current filters.
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

const styles = {
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    flex: 1
  },
  input: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.15)",
    background: "#0f172a",
    color: "#fff",
    fontSize: "14px",
    outline: "none"
  }
};