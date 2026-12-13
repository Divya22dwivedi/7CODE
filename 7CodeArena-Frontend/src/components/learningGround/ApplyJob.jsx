import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import {
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import axiosClient from "../../utils/axiosClient";

import Header from "./Header";
import Footer from "./Footer";

import {
  formatFileSize,
  MAX_RESUME_SIZE,
  MAX_PHOTO_SIZE,
  ALLOWED_RESUME_TYPES,
  ALLOWED_PHOTO_TYPES,
} from "./job/apply/applyJobHelpers";

import ApplyJobHeader from "./job/apply/ApplyJobHeader";
import PersonalInformation from "./job/apply/PersonalInformation";
import IdentityInformation from "./job/apply/IdentityInformation";
import EducationInformation from "./job/apply/EducationInformation";
import CurrentPhotoUpload from "./job/apply/CurrentPhotoUpload";
import ResumeUpload from "./job/apply/ResumeUpload";
import ProfessionalLinks from "./job/apply/ProfessionalLinks";
import CoverLetter from "./job/apply/CoverLetter";
import EligibilityCode from "./job/apply/EligibilityCode";
import CommunityInfo from "./job/apply/CommunityInfo";
import SocialVerification from "./job/apply/SocialVerification";
import FinalConfirmation from "./job/apply/FinalConfirmation";

// ============================================================
// APPLY JOB
// ============================================================

const ApplyJob = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();

  // ==========================================================
  // STATE
  // ==========================================================

  const [job, setJob] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [resume, setResume] = useState(null);
  const [currentPhoto, setCurrentPhoto] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",

    dateOfBirth: "",

    college: "",
    course: "",
    branch: "",
    graduationYear: "",

    cgpa: "",

    currentLocation: "",

    aadhaarNumber: "",

    isAppearingStudent: "",

    github: "",
    linkedin: "",
    portfolio: "",

    coverLetter: "",

    eligibilityCode: "",

    instagramUsername: "",
    socialLinkedin: "",
    joinedWhatsappChannel: false,
  });

  // ==========================================================
  // FETCH JOB
  // ==========================================================

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosClient.get(
          `/job/${jobId}`
        );

        setJob(response.data?.job || null);
      } catch (err) {
        console.error("Fetch Job Error:", err);

        setError(
          err.response?.data?.error ||
            err.response?.data?.message ||
            "Failed to load job."
        );
      } finally {
        setLoading(false);
      }
    };

    if (jobId) {
      fetchJob();
    }
  }, [jobId]);

  // ==========================================================
  // HANDLE INPUT
  // ==========================================================

  const handleChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));

    setError("");
  };

  // ==========================================================
  // AADHAAR INPUT
  // ==========================================================

  const handleAadhaarChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");

    if (value.length <= 12) {
      setFormData((prev) => ({
        ...prev,
        aadhaarNumber: value,
      }));
    }

    setError("");
  };

  // ==========================================================
  // RESUME UPLOAD
  // ==========================================================

  const handleResumeChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    if (file.size > MAX_RESUME_SIZE) {
      alert(
        `Resume is too large.\n\nSelected file: ${formatFileSize(
          file.size
        )}\nMaximum allowed size: 5 MB`
      );

      e.target.value = "";
      setResume(null);
      return;
    }

    if (!ALLOWED_RESUME_TYPES.includes(file.type)) {
      alert(
        "Invalid resume format.\n\nPlease upload only PDF, DOC, or DOCX files."
      );

      e.target.value = "";
      setResume(null);
      return;
    }

    setResume(file);
    setError("");
  };

  // ==========================================================
  // CLEAR RESUME
  // ==========================================================

  const clearResume = () => {
    setResume(null);

    const input = document.getElementById("resume");

    if (input) {
      input.value = "";
    }
  };

  // ==========================================================
  // CURRENT PHOTO UPLOAD
  // ==========================================================

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    if (file.size > MAX_PHOTO_SIZE) {
      alert(
        `Current photo is too large.\n\nSelected file: ${formatFileSize(
          file.size
        )}\nMaximum allowed size: 2 MB`
      );

      e.target.value = "";
      setCurrentPhoto(null);
      return;
    }

    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      alert(
        "Invalid photo format.\n\nPlease upload JPG, JPEG, PNG, or WEBP."
      );

      e.target.value = "";
      setCurrentPhoto(null);
      return;
    }

    setCurrentPhoto(file);
    setError("");
  };

  // ==========================================================
  // CLEAR CURRENT PHOTO
  // ==========================================================

  const clearCurrentPhoto = () => {
    setCurrentPhoto(null);

    const input = document.getElementById(
      "currentPhoto"
    );

    if (input) {
      input.value = "";
    }
  };

  // ==========================================================
  // SUBMIT APPLICATION
  // ==========================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // ========================================================
    // FILE VALIDATION
    // ========================================================

    if (!currentPhoto) {
      alert("Please upload your current photo.");
      setError("Please upload your current photo.");
      return;
    }

    if (!resume) {
      alert("Please upload your resume.");
      setError("Please upload your resume.");
      return;
    }

    // ========================================================
    // REQUIRED FIELD VALIDATION
    // ========================================================

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.college.trim() ||
      !formData.course.trim() ||
      !formData.branch.trim() ||
      !formData.graduationYear ||
      !formData.cgpa ||
      !formData.aadhaarNumber
    ) {
      alert(
        "Please fill all required personal and education fields."
      );

      setError("Please fill all required fields.");
      return;
    }

    // ========================================================
    // AADHAAR VALIDATION
    // ========================================================

    if (!/^\d{12}$/.test(formData.aadhaarNumber)) {
      alert(
        "Invalid Aadhaar number.\n\nAadhaar number must contain exactly 12 digits."
      );

      setError(
        "Aadhaar number must contain exactly 12 digits."
      );

      return;
    }

    // ========================================================
    // APPEARING STUDENT VALIDATION
    // ========================================================

    if (!formData.isAppearingStudent) {
      alert(
        "Please select whether you are an appearing student."
      );

      setError(
        "Please select whether you are an appearing student."
      );

      return;
    }

    // ========================================================
    // CGPA VALIDATION
    // ========================================================

    const cgpa = Number(formData.cgpa);

    if (
      Number.isNaN(cgpa) ||
      cgpa < 0 ||
      cgpa > 10
    ) {
      alert("CGPA must be between 0 and 10.");

      setError("CGPA must be between 0 and 10.");
      return;
    }

    // ========================================================
    // GRADUATION YEAR VALIDATION
    // ========================================================

    const graduationYear = Number(
      formData.graduationYear
    );

    if (
      Number.isNaN(graduationYear) ||
      graduationYear < 2000 ||
      graduationYear > 2100
    ) {
      alert("Please enter a valid graduation year.");

      setError(
        "Please enter a valid graduation year."
      );

      return;
    }

    // ========================================================
    // SOCIAL / 7CODEARENA VALIDATION
    // ========================================================

    if (!formData.instagramUsername.trim()) {
      alert(
        "Please enter your Instagram username to verify that you follow 7CodeArena."
      );

      setError(
        "Instagram username is required."
      );

      return;
    }

    if (!formData.socialLinkedin.trim()) {
      alert(
        "Please enter your LinkedIn profile."
      );

      setError(
        "LinkedIn profile is required."
      );

      return;
    }

    if (!formData.joinedWhatsappChannel) {
      alert(
        "Please join the 7CodeArena WhatsApp Channel and confirm it by checking the box."
      );

      setError(
        "You must join the 7CodeArena WhatsApp Channel."
      );

      return;
    }

    // ========================================================
    // FORM DATA
    // ========================================================

    const data = new FormData();

    data.append("jobId", jobId);

    // Personal
    data.append(
      "fullName",
      formData.fullName.trim()
    );

    data.append(
      "email",
      formData.email.trim()
    );

    data.append(
      "phone",
      formData.phone.trim()
    );

    data.append(
      "dateOfBirth",
      formData.dateOfBirth
    );

    // Education
    data.append(
      "college",
      formData.college.trim()
    );

    data.append(
      "course",
      formData.course.trim()
    );

    data.append(
      "branch",
      formData.branch.trim()
    );

    data.append(
      "graduationYear",
      formData.graduationYear
    );

    data.append(
      "cgpa",
      formData.cgpa
    );

    // Additional
    data.append(
      "currentLocation",
      formData.currentLocation.trim()
    );

    data.append(
      "aadhaarNumber",
      formData.aadhaarNumber
    );

    data.append(
      "isAppearingStudent",
      formData.isAppearingStudent
    );

    // Links
    data.append(
      "github",
      formData.github.trim()
    );

    data.append(
      "linkedin",
      formData.linkedin.trim()
    );

    data.append(
      "portfolio",
      formData.portfolio.trim()
    );

    // Cover letter
    data.append(
      "coverLetter",
      formData.coverLetter.trim()
    );

    // Eligibility
    if (formData.eligibilityCode.trim()) {
      data.append(
        "eligibilityCode",
        formData.eligibilityCode.trim()
      );
    }

    // 7CodeArena verification
    data.append(
      "instagramUsername",
      formData.instagramUsername.trim()
    );

    data.append(
      "socialLinkedin",
      formData.socialLinkedin.trim()
    );

    data.append(
      "joinedWhatsappChannel",
      String(formData.joinedWhatsappChannel)
    );

    // Files
    data.append("resume", resume);
    data.append("currentPhoto", currentPhoto);

    // ========================================================
    // API REQUEST
    // ========================================================

    try {
      setSubmitting(true);

      const response = await axiosClient.post(
        "/job/application/apply",
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setSuccess(
        response.data?.message ||
          "Application submitted successfully."
      );

      setTimeout(() => {
        navigate("/7jobs");
      }, 1800);
    } catch (err) {
      console.error(
        "Apply Job Error:",
        err
      );

      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Failed to submit application.";

      setError(message);

      alert(message);
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F9FAFB]">

        <Header />

        <main className="flex-1 flex items-center justify-center">
          <span className="loading loading-spinner loading-lg text-indigo-600" />
        </main>

        <Footer />

      </div>
    );
  }

  // ==========================================================
  // JOB NOT FOUND
  // ==========================================================

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F9FAFB]">

        <Header />

        <main className="flex-1 flex items-center justify-center px-4">

          <div className="text-center">

            <AlertCircle
              size={42}
              className="mx-auto text-red-400 mb-4"
            />

            <p className="text-red-500 mb-5">
              {error || "Job not found"}
            </p>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="
                btn
                bg-indigo-600
                text-white
                border-none
              "
            >
              Go Back
            </button>

          </div>

        </main>

        <Footer />

      </div>
    );
  }

  // ==========================================================
  // MAIN UI
  // ==========================================================

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAFB]">

      <Header />

      <main className="flex-1">

        <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">

          <ApplyJobHeader
            job={job}
            jobId={jobId}
            navigate={navigate}
          />

          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (
            <div
              className="
                mb-6
                p-4
                rounded-xl
                bg-red-50
                border
                border-red-200
                text-red-600
                text-sm
                flex
                gap-3
                items-start
              "
            >
              <AlertCircle
                size={18}
                className="shrink-0 mt-0.5"
              />

              <span>{error}</span>
            </div>
          )}

          {/* ==================================================
              SUCCESS
          ================================================== */}

          {success && (
            <div
              className="
                mb-6
                p-4
                rounded-xl
                bg-green-50
                border
                border-green-200
                text-green-600
                text-sm
                flex
                gap-3
                items-center
              "
            >
              <CheckCircle2 size={18} />

              <span>{success}</span>
            </div>
          )}

          {/* ==================================================
              APPLICATION FORM
          ================================================== */}

          <form
            onSubmit={handleSubmit}
            className="
              bg-white
              border
              border-gray-100
              rounded-2xl
              shadow-sm
              p-6
              md:p-8
            "
          >

            {/* PERSONAL */}

            <PersonalInformation
              formData={formData}
              handleChange={handleChange}
            />

            <div className="divider my-8" />

            {/* IDENTITY */}

            <IdentityInformation
              formData={formData}
              handleChange={handleChange}
              handleAadhaarChange={handleAadhaarChange}
            />

            <div className="divider my-8" />

            {/* EDUCATION */}

            <EducationInformation
              formData={formData}
              handleChange={handleChange}
              job={job}
            />

            <div className="divider my-8" />

            {/* PHOTO */}

            <CurrentPhotoUpload
              currentPhoto={currentPhoto}
              handlePhotoChange={handlePhotoChange}
              clearCurrentPhoto={clearCurrentPhoto}
            />

            <div className="divider my-8" />

            {/* RESUME */}

            <ResumeUpload
              resume={resume}
              handleResumeChange={handleResumeChange}
              clearResume={clearResume}
            />

            <div className="divider my-8" />

            {/* PROFESSIONAL LINKS */}

            <ProfessionalLinks
              formData={formData}
              handleChange={handleChange}
            />

            <div className="divider my-8" />

            {/* COVER LETTER */}

            <CoverLetter
              formData={formData}
              handleChange={handleChange}
            />

            {/* ELIGIBILITY CODE */}

            <EligibilityCode
              job={job}
              formData={formData}
              handleChange={handleChange}
            />

            <div className="divider my-8" />

            {/* COMMUNITY */}

            <CommunityInfo />

            <div className="divider my-8" />

            {/* SOCIAL VERIFICATION */}

            <SocialVerification
              formData={formData}
              handleChange={handleChange}
            />

            {/* FINAL CONFIRMATION */}

            <FinalConfirmation />

            {/* =================================================
                SUBMIT
            ================================================= */}

            <div
              className="
                mt-6
                flex
                flex-col
                md:flex-row
                justify-between
                items-center
                gap-4
              "
            >

              <p className="text-xs text-gray-400">
                Fields marked with * are required.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="
                  btn
                  bg-indigo-600
                  hover:bg-indigo-700
                  text-white
                  border-none
                  px-10
                  min-w-48
                "
              >
                {submitting ? (
                  <>
                    <span className="loading loading-spinner loading-sm" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Application
                    <CheckCircle2 size={17} />
                  </>
                )}
              </button>

            </div>

          </form>

        </div>

      </main>

      <Footer />

    </div>
  );
};

export default ApplyJob;