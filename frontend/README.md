# KomedyClub Frontend

React + TypeScript + Tailwind v4 frontend for the KomedyClub backend, built to match its API contracts exactly.

## Setup

```bash
npm install
cp .env.example .env
# edit .env and set VITE_API_BASE_URL to your backend, e.g.:
# VITE_API_BASE_URL=http://localhost:8000/api/v1
npm run dev
```

Opens at `http://localhost:5173`.

## Before you run it - one backend fix needed

`getUserChannelProfile` in `user.controllers.js` needs `_id:1` added to its `$project` stage. Without it, the Profile page can't fetch that user's videos/tweets/playlists, and the Follow button can't work, because the channel's own ID never makes it into the API response. See the conversation for the exact line to add.

## What's built

- **Auth**: register, login, logout, session restore on load, refresh-token retry handled automatically via an axios interceptor
- **Guest browsing**: Home feed and Tweets feed work without logging in; liking/following/commenting/uploading opens a shared login-gate modal
- **Home feed**: vertical reel player, For you / Following tabs (Following is a placeholder - the backend endpoint for it doesn't exist yet, flagged during the build), infinite scroll, swipe (mobile) or arrow keys (desktop) to move between clips, swipe/arrow-right to jump to Tweets
- **Tweets feed**: compose box with a live 100-word counter, Latest/Top sort, infinite scroll, swipe/arrow-left back to Reels
- **Watch page**: direct-link route for a single video
- **Comments**: shared list+composer component, shown as a bottom sheet on mobile and an inline side panel on desktop
- **Profile**: own vs. others' view - Videos/Tweets shelves always show, Liked/Playlists shelves only show on your own profile; Follow button on others' profiles
- **Playlist detail, Dashboard (creator stats + manage videos), Settings (theme, profile, password), Search, Upload** - all wired to their real endpoints
- **Responsive by design, not by accident**: one codebase, Tailwind breakpoints for most layout shifts, a `useIsDesktop` hook for the few places (Watch, Home) that need a structurally different layout, not just a rearranged one
- **Error handling**: every data fetch goes through a shared `useAsync` hook - failures render an `ErrorCard` with a retry button instead of crashing; an app-level `ErrorBoundary` catches anything unexpected so a broken page never white-screens the whole app
- **Theme**: dark/light toggle, stored per-device (`localStorage`), not synced to the account

## Known gaps (carried over from what we discussed, not fixed here)

- Following feed has no backend endpoint yet - shows an honest empty state instead of erroring
- `ReelPlayer`'s follow button always starts as "not following," since `getAllVideos` doesn't return per-video subscription status
- Comment likes (`toggleCommentLike` exists on the backend) have no UI yet
- No tweet text search - `getAllTweets` doesn't support a `query` param, so Search only covers videos

## Folder structure

```
src/
├── api/          one file per backend resource, typed to match exact response shapes
├── components/   layout, common (shared UI), video, tweet, comment
├── hooks/        useAsync, useMediaQuery, useSwipeNavigation, useKeyboardNav, useInfiniteScroll
├── lib/          utils.ts (formatting), errors.ts (error message extraction)
├── pages/        one file per route
├── routes/       router.tsx
└── store/        Zustand: auth, theme, auth-gate
```
