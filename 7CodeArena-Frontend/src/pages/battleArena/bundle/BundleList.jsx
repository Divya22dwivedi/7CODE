import React from "react";

import {
  PlusCircle,
  Filter,
  Layers,
} from "lucide-react";

import BundleCard from "./BundleCard";

export default function BundleList({
  filteredBundles,
  loading,
  statusFilter,
  setStatusFilter,
  resetForm,
  handleEdit,
  deleteBundle,
}) {
  return (
    <div className="mt-10">
      {/* HEADER */}

      <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Layers size={22} />

            Room Bundles
          </h2>

          <p className="text-gray-400 text-sm mt-1">
            {filteredBundles.length}{" "}
            bundles in this room
          </p>
        </div>

        <div className="flex gap-3">
          {/* FILTER */}

          <div className="flex items-center gap-2">
            <Filter
              size={16}
              className="text-gray-400"
            />

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value
                )
              }
              className="bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-sm"
            >
              <option value="all">
                All Status
              </option>

              <option value="active">
                Active
              </option>

              <option value="inactive">
                Inactive
              </option>
            </select>
          </div>

          {/* NEW */}

          <button
            onClick={resetForm}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 font-semibold"
          >
            <PlusCircle
              size={17}
            />

            New Bundle
          </button>
        </div>
      </div>

      {/* CONTENT */}

      {loading ? (
        <div className="py-16 text-center text-gray-400">
          Loading bundles...
        </div>
      ) : filteredBundles.length ===
        0 ? (
        <div className="py-16 text-center bg-white/5 rounded-xl border border-dashed border-white/10">
          <Layers
            size={45}
            className="mx-auto text-gray-600 mb-3"
          />

          <p className="text-gray-400">
            No bundles created for
            this room.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredBundles.map(
            (bundle) => (
              <BundleCard
                key={bundle._id}
                bundle={bundle}
                onEdit={handleEdit}
                onDelete={deleteBundle}
              />
            )
          )}
        </div>
      )}
    </div>
  );
}