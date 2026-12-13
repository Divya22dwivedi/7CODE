import React, { useState, useEffect } from "react";
import axiosClient from "../../utils/axiosClient";
import { useNavigate } from "react-router";

import Header from "../../components/learningGround/Header";
import Footer from "../../components/learningGround/Footer";

import {
  PlusCircle,
  Trash2,
  Edit3,
  Save,
  Filter,
  Layers,
  ShoppingBag,
  Tag,
  Coins,
  Package
} from "lucide-react";

const INITIAL_FORM_STATE = {
  category: "coin",
  tag: "",
  price: {
    amount: 99.99,
    currency: "INR"
  },
  baseAmount: "100K",
  bonusAmount: "20%",
  totalAmount: "120K",
  quantity: 1,
  subType: "coin",
  imageUrl: "",
  isFree: false,
  isActive: true,
  bundleContents: {
    coins: 0,
    eventTickets: 0,
    vouchers: {
      spark: 0,
      ignition: 0,
      wildfire: 0,
      supernova: 0
    },
    powerUps: {
      doubleXp: 0,
      shield: 0,
      timeExtension: 0,
      hintBooster: 0
    }
  }
};

export default function AdminShopManager() {
  const [shopItems, setShopItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [categoryFilter, setCategoryFilter] = useState("coin");
  const [statusFilter, setStatusFilter] = useState("all");
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);

  const navigate = useNavigate();

  // --- FETCH SHOP ITEMS ---
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get(`/shop/catalog/${categoryFilter}`);
      setShopItems(res.data.data || res.data.items || []);
    } catch (err) {
      console.error("Fetch shop error:", err);
      setShopItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [categoryFilter]);

  // --- HANDLERS ---
  const handleEditClick = (item) => {
    setEditingId(item._id);
    setFormData({
      category: item.category || "coin",
      tag: item.tag || "",
      price: {
        amount: item.price?.amount ?? 0,
        currency: item.price?.currency || "INR"
      },
      baseAmount: item.baseAmount || "0",
      bonusAmount: item.bonusAmount || "0",
      totalAmount: item.totalAmount || "0",
      quantity: item.quantity ?? 0,
      subType: item.subType || "none",
      imageUrl: item.imageUrl || "",
      isFree: item.isFree ?? false,
      isActive: item.isActive !== undefined ? item.isActive : true,
      bundleContents: {
        coins: item.bundleContents?.coins ?? 0,
        eventTickets: item.bundleContents?.eventTickets ?? 0,
        vouchers: {
          spark: item.bundleContents?.vouchers?.spark ?? 0,
          ignition: item.bundleContents?.vouchers?.ignition ?? 0,
          wildfire: item.bundleContents?.vouchers?.wildfire ?? 0,
          supernova: item.bundleContents?.vouchers?.supernova ?? 0
        },
        powerUps: {
          doubleXp: item.bundleContents?.powerUps?.doubleXp ?? 0,
          shield: item.bundleContents?.powerUps?.shield ?? 0,
          timeExtension: item.bundleContents?.powerUps?.timeExtension ?? 0,
          hintBooster: item.bundleContents?.powerUps?.hintBooster ?? 0
        }
      }
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData(INITIAL_FORM_STATE);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      category: formData.category,
      tag: formData.tag || "",
      price: {
        amount: Number(formData.price.amount),
        currency: formData.price.currency
      },
      baseAmount: formData.baseAmount,
      bonusAmount: formData.bonusAmount,
      totalAmount: formData.totalAmount,
      quantity: Number(formData.quantity),
      subType: formData.subType,
      imageUrl: formData.imageUrl || "",
      isFree: formData.isFree,
      isActive: formData.isActive,
      bundleContents: {
        coins: Number(formData.bundleContents.coins),
        eventTickets: Number(formData.bundleContents.eventTickets),
        vouchers: {
          spark: Number(formData.bundleContents.vouchers.spark),
          ignition: Number(formData.bundleContents.vouchers.ignition),
          wildfire: Number(formData.bundleContents.vouchers.wildfire),
          supernova: Number(formData.bundleContents.vouchers.supernova)
        },
        powerUps: {
          doubleXp: Number(formData.bundleContents.powerUps.doubleXp),
          shield: Number(formData.bundleContents.powerUps.shield),
          timeExtension: Number(formData.bundleContents.powerUps.timeExtension),
          hintBooster: Number(formData.bundleContents.powerUps.hintBooster)
        }
      }
    };

    try {
      if (editingId) {
        await axiosClient.put(`/shop/update/${editingId}`, payload);
      } else {
        await axiosClient.post(`/shop/create`, payload);
      }
      fetchData();
      cancelEdit();
      alert("Shop Item Saved Successfully!");
    } catch (err) {
      alert("Action failed: " + (err.response?.data?.message || err.message));
    }
  };

  const deleteShopItem = async (id) => {
    if (!window.confirm("Delete this shop item permanently?")) return;
    try {
      await axiosClient.delete(`/shop/delete/${id}`);
      fetchData();
    } catch (err) {
      alert("Delete failed: " + (err.response?.data?.message || err.message));
    }
  };

  // Filtered items list
  const filteredItems = shopItems.filter((item) => {
    if (statusFilter === "active") return item.isActive === true;
    if (statusFilter === "inactive") return item.isActive === false;
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-white font-sans">
      <Header />

      <main className="flex-1 bg-gradient-to-br from-slate-950 via-slate-900 to-purple-950 p-6 lg:p-10">
        <h1 className="text-3xl font-extrabold mb-8 flex items-center gap-3 text-purple-400">
          {editingId ? <Edit3 className="text-blue-400" /> : <PlusCircle className="text-emerald-400" />}
          {editingId ? "Edit Shop Item" : "Shop Inventory Creator & Manager"}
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
                <Layers size={18} /> Basic Details & Category
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div style={styles.inputGroup}>
                  <label>Category *</label>
                  <select
                    style={styles.input}
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                  >
                    <option value="coin">Coin Shop</option>
                    <option value="voucher">Voucher Shop</option>
                    <option value="eventTicket">Event Ticket Shop</option>
                    <option value="powerUp">Power-Up Shop</option>
                    <option value="bundle">Bundle Shop</option>
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label>Badge Tag</label>
                  <select
                    style={styles.input}
                    value={formData.tag}
                    onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                  >
                    <option value="">None</option>
                    <option value="BEST DEAL">BEST DEAL</option>
                    <option value="POPULAR">POPULAR</option>
                    <option value="LIMITED">LIMITED</option>
                    <option value="SPECIAL">SPECIAL</option>
                    <option value="FREE">FREE</option>
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label>Sub-Type / Item Key</label>
                  <select
                    style={styles.input}
                    value={formData.subType}
                    onChange={(e) => setFormData({ ...formData, subType: e.target.value })}
                  >
                    <option value="none">None</option>
                    <optgroup label="Vouchers">
                      <option value="spark">Spark</option>
                      <option value="ignition">Ignition</option>
                      <option value="wildfire">Wildfire</option>
                      <option value="supernova">Supernova</option>
                    </optgroup>
                    <optgroup label="Power-Ups">
                      <option value="doubleXp">Double XP</option>
                      <option value="shield">Shield</option>
                      <option value="timeExtension">Time Extension</option>
                      <option value="hintBooster">Hint Booster</option>
                    </optgroup>
                    <optgroup label="Others">
                      <option value="eventTicket">Event Ticket</option>
                      <option value="coin">Coin</option>
                    </optgroup>
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label>Quantity</label>
                  <input
                    style={styles.input}
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div style={styles.inputGroup}>
                  <label>Price Amount *</label>
                  <input
                    style={styles.input}
                    type="number"
                    step="0.01"
                    value={formData.price.amount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price: { ...formData.price, amount: e.target.value }
                      })
                    }
                    required
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Currency Type *</label>
                  <select
                    style={styles.input}
                    value={formData.price.currency}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price: { ...formData.price, currency: e.target.value }
                      })
                    }
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="coins">Coins (🪙)</option>
                    <option value="gems">Gems (💎)</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer mt-2">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 accent-purple-600 rounded"
                  />
                  <span className="text-sm font-medium">Item Is Active & Visible</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer mt-2">
                  <input
                    type="checkbox"
                    checked={formData.isFree}
                    onChange={(e) => setFormData({ ...formData, isFree: e.target.checked })}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span className="text-sm font-medium">Is Free Claimable</span>
                </label>
              </div>
            </div>

            {/* 2. AMOUNTS & DISPLAY VALUES */}
            <div className="border-b border-white/10 pb-4">
              <h2 className="text-lg font-semibold text-purple-300 flex items-center gap-2 mb-4">
                <Coins size={18} /> Display Values (Coins / Packs)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div style={styles.inputGroup}>
                  <label>Base Amount</label>
                  <input
                    style={styles.input}
                    value={formData.baseAmount}
                    onChange={(e) => setFormData({ ...formData, baseAmount: e.target.value })}
                    placeholder="e.g. 1.10M or 100"
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Bonus Amount</label>
                  <input
                    style={styles.input}
                    value={formData.bonusAmount}
                    onChange={(e) => setFormData({ ...formData, bonusAmount: e.target.value })}
                    placeholder="e.g. 80%"
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label>Total Amount</label>
                  <input
                    style={styles.input}
                    value={formData.totalAmount}
                    onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                    placeholder="e.g. 2.00M"
                  />
                </div>
              </div>

              <div className="mt-4" style={styles.inputGroup}>
                <label>Image Asset URL / Path</label>
                <input
                  style={styles.input}
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="/blueVoucher2.webp"
                />
              </div>
            </div>

            {/* 3. BUNDLE CONTENTS (If category is bundle) */}
            {formData.category === "bundle" && (
              <div>
                <h2 className="text-lg font-semibold text-purple-300 flex items-center gap-2 mb-4">
                  <Package size={18} /> Bundle Package Contents
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div style={styles.inputGroup}>
                    <label>Bundle Coins</label>
                    <input
                      style={styles.input}
                      type="number"
                      value={formData.bundleContents.coins}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          bundleContents: { ...formData.bundleContents, coins: e.target.value }
                        })
                      }
                    />
                  </div>
                  <div style={styles.inputGroup}>
                    <label>Event Tickets</label>
                    <input
                      style={styles.input}
                      type="number"
                      value={formData.bundleContents.eventTickets}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          bundleContents: { ...formData.bundleContents, eventTickets: e.target.value }
                        })
                      }
                    />
                  </div>
                </div>

                <h3 className="text-sm font-bold text-gray-400 mt-4 mb-2 uppercase tracking-wider">Vouchers Inside Bundle</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {["spark", "ignition", "wildfire", "supernova"].map((v) => (
                    <div key={v} style={styles.inputGroup}>
                      <label className="capitalize">{v} Voucher</label>
                      <input
                        style={styles.input}
                        type="number"
                        value={formData.bundleContents.vouchers[v]}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            bundleContents: {
                              ...formData.bundleContents,
                              vouchers: { ...formData.bundleContents.vouchers, [v]: e.target.value }
                            }
                          })
                        }
                      />
                    </div>
                  ))}
                </div>

                <h3 className="text-sm font-bold text-gray-400 mt-4 mb-2 uppercase tracking-wider">Power-Ups Inside Bundle</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {["doubleXp", "shield", "timeExtension", "hintBooster"].map((p) => (
                    <div key={p} style={styles.inputGroup}>
                      <label className="capitalize">{p}</label>
                      <input
                        style={styles.input}
                        type="number"
                        value={formData.bundleContents.powerUps[p]}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            bundleContents: {
                              ...formData.bundleContents,
                              powerUps: { ...formData.bundleContents.powerUps, [p]: e.target.value }
                            }
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="flex gap-4 pt-4 border-t border-white/10">
              <button
                type="submit"
                className={`flex-1 py-3 px-6 rounded-lg font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                  editingId ? "bg-blue-600 hover:bg-blue-500" : "bg-emerald-600 hover:bg-emerald-500"
                }`}
              >
                {editingId ? <><Save size={18} /> Update Shop Item</> : <><PlusCircle size={18} /> Create Shop Item</>}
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

          {/* PREVIEW CARD */}
          <div className="w-full xl:w-[380px] flex flex-col items-center sticky top-6">
            <h3 className="text-lg font-semibold text-slate-300 mb-4">Live Item Preview</h3>
            
            <div className="relative group w-full bg-slate-900/80 border border-white/10 rounded-2xl p-6 flex flex-col items-center text-center shadow-xl">
              {formData.tag && (
                <div className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-black px-2.5 py-1 rounded">
                  {formData.tag}
                </div>
              )}
              {formData.isFree && (
                <div className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-black px-2.5 py-1 rounded">
                  FREE!
                </div>
              )}

              <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-4 mt-2">
                {formData.imageUrl ? (
                  <img src={formData.imageUrl} alt="preview" className="w-14 h-14 object-contain" />
                ) : (
                  <ShoppingBag size={32} className="text-purple-400" />
                )}
              </div>

              <div className="text-xl font-bold text-white capitalize mb-1">
                {formData.category} Pack ({formData.subType})
              </div>

              <div className="text-sm text-gray-400 mb-4">
                Total: <span className="text-amber-400 font-bold">{formData.totalAmount || formData.quantity}</span>
              </div>

              <div className="w-full bg-slate-800 py-3 rounded-xl font-black text-emerald-400 text-lg border border-white/10">
                {formData.price.currency === "INR" ? "₹" : "$"}
                {formData.price.amount}
              </div>
            </div>
          </div>
        </div>

        {/* FILTER BAR */}
        <div className="p-4 rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-md flex flex-wrap gap-6 items-center justify-between mb-8">
          <div className="flex items-center gap-2 font-semibold text-purple-300">
            <Filter size={18} />
            <span>Filter Catalog:</span>
            <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-white font-normal">
              Showing {filteredItems.length} of {shopItems.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Category</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-slate-800 text-white text-sm border border-white/20 rounded-md p-2 outline-none focus:border-purple-500 cursor-pointer"
              >
                <option value="coin">Coin Shop</option>
                <option value="voucher">Voucher Shop</option>
                <option value="eventTicket">Event Ticket Shop</option>
                <option value="powerUp">Power-Up Shop</option>
                <option value="bundle">Bundle Shop</option>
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

        {/* DATABASE LISTING GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <div
                key={item._id}
                className={`relative bg-slate-900/80 border border-white/10 rounded-2xl p-6 flex flex-col justify-between shadow-xl transition hover:border-purple-500/50 ${
                  !item.isActive ? "opacity-60 grayscale-[30%]" : ""
                }`}
              >
                {item.tag && (
                  <div className="absolute top-3 left-4 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded">
                    {item.tag}
                  </div>
                )}

                <div className="absolute top-3 right-4 flex gap-2">
                  <button
                    onClick={() => handleEditClick(item)}
                    className="p-2 bg-blue-600/90 hover:bg-blue-500 text-white rounded-lg shadow transition cursor-pointer"
                    title="Edit Item"
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    onClick={() => deleteShopItem(item._id)}
                    className="p-2 bg-red-600/90 hover:bg-red-500 text-white rounded-lg shadow transition cursor-pointer"
                    title="Delete Item"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="flex flex-col items-center text-center mt-6">
                  <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-3">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt="item" className="w-10 h-10 object-contain" />
                    ) : (
                      <ShoppingBag size={24} className="text-purple-400" />
                    )}
                  </div>
                  <div className="text-lg font-bold text-white capitalize">{item.category}</div>
                  <div className="text-xs text-purple-300 font-semibold mb-2">Sub-Type: {item.subType}</div>
                  <div className="text-sm text-gray-400 mb-4">
                    Total: <span className="text-amber-400 font-bold">{item.totalAmount || item.quantity}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs px-2.5 py-1 rounded font-bold bg-white/10 text-gray-300 uppercase">
                    {item.isActive ? "LIVE" : "HIDDEN"}
                  </span>
                  <span className="text-lg font-black text-emerald-400">
                    {item.price.currency === "INR" ? "₹" : "$"}
                    {item.price.amount}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-16 text-center text-gray-400 bg-slate-900/40 rounded-2xl border border-dashed border-white/10 w-full">
              No shop items found matching the current filters.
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