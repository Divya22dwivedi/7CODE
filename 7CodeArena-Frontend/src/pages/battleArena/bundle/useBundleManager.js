import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import axiosClient from "../../../utils/axiosClient";

import {
  DEFAULT_FORM,
  ROOM_API,
  MCQ_API,
  PROBLEM_API,
} from "./bundleConstants";

import {
  normalizeArrayResponse,
  getQuestionId,
} from "./bundleHelpers";

// ============================================================
// HOOK
// ============================================================

export default function useBundleManager() {
  // ==========================================================
  // STATE
  // ==========================================================

  const [rooms, setRooms] = useState([]);
  const [bundles, setBundles] = useState([]);

  const [mcqs, setMcqs] = useState([]);
  const [problems, setProblems] = useState([]);

  const [loading, setLoading] = useState(false);
  const [questionLoading, setQuestionLoading] =
    useState(false);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState(null);

  const [selectedRoom, setSelectedRoom] = useState("");

  const [questionTypeFilter, setQuestionTypeFilter] =
    useState("all");

  const [searchTerm, setSearchTerm] = useState("");

  const [stageFilter, setStageFilter] =
    useState("all");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [formData, setFormData] =
    useState(DEFAULT_FORM);

  // ==========================================================
  // FETCH ROOMS
  // ==========================================================

  const fetchRooms = useCallback(async () => {
    try {
      const res = await axiosClient.get(ROOM_API);

      const roomData = normalizeArrayResponse(res);

      setRooms(roomData);
    } catch (error) {
      console.error("Room fetch error:", error);

      setRooms([]);
    }
  }, []);

  // ==========================================================
  // FETCH QUESTIONS
  // ==========================================================

  const fetchQuestions = useCallback(async () => {
    setQuestionLoading(true);

    try {
      const [mcqRes, problemRes] =
        await Promise.all([
          axiosClient.get(MCQ_API),
          axiosClient.get(PROBLEM_API),
        ]);

      setMcqs(
        normalizeArrayResponse(
          mcqRes,
          "mcq"
        )
      );

      setProblems(
        normalizeArrayResponse(
          problemRes,
          "problem"
        )
      );
    } catch (error) {
      console.error(
        "Question fetch error:",
        error
      );

      setMcqs([]);
      setProblems([]);
    } finally {
      setQuestionLoading(false);
    }
  }, []);

  // ==========================================================
  // FETCH BUNDLES
  // ==========================================================

  const fetchBundles = useCallback(
    async (roomId) => {
      if (!roomId) {
        setBundles([]);
        return;
      }

      setLoading(true);

      try {
        const res = await axiosClient.get(
          `/bundle/admin/room/${roomId}`
        );

        setBundles(
          res.data?.data || []
        );
      } catch (error) {
        console.error(
          "Bundle fetch error:",
          error
        );

        setBundles([]);

        alert(
          error.response?.data?.message ||
            "Failed to fetch bundles"
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    fetchRooms();
    fetchQuestions();
  }, [
    fetchRooms,
    fetchQuestions,
  ]);

  // ==========================================================
  // ROOM CHANGE
  // ==========================================================

  useEffect(() => {
    if (selectedRoom) {
      fetchBundles(selectedRoom);
    } else {
      setBundles([]);
    }
  }, [
    selectedRoom,
    fetchBundles,
  ]);

  // ==========================================================
  // QUESTION MERGE
  // ==========================================================

  const allQuestions = useMemo(() => {
    const mcqQuestions = mcqs.map(
      (question) => ({
        ...question,
        questionType: "MCQ",
        questionId: question._id,
      })
    );

    const dsaQuestions = problems.map(
      (question) => ({
        ...question,
        questionType: "DSA",
        questionId: question._id,
      })
    );

    return [
      ...mcqQuestions,
      ...dsaQuestions,
    ];
  }, [mcqs, problems]);

  // ==========================================================
  // FILTER QUESTIONS
  // ==========================================================

  const filteredQuestions = useMemo(() => {
    const search =
      searchTerm.trim().toLowerCase();

    return allQuestions.filter(
      (question) => {
        // TYPE FILTER

        if (
          questionTypeFilter !== "all" &&
          question.questionType !==
            questionTypeFilter
        ) {
          return false;
        }

        // SEARCH

        if (search) {
          const title =
            question.title ||
            question.question ||
            "";

          const tags = Array.isArray(
            question.tags
          )
            ? question.tags.join(" ")
            : "";

          const category =
            question.category || "";

          const searchableText =
            `${title} ${tags} ${category}`
              .toLowerCase();

          if (
            !searchableText.includes(search)
          ) {
            return false;
          }
        }

        // STAGE FILTER

        if (
          stageFilter !== "all" &&
          Number(question.stage) !==
            Number(stageFilter)
        ) {
          return false;
        }

        return true;
      }
    );
  }, [
    allQuestions,
    questionTypeFilter,
    searchTerm,
    stageFilter,
  ]);

  // ==========================================================
  // RESET FORM
  // ==========================================================

  const resetForm = useCallback(() => {
    setEditingId(null);

    setFormData({
      ...DEFAULT_FORM,
      room: selectedRoom || "",
    });
  }, [selectedRoom]);

  // ==========================================================
  // SELECT ROOM
  // ==========================================================

  const handleRoomChange = (roomId) => {
    setSelectedRoom(roomId);

    setFormData({
      ...DEFAULT_FORM,
      room: roomId,
    });

    setEditingId(null);
  };

  // ==========================================================
  // QUESTION SELECTED
  // ==========================================================

  const isQuestionSelected = (
    questionType,
    questionId
  ) => {
    return formData.questions.some(
      (item) =>
        item.questionType ===
          questionType &&
        String(item.question) ===
          String(questionId)
    );
  };

  // ==========================================================
  // TOGGLE QUESTION
  // ==========================================================

  const toggleQuestion = (question) => {
    const questionId =
      getQuestionId(question);

    if (!questionId) return;

    const alreadySelected =
      isQuestionSelected(
        question.questionType,
        questionId
      );

    if (alreadySelected) {
      setFormData((prev) => ({
        ...prev,

        questions:
          prev.questions.filter(
            (item) =>
              !(
                item.questionType ===
                  question.questionType &&
                String(item.question) ===
                  String(questionId)
              )
          ),
      }));

      return;
    }

    // MAX 6

    if (
      formData.questions.length >= 6
    ) {
      alert(
        "A bundle can contain maximum 6 questions."
      );

      return;
    }

    setFormData((prev) => ({
      ...prev,

      questions: [
        ...prev.questions,
        {
          questionType:
            question.questionType,
          question: questionId,
        },
      ],
    }));
  };

  // ==========================================================
  // REMOVE QUESTION
  // ==========================================================

  const removeQuestion = (index) => {
    setFormData((prev) => ({
      ...prev,

      questions:
        prev.questions.filter(
          (_, i) => i !== index
        ),
    }));
  };

  // ==========================================================
  // MOVE QUESTION
  // ==========================================================

  const moveQuestion = (
    index,
    direction
  ) => {
    setFormData((prev) => {
      const questions = [
        ...prev.questions,
      ];

      const targetIndex =
        direction === "up"
          ? index - 1
          : index + 1;

      if (
        targetIndex < 0 ||
        targetIndex >= questions.length
      ) {
        return prev;
      }

      [
        questions[index],
        questions[targetIndex],
      ] = [
        questions[targetIndex],
        questions[index],
      ];

      return {
        ...prev,
        questions,
      };
    });
  };

  // ==========================================================
  // EDIT BUNDLE
  // ==========================================================

  const handleEdit = async (bundle) => {
    try {
      setLoading(true);

      const res =
        await axiosClient.get(
          `/bundle/admin/${bundle._id}`
        );

      const fullBundle =
        res.data?.data || bundle;

      const roomId =
        fullBundle.room?._id ||
        fullBundle.room;

      setSelectedRoom(roomId);

      setEditingId(
        fullBundle._id
      );

      setFormData({
        room: roomId,

        name:
          fullBundle.name || "",

        bundleNumber:
          fullBundle.bundleNumber ||
          1,

        stage:
          fullBundle.stage || 1,

        unlockLevel:
          fullBundle.unlockLevel ||
          1,

        isActive:
          fullBundle.isActive !== false,

        isLocked:
          fullBundle.isLocked === true,

        questions:
          Array.isArray(
            fullBundle.questions
          )
            ? fullBundle.questions.map(
                (item) => ({
                  questionType:
                    item.questionType,

                  question:
                    item.question?._id ||
                    item.question,
                })
              )
            : [],
      });

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      console.error(
        "Bundle edit fetch error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Failed to load bundle"
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================================
  // SUBMIT
  // ==========================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.room) {
      alert(
        "Please select a room."
      );
      return;
    }

    if (!formData.name.trim()) {
      alert(
        "Bundle name is required."
      );
      return;
    }

    if (
      formData.questions.length < 4 ||
      formData.questions.length > 6
    ) {
      alert(
        "Bundle must contain minimum 4 and maximum 6 questions."
      );

      return;
    }

    const mcqCount =
      formData.questions.filter(
        (q) =>
          q.questionType === "MCQ"
      ).length;

    const dsaCount =
      formData.questions.filter(
        (q) =>
          q.questionType === "DSA"
      ).length;

    if (
      mcqCount === 0 &&
      dsaCount === 0
    ) {
      alert(
        "Add at least one question."
      );

      return;
    }

    const payload = {
      room: formData.room,

      name:
        formData.name.trim(),

      bundleNumber:
        Number(
          formData.bundleNumber
        ),

      stage:
        Number(formData.stage),

      unlockLevel:
        Number(
          formData.unlockLevel
        ),

      isActive:
        Boolean(
          formData.isActive
        ),

      isLocked:
        Boolean(
          formData.isLocked
        ),

      questions:
        formData.questions.map(
          (item) => ({
            questionType:
              item.questionType,

            question:
              item.question,
          })
        ),
    };

    try {
      setSaving(true);

      if (editingId) {
        await axiosClient.put(
          `/bundle/update/${editingId}`,
          payload
        );

        alert(
          "Bundle updated successfully."
        );
      } else {
        await axiosClient.post(
          `/bundle/create`,
          payload
        );

        alert(
          "Bundle created successfully."
        );
      }

      await fetchBundles(
        selectedRoom
      );

      resetForm();
    } catch (error) {
      console.error(
        "Bundle save error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Bundle action failed."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================================
  // DELETE
  // ==========================================================

  const deleteBundle = async (
    bundleId
  ) => {
    const confirmed =
      window.confirm(
        "Delete this bundle permanently?"
      );

    if (!confirmed) return;

    try {
      await axiosClient.delete(
        `/bundle/delete/${bundleId}`
      );

      await fetchBundles(
        selectedRoom
      );

      if (
        editingId === bundleId
      ) {
        resetForm();
      }

      alert(
        "Bundle deleted successfully."
      );
    } catch (error) {
      console.error(
        "Delete bundle error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Delete failed."
      );
    }
  };

  // ==========================================================
  // GET QUESTION DETAILS
  // ==========================================================

  const getQuestionDetails = (
    item
  ) => {
    const collection =
      item.questionType === "MCQ"
        ? mcqs
        : problems;

    return collection.find(
      (question) =>
        String(question._id) ===
        String(item.question)
    );
  };

  // ==========================================================
  // TOTAL POINTS
  // ==========================================================

  const calculatedPoints =
    useMemo(() => {
      return formData.questions.reduce(
        (total, item) => {
          const question =
            getQuestionDetails(item);

          return (
            total +
            Number(
              question?.points || 0
            )
          );
        },
        0
      );
    }, [
      formData.questions,
      mcqs,
      problems,
    ]);

  // ==========================================================
  // BUNDLE STATUS FILTER
  // ==========================================================

  const filteredBundles =
    useMemo(() => {
      return bundles.filter(
        (bundle) => {
          if (
            statusFilter ===
              "active" &&
            bundle.isActive !== true
          ) {
            return false;
          }

          if (
            statusFilter ===
              "inactive" &&
            bundle.isActive !== false
          ) {
            return false;
          }

          return true;
        }
      );
    }, [
      bundles,
      statusFilter,
    ]);

  // ==========================================================
  // RETURN
  // ==========================================================

  return {
    // State
    rooms,
    bundles,
    mcqs,
    problems,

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

    // Setters
    setFormData,
    setQuestionTypeFilter,
    setSearchTerm,
    setStageFilter,
    setStatusFilter,

    // Data
    allQuestions,
    filteredQuestions,
    filteredBundles,
    calculatedPoints,

    // Actions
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
  };
}