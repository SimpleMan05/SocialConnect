import { useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { IconUserCircle } from "@tabler/icons-react";
import { registerUser } from "../api/auth";
import { useAuthStore } from "../store/authStore";
import { getErrorMessage } from "../lib/errors";
import { Wordmark } from "../components/common/Wordmark";
import { APP_NAME } from "../config/site";

interface RegisterFormValues {
  fullName: string;
  email: string;
  username: string;
  password: string;
}

export function RegisterPage() {
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>();

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setAvatarError(null);
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (values: RegisterFormValues) => {
    if (!avatarFile) {
      setAvatarError("An avatar is required");
      return;
    }

    setIsSubmitting(true);
    try {
      await registerUser({ ...values, avatar: avatarFile });
      // Register doesn't log the user in automatically on the backend,
      // so we log in right after with the same credentials for a smooth flow.
      await login({ username: values.username, email: values.email, password: values.password });
      navigate("/", { replace: true });
      toast.success(`Welcome to ${APP_NAME}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 block text-center font-display text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          {/* Komedy<span className="text-coral-500">Club</span> */}
          <Wordmark size="lg" className="mb-8 justify-center text-center" />
        </Link>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-2">
            <label className="cursor-pointer">
              <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar preview"
                  className="h-20 w-20 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-2 text-zinc-400 dark:bg-surface-2-dark">
                  <IconUserCircle size={36} />
                </div>
              )}
            </label>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Add a profile photo</span>
            {avatarError && <p className="text-xs text-coral-500">{avatarError}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Full name
            </label>
            <input
              {...register("fullName", { required: "Enter your full name" })}
              className="w-full rounded-xl border border-zinc-300 bg-surface-0 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-coral-500 dark:border-zinc-700 dark:bg-surface-1-dark dark:text-zinc-50"
            />
            {errors.fullName && <p className="mt-1 text-xs text-coral-500">{errors.fullName.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Username
            </label>
            <input
              {...register("username", { required: "Pick a username" })}
              className="w-full rounded-xl border border-zinc-300 bg-surface-0 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-coral-500 dark:border-zinc-700 dark:bg-surface-1-dark dark:text-zinc-50"
            />
            {errors.username && <p className="mt-1 text-xs text-coral-500">{errors.username.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Email
            </label>
            <input
              type="email"
              {...register("email", { required: "Enter your email" })}
              className="w-full rounded-xl border border-zinc-300 bg-surface-0 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-coral-500 dark:border-zinc-700 dark:bg-surface-1-dark dark:text-zinc-50"
            />
            {errors.email && <p className="mt-1 text-xs text-coral-500">{errors.email.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Password
            </label>
            <input
              type="password"
              {...register("password", {
                required: "Create a password",
                minLength: { value: 6, message: "At least 6 characters" },
              })}
              className="w-full rounded-xl border border-zinc-300 bg-surface-0 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-coral-500 dark:border-zinc-700 dark:bg-surface-1-dark dark:text-zinc-50"
            />
            {errors.password && <p className="mt-1 text-xs text-coral-500">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 rounded-full bg-coral-500 py-2.5 text-sm font-medium text-white disabled:opacity-60"
          >
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Already on {APP_NAME}?{" "}
          <Link to="/login" className="font-medium text-coral-500">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
