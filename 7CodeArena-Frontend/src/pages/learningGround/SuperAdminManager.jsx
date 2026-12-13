import React, { useEffect, useState } from "react";
import {
  Shield,
  Users,
  UserCog,
  Crown,
  Save,
  RefreshCw,
  ChevronDown,
  Search,
  AlertTriangle,
  CheckSquare,
  UserCheck
} from "lucide-react";

import axiosClient from "../../utils/axiosClient";

// Grouped permissions matching PERMISSIONS object
const PERMISSION_GROUPS = {
  "Room": ["room:create", "room:read", "room:update", "room:delete"],
  "Action": ["action:create", "action:read", "action:update", "action:delete"],
  "Achievement": ["achievement:create", "achievement:read", "achievement:update", "achievement:delete"],
  "Course": ["course:create", "course:read", "course:update", "course:delete"],
  "DSA Problem": ["problem:create", "problem:read", "problem:update", "problem:delete"],
  "MCQ": ["mcq:create", "mcq:read", "mcq:update", "mcq:delete"],
  "Job": ["job:create", "job:read", "job:update", "job:delete"],
  "Bundle": ["bundle:create", "bundle:read", "bundle:update", "bundle:delete"],
  "Admin Management": [
    "admin:create",
    "admin:read",
    "admin:update",
    "admin:delete",
    "admin:permission:update"
  ]
};

export default function SuperAdminManager() {
  const [dashboard, setDashboard] = useState({
    totalUsers: 0,
    totalAdmins: 0,
    totalSuperAdmins: 0,
  });

  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingUser, setSavingUser] = useState(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const [permissionDrafts, setPermissionDrafts] = useState({});
  const [roleDrafts, setRoleDrafts] = useState({});

  const fetchData = async () => {
    try {
      setLoading(true);

      const [dashboardRes, adminsRes] = await Promise.all([
        axiosClient.get("/superadmin/dashboard"),
        axiosClient.get("/superadmin/admins"),
      ]);

      setDashboard(
        dashboardRes.data?.data || {
          totalUsers: 0,
          totalAdmins: 0,
          totalSuperAdmins: 0,
        }
      );

      const list = adminsRes.data?.admins || [];
      setUsersList(list);

      const permissionState = {};
      const roleState = {};

      list.forEach((user) => {
        permissionState[user._id] = user.permissions || [];
        roleState[user._id] = user.role;
      });

      setPermissionDrafts(permissionState);
      setRoleDrafts(roleState);
    } catch (error) {
      console.error("Failed to load super admin data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateRole = async (userId) => {
    const role = roleDrafts[userId];
    const target = usersList.find((u) => u._id === userId);

    if (!target || target.role === role) return;

    const confirmed = window.confirm(
      `Change ${target.username}'s role from "${target.role}" to "${role}"?`
    );

    if (!confirmed) {
      setRoleDrafts((prev) => ({ ...prev, [userId]: target.role }));
      return;
    }

    try {
      setSavingUser(userId);
      await axiosClient.patch(`/superadmin/users/${userId}/role`, { role });
      await fetchData();
    } catch (error) {
      console.error("Failed to update role:", error);
      setRoleDrafts((prev) => ({ ...prev, [userId]: target.role }));
    } finally {
      setSavingUser(null);
    }
  };

  const updatePermissions = async (userId) => {
    const target = usersList.find((u) => u._id === userId);

    if (!target || target.role !== "admin") return;

    try {
      setSavingUser(userId);
      await axiosClient.patch(
        `/superadmin/admins/${userId}/permissions`,
        { permissions: permissionDrafts[userId] || [] }
      );
      await fetchData();
    } catch (error) {
      console.error("Failed to update permissions:", error);
    } finally {
      setSavingUser(null);
    }
  };

  const togglePermission = (userId, permission) => {
    setPermissionDrafts((prev) => {
      const current = prev[userId] || [];
      const updated = current.includes(permission)
        ? current.filter((p) => p !== permission)
        : [...current, permission];

      return { ...prev, [userId]: updated };
    });
  };

  const toggleAllCategoryPermissions = (userId, categoryPermissions) => {
    setPermissionDrafts((prev) => {
      const current = prev[userId] || [];
      const hasAll = categoryPermissions.every((p) => current.includes(p));

      let updated;
      if (hasAll) {
        updated = current.filter((p) => !categoryPermissions.includes(p));
      } else {
        updated = Array.from(new Set([...current, ...categoryPermissions]));
      }

      return { ...prev, [userId]: updated };
    });
  };

  const filteredUsers = usersList.filter((user) => {
    const query = search.toLowerCase();
    const matchesSearch =
      user.username?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user._id?.toLowerCase().includes(query);

    const matchesRole = roleFilter === "all" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role) => {
    if (role === "super_admin") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/20 px-3 py-1 text-xs font-bold text-purple-300 border border-purple-400/30">
          <Crown size={13} />
          Super Admin
        </span>
      );
    }
    if (role === "admin") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-bold text-blue-300 border border-blue-400/30">
          <Shield size={13} />
          Admin
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-500/20 px-3 py-1 text-xs font-bold text-zinc-300 border border-zinc-400/30">
        <UserCheck size={13} />
        User
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white p-6 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/20 border border-purple-400/30">
                <Crown className="text-purple-300" size={25} />
              </div>
              <div>
                <h1 className="text-3xl font-black">Super Admin Manager</h1>
                <p className="text-sm text-zinc-400">
                  Manage accounts, privileges, and granular permissions
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <StatCard
            icon={<Users size={22} />}
            title="Total Users"
            value={dashboard.totalUsers}
            description="Regular platform users"
          />
          <StatCard
            icon={<Shield size={22} />}
            title="Administrators"
            value={dashboard.totalAdmins}
            description="Users with admin access"
          />
          <StatCard
            icon={<Crown size={22} />}
            title="Super Administrators"
            value={dashboard.totalSuperAdmins}
            description="Highest privileges accounts"
          />
        </div>

        {/* CONTROLS (SEARCH & ROLE FILTER) */}
        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by username, email, or ID..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm outline-none placeholder:text-zinc-500 focus:border-purple-500/50"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-white/10 bg-zinc-900 px-4 py-3 text-sm outline-none focus:border-purple-500"
          >
            <option value="all">All Roles</option>
            <option value="user">Users Only</option>
            <option value="admin">Admins Only</option>
            <option value="super_admin">Super Admins Only</option>
          </select>
        </div>

        {/* ACCOUNTS LIST */}
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
          <div className="border-b border-white/10 px-5 py-4">
            <h2 className="font-bold text-lg">User & Admin Management</h2>
            <p className="text-xs text-zinc-500 mt-1">
              Promote users to admins and assign custom permission checkboxes
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <RefreshCw size={25} className="animate-spin text-purple-400" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="py-20 text-center text-zinc-500">
              No accounts match your criteria.
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {filteredUsers.map((user) => {
                const isSuperAdmin = user.role === "super_admin";
                const isAdmin = user.role === "admin";
                const isSaving = savingUser === user._id;
                const userPermissions = permissionDrafts[user._id] || [];

                return (
                  <div key={user._id} className="p-5 hover:bg-white/[0.01] transition">
                    
                    {/* USER INFO & ROLE SELECTOR */}
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 font-black">
                          {user.username?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold">{user.username}</h3>
                            {getRoleBadge(user.role)}
                          </div>
                          <p className="text-sm text-zinc-500">{user.email}</p>
                          <p className="text-[11px] text-zinc-600 mt-1">ID: {user._id}</p>
                        </div>
                      </div>

                      <div className="relative w-full lg:w-52">
                        <UserCog size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                        <select
                          value={roleDrafts[user._id] || user.role}
                          onChange={(e) => {
                            setRoleDrafts((prev) => ({
                              ...prev,
                              [user._id]: e.target.value,
                            }));
                          }}
                          onBlur={() => updateRole(user._id)}
                          disabled={isSaving}
                          className="w-full appearance-none rounded-lg border border-white/10 bg-zinc-900 py-2.5 pl-9 pr-8 text-sm outline-none focus:border-purple-500"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                        <ChevronDown size={15} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500" />
                      </div>
                    </div>

                    {/* SUPER ADMIN NOTICE */}
                    {isSuperAdmin && (
                      <div className="mt-5 flex items-start gap-3 rounded-xl border border-purple-400/20 bg-purple-500/5 p-4">
                        <Crown size={18} className="mt-0.5 shrink-0 text-purple-300" />
                        <div>
                          <p className="text-sm font-semibold text-purple-200">Super Admin Privileges</p>
                          <p className="text-xs text-zinc-500 mt-1">
                            Super Admins have full system access automatically. Granular permissions do not apply.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* PERMISSION CHECKBOX GRID (ADMINS ONLY) */}
                    {isAdmin && (
                      <div className="mt-6 rounded-xl border border-white/10 bg-black/40 p-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 border-b border-white/10 pb-3">
                          <div>
                            <h4 className="font-bold text-sm flex items-center gap-2">
                              <CheckSquare size={16} className="text-purple-400" />
                              Admin Permissions
                            </h4>
                            <p className="text-xs text-zinc-500 mt-0.5">
                              Toggle explicit access rights for this administrator
                            </p>
                          </div>

                          <button
                            onClick={() => updatePermissions(user._id)}
                            disabled={isSaving}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-bold hover:bg-purple-500 disabled:opacity-50 transition"
                          >
                            {isSaving ? (
                              <RefreshCw size={15} className="animate-spin" />
                            ) : (
                              <Save size={15} />
                            )}
                            Save Permissions ({userPermissions.length})
                          </button>
                        </div>

                        {/* CHECKBOX CATEGORIES */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {Object.entries(PERMISSION_GROUPS).map(([category, perms]) => {
                            const allChecked = perms.every((p) => userPermissions.includes(p));

                            return (
                              <div key={category} className="rounded-lg border border-white/5 bg-white/[0.02] p-3">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                                    {category}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => toggleAllCategoryPermissions(user._id, perms)}
                                    className="text-[10px] text-zinc-400 hover:text-white underline"
                                  >
                                    {allChecked ? "Deselect All" : "Select All"}
                                  </button>
                                </div>

                                <div className="space-y-1.5">
                                  {perms.map((perm) => {
                                    const isChecked = userPermissions.includes(perm);
                                    const actionName = perm.split(":")[1] || perm;

                                    return (
                                      <label
                                        key={perm}
                                        className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer hover:text-white select-none"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={isChecked}
                                          onChange={() => togglePermission(user._id, perm)}
                                          className="h-3.5 w-3.5 rounded border-zinc-700 bg-zinc-900 text-purple-600 focus:ring-purple-500"
                                        />
                                        <span className={isChecked ? "font-semibold text-purple-200" : "text-zinc-400"}>
                                          {actionName}
                                        </span>
                                      </label>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* NOTICE */}
        <div className="mt-6 flex gap-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
          <AlertTriangle size={19} className="mt-0.5 shrink-0 text-yellow-400" />
          <div>
            <p className="text-sm font-semibold text-yellow-300">Security Warning</p>
            <p className="mt-1 text-xs leading-5 text-zinc-500">
              Promoting a User to Admin or Super Admin allows elevated system operations. Ensure permissions are saved after selecting the checkboxes.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

function StatCard({ icon, title, value, description }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-zinc-500">{title}</p>
          <p className="mt-2 text-3xl font-black">{value}</p>
          <p className="mt-1 text-xs text-zinc-600">{description}</p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10 text-purple-300">
          {icon}
        </div>
      </div>
    </div>
  );
}