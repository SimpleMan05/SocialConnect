import { useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { IconMovie, IconPhoto } from "@tabler/icons-react";
import { publishVideo } from "../api/videos";
import { getErrorMessage } from "../lib/errors";
import type { ContentCategory } from "../types";

interface UploadFormValues {
  title: string;
  description: string;
  category: ContentCategory | "";
}

export function UploadPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UploadFormValues>({ defaultValues: { category: "" } });

  const handleVideoChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    setVideoFile(e.target.files?.[0] ?? null);
  };

  const handleThumbnailChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    setThumbnailFile(file ?? null);
    if (file) setThumbnailPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (values: UploadFormValues) => {
    if (!videoFile) {
      setFileError("A video clip is required");
      return;
    }
    if (!thumbnailFile) {
      setFileError("A thumbnail is required");
      return;
    }

    setIsSubmitting(true);
    try {
      const video = await publishVideo({
        title: values.title,
        description: values.description,
        category: values.category || undefined,
        videoFile,
        thumbnail: thumbnailFile,
      });
      toast.success("Clip posted");
      navigate(`/watch/${video._id}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <h1 className="mb-6 font-display text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Post a clip
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="flex gap-4">
          <label className="flex h-40 flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-zinc-300 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            <input type="file" accept="video/*" onChange={handleVideoChange} className="hidden" />
            <IconMovie size={26} />
            <span className="px-2 text-center text-xs">
              {videoFile ? videoFile.name : "Select your clip (15–30s)"}
            </span>
          </label>

          <label className="flex h-40 flex-1 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-zinc-300 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            <input type="file" accept="image/*" onChange={handleThumbnailChange} className="hidden" />
            {thumbnailPreview ? (
              <img src={thumbnailPreview} alt="Thumbnail preview" className="h-full w-full object-cover" />
            ) : (
              <>
                <IconPhoto size={26} />
                <span className="px-2 text-center text-xs">Select a thumbnail</span>
              </>
            )}
          </label>
        </div>
        {fileError && <p className="text-xs text-coral-500">{fileError}</p>}

        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Title
          </label>
          <input
            {...register("title", { required: "Give it a title" })}
            className="w-full rounded-xl border border-zinc-300 bg-surface-0 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-coral-500 dark:border-zinc-700 dark:bg-surface-1-dark dark:text-zinc-50"
          />
          {errors.title && <p className="mt-1 text-xs text-coral-500">{errors.title.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Description
          </label>
          <textarea
            rows={3}
            {...register("description", { required: "Add a short description" })}
            className="w-full resize-none rounded-xl border border-zinc-300 bg-surface-0 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-coral-500 dark:border-zinc-700 dark:bg-surface-1-dark dark:text-zinc-50"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-coral-500">{errors.description.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Category <span className="font-normal text-zinc-400">(optional)</span>
          </label>
          <select
            {...register("category")}
            className="w-full rounded-xl border border-zinc-300 bg-surface-0 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-coral-500 dark:border-zinc-700 dark:bg-surface-1-dark dark:text-zinc-50"
          >
            <option value="">No category</option>
            <option value="standup">Standup</option>
            <option value="one-liner">One-liner</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 rounded-full bg-coral-500 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        >
          {isSubmitting ? "Posting..." : "Post clip"}
        </button>
      </form>
    </div>
  );
}
