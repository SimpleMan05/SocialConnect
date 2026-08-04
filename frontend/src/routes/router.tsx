import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { ProtectedRoute } from "../components/common/ProtectedRoute";
import { HomePage } from "../pages/HomePage";
import { TweetsPage } from "../pages/TweetsPage";
import { WatchPage } from "../pages/WatchPage";
import { ProfilePage } from "../pages/ProfilePage";
import { VideoListPage } from "../pages/VideoListPage";
import { TweetListPage } from "../pages/TweetListPage";
import { PlaylistDetailPage } from "../pages/PlaylistDetailPage";
import { DashboardPage } from "../pages/DashboardPage";
import { UploadPage } from "../pages/UploadPage";
import { SettingsPage } from "../pages/SettingsPage";
import { SearchPage } from "../pages/SearchPage";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { NotFoundPage } from "../pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "search", element: <SearchPage /> },
      { path: "tweets", element: <TweetsPage /> },
      { path: "watch/:videoId", element: <WatchPage /> },
      { path: "profile/:username", element: <ProfilePage /> },
      { path: "profile/:username/videos", element: <VideoListPage /> },
      { path: "profile/:username/tweets", element: <TweetListPage /> },
      { path: "playlist/:playlistId", element: <PlaylistDetailPage /> },
      {
        path: "upload",
        element: (
          <ProtectedRoute>
            <UploadPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "dashboard",
        element: (
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "settings",
        element: (
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        ),
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
