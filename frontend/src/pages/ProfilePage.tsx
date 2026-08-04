import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { IconSettings } from "@tabler/icons-react";
import { getChannelProfile } from "../api/auth";
import { getAllVideos } from "../api/videos";
import { getUserTweets } from "../api/tweets";
import { getLikedVideos } from "../api/likes";
import { getUserPlaylists } from "../api/playlists";
import type { Video, Tweet, Playlist } from "../types";
import { useAuthStore } from "../store/authStore";
import { useAsync } from "../hooks/useAsync";
import { FollowButton } from "../components/common/FollowButton";
import { VideoCard } from "../components/video/VideoCard";
import { TweetCard } from "../components/tweet/TweetCard";
import { CommentSheet } from "../components/comment/CommentSheet";
import { Shelf } from "../components/common/Shelf";
import { ErrorCard } from "../components/common/ErrorCard";
import { FullScreenLoader } from "../components/common/LoadingSpinner";
import { formatCount } from "../lib/utils";

export function ProfilePage() {
  const { username: routeUsername } = useParams<{ username: string }>();
  const { user: currentUser } = useAuthStore();

  const username = routeUsername === "me" ? currentUser?.username : routeUsername;
  const isOwnProfile = !!currentUser && currentUser.username === username;

  const {
    data: channel,
    isLoading,
    error,
    refetch,
  } = useAsync(() => getChannelProfile(username as string), [username]);

  const [videos, setVideos] = useState<Video[]>([]);
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [likedVideos, setLikedVideos] = useState<Video[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [openCommentsFor, setOpenCommentsFor] = useState<string | null>(null);

  useEffect(() => {
    if (!channel) return;

    getAllVideos({ userId: channel._id, limit: 6 })
      .then((r) => setVideos(r.videos))
      .catch(() => setVideos([]));

    getUserTweets(channel._id, { limit: 3 })
      .then((r) => setTweets(r.tweets))
      .catch(() => setTweets([]));

    if (isOwnProfile) {
      getLikedVideos()
        .then(setLikedVideos)
        .catch(() => setLikedVideos([]));
      getUserPlaylists(channel._id)
        .then(setPlaylists)
        .catch(() => setPlaylists([]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel?._id, isOwnProfile]);

  if (!username) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <ErrorCard message="Log in to view your profile." />
      </div>
    );
  }

  if (isLoading) return <FullScreenLoader />;

  if (error || !channel) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <ErrorCard title="Profile not found" message={error ?? "This user doesn't exist."} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="pb-8">
      <div className="h-32 w-full bg-plum-300 dark:bg-plum-600 sm:h-44">
        {channel.coverImage && (
          <img src={channel.coverImage} alt="" className="h-full w-full object-cover" />
        )}
      </div>

      <div className="px-4">
        <div className="-mt-10 flex items-end justify-between">
          <img
            src={channel.avatar}
            alt={channel.username}
            className="h-20 w-20 rounded-full border-4 border-surface-1 object-cover dark:border-surface-0-dark"
          />
          {isOwnProfile ? (
            <Link
              to="/settings"
              className="flex items-center gap-1.5 rounded-full border border-zinc-300 px-3.5 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-200"
            >
              <IconSettings size={14} />
              Edit profile
            </Link>
          ) : (
            <FollowButton channelId={channel._id} initialFollowing={channel.isSubscribed} />
          )}
        </div>

        <h1 className="mt-3 font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          {channel.fullname}
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">@{channel.username}</p>

        <div className="mt-2 flex gap-4 text-sm">
          <span className="text-zinc-700 dark:text-zinc-300">
            <strong className="font-semibold text-zinc-900 dark:text-zinc-50">
              {formatCount(channel.subscribersCount)}
            </strong>{" "}
            followers
          </span>
          <span className="text-zinc-700 dark:text-zinc-300">
            <strong className="font-semibold text-zinc-900 dark:text-zinc-50">
              {formatCount(channel.channelsSubscribedTocount)}
            </strong>{" "}
            following
          </span>
        </div>
      </div>

      <Shelf
        title="Videos"
        seeAllHref={`/profile/${channel.username}/videos`}
        isEmpty={videos.length === 0}
        emptyMessage={isOwnProfile ? "You haven't posted a clip yet." : "No clips yet."}
      >
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {videos.map((v) => (
            <VideoCard key={v._id} video={v} />
          ))}
        </div>
      </Shelf>

      <Shelf
        title="Tweets"
        seeAllHref={`/profile/${channel.username}/tweets`}
        isEmpty={tweets.length === 0}
        emptyMessage={isOwnProfile ? "You haven't posted a one-liner yet." : "No tweets yet."}
      >
        <div className="flex flex-col gap-3">
          {tweets.map((t) => (
            <TweetCard key={t._id} tweet={t} onOpenComments={setOpenCommentsFor} />
          ))}
        </div>
      </Shelf>

      {isOwnProfile && (
        <>
          <Shelf
            title="Liked videos"
            isEmpty={likedVideos.length === 0}
            emptyMessage="Videos you like will show up here."
          >
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {likedVideos.map((v) => (
                <VideoCard key={v._id} video={v} />
              ))}
            </div>
          </Shelf>

          <Shelf
            title="Playlists"
            isEmpty={playlists.length === 0}
            emptyMessage="Save videos into a playlist to see them here."
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {playlists.map((p) => (
                <Link
                  key={p._id}
                  to={`/playlist/${p._id}`}
                  className="rounded-xl border border-zinc-200 p-3 text-sm font-medium text-zinc-900 hover:bg-surface-2 dark:border-zinc-800 dark:text-zinc-50 dark:hover:bg-surface-2-dark"
                >
                  {p.name}
                  <span className="mt-0.5 block text-xs font-normal text-zinc-400">
                    {p.videos.length} {p.videos.length === 1 ? "video" : "videos"}
                  </span>
                </Link>
              ))}
            </div>
          </Shelf>
        </>
      )}

      {openCommentsFor && (
        <CommentSheet
          isOpen={!!openCommentsFor}
          onClose={() => setOpenCommentsFor(null)}
          targetType="tweet"
          targetId={openCommentsFor}
        />
      )}
    </div>
  );
}
