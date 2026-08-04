import { useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { IconMoon, IconSun } from "@tabler/icons-react";
import {
  changeCurrentPassword,
  updateAccountDetails,
  updateAvatar,
  updateCoverImage,
} from "../api/auth";
import { useAuthStore } from "../store/authStore";
import { useThemeStore } from "../store/themeStore";
import { getErrorMessage } from "../lib/errors";
import { Avatar } from "../components/common/Avatar";

interface AccountFormValues {
  fullname: string;
  email: string;
}

interface PasswordFormValues {
  oldPassword: string;
  newPassword: string;
}

export function SettingsPage() {
  const { user, setUser, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  const [isSavingAccount, setIsSavingAccount] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const accountForm = useForm<AccountFormValues>({
    defaultValues: { fullname: user?.fullname ?? user?.fullName ?? "", email: user?.email ?? "" },
  });
  const passwordForm = useForm<PasswordFormValues>();

  const onSaveAccount = async (values: AccountFormValues) => {
    setIsSavingAccount(true);
    try {
      const updated = await updateAccountDetails(values);
      setUser(updated);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSavingAccount(false);
    }
  };

  const onChangePassword = async (values: PasswordFormValues) => {
    setIsSavingPassword(true);
    try {
      await changeCurrentPassword(values);
      passwordForm.reset();
      toast.success("Password changed");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPhoto(true);
    try {
      const updated = await updateAvatar(file);
      setUser(updated);
      toast.success("Avatar updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleCoverChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPhoto(true);
    try {
      const updated = await updateCoverImage(file);
      setUser(updated);
      toast.success("Cover image updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  const inputClass =
    "w-full rounded-xl border border-zinc-300 bg-surface-0 px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-coral-500 dark:border-zinc-700 dark:bg-surface-1-dark dark:text-zinc-50";

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <h1 className="mb-6 font-display text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Settings
      </h1>

      {/* Theme - the only settings surface needed on mobile, since desktop already has this in the sidebar */}
      <div className="mb-6 flex items-center justify-between rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800 md:hidden">
        <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Appearance</span>
        <button
          onClick={toggleTheme}
          className="flex items-center gap-2 rounded-full bg-surface-2 px-3 py-1.5 text-sm dark:bg-surface-2-dark"
        >
          {theme === "dark" ? <IconSun size={16} /> : <IconMoon size={16} />}
          {theme === "dark" ? "Light" : "Dark"}
        </button>
      </div>

      {/* Photos */}
      <div className="mb-6 flex items-center gap-4">
        <label className="cursor-pointer">
          <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          <Avatar src={user?.avatar} alt={user?.username ?? "you"} size={64} />
        </label>
        <div>
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Profile photo</p>
          <label className="cursor-pointer text-xs font-medium text-coral-500">
            <input type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
            {isUploadingPhoto ? "Uploading..." : "Change cover image"}
          </label>
        </div>
      </div>

      {/* Account details */}
      <form onSubmit={accountForm.handleSubmit(onSaveAccount)} className="mb-8 flex flex-col gap-3">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Account details</p>
        <input {...accountForm.register("fullname", { required: true })} className={inputClass} placeholder="Full name" />
        <input {...accountForm.register("email", { required: true })} className={inputClass} placeholder="Email" />
        <button
          type="submit"
          disabled={isSavingAccount}
          className="self-start rounded-full bg-coral-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {isSavingAccount ? "Saving..." : "Save changes"}
        </button>
      </form>

      {/* Password */}
      <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="mb-8 flex flex-col gap-3">
        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Change password</p>
        <input
          type="password"
          {...passwordForm.register("oldPassword", { required: true })}
          className={inputClass}
          placeholder="Current password"
        />
        <input
          type="password"
          {...passwordForm.register("newPassword", { required: true, minLength: 6 })}
          className={inputClass}
          placeholder="New password"
        />
        <button
          type="submit"
          disabled={isSavingPassword}
          className="self-start rounded-full bg-coral-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {isSavingPassword ? "Updating..." : "Update password"}
        </button>
      </form>

      <button
        onClick={handleLogout}
        className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-200"
      >
        Log out
      </button>
    </div>
  );
}
