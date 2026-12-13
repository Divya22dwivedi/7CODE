import { useParams, useNavigate } from 'react-router';
import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import axiosClient from '../../utils/axiosClient';

import Header from './Header';
import Footer from './Footer';

function AdminVideoUpload() {
  const { problemId } = useParams();
  const navigate = useNavigate();

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedVideo, setUploadedVideo] = useState(null);

  const cancelTokenRef = useRef(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
    setError,
    clearErrors
  } = useForm();

  const selectedFile = watch('videoFile')?.[0];

  /* ───────────────────────────── */
  /* 🔥 UPLOAD */

  const onSubmit = async (data) => {
    const file = data.videoFile[0];

    setUploading(true);
    setUploadProgress(0);
    clearErrors();

    try {
      /* 🔐 STEP 1: SIGNATURE */
      const { data: sig } = await axiosClient.get(`/video/create/${problemId}`);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('signature', sig.signature);
      formData.append('timestamp', sig.timestamp);
      formData.append('public_id', sig.publicId);
      formData.append('api_key', sig.api_key);

      /* 🔥 CANCEL TOKEN */
      cancelTokenRef.current = axios.CancelToken.source();

      /* 🚀 STEP 2: UPLOAD */
      const uploadRes = await axios.post(sig.upload_url, formData, {
        cancelToken: cancelTokenRef.current.token,
        timeout: 120000, // 2 min safety
        onUploadProgress: (e) => {
          const progress = Math.round((e.loaded * 100) / e.total);
          setUploadProgress(progress);
        }
      });

      /* 💾 STEP 3: SAVE METADATA */
      const { data: saved } = await axiosClient.post('/video/save', {
        problemId,
        cloudinaryPublicId: uploadRes.data.public_id,
        secureUrl: uploadRes.data.secure_url,
        duration: uploadRes.data.duration
      });

      setUploadedVideo(saved.videoSolution);
      reset();

    } catch (err) {
      if (axios.isCancel(err)) {
        setError('root', { message: 'Upload cancelled' });
      } else {
        setError('root', {
          message: err.response?.data?.message || 'Upload failed'
        });
      }
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  /* ───────────────────────────── */
  /* ❌ CANCEL UPLOAD */

  const handleCancel = () => {
    if (cancelTokenRef.current) {
      cancelTokenRef.current.cancel();
    }
  };

  /* ───────────────────────────── */
  /* 📦 FILE SIZE */

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return (bytes / Math.pow(k, i)).toFixed(2) + ' ' + sizes[i];
  };

  /* ───────────────────────────── */
  /* ⏱ DURATION */

  const formatDuration = (sec) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
  <div className="min-h-screen flex flex-col">

    {/* 🔹 HEADER */}
    <Header />

    {/* 🔹 MAIN WITH GRADIENT */}
    <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center px-4">

      <div className="max-w-md w-full">

        <div className="card bg-white/10 backdrop-blur-lg border border-white/20 shadow-xl text-white">

          <button
            onClick={() => navigate(-1)}
            className="btn btn-sm bg-white/10 text-white border border-white/20 hover:bg-white/20 m-4 self-start"
          >
            Back
          </button>

          <div className="card-body">
            <h2 className="card-title text-white">Upload Video</h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

              {/* FILE INPUT */}
              <input
                type="file"
                accept="video/mp4,video/webm,video/ogg"
                {...register('videoFile', {
                  required: 'Select a video',
                  validate: {
                    fileType: (files) => {
                      const allowed = ['video/mp4', 'video/webm', 'video/ogg'];
                      return allowed.includes(files?.[0]?.type) || 'Invalid format';
                    },
                    fileSize: (files) => {
                      return files?.[0]?.size <= 100 * 1024 * 1024 || 'Max 100MB';
                    }
                  }
                })}
                className="file-input bg-white/10 border-white/20 text-white w-full"
                disabled={uploading}
              />

              {/* FILE INFO */}
              {selectedFile && (
                <div className="text-sm text-gray-300">
                  {selectedFile.name} ({formatFileSize(selectedFile.size)})
                </div>
              )}

              {/* PROGRESS */}
              {uploading && (
                <>
                  <progress
                    value={uploadProgress}
                    max="100"
                    className="progress progress-primary w-full"
                  />
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="btn btn-warning btn-sm"
                  >
                    Cancel Upload
                  </button>
                </>
              )}

              {/* ERROR */}
              {errors.root && (
                <div className="text-red-400 text-sm">
                  {errors.root.message}
                </div>
              )}

              {/* SUCCESS */}
              {uploadedVideo && (
                <div className="text-green-400 text-sm">
                  Uploaded! Duration: {formatDuration(uploadedVideo.duration)}
                </div>
              )}

              <button
                className="btn w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white border-none hover:scale-[1.02] transition"
                disabled={uploading}
              >
                {uploading ? 'Uploading...' : 'Upload'}
              </button>

            </form>
          </div>
        </div>

      </div>
    </div>

    {/* 🔹 FOOTER */}
    <Footer />

  </div>
);
}

export default AdminVideoUpload;