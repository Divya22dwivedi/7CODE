import React from "react";

export default function RoomSelector({
  rooms,
  selectedRoom,
  onRoomChange,
}) {
  return (
    <div className="mb-6 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-5">
      <label className="block text-sm font-bold text-purple-300 mb-2">
        Select Arena Room
      </label>

      <select
        value={selectedRoom}
        onChange={(e) =>
          onRoomChange(e.target.value)
        }
        className="w-full max-w-xl bg-slate-900 border border-white/20 rounded-lg px-4 py-3 text-white outline-none focus:border-purple-500"
      >
        <option value="">
          -- Select Room --
        </option>

        {rooms.map((room) => (
          <option
            key={room._id}
            value={room._id}
          >
            {room.name} • Level{" "}
            {room.levelRequired}
          </option>
        ))}
      </select>

      {selectedRoom && (
        <div className="mt-3 text-sm text-gray-400">
          Managing:{" "}
          <span className="text-white font-semibold">
            {
              rooms.find(
                (room) =>
                  room._id ===
                  selectedRoom
              )?.name
            }
          </span>
        </div>
      )}
    </div>
  );
}