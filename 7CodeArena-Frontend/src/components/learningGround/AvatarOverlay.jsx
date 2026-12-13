import React, { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateAvatar, deleteAvatar } from '../../authSlice'; 

const AvatarOverlay = ({ onClose }) => {
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);
    
    // Check if user has a valid avatar or is using the "none" placeholder
    const hasExistingAvatar = user?.avatar?.url && user?.avatar?.public_id !== "none";

    // UI States
    const [imagePreview, setImagePreview] = useState(hasExistingAvatar ? user.avatar.url : "");
    const [originalImage, setOriginalImage] = useState(hasExistingAvatar ? user.avatar.url : "");
    const [avatarFile, setAvatarFile] = useState("");
    const [toast, setToast] = useState({ show: false, message: "", type: "" });
    const [confirmDelete, setConfirmDelete] = useState(false);
    
    // Control States
    const [rotation, setRotation] = useState(0);
    const [zoom, setZoom] = useState(1.5); 
    const fileInputRef = useRef(null);

    const triggerToast = (msg, type = "success") => {
        setToast({ show: true, message: msg, type });
        setTimeout(() => setToast({ show: false, message: "", type: "" }), 2500);
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                if (reader.readyState === 2) {
                    setImagePreview(reader.result);
                    setOriginalImage(reader.result);
                    setAvatarFile(reader.result);
                    setRotation(0);
                    setZoom(1.5);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const rotateLeft = () => setRotation(prev => prev - 90);
    const rotateRight = () => setRotation(prev => prev + 90);

    const handleReset = () => {
        setImagePreview(originalImage);
        setRotation(0);
        setZoom(1.5);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const getProcessedImage = () => {
        return new Promise((resolve) => {
            const img = new Image();
            img.src = imagePreview;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.width = 400;
                canvas.height = 400;

                ctx.translate(canvas.width / 2, canvas.height / 2);
                ctx.rotate((rotation * Math.PI) / 180);
                ctx.scale(zoom, zoom);
                ctx.drawImage(img, -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);

                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
        });
    };

    const handleSave = async () => {
        if (avatarFile) {
            const finalImage = await getProcessedImage();
            dispatch(updateAvatar(finalImage)).then((res) => {
                if (!res.error) {
                    triggerToast("Profile photo updated!");
                    setTimeout(onClose, 2000);
                }
            });
        }
    };

    const handleDelete = () => {
        dispatch(deleteAvatar()).then((res) => {
            if (!res.error) {
                triggerToast("Photo removed successfully", "delete");
                // Immediately switch to placeholder state locally
                setImagePreview("");
                setAvatarFile("");
                setConfirmDelete(false);
                setTimeout(onClose, 2000);
            }
        });
    };

    return (
        <>
            <style>
                {`
                    @keyframes slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                    .toast-notify { animation: slideUp 0.3s ease-out forwards; }
                    .range-slider { -webkit-appearance: none; width: 100%; height: 4px; background: #e5e7eb; border-radius: 2px; outline: none; }
                    .range-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; background: #fff; border: 1px solid #d1d5db; border-radius: 50%; cursor: pointer; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
                `}
            </style>

            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 font-sans">
                
                {toast.show && (
                    <div className={`absolute top-10 left-1/2 -translate-x-1/2 z-[110] text-white px-6 py-3 rounded-full shadow-2xl font-bold flex items-center gap-2 toast-notify ${toast.type === 'delete' ? 'bg-red-500' : 'bg-green-500'}`}>
                        {toast.message}
                    </div>
                )}

                <div className="bg-white w-full max-w-[480px] rounded-lg shadow-2xl overflow-hidden relative">
                    
                    {loading && (
                        <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center">
                            <div className="w-10 h-10 border-4 border-gray-100 border-t-blue-500 rounded-full animate-spin mb-3"></div>
                            <p className="text-blue-500 font-semibold text-sm">Working...</p>
                        </div>
                    )}

                    <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                        <span className="text-gray-700 font-medium">Update Avatar</span>
                        <div className="flex items-center gap-3">
                            {/* Only show Delete button if there is an actual image to delete */}
                            {hasExistingAvatar && !confirmDelete && (
                                <button 
                                    onClick={() => setConfirmDelete(true)}
                                    className="text-xs text-red-500 font-bold hover:text-red-700 transition-colors"
                                >
                                    Delete Photo
                                </button>
                            )}
                            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
                        </div>
                    </div>

                    {confirmDelete ? (
                        <div className="bg-red-50 py-12 px-10 text-center">
                            <h4 className="text-red-600 font-bold mb-2 text-lg">Remove Profile Picture?</h4>
                            <p className="text-gray-600 text-sm mb-6">Your profile will go back to the default icon.</p>
                            <div className="flex justify-center gap-4">
                                <button onClick={handleDelete} className="bg-red-600 text-white px-6 py-2 rounded font-bold text-xs hover:bg-red-700 transition-all">Yes, Remove</button>
                                <button onClick={() => setConfirmDelete(false)} className="bg-white border border-gray-200 px-6 py-2 rounded font-bold text-xs text-gray-500 hover:bg-gray-100 transition-all">Cancel</button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="bg-[#1a1a1a] py-10 flex flex-col items-center gap-6">
                                <div className="w-48 h-48 rounded-lg border-[3px] border-white shadow-lg overflow-hidden relative">
                                    {imagePreview ? (
                                        <img 
                                            src={imagePreview} 
                                            alt="Preview" 
                                            className="w-full h-full object-cover transition-transform duration-200 ease-out" 
                                            style={{ transform: `rotate(${rotation}deg) scale(${zoom})` }}
                                        />
                                    ) : (
                                        /* Blue Gradient Placeholder with Icon */
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600 text-white text-7xl">
                                            👤
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <button onClick={rotateLeft} className="p-2 bg-white rounded hover:bg-gray-100 shadow-sm transition-transform active:scale-90" title="Rotate Left">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>
                                    </button>
                                    <button onClick={rotateRight} className="p-2 bg-white rounded hover:bg-gray-100 shadow-sm transition-transform active:scale-90" title="Rotate Right">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>
                                    </button>
                                    <button onClick={handleReset} className="px-3 py-1.5 bg-white text-[11px] font-bold text-gray-500 rounded hover:bg-gray-100 shadow-sm uppercase tracking-wider">Reset</button>
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="flex flex-col gap-5">
                                    <input 
                                        type="range" min="0.5" max="2.5" step="0.01" value={zoom}
                                        onChange={(e) => setZoom(parseFloat(e.target.value))}
                                        className="range-slider cursor-pointer"
                                    />
                                    <label className="flex items-center justify-center gap-2 border border-dashed border-gray-300 py-3 rounded-md hover:border-blue-400 hover:bg-blue-50 cursor-pointer transition-all group">
                                        <span className="text-gray-500 text-sm font-medium group-hover:text-blue-500">📷 Choose New Image...</span>
                                        <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                                    </label>
                                    <div className="flex justify-end gap-2 pt-2 border-t border-gray-50 mt-2">
                                        <button onClick={handleSave} disabled={loading || !avatarFile} className="px-5 py-2 bg-[#00b5ad] text-white text-xs font-bold rounded hover:bg-[#009c95] disabled:bg-gray-200 disabled:cursor-not-allowed transition-all shadow-sm">Save Changes</button>
                                        <button onClick={onClose} className="px-5 py-2 border border-gray-200 text-gray-400 text-xs font-bold rounded hover:bg-gray-50 transition-all">Cancel</button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    );
};

export default AvatarOverlay;