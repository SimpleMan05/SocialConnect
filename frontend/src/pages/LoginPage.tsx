import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuthStore } from "../store/authStore";
import { getErrorMessage } from "../lib/errors";
import { Wordmark } from "../components/common/Wordmark";
import { APP_NAME } from "../config/site";

interface LoginFormValues {
  identifier: string;
  password: string;
}

export function LoginPage() {
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>();

  const onSubmit = async (values: LoginFormValues) => {
    setIsSubmitting(true);
    try {
      // The backend currently requires both `username` and `email` to be
      // present on login (a known quirk, not yet fixed server-side), so we
      // send the same identifier for both - it works whether the person
      // typed their username or their email, since the backend looks up
      // by either field.
      await login({
        username: values.identifier,
        email: values.identifier,
        password: values.password,
      });
      const redirectTo = (location.state as { from?: string } | null)?.from ?? "/";
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 block text-center font-display text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          {/* Social<span className="text-coral-500">Connect</span> */}
          <Wordmark size="lg" className="mb-8 justify-center text-center" />
        </Link>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Username or email
            </label>
            <input
              {...register("identifier", { required: "Enter your username or email" })}
              className="w-full rounded-xl border border-zinc-300 bg-surface-0 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-coral-500 dark:border-zinc-700 dark:bg-surface-1-dark dark:text-zinc-50"
            />
            {errors.identifier && (
              <p className="mt-1 text-xs text-coral-500">{errors.identifier.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Password
            </label>
            <input
              type="password"
              {...register("password", { required: "Enter your password" })}
              className="w-full rounded-xl border border-zinc-300 bg-surface-0 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-coral-500 dark:border-zinc-700 dark:bg-surface-1-dark dark:text-zinc-50"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-coral-500">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 rounded-full bg-coral-500 py-2.5 text-sm font-medium text-white disabled:opacity-60"
          >
            {isSubmitting ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-500 dark:text-zinc-400">
          New to {APP_NAME}?{" "}
          <Link to="/register" className="font-medium text-coral-500">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
