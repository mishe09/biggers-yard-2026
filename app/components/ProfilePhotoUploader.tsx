
"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import {
  Camera,
  CheckCircle2,
  LoaderCircle,
  UserRound,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const MAX_SIZE = 2 * 1024 * 1024;

const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function ProfilePhotoUploader() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [userId, setUserId] = useState("");
  const [savedPhoto, setSavedPhoto] = useState("");
  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const supabase = createClient();

      const { data, error: authError } =
        await supabase.auth.getUser();

      if (!active) return;

      if (authError || !data.user) {
        setError("Could not load your profile picture.");
      } else {
        setUserId(data.user.id);

        const metadata = data.user.user_metadata || {};

        const existingPhoto =
          metadata.avatar_url ||
          metadata.profile_picture_url ||
          "";

        setSavedPhoto(
          typeof existingPhoto === "string"
            ? existingPhoto
            : ""
        );
      }

      setLoading(false);
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedFile) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(selectedFile);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  function choosePhoto(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");

    if (!IMAGE_TYPES.includes(file.type)) {
      setError(
        "Select a JPG, PNG, or WebP image."
      );

      event.target.value = "";
      return;
    }

    if (file.size > MAX_SIZE) {
      setError(
        "The picture must be 2 MB or smaller."
      );

      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  function cancelSelection() {
    setSelectedFile(null);
    setError("");
    setMessage("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  async function savePhoto() {
    if (!selectedFile || !userId || uploading) {
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      // Verify the current signed-in user.
      const { data, error: authError } =
        await supabase.auth.getUser();

      if (
        authError ||
        !data.user ||
        data.user.id !== userId
      ) {
        throw new Error(
          "Your session has expired. Please log in again."
        );
      }

      const extension =
        selectedFile.type === "image/png"
          ? "png"
          : selectedFile.type === "image/webp"
          ? "webp"
          : "jpg";

      const filePath =
        `${userId}/avatar-${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } =
        await supabase.storage
          .from("profile-pictures")
          .upload(filePath, selectedFile, {
            contentType: selectedFile.type,
            cacheControl: "3600",
            upsert: false,
          });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data: publicData } =
        supabase.storage
          .from("profile-pictures")
          .getPublicUrl(filePath);

      const photoUrl = publicData.publicUrl;

      // Save the photo to the guest's Auth metadata.
      const { error: updateError } =
        await supabase.auth.updateUser({
          data: {
            avatar_url: photoUrl,
            profile_picture_url: photoUrl,
          },
        });

      if (updateError) {
        throw new Error(updateError.message);
      }

      setSavedPhoto(photoUrl);
      setSelectedFile(null);

      if (inputRef.current) {
        inputRef.current.value = "";
      }

      setMessage(
        "Your profile picture was saved successfully."
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not save your profile picture."
      );
    } finally {
      setUploading(false);
    }
  }

  const displayedPhoto = preview || savedPhoto;

  return (
    <div className="mb-7 flex flex-col gap-5 rounded-2xl border border-[#eeeeee] bg-[#fafafa] p-4 sm:flex-row sm:items-center sm:p-6">
      <div className="relative mx-auto size-24 shrink-0 overflow-hidden rounded-full border-4 border-white bg-[#f0f0f0] shadow-sm sm:mx-0 sm:size-28">
        {displayedPhoto ? (
          // A local blob preview or a public Supabase image.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={displayedPhoto}
            alt="Your profile picture"
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-[#888888]">
            <UserRound size={45} />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 text-center sm:text-left">
        <h3 className="text-base font-black text-[#111111]">
          Profile picture
          <span className="ml-2 text-xs font-normal text-[#888888]">
            Optional
          </span>
        </h3>

        <p className="mt-1 text-xs leading-5 text-[#777777]">
          {savedPhoto
            ? "You can change your profile picture at any time."
            : "Add a picture to personalize your Bigger's Yard account."}
        </p>

        <p className="mt-1 text-xs text-[#888888]">
          JPG, PNG, or WebP · Maximum 2 MB
        </p>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={choosePhoto}
          className="sr-only"
          aria-label="Choose your profile picture"
          disabled={loading || uploading}
        />

        <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
          <button
            type="button"
            disabled={loading || uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111111] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#333333] disabled:opacity-50"
          >
            <Camera size={16} />
            {loading
              ? "Loading..."
              : savedPhoto
              ? "Change picture"
              : "Add picture"}
          </button>

          {selectedFile && (
            <>
              <button
                type="button"
                disabled={uploading}
                onClick={() => void savePhoto()}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF0000] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
              >
                {uploading ? (
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <CheckCircle2 size={16} />
                )}

                {uploading
                  ? "Saving..."
                  : "Save picture"}
              </button>

              <button
                type="button"
                disabled={uploading}
                onClick={cancelSelection}
                className="inline-flex items-center gap-1 rounded-full border border-[#dddddd] bg-white px-3 py-2.5 text-xs font-bold text-[#555555] disabled:opacity-50"
              >
                <X size={15} />
                Cancel
              </button>
            </>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="mt-3 text-xs font-semibold text-red-700"
          >
            {error}
          </p>
        )}

        {message && (
          <p
            role="status"
            className="mt-3 text-xs font-semibold text-green-700"
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
