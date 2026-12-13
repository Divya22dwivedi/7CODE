import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect,useMemo } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, ChevronDown, X } from "lucide-react";
import { useGame } from "../../context/GameContext";
import useGuildStore from "../../zustandstore/useGuildStore";
import useGameStore from "../../zustandstore/useGameStore";

const visitorTabs = ["Recommended", "Search", "Create"];
const memberTabs = ["Info", "Members", "Trophies", "Search"];
const AVAILABLE_TAGS = ["Active", "Casual", "Trading", "Helpful", "Chatty", "Farmers", "Pros"];

export default function Guild() {
  const { closeOverlay, user, setUser } = useGame();
  const { myGuild, fetchMyGuild,isInitialized, loading } = useGuildStore();

const isMember = useMemo(() => {
  // If the store is currently null but the user context still has a guildId,
  // we stay in member mode to prevent the tab swap.
  return !!(myGuild?._id || user?.guildId);
}, [myGuild?._id, user?.guildId]);

const showLoading = !isInitialized && loading && !isMember;

  const activeTabs = isMember ? memberTabs : visitorTabs;
  const [active, setActive] = useState(0);

// Reset tab to 0 only when the membership status actually changes
// Change this in Guild.jsx
useEffect(() => {
  // Only reset to 0 if we are definitely NOT a member anymore
  if (isInitialized && !isMember) {
    setActive(0);
  }
}, [isMember, isInitialized]);

useEffect(() => {
  // We call it directly. 
  // The store's internal "if (isInitialized || loading) return;" 
  // acts as the ultimate gatekeeper.
  fetchMyGuild();
}, [fetchMyGuild]);

useEffect(() => {
  // If Zustand found a guild, but our Game Context doesn't know about it yet:
  if (myGuild?._id && user && user.guildId !== myGuild._id) {
    setUser(prev => ({ ...prev, guildId: myGuild._id }));
  }
}, [myGuild, user?.guildId]);

if (showLoading) {
    return (
      <motion.div style={styles.wrapper}>
        <div style={styles.loadingContainer}>
          <motion.div 
            animate={{ y: [0, -20, 0] }}
            transition={{ repeat: Infinity, duration: 0.6 }}
            style={{ fontSize: 60 }}
          >
            🐥
          </motion.div>
          <div style={styles.loadingText}>Loading Neighborhood...</div>
          <div style={styles.loadingBarBg}>
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              style={styles.loadingBarFill} 
            />
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ duration: 0.35, ease: "easeInOut" }}
      style={styles.wrapper}
    >
      <div style={styles.topBar}>
        <button style={styles.backBtn} onClick={closeOverlay}><ArrowLeft size={24} /></button>
        <div style={styles.woodPanel}>GUILDS</div>
        <button style={styles.closeBtn} onClick={closeOverlay}><X size={20} color="white" strokeWidth={3} /></button>
      </div>

      <div style={styles.tabBar}>
        {activeTabs.map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActive(i)}
            style={{
              ...styles.tab,
              backgroundColor: active === i ? "#ffffff" : "#ffcc00",
              boxShadow: active === i ? "none" : "inset 0 -2px 0 rgba(0,0,0,0.1)",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div style={styles.contentBody}>
 <AnimatePresence mode="wait">
        {/* CRITICAL CHANGE: Only render content once initialized */}
        {isInitialized ? (
          <motion.div
            key={isMember ? "member-view" : "visitor-view"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {isMember ? (
              <>
                {active === 0 && <InfoView guild={myGuild} setUser={setUser} user={user} />}
                {active === 1 && <MembersView guild={myGuild} />}
                {active === 2 && <TrophyView />}
                {active === 3 && <SearchView guild={myGuild} user={user} setUser={setUser}/>}
              </>
            ) : (
              <>
                {active === 0 && <RecommendedView user={user} setUser={setUser} guild={myGuild} />}
                {active === 1 && <SearchView user={user} setUser={setUser} guild={myGuild} />}
                {active === 2 && <CreateView setActive={setActive} user={user} setUser={setUser} />}
              </>
            )}
          </motion.div>
        ) : (
          /* Show a mini spinner or empty space while initializing */
          <div style={styles.loadingText}>Synchronizing...</div>
        )}
      </AnimatePresence>
</div>
    </motion.div>
  );
}

/* ---------------- CREATE VIEW (YOUR ORIGINAL VERSION) ---------------- */
function CreateView({ setActive }) {
  const { createGuild } = useGuildStore();
const { setUser } = useGame();
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    emblem: "🐥",
    description: "",
    extraInfo: "",
    language: "ENGLISH",
    joinType: "ANYONE CAN JOIN",
    minLevel: 10,
    tags: []
  });

  const joinTypes = ["ANYONE CAN JOIN", "REQUEST TO JOIN", "INVITE ONLY"];

const handleCreate = async () => {
    try {
        const response = await createGuild(formData);
        console.log("Success Response:", response);

        // Check if response has what we expect
        if (response?.guild && response?.remainingCoins !== undefined) {
            setUser(prev => ({ 
                ...prev, 
                guildId: response.guild._id, 
                coins: response.remainingCoins 
            }));
        }
    } catch (err) { 
        // LOOK AT YOUR CONSOLE HERE:
        console.error("Frontend Error Detail:", err); 
        
        // This alerts the message sent by your backend catch block
        alert(err.response?.data?.message || "Error creating guild"); 
    }
};
  const toggleTag = (tag) => {
    setFormData(prev => {
      if (prev.tags.includes(tag)) return { ...prev, tags: prev.tags.filter(t => t !== tag) };
      if (prev.tags.length < 5) return { ...prev, tags: [...prev.tags, tag] };
      return prev;
    });
  };

  return (
    <div style={styles.createScroll}>
      <div style={styles.sectionRow}>
        <label style={styles.createLabel}>Guild name:</label>
        <input style={styles.createInput} type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
      </div>

      <div style={styles.sectionRow}>
        <label style={styles.createLabel}>Emblem:</label>
        <div style={styles.emblemPreview}>{formData.emblem}</div>
        <button style={styles.orangeBtn}>CHANGE</button>
      </div>

      <div style={styles.textAreaContainer}>
        <div style={styles.textLabelStack}>
          <span style={styles.createLabel}>Description:</span>
          <span style={styles.subHint}>Seen only on the Guild's info page and in recommendations</span>
        </div>
        <textarea style={styles.textArea} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
      </div>

      <div style={styles.textAreaContainer}>
        <div style={styles.textLabelStack}>
          <span style={styles.createLabel}>Extra info:</span>
          <span style={styles.subHint}>Seen only on the Guild's info page</span>
        </div>
        <textarea style={styles.textArea} value={formData.extraInfo} onChange={e => setFormData({...formData, extraInfo: e.target.value})} />
      </div>

      <div style={styles.settingsList}>
        <SettingItem label="Preferred chat language:" value={formData.language} isButton />
        <SettingItem 
            label="Neighborhood type:" 
            value={formData.joinType} 
            hasArrows 
            onNext={() => {
                const i = joinTypes.indexOf(formData.joinType);
                setFormData({...formData, joinType: joinTypes[(i+1)%3]});
            }}
        />
        <SettingItem 
            label="Minimum level to join:" 
            value={formData.minLevel} 
            hasArrows 
            onNext={() => setFormData({...formData, minLevel: formData.minLevel + 1})}
            onPrev={() => setFormData({...formData, minLevel: Math.max(1, formData.minLevel - 1)})}
        />
      </div>

      <div style={styles.tagSection}>
        <div style={styles.tagHeader}>
          <div style={styles.textLabelStack}>
            <span style={styles.createLabel}>Guild Tags:</span>
            <span style={styles.subHint}>{formData.tags.length} of 5 tags selected</span>
          </div>
          <button style={styles.orangeBtn} onClick={() => setShowTagPicker(!showTagPicker)}>EDIT TAGS</button>
        </div>
        
        {showTagPicker && (
            <div style={styles.tagPickerBox}>
                {AVAILABLE_TAGS.map(t => (
                    <button key={t} onClick={() => toggleTag(t)} style={{...styles.tagChoice, background: formData.tags.includes(t) ? '#f9b416' : '#fff'}}>{t}</button>
                ))}
            </div>
        )}

        <div style={styles.tagGrid}>
          {[...Array(5)].map((_, i) => (
              <div key={i} style={styles.tagSlot}>{formData.tags[i] && <span style={styles.tagText}>{formData.tags[i]}</span>}</div>
          ))}
        </div>
      </div>

      <div style={styles.createFooter}>
        <button style={styles.finalCreateBtn} onClick={handleCreate}>
          <span style={{ color: '#5d3a1a', marginRight: 10 }}>500 🪙</span> CREATE
        </button>
      </div>
    </div>
  );
}

/* ---------------- INFO VIEW ---------------- */
function InfoView({ guild, setUser, user }) {
  const [isEditing, setIsEditing] = useState(false);
  const { leaveGuild, updateGuild } = useGuildStore();
  const [showTagPicker, setShowTagPicker] = useState(false);

  // Local state to manage edits before saving
  const [editData, setEditData] = useState({ ...guild });
const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'success'
  const handleLeave = async () => {
    try {
      await leaveGuild();
      setUser(prev => ({ ...prev, guildId: null }));
    } catch (err) { alert("Error leaving"); }
  };

const handleSave = async () => {
    setSaveStatus('saving');
    try {
      await updateGuild(guild._id, editData);
      setSaveStatus('success');
      
      // Wait 1 second so the user sees the "Success" state before closing
      setTimeout(() => {
        setIsEditing(false);
        setSaveStatus('idle');
      }, 1000);
    } catch (err) { 
      setSaveStatus('idle');
      alert(err.response?.data?.message || "Error updating"); 
    }
};

  if (!guild && !isEditing ) return <div style={styles.loadingText}>Loading...</div>;
if (!user || !guild) {
    return <div style={styles.searchHint}>Returning to Arena Gate...</div>;
  }
  // --- EDIT VIEW MODE ---
// Inside your InfoView component

const toggleTag = (tag) => {
  setEditData(prev => {
    if (prev.tags.includes(tag)) return { ...prev, tags: prev.tags.filter(t => t !== tag) };
    if (prev.tags.length < 5) return { ...prev, tags: [...prev.tags, tag] };
    return prev;
  });
};

if (isEditing) {
  return (
    <div style={styles.createScroll}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
        <button style={styles.backWoodBtn} onClick={() => setIsEditing(false)}>◀</button>
        <h2 style={{ color: '#5d3a1a', margin: 0 }}>Edit Neighborhood</h2>
      </div>

      {/* Guild Name - READ ONLY */}
      <div style={styles.sectionRow}>
        <label style={styles.createLabel}>Neighborhood name:</label>
        <input 
          style={{...styles.createInput, backgroundColor: '#eee', color: '#888', cursor: 'not-allowed'}} 
          value={editData.name} 
          readOnly 
        />
      </div>

      {/* Emblem Section */}
      <div style={styles.sectionRow}>
        <label style={styles.createLabel}>Emblem:</label>
        <div style={styles.emblemPreview}>{editData.emblem}</div>
        <button style={styles.orangeBtn}>CHANGE</button>
      </div>

      {/* Description */}
      <div style={styles.textAreaContainer}>
        <div style={styles.textLabelStack}>
          <span style={styles.createLabel}>Description:</span>
          <span style={styles.subHint}>Seen only on the info page</span>
        </div>
        <textarea 
          style={styles.textArea} 
          value={editData.description} 
          onChange={e => setEditData({...editData, description: e.target.value})} 
        />
      </div>

      {/* Extra Info Section (RESTORED) */}
      <div style={styles.textAreaContainer}>
        <div style={styles.textLabelStack}>
          <span style={styles.createLabel}>Extra info:</span>
          <span style={styles.subHint}>Seen only on the Neighborhood's info page</span>
        </div>
        <textarea 
          style={styles.textArea} 
          value={editData.extraInfo} 
          onChange={e => setEditData({...editData, extraInfo: e.target.value})} 
        />
      </div>

      {/* Settings List */}
      <div style={styles.settingsList}>
        <SettingItem label="Preferred chat language:" value={editData.language} isButton />
        
        <SettingItem 
          label="Neighborhood type:" 
          value={editData.joinType} 
          hasArrows 
          onNext={() => {
            const types = ["ANYONE CAN JOIN", "REQUEST TO JOIN", "INVITE ONLY"];
            const i = types.indexOf(editData.joinType);
            setEditData({...editData, joinType: types[(i + 1) % 3]});
          }}
          // PREV ARROW (FIXED: Left arrow will now work)
          onPrev={() => {
            const types = ["ANYONE CAN JOIN", "REQUEST TO JOIN", "INVITE ONLY"];
            const i = types.indexOf(editData.joinType);
            setEditData({...editData, joinType: types[(i - 1 + 3) % 3]});
          }}
        />

        <SettingItem 
          label="Minimum level to join:" 
          value={editData.minLevel} 
          hasArrows 
          onNext={() => setEditData({...editData, minLevel: editData.minLevel + 1})}
          onPrev={() => setEditData({...editData, minLevel: Math.max(1, editData.minLevel - 1)})}
        />
      </div>

      {/* Tag Section - EXACT SAME AS CREATE VIEW */}
      <div style={styles.tagSection}>
        <div style={styles.tagHeader}>
          <div style={styles.textLabelStack}>
            <span style={styles.createLabel}>Neighborhood Tags:</span>
            <span style={styles.subHint}>{editData.tags.length} of 5 tags selected</span>
          </div>
          <button style={styles.orangeBtn} onClick={() => setShowTagPicker(!showTagPicker)}>
            {showTagPicker ? "DONE" : "EDIT TAGS"}
          </button>
        </div>
        
        {showTagPicker && (
          <div style={styles.tagPickerBox}>
            {AVAILABLE_TAGS.map(t => (
              <button 
                key={`choice-${t}`} 
                onClick={() => toggleTag(t)} 
                style={{...styles.tagChoice, background: editData.tags.includes(t) ? '#f9b416' : '#fff'}}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        <div style={styles.tagGrid}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={styles.tagSlot}>
              {editData.tags[i] && <span style={styles.tagText}>{editData.tags[i]}</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Save Footer */}
      <div style={styles.createFooter}>
        <button 
          style={{
            ...styles.finalCreateBtn, 
            filter: saveStatus === 'saving' ? 'grayscale(0.5)' : 'none'
          }} 
          onClick={handleSave}
          disabled={saveStatus === 'saving'}
        >
          {saveStatus === 'saving' ? 'SAVING...' : 
           saveStatus === 'success' ? '✓ UPDATED!' : 'SAVE CHANGES'}
        </button>
      </div>
    </div>
  );
}


  // --- NORMAL INFO VIEW MODE ---
  return (
    <div style={styles.infoWrapper}>
      <div style={styles.mainSplit}>
        <div style={styles.leftColumn}>
          <div style={styles.headerRow}>
            <div style={styles.emblemBox}>{guild.emblem}</div>
            <div style={styles.titleArea}>
              <h2 style={styles.guildNameText}>{guild.name}</h2>
              <span style={styles.tagId}>Tag: #G2PGL99P</span>
              <p style={styles.descText}>{guild.description || "gjh"}</p>
            </div>
          </div>
          <div style={styles.extraInfoSection}>
            <span style={styles.sectionLabel}>Extra info:</span>
            <div style={styles.extraInfoContent}>{guild.extraInfo || "gjh"}</div>
          </div>
          <div style={styles.tagsSection}>
            <span style={styles.sectionLabel}>Neighborhood Tags:</span>
            <div style={styles.tagGrid}>
              {[...Array(5)].map((_, i) => (
                <div key={`tag-slot-${i}`} style={styles.tagSlot}>{guild.tags?.[i] ? guild.tags[i].toUpperCase() : ""}</div>
              ))}
            </div>
          </div>
        </div>
        <div style={styles.rightColumn}>
          <div style={styles.paperTable}>
            <TableRow label="Members" value={`${guild.memberCount}/${guild.maxMembers}`} />
            <TableRow label="Type" value={guild.joinType} isSmall />
            <TableRow label="Required level" value={guild.minLevel} />
            <TableRow label="Language" value={guild.language} />
            <TableRow label="Derby league" value="Rookie League" />
            <div style={styles.trophyRow}>
              <Trophy icon="🏆" count={0} color="#FFD700" />
              <Trophy icon="🏆" count={0} color="#C0C0C0" />
              <Trophy icon="🏆" count={0} color="#CD7F32" />
            </div>
          </div>
        </div>
      </div>
      <div style={styles.infoFooter}>

{guild?.creator?._id === user?._id && (
  <button 
    style={styles.editBtn} 
    onClick={() => setIsEditing(true)}
  >
    Edit
  </button>
)}       
 <button style={styles.leaveBtn} onClick={handleLeave}>Leave</button>
      </div>
    </div>
  );
}

// Small helper components for the table
const TableRow = ({ label, value, isSmall }) => (
  <div style={styles.tableRow}>
    <span style={styles.tableLabel}>{label}</span>
    <span style={isSmall ? styles.tableValueSmall : styles.tableValue}>{value}</span>
  </div>
);

const Trophy = ({ icon, count, color }) => (
  <div style={styles.trophyItem}>
    <span style={{ fontSize: 20, filter: `drop-shadow(0 2px 2px rgba(0,0,0,0.3))` }}>{icon}</span>
    <span style={styles.trophyCount}>{count}</span>
  </div>
);

/* ---------------- HELPERS (YOUR ORIGINAL VERSIONS) ---------------- */
function SettingItem({ label, value, hasArrows, isButton, onNext, onPrev }) {
    return (
      <div style={styles.settingItem}>
        <span style={styles.settingLabel}>{label}</span>
        <div style={styles.settingControl}>
          {hasArrows && <ChevronLeft onClick={onPrev} color="#f9b416" size={28} style={{ cursor: 'pointer' }} />}
          <div style={isButton ? styles.valueBtn : styles.valueText}>{value}</div>
          {hasArrows && <ChevronRight onClick={onNext} color="#f9b416" size={28} style={{ cursor: 'pointer' }} />}
        </div>
      </div>
    );
}

function SettingItemMini({ label, value, hasArrows, isBtn }) {
  return (
    <div style={styles.miniSettingRow}>
      <span style={styles.miniLabel}>{label}</span>
      <div style={styles.miniControl}>
        {hasArrows && <div style={styles.miniNavBtn}>«</div>}
        <div style={isBtn ? styles.miniValueBtn : styles.miniValueText}>{value}</div>
        {hasArrows && <div style={styles.miniNavBtn}>»</div>}
      </div>
    </div>
  );
}

// ... MembersView, TrophyView, RecommendedView, SearchView and Styles remain identical to your previous code.

/* ---------------- MEMBERS VIEW (NEW) ---------------- */
function MembersView({ guild }) {
  const { fetchMyGuild, loading } = useGuildStore();

  useEffect(() => {
    // Check if we have members but they are unpopulated (strings)
    const hasRawIds = guild?.members && typeof guild.members[0] === 'string';
    
    if (hasRawIds && !loading) {
      console.log("Found raw IDs, forcing refresh...");
      fetchMyGuild(true); // 🔥 Pass 'true' to bypass the gatekeeper
    }
  }, [guild?.members, loading, fetchMyGuild]);

  // Guard: Show loading if members are missing or are still strings
  if (!guild?.members || typeof guild.members[0] === 'string') {
    return (
      <div style={{ padding: 20, textAlign: 'center', color: '#a67c52' }}>
        Summoning Gladiators...
      </div>
    );
  }

  return (
    <div style={styles.memberListScroll}>
      {guild.members.map((m, index) => {
        const memberId = m._id || m.id || index;
        const creatorId = guild.creator?._id || guild.creator;
        const isLeader = String(creatorId) === String(memberId);
        const displayLevel = m.level || m.stats?.level || 1;

        return (
          <div key={memberId} style={styles.memberRow}>
            <div style={styles.levelStar}>
               <span style={styles.levelNumber}>{displayLevel}</span>
            </div>
            <div style={{ flex: 1, marginLeft: 10 }}>
              <span style={{ fontWeight: 'bold' }}>{m.username || "Gladiator"}</span>
              {isLeader && <div style={{ fontSize: 10, color: '#a67c52', fontWeight: 'bold' }}>👑 Leader</div>}
            </div>
            <div style={{ fontSize: 20 }}>🐎</div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- TROPHIES VIEW (NEW) ---------------- */
function TrophyView() {
  const leagues = ["Champions", "Expert", "Professional", "Novice", "Rookie"];
  return (
    <div>
      <h3 style={{ textAlign: 'center' }}>TROPHY ROOM</h3>
      {leagues.map(l => (
        <div key={l} style={styles.statRow}>
          <span>{l} League</span>
          <span>0 🏆 0 🥈 0 🥉</span>
        </div>
      ))}
    </div>
  );
}

/* ---------------- RECOMMENDED VIEW (PRESERVED) ---------------- */

function RecommendedView({ guild, user, setUser }) {
  const { recommended, fetchRecommended, joinGuild, myGuild } = useGuildStore();
  
  // 🔥 Secondary Safety: Get level from Zustand if context is slow
  const zustandLevel = useGameStore((state) => state.level);
  const effectiveLevel = user?.level || zustandLevel || 1;

  useEffect(() => {
    // 1. THE GUARD CLAUSE
    // Use optional chaining to prevent "null" errors
    if (user?.guildId || myGuild?._id || guild?._id) {
      console.log("Skipping recommended fetch: User is already a member.");
      return; 
    }

    fetchRecommended();
  }, [user?.guildId, myGuild?._id, guild?._id, fetchRecommended]);

const handleJoin = async (guildId) => {
  try {
    const result = await joinGuild(guildId);
    console.log("Join Success:", result);
    
    // Update context
    setUser(prev => ({ ...prev, guildId: guildId }));
    
    // Optional: Add a success message instead of just an alert
    // alert("Welcome to the Arena!"); 
    
  } catch (err) {
    // ONLY show the failure alert if an actual error occurred
    console.error("JOIN ERROR:", err);
    alert(err.response?.data?.message || "Failed to join Arena");
  }
};

  return (
    <div style={styles.recommendedGrid}>
      <div style={styles.infoPanel}>
        <h4 style={styles.panelTitle}>7CodeArena</h4>
        <div style={{ fontSize: 60, margin: "10px 0" }}>⚔️</div>
        <p style={styles.panelText}>CHAT, TRADE AND COMPETE WITH OTHERS!</p>
        <p style={{ ...styles.panelText, color: '#a67c52', marginTop: 20 }}>
          Find your $7^2$ Squad!
        </p>
      </div>

      <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {recommended.length > 0 ? recommended.map((g) => {
          // Brand Logic: 49 members max & Level validation
          const isFull = g.memberCount >= (g.maxMembers || 49);
          const levelTooLow = effectiveLevel < g.minLevel;
          const cannotJoin = isFull || levelTooLow;

          return (
            <div key={g._id} style={{
              ...styles.guildCard,
              border: cannotJoin ? '1px solid #ddd' : '1px solid #a8e6cf'
            }}>
              <h3 style={styles.guildName}>{g.name}</h3>
              <div style={styles.emblemLarge}>{g.emblem}</div>
              <p style={{ fontSize: 11, fontWeight: 'bold', margin: '5px 0' }}>{g.description}</p>
              
              <div style={styles.guildStats}>
                <div style={styles.statRow}>
                  <span>Members</span> 
                  <span style={{ color: isFull ? 'red' : 'inherit' }}>
                    {g.memberCount}/49
                  </span>
                </div>
                <div style={styles.statRow}>
                  <span>Min Level</span> 
                  <span style={{ color: levelTooLow ? 'red' : 'inherit' }}>
                    {g.minLevel}
                  </span>
                </div>
                <div style={styles.statRow}><span>Type</span> <span>{g.joinType}</span></div>
                <div style={styles.statRow}><span>Language</span> <span>{g.language}</span></div>
              </div>

              <button 
                disabled={cannotJoin}
                style={{
                  ...styles.greenJoinBtn,
                  backgroundColor: cannotJoin ? '#ccc' : '#5cb85c',
                  cursor: cannotJoin ? 'not-allowed' : 'pointer',
                  filter: cannotJoin ? 'grayscale(1)' : 'none'
                }} 
                onClick={() => handleJoin(g._id)}
              >
                {isFull ? "FULL" : levelTooLow ? "LVL REQ" : "JOIN"}
              </button>
            </div>
          );
        }) : <div style={styles.searchHint}>Searching for active arenas...</div>}
      </div>
    </div>
  );
}

/* ---------------- SEARCH VIEW (PRESERVED) ---------------- */
// 1. Accept user and setUser as props
function SearchView({ user, setUser }) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [query, setQuery] = useState("");
  
  // 2. Pull fetchMyGuild from the store to refresh data after joining
  const { searchResults, searchGuilds, joinGuild, fetchMyGuild } = useGuildStore();

  // 3. Robust Join Handler (Matches RecommendedView)
  const handleJoin = async (guildId) => {
    try {
      const result = await joinGuild(guildId);
      console.log("Join Success:", result);
      
      // 🔥 Fetch fresh, populated data immediately so MembersView works without refresh
      await fetchMyGuild();
      
      // Update context to trigger tab switch
      if (typeof setUser === 'function') {
        setUser(prev => ({ ...prev, guildId: guildId }));
      }
    } catch (err) {
      console.error("JOIN ERROR:", err);
      alert(err.response?.data?.message || "Failed to join Arena");
    }
  };

  return (
    <div style={styles.searchContainer}>
      <div style={styles.searchWoodBox}>
        <div style={styles.searchRow}>
          <div style={styles.iconGroup}>
            <div style={styles.greenAvatar} />
            <div style={styles.whiteAvatar} />
          </div>
          <div style={styles.brownCircleDot} />
          <input 
            style={styles.searchInput} 
            type="text" 
            placeholder="Search Arena..."
            value={query} 
            onChange={(e) => setQuery(e.target.value)} 
          />
          <button style={styles.searchOrangeBtn} onClick={() => searchGuilds({ search: query })}>
            SEARCH
          </button>
        </div>

        {/* Advanced Filters */}
        <AnimatePresence>
          {showAdvanced && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
              <div style={styles.advancedMenu}>
                <SettingItemMini label="Neighborhood type" value="ANY" hasArrows />
                <SettingItemMini label="Chat language" value="ENGLISH" isBtn />
                <SettingItemMini label="Min Level" value="ANY" hasArrows />
                <div style={styles.tagSearchRow}>
                  <div style={{display:'flex', flexDirection:'column'}}>
                    <span style={styles.miniLabel}>Tags</span>
                    <span style={styles.microHint}>0 of 5 selected</span>
                  </div>
                  <button style={styles.miniEditBtn}>EDIT TAGS</button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div style={styles.advancedBar}>
          {!showAdvanced && <span style={styles.advancedText}>Select advanced options to filter</span>}
          <button style={{...styles.advancedToggleBtn, marginTop: showAdvanced ? 10 : 0}} onClick={() => setShowAdvanced(!showAdvanced)}>
            <div style={{...styles.miniArrow, transform: showAdvanced ? 'rotate(180deg)' : 'rotate(0deg)' }}>
              <ChevronDown size={14} color="white" />
            </div>
            ADVANCED OPTIONS
          </button>
        </div>
      </div>

      <div style={{flex: 1, overflowY: 'auto', marginTop: 10, paddingRight: 5}}>
          {searchResults.length > 0 ? searchResults.map(g => {
            const isFull = g.memberCount >= 49;
            const levelTooLow = user?.level < g.minLevel;
            const cannotJoin = isFull || levelTooLow;

            return (
              <div key={g._id} style={{
                ...styles.statRow, 
                background: 'white', 
                padding: "10px 15px", 
                borderRadius: 12, 
                marginBottom: 8,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                border: cannotJoin ? '1px solid #ddd' : '1px solid #a8e6cf'
              }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontWeight: 'bold', color: '#5d3a1a' }}>{g.emblem} {g.name}</span>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <span style={{ fontSize: 11, color: isFull ? '#e74c3c' : '#888' }}>
                      👤 {g.memberCount}/49
                    </span>
                    <span style={{ fontSize: 11, color: levelTooLow ? '#e74c3c' : '#888' }}>
                      ⭐ Req. Lvl: {g.minLevel}
                    </span>
                  </div>
                </div>

                <button 
                  disabled={cannotJoin}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 20,
                    fontWeight: 'bold',
                    border: 'none',
                    fontSize: 12,
                    backgroundColor: cannotJoin ? '#d3d3d3' : '#f9b416',
                    color: cannotJoin ? '#888' : '#5d3a1a',
                    cursor: cannotJoin ? 'not-allowed' : 'pointer',
                    boxShadow: cannotJoin ? 'none' : '0 3px 0 #c48c12'
                  }}
                  // 4. Use the new handleJoin logic
                  onClick={() => handleJoin(g._id)}
                >
                  {isFull ? "FULL" : levelTooLow ? "LVL REQ" : "JOIN"}
                </button>
              </div>
            );
          }) : !showAdvanced && <p style={styles.searchHint}>Search by Neighborhood name or tags</p>}
      </div>
    </div>
  );
}

/* ---------------- HELPERS & STYLES (PRESERVED & EXTENDED) ---------------- */



const styles = {
  backWoodBtn: {
    background: 'linear-gradient(#93c246, #689f38)', // Green gradient like the arrow in Hay Day
    border: '3px solid white',
    borderRadius: '12px',
    width: 45,
    height: 40,
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    boxShadow: '0 4px 0 #3e5e22',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  
  
  infoWrapper: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    padding: '10px 20px',
  },
  mainSplit: {
    display: 'flex',
    gap: '20px',
    flex: 1,
  },
  leftColumn: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  headerRow: { display: 'flex', gap: '15px', alignItems: 'flex-start' },
  emblemBox: {
    width: 60, height: 60,
    background: 'linear-gradient(#4facfe, #00f2fe)',
    borderRadius: '12px', border: '3px solid white',
    display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: 30,
    boxShadow: '0 4px 6px rgba(0,0,0,0.2)'
  },
  guildNameText: { margin: 0, color: '#4a2c0a', fontSize: 22, fontWeight: '900' },
  tagId: { color: '#3498db', fontSize: 12, fontWeight: 'bold' },
  descText: { margin: '5px 0', color: '#5d3a1a', fontWeight: 'bold' },
  
  extraInfoSection: { width: '100%' },
  sectionLabel: { color: '#5d3a1a', fontSize: 14, fontWeight: 'bold', marginBottom: 5, display: 'block' },
  extraInfoContent: {
    background: '#ffecb3', // Warm yellow-tan
    padding: '15px',
    borderRadius: '8px',
    minHeight: '60px',
    color: '#5d3a1a',
    fontWeight: 'bold',
    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)'
  },

  tagGrid: { display: 'flex', gap: '8px' },
  tagSlot: {
    flex: 1, height: 40,
    background: '#fff9c4',
    border: '2px solid #fbc02d',
    borderRadius: '6px',
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    fontSize: 11, fontWeight: 'bold', color: '#4a2c0a'
  },

  /* RIGHT TABLE CARD */
  rightColumn: { width: '320px' },
  paperTable: {
    background: '#fdf3e7', // Paper color
    padding: '10px',
    borderRadius: '4px',
    border: '1px solid #d7ccc8',
    boxShadow: '2px 2px 0px rgba(0,0,0,0.1)'
  },
  tableRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '6px 0',
    borderBottom: '1.5px solid #efe3d5'
  },
  tableLabel: { color: '#8d6e63', fontSize: 13, fontWeight: 'bold' },
  tableValue: { color: '#4a2c0a', fontSize: 13, fontWeight: '900' },
  tableValueSmall: { color: '#4a2c0a', fontSize: 11, fontWeight: '900', textAlign: 'right' },

  trophyRow: { display: 'flex', justifyContent: 'space-around', marginTop: 10, background: '#e0d1c1', padding: '5px', borderRadius: '4px' },
  trophyItem: { display: 'flex', alignItems: 'center', gap: 5 },
  trophyCount: { fontWeight: '900', color: '#4a2c0a' },

  /* FOOTER */
  infoFooter: { display: 'flex', justifyContent: 'space-between', marginTop: 'auto', paddingBottom: 10 },
  editBtn: { 
    background: 'linear-gradient(#ffd54f, #ffb300)', 
    padding: '10px 40px', borderRadius: '20px', border: '3px solid white', 
    fontWeight: 'bold', color: '#4a2c0a', boxShadow: '0 4px 0 #c66900' 
  },
  leaveBtn: { 
    background: 'linear-gradient(#ff5252, #d32f2f)', 
    padding: '10px 40px', borderRadius: '20px', border: '3px solid white', 
    fontWeight: 'bold', color: 'white', boxShadow: '0 4px 0 #8e0000' 
  },
  loadingContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#ffdb4d',
    borderRadius: 12
  },

  loadingBarBg: {
    width: '60%',
    height: 12,
    background: '#a67c52',
    borderRadius: 10,
    marginTop: 15,
    border: '3px solid #5d3a1a',
    overflow: 'hidden',
    position: 'relative'
  },
  loadingBarFill: {
    height: '100%',
    background: 'linear-gradient(#7bed9f, #2ed573)',
    borderRadius: 5
  },
  wrapper: { position: "absolute", inset: 0, background: "#ffdb4d", borderRadius: 16, zIndex: 1000, display: "flex", flexDirection: "column", border: "6px solid #f9b416", color: "#5d3a1a", overflow: 'hidden' },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px" },
  backBtn: { background: "transparent", border: "none", color: "#5d3a1a", cursor: "pointer" },
  woodPanel: { background: "#a67c52", color: "#fff", padding: "6px 20px", borderRadius: 8, fontWeight: "bold", borderBottom: "3px solid #5d3a1a", textShadow: "1px 1px #000" },
  closeBtn: { background: "#ff4d4d", border: "2px solid white", borderRadius: "50%", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: '0 2px 4px rgba(0,0,0,0.2)' },
  tabBar: { display: "flex", gap: 4, padding: "0 10px" },
  tab: { flex: 1, padding: "10px 0", border: "none", borderRadius: "10px 10px 0 0", fontWeight: "bold", fontSize: 13, color: "#5d3a1a", cursor: "pointer" },
  contentBody: { flex: 1, backgroundColor: "#fffbe6", margin: "0 10px 10px 10px", borderRadius: 12, border: "3px solid #f9b416", padding: 12, overflowY: "auto" },

  /* INFO VIEW STYLES */
  infoContainer: { display: 'flex', flexDirection: 'column', gap: 10 },
  infoHeader: { display: 'flex', gap: 10, alignItems: 'center' },
  emblemLargeBordered: { width: 60, height: 60, background: '#a020f0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, border: '3px solid white' },
  nameSection: { flex: 1 },
  statsPaper: { background: '#d7b38c', padding: 8, borderRadius: 8, fontSize: 10, fontWeight: 'bold' },
  statLineMini: { display: 'flex', justifyContent: 'space-between', gap: 10 },
  extraInfoBox: { background: '#fdf3b8', padding: 8, borderRadius: 8, border: '1px solid #f9b416' },
  infoTextDisplay: { fontSize: 12, fontWeight: 'bold' },
  tagDisplayRow: { display: 'flex', gap: 5, flexWrap: 'wrap' },
  footerActions: { display: 'flex', justifyContent: 'space-between', marginTop: 10 },
  leaveBtnRed: { background: 'linear-gradient(#ff6b6b, #ee5253)', color: 'white', border: '2px solid white', borderRadius: 20, padding: '5px 20px', fontWeight: 'bold' },
  editTextArea: { width: '100%', fontSize: 12, borderRadius: 5, border: '1px solid #f9b416', background: '#fff' },
  modalOverlay: { position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 },
  confirmBox: { background: 'white', padding: 20, borderRadius: 15, textAlign: 'center', border: '4px solid #f9b416' },
emblemContainer: { display: 'flex', justifyContent: 'center', alignItems: 'center' },
  guildTitleText: { margin: 0, fontSize: 20, color: '#5d3a1a', textTransform: 'uppercase', fontWeight: '900' },
  descriptionText: { fontSize: 13, color: '#7a5430', fontStyle: 'italic', lineHeight: '1.2' },
  
  statsPaperCard: { 
    background: '#fdf3b8', 
    padding: '10px', 
    borderRadius: '4px', 
    border: '1px solid #d4c48a', 
    minWidth: '100px',
    boxShadow: '2px 2px 0 rgba(0,0,0,0.05)'
  },
  statLabel: { color: '#a67c52', fontSize: 10, fontWeight: 'bold' },
  statValue: { color: '#5d3a1a', fontSize: 11, fontWeight: '900' },
  statValueSmall: { color: '#5d3a1a', fontSize: 9, fontWeight: 'bold' },

  miniLabelBold: { fontSize: 11, fontWeight: '900', color: '#a67c52', display: 'block', marginBottom: 4 },
  tagPill: { background: '#fff', border: '1px solid #f9b416', color: '#f39c12', padding: '3px 10px', borderRadius: 15, fontSize: 10, fontWeight: '900' },
  
  greenActionBtn: { background: 'linear-gradient(#7bed9f, #2ed573)', color: 'white', border: '2px solid white', borderRadius: 20, padding: '8px 25px', fontWeight: 'bold', boxShadow: '0 3px 0 #26ae60' },
  orangeEditBtn: { background: 'linear-gradient(#f9d423, #f39c12)', color: 'white', border: '2px solid white', borderRadius: 20, padding: '8px 25px', fontWeight: 'bold', boxShadow: '0 3px 0 #b38600' },
  grayBtn: { background: '#ccc', color: '#666', border: '2px solid white', borderRadius: 20, padding: '8px 25px', fontWeight: 'bold' },
  loadingText: { textAlign: 'center', padding: 50, fontWeight: 'bold', color: '#a67c52' },

  /* MEMBER VIEW STYLES */
  memberListScroll: { display: 'flex', flexDirection: 'column', gap: 5 },
  memberRow: { display: 'flex', alignItems: 'center', background: '#fdf3b8', padding: 8, borderRadius: 8, border: '1px solid #f9b416' },
  levelStar: { width: 30, height: 30, background: '#3498db', clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  levelNumber: { color: 'white', fontSize: 10, fontWeight: 'bold' },

  /* PRESERVED SEARCH STYLES */
  searchContainer: { display: 'flex', flexDirection: 'column', height: '100%' },
  searchWoodBox: { background: '#d7b38c', padding: '12px', borderRadius: 10, border: '2px solid #a67c52', boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.2)' },
  searchRow: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 },
  iconGroup: { display: 'flex', position: 'relative', width: 30, height: 25 },
  greenAvatar: { width: 15, height: 15, background: '#8ec444', borderRadius: 4, border: '1px solid #5d3a1a' },
  whiteAvatar: { width: 15, height: 15, background: '#fff', borderRadius: 4, border: '1px solid #5d3a1a', position: 'absolute', right: 0, bottom: 0 },
  brownCircleDot: { width: 18, height: 18, background: '#5d3a1a', borderRadius: '50%', border: '2px solid #a67c52' },
  searchInput: { flex: 1, height: 32, border: 'none', borderRadius: 4, padding: '0 8px' },
  searchOrangeBtn: { background: 'linear-gradient(#f9d423, #ff4e50)', color: 'white', border: 'none', borderRadius: 20, padding: '6px 15px', fontWeight: 'bold', textShadow: '1px 1px black' },
  advancedMenu: { display: 'flex', flexDirection: 'column', gap: 2, marginTop: 5 },
  miniSettingRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.05)', padding: '4px 8px', borderRadius: 4 },
  miniLabel: { fontSize: 11, fontWeight: 'bold', color: '#5d3a1a' },
  miniControl: { display: 'flex', alignItems: 'center', gap: 8, width: '60%', justifyContent: 'center' },
  miniNavBtn: { color: '#f9b416', fontWeight: '900', fontSize: 18, cursor: 'pointer' },
  miniValueText: { fontSize: 11, fontWeight: 'bold', color: '#5d3a1a', textAlign: 'center', flex: 1 },
  miniValueBtn: { background: 'linear-gradient(#ffcc00, #f9b416)', padding: '4px 30px', borderRadius: 15, fontSize: 10, fontWeight: 'bold', boxShadow: '0 2px 0 #b38600' },
  tagSearchRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 8px' },
  microHint: { fontSize: 9, color: '#5d3a1a' },
  miniEditBtn: { background: 'linear-gradient(#ffcc00, #f9b416)', border: 'none', borderRadius: 15, padding: '5px 20px', fontSize: 10, fontWeight: 'bold' },
  advancedBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  advancedText: { fontSize: 9, color: '#5d3a1a', width: '60%', fontWeight: 'bold' },
  advancedToggleBtn: { background: 'white', border: '1px solid #ccc', borderRadius: 20, padding: '4px 12px', fontSize: 10, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 5, color: '#5d3a1a' },
  miniArrow: { background: '#f39c12', borderRadius: 4, width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  searchHint: { textAlign: 'center', marginTop: 60, fontWeight: 'bold', color: '#a67c52', opacity: 0.8 },

  /* PRESERVED RECOMMENDED STYLES */
  recommendedGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  infoPanel: { textAlign: "center", borderRight: "2px solid #f9b416", paddingRight: 10 },
  panelTitle: { margin: 0, fontSize: 18, fontWeight: '900' },
  panelText: { fontSize: 12, fontWeight: "bold" },
  guildCard: { border: "3px solid #6495ed", borderRadius: 15, padding: 10, textAlign: "center", background: 'white' },
  guildName: { fontSize: 16, margin: 0, fontWeight: 'bold' },
  emblemLarge: { fontSize: 40, margin: '10px auto', background: '#f9b416', borderRadius: '50%', width: 60, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  guildStats: { fontSize: 12, margin: "10px 0", textAlign: "left" },
  statRow: { display: "flex", justifyContent: "space-between", borderBottom: '1px solid #eee', padding: '2px 0' },
  greenJoinBtn: { width: "100%", background: 'linear-gradient(#7bed9f, #2ed573)', border: "none", color: "#fff", padding: "10px", borderRadius: 25, fontWeight: "bold", fontSize: 16, textShadow: '1px 1px black', boxShadow: "0 4px 0 #26ae60" },

  /* PRESERVED CREATE STYLES */
 createScroll: { display: 'flex', flexDirection: 'column', gap: 15 },
  sectionRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  createLabel: { fontWeight: 'bold', fontSize: 14 },
  createInput: { width: '60%', height: 35, border: '1px solid #ccc', borderRadius: 8, padding: '0 10px' },
  emblemPreview: { width: 50, height: 50, background: '#a020f0', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, border: '2px solid #5d3a1a' },
  orangeBtn: { background: 'linear-gradient(#f9d423, #f39c12)', border: 'none', borderRadius: 8, padding: '6px 12px', fontWeight: 'bold', color: '#5d3a1a' },
  textAreaContainer: { display: 'flex', justifyContent: 'space-between', gap: 10 },
  textLabelStack: { flex: 1, display: 'flex', flexDirection: 'column' },
  subHint: { fontSize: 10, color: '#a67c52', fontWeight: 'bold' },
  textArea: { width: '60%', height: 60, border: '1px solid #ccc', borderRadius: 8, padding: 10, resize: 'none' },
  settingsList: { display: 'flex', flexDirection: 'column', gap: 4 },
  settingItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  settingLabel: { fontWeight: 'bold', fontSize: 13 },
  settingControl: { display: 'flex', alignItems: 'center', gap: 10, width: '60%', justifyContent: 'center' },
  valueText: { fontWeight: 'bold', fontSize: 14, flex: 1, textAlign: 'center' },
  valueBtn: { background: 'linear-gradient(#f9d423, #f39c12)', padding: '8px 20px', borderRadius: 20, fontWeight: 'bold', boxShadow: '0 3px 0 #b38600', minWidth: 120, textAlign: 'center' },
  tagPickerBox: { display: 'flex', flexWrap: 'wrap', gap: 5, padding: 10, background: '#fdf3b8', borderRadius: 8, marginBottom: 10, border: '1px dashed #f9b416' },
  tagChoice: { border: '1px solid #f9b416', borderRadius: 15, padding: '4px 10px', fontSize: 12, fontWeight: 'bold', cursor: 'pointer' },
  tagSection: { marginTop: 10 },
  tagHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  tagText: { fontSize: 10, fontWeight: 'bold', color: '#5d3a1a' },
  createFooter: { display: 'flex', justifyContent: 'center', marginTop: 10, paddingBottom: 20 },
  finalCreateBtn: { background: 'linear-gradient(#f9d423, #f39c12)', color: '#5d3a1a', border: 'none', borderRadius: 30, padding: '12px 60px', fontWeight: 'bold', fontSize: 20, boxShadow: '0 5px 0 #b38600', display: 'flex', alignItems: 'center' }
};
