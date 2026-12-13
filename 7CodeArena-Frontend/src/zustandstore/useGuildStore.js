
import { create } from "zustand";
import axiosClient from "../utils/axiosClient";

const useGuildStore = create((set, get) => ({
  // ============================================================
  // STATE
  // ============================================================

  myGuild: null,

  recommended: [],

  searchResults: [],

  // Loading states
  loading: false,
  isLoadingMyGuild: false,
  isLoadingRecommended: false,
  isSearchingGuilds: false,
  isCreatingGuild: false,
  isJoiningGuild: false,
  isLeavingGuild: false,
  isUpdatingGuild: false,

  // Initialization states
  isInitialized: false,
  recommendedInitialized: false,

  // ============================================================
  // FETCH MY GUILD
  // ============================================================

  fetchMyGuild: async (force = false) => {
    const {
      isInitialized,
      isLoadingMyGuild,
    } = get();

    // ----------------------------------------------------------
    // GUARD
    // Don't make duplicate requests
    // ----------------------------------------------------------

    if (!force && (isInitialized || isLoadingMyGuild)) {
      return;
    }

    set({
      isLoadingMyGuild: true,
      loading: true,
    });

    try {
      const res = await axiosClient.get("/guild/getmyguild");

      // Backend may return:
      // guild object
      // null
      // undefined

      const guild = res.data || null;

      set({
        myGuild: guild,
        isLoadingMyGuild: false,
        loading: false,
        isInitialized: true,

        // If user has a guild, recommended guilds
        // are no longer needed.
        ...(guild
          ? {
              recommended: [],
              recommendedInitialized: true,
            }
          : {}),
      });

      return guild;
    } catch (err) {
      console.error("fetchMyGuild error:", err);

      // If API returns 404 because user has no guild,
      // we still consider initialization complete.

      set({
        myGuild: null,
        isLoadingMyGuild: false,
        loading: false,
        isInitialized: true,
      });

      // Re-throw only if you want the component
      // to handle actual errors.
      //
      // If 404 means "no guild", you can keep this
      // without throwing.
      return null;
    }
  },

  // ============================================================
  // FETCH RECOMMENDED GUILDS
  // ============================================================

  fetchRecommended: async (force = false) => {
    const {
      myGuild,
      recommendedInitialized,
      isLoadingRecommended,
    } = get();

    // ----------------------------------------------------------
    // GUARD 1
    // Already fetching
    // ----------------------------------------------------------

    if (isLoadingRecommended) {
      return;
    }

    // ----------------------------------------------------------
    // GUARD 2
    // User already belongs to a guild
    // ----------------------------------------------------------

    if (!force && myGuild) {
      return;
    }

    // ----------------------------------------------------------
    // GUARD 3
    // Already fetched once
    //
    // IMPORTANT:
    // This works even when backend returned []
    // ----------------------------------------------------------

    if (!force && recommendedInitialized) {
      return;
    }

    set({
      isLoadingRecommended: true,
    });

    try {
      const res = await axiosClient.get("/guild/getallguild");

      const guilds = Array.isArray(res.data)
        ? res.data
        : [];

      set({
        recommended: guilds,
        isLoadingRecommended: false,
        recommendedInitialized: true,
      });

      return guilds;
    } catch (err) {
      console.error("fetchRecommended error:", err);

      set({
        recommended: [],
        isLoadingRecommended: false,
        recommendedInitialized: true,
      });

      throw err;
    }
  },

  // ============================================================
  // SEARCH GUILDS
  // ============================================================

  searchGuilds: async (params = {}) => {
    set({
      isSearchingGuilds: true,
      loading: true,
    });

    try {
      const res = await axiosClient.get(
        "/guild/getallguild",
        {
          params,
        }
      );

      const guilds = Array.isArray(res.data)
        ? res.data
        : [];

      set({
        searchResults: guilds,
        isSearchingGuilds: false,
        loading: false,
      });

      return guilds;
    } catch (err) {
      console.error("searchGuilds error:", err);

      set({
        searchResults: [],
        isSearchingGuilds: false,
        loading: false,
      });

      throw err;
    }
  },

  // ============================================================
  // CREATE GUILD
  // ============================================================

  createGuild: async (formData) => {
    set({
      isCreatingGuild: true,
      loading: true,
    });

    try {
      const res = await axiosClient.post(
        "/guild/create",
        formData
      );

      const guild = res.data?.guild;

      if (guild) {
        set({
          myGuild: guild,

          // User now has a guild
          isInitialized: true,

          // Recommended guilds are no longer relevant
          recommended: [],
          recommendedInitialized: true,

          // Clear previous searches
          searchResults: [],

          isCreatingGuild: false,
          loading: false,
        });
      } else {
        set({
          isCreatingGuild: false,
          loading: false,
        });
      }

      return res.data;
    } catch (err) {
      console.error("createGuild error:", err);

      set({
        isCreatingGuild: false,
        loading: false,
      });

      // Important:
      // Component's catch() will receive this error.
      throw err;
    }
  },

  // ============================================================
  // JOIN GUILD
  // ============================================================

  joinGuild: async (guildId) => {
    if (!guildId) {
      throw new Error("Guild ID is required");
    }

    set({
      isJoiningGuild: true,
      loading: true,
    });

    try {
      const res = await axiosClient.post(
        `/guild/join/${guildId}`
      );

      const guild = res.data?.guild;

      if (guild) {
        set({
          myGuild: guild,

          // User now has a guild
          isInitialized: true,

          // Recommended guilds no longer needed
          recommended: [],
          recommendedInitialized: true,

          // Clear search results
          searchResults: [],

          isJoiningGuild: false,
          loading: false,
        });
      } else {
        set({
          isJoiningGuild: false,
          loading: false,
        });
      }

      return res.data;
    } catch (err) {
      console.error("joinGuild error:", err);

      set({
        isJoiningGuild: false,
        loading: false,
      });

      throw err;
    }
  },

  // ============================================================
  // LEAVE GUILD
  // ============================================================

  leaveGuild: async () => {
    set({
      isLeavingGuild: true,
      loading: true,
    });

    try {
      const res = await axiosClient.post(
        "/guild/leave"
      );

      set({
        // User no longer belongs to a guild
        myGuild: null,

        // Clear old search results
        searchResults: [],

        // ------------------------------------------------------
        // IMPORTANT
        //
        // Allow fetchMyGuild() to check the server again.
        // ------------------------------------------------------

        isInitialized: true,

        // ------------------------------------------------------
        // Recommended guilds need to be fetched again.
        // ------------------------------------------------------

        recommended: [],
        recommendedInitialized: false,

        isLeavingGuild: false,
        loading: false,
      });

      return res.data;
    } catch (err) {
      console.error("leaveGuild error:", err);

      set({
        isLeavingGuild: false,
        loading: false,
      });

      throw err;
    }
  },

  // ============================================================
  // UPDATE GUILD
  // ============================================================

  updateGuild: async (guildId, updateData) => {
    if (!guildId) {
      throw new Error("Guild ID is required");
    }

    set({
      isUpdatingGuild: true,
      loading: true,
    });

    try {
      const res = await axiosClient.put(
        `/guild/update/${guildId}`,
        updateData
      );

      // --------------------------------------------------------
      // Backend returns guild object directly:
      //
      // {
      //   _id: "...",
      //   name: "...",
      //   ...
      // }
      //
      // NOT:
      //
      // {
      //   guild: {...}
      // }
      // --------------------------------------------------------

      const guild = res.data;

      set({
        myGuild: guild,

        isUpdatingGuild: false,
        loading: false,
      });

      return guild;
    } catch (err) {
      console.error("updateGuild error:", err);

      set({
        isUpdatingGuild: false,
        loading: false,
      });

      throw err;
    }
  },

  // ============================================================
  // RESET GUILD STORE
  // ============================================================

  resetGuildStore: () => {
    set({
      myGuild: null,

      recommended: [],

      searchResults: [],

      loading: false,

      isLoadingMyGuild: false,
      isLoadingRecommended: false,
      isSearchingGuilds: false,
      isCreatingGuild: false,
      isJoiningGuild: false,
      isLeavingGuild: false,
      isUpdatingGuild: false,

      isInitialized: false,
      recommendedInitialized: false,
    });
  },
}));

export default useGuildStore;
