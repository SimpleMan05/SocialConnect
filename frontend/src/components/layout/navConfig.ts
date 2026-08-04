import {
  IconHome,
  IconSearch,
  IconSquareRoundedPlus,
  IconMessage2,
  IconUser,
} from "@tabler/icons-react";
import type { Icon } from "@tabler/icons-react";

export interface NavItem {
  to: string;
  label: string;
  icon: Icon;
  /** requires a logged-in user - guests trigger the login gate instead of navigating */
  requiresAuth?: boolean;
}

export const primaryNavItems: NavItem[] = [
  { to: "/", label: "Home", icon: IconHome },
  { to: "/search", label: "Search", icon: IconSearch },
  { to: "/upload", label: "Create", icon: IconSquareRoundedPlus, requiresAuth: true },
  { to: "/tweets", label: "Tweets", icon: IconMessage2 },
  { to: "/profile/me", label: "Profile", icon: IconUser, requiresAuth: true },
];
