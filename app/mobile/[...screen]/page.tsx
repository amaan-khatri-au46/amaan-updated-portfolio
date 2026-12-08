import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExperienceScreen, ProfileScreen, ProjectScreen, ProjectsScreen, SkillsScreen } from "../../../components/mobile/screens";
import { projects } from "../../../components/portfolio/work/projects";

const screens = {
  projects: { title: "Projects", Component: ProjectsScreen },
  experience: { title: "Experience", Component: ExperienceScreen },
  skills: { title: "Skills", Component: SkillsScreen },
  profile: { title: "Profile", Component: ProfileScreen },
} as const;

type Props = { params: Promise<{ screen: string[] }> };

function resolveScreen(path: string[]) {
  if (path.length === 1 && Object.hasOwn(screens, path[0])) {
    return { screen: screens[path[0] as keyof typeof screens] };
  }
  if (path.length === 2 && path[0] === "projects") {
    const project = projects.find(({ slug }) => slug === path[1]);
    if (project) return { project };
  }
  notFound();
}

export function generateStaticParams() {
  return [
    ...Object.keys(screens).map((name) => ({ screen: [name] })),
    ...projects.map(({ slug }) => ({ screen: ["projects", slug] })),
  ];
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { screen, project } = resolveScreen((await params).screen);
  return {
    title: `${project?.title ?? screen?.title} | Amaan Khatri`,
    description: project?.summary,
  };
}

export default async function MobilePage({ params }: Props) {
  const { screen, project } = resolveScreen((await params).screen);
  if (project) return <ProjectScreen project={project} />;
  return <screen.Component />;
}
