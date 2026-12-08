import type { IconName } from "./icons";

export const tabs = [
  { label: "Home", path: "/", icon: "home" },
  { label: "Projects", path: "/mobile/projects", icon: "projects" },
  { label: "Experience", path: "/mobile/experience", icon: "experience" },
  { label: "Skills", path: "/mobile/skills", icon: "skills" },
  { label: "Profile", path: "/mobile/profile", icon: "profile" },
] as const satisfies readonly { label: string; path: string; icon: IconName }[];
