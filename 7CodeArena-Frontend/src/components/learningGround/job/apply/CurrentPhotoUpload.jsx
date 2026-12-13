import {
  Camera,
  Trash2,
} from "lucide-react";

const CurrentPhotoUpload = ({
  currentPhoto,
  handlePhotoChange,
  clearCurrentPhoto,
}) => {
  return (
    <section>

      <div className="flex items-center gap-2 mb-6">
        <Camera
          size={20}
          className="text-indigo-600"
        />

        <h2
          className="
            text-lg
            font-bold
            text-gray-800
          "
        >
          Current Photo
        </h2>
      </div>

      <div
        className="
          border-2
          border-dashed
          border-gray-200
          rounded-xl
          p-6
          text-center
          hover:border-indigo-300
          transition
        "
      >
        <Camera
          size={30}
          className="
            mx-auto
            text-gray-400
            mb-3
          "
        />

        <p
          className="
            text-sm
            font-medium
            text-gray-700
          "
        >
          Upload your current photo *
        </p>

        <p
          className="
            text-xs
            text-gray-400
            mt-1
            mb-4
          "
        >
          JPG, JPEG, PNG or WEBP · Maximum 2 MB
        </p>

        <input
          id="currentPhoto"
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handlePhotoChange}
          className="
            file-input
            file-input-bordered
            w-full
            max-w-md
          "
          required
        />

        {currentPhoto && (
          <div
            className="
              mt-4
              flex
              items-center
              justify-center
              gap-3
              flex-wrap
            "
          >
            <span
              className="
                text-xs
                text-green-600
              "
            >
              ✓ {currentPhoto.name}
            </span>

            <button
              type="button"
              onClick={clearCurrentPhoto}
              className="
                btn
                btn-xs
                btn-error
                btn-outline
              "
            >
              <Trash2 size={12} />
              Clear
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default CurrentPhotoUpload;