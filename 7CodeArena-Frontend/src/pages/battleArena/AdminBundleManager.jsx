import React from "react";

import {
  RefreshCw,
  Layers,
} from "lucide-react";

import Header from "../../components/learningGround/Header";
import Footer from "../../components/learningGround/Footer";

import useBundleManager from "./bundle/useBundleManager";

import RoomSelector from "./bundle/RoomSelector";
import BundleForm from "./bundle/BundleForm";
import QuestionBank from "./bundle/QuestionBank";
import BundleList from "./bundle/BundleList";

export default function AdminBundleManager() {
  const {
    // ========================================================
    // STATE
    // ========================================================

    rooms,
    loading,
    questionLoading,
    saving,

    editingId,
    selectedRoom,

    questionTypeFilter,
    searchTerm,
    stageFilter,
    statusFilter,

    formData,

    // ========================================================
    // DATA
    // ========================================================

    filteredQuestions,
    filteredBundles,
    calculatedPoints,

    // ========================================================
    // SETTERS
    // ========================================================

    setFormData,
    setQuestionTypeFilter,
    setSearchTerm,
    setStageFilter,
    setStatusFilter,

    // ========================================================
    // ACTIONS
    // ========================================================

    fetchRooms,
    fetchQuestions,
    fetchBundles,

    resetForm,
    handleRoomChange,

    isQuestionSelected,
    toggleQuestion,
    removeQuestion,
    moveQuestion,

    handleEdit,
    handleSubmit,
    deleteBundle,

    getQuestionDetails,
  } = useBundleManager();

  // ==========================================================
  // REFRESH
  // ==========================================================

  const handleRefresh = () => {
    fetchRooms();
    fetchQuestions();

    if (selectedRoom) {
      fetchBundles(selectedRoom);
    }
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white p-6">
        <div className="max-w-[1600px] mx-auto">
          {/* =================================================
              PAGE HEADER
          ================================================== */}

          <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-black flex items-center gap-3">
                <Layers
                  size={32}
                  className="text-purple-400"
                />

                Bundle Manager
              </h1>

              <p className="text-gray-400 mt-2">
                Create and manage room-wise
                question bundles.
              </p>
            </div>

            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10"
            >
              <RefreshCw size={17} />

              Refresh
            </button>
          </div>

          {/* =================================================
              ROOM SELECTOR
          ================================================== */}

          <RoomSelector
            rooms={rooms}
            selectedRoom={selectedRoom}
            onRoomChange={
              handleRoomChange
            }
          />

          {/* =================================================
              NO ROOM
          ================================================== */}

          {!selectedRoom ? (
            <div className="min-h-[400px] flex flex-col items-center justify-center bg-white/5 rounded-2xl border border-dashed border-white/10">
              <Layers
                size={60}
                className="text-purple-500 mb-5"
              />

              <h2 className="text-2xl font-bold">
                Select a Room
              </h2>

              <p className="text-gray-400 mt-2">
                Select an arena room above
                to manage its bundles.
              </p>
            </div>
          ) : (
            <>
              {/* =================================================
                  MAIN GRID
              ================================================== */}

              <div className="grid grid-cols-1 xl:grid-cols-[480px_1fr] gap-8">
                {/* ===============================================
                    FORM
                ================================================ */}

                <BundleForm
                  editingId={editingId}
                  formData={formData}
                  setFormData={
                    setFormData
                  }
                  saving={saving}
                  calculatedPoints={
                    calculatedPoints
                  }
                  resetForm={resetForm}
                  handleSubmit={
                    handleSubmit
                  }
                  removeQuestion={
                    removeQuestion
                  }
                  moveQuestion={
                    moveQuestion
                  }
                  getQuestionDetails={
                    getQuestionDetails
                  }
                />

                {/* ===============================================
                    QUESTION BANK
                ================================================ */}

                <QuestionBank
                  filteredQuestions={
                    filteredQuestions
                  }
                  questionLoading={
                    questionLoading
                  }
                  searchTerm={searchTerm}
                  setSearchTerm={
                    setSearchTerm
                  }
                  questionTypeFilter={
                    questionTypeFilter
                  }
                  setQuestionTypeFilter={
                    setQuestionTypeFilter
                  }
                  stageFilter={
                    stageFilter
                  }
                  setStageFilter={
                    setStageFilter
                  }
                  isQuestionSelected={
                    isQuestionSelected
                  }
                  toggleQuestion={
                    toggleQuestion
                  }
                />
              </div>

              {/* =================================================
                  EXISTING BUNDLES
              ================================================== */}

              <BundleList
                filteredBundles={
                  filteredBundles
                }
                loading={loading}
                statusFilter={
                  statusFilter
                }
                setStatusFilter={
                  setStatusFilter
                }
                resetForm={resetForm}
                handleEdit={handleEdit}
                deleteBundle={
                  deleteBundle
                }
              />
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}