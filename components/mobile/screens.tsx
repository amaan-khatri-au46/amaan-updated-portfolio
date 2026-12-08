import Image from "next/image";
import Link from "next/link";
import { aboutCopy, achievements } from "../portfolio/about-content";
import { contact } from "../portfolio/contact/contact-data";
import { education } from "../portfolio/experience/education-data";
import { experience } from "../portfolio/experience/experience-data";
import { skillGroups } from "../portfolio/skills/skills-data";
import { projects, type Project } from "../portfolio/work/projects";
import { Icon } from "./icons";
import { MobileHeroTitle } from "./MobileHeroTitle";
import { SwipeDeck } from "./SwipeDeck";

function Tags({ values }: { values: readonly string[] }) {
  return <ul className="m-tags">{values.map((value) => <li key={value}>{value}</li>)}</ul>;
}

type Screenshot = NonNullable<Project["images"]>[number];

function ProjectImage({ image, thumbnail = false }: { image: Screenshot; thumbnail?: boolean }) {
  return (
    <div className="m-project-image">
      <Image src={image.src} alt={thumbnail ? "" : image.label} fill
        sizes={thumbnail ? "(max-width: 500px) 86vw, 500px" : "(max-width: 600px) 92vw, 560px"} />
    </div>
  );
}

const projectCoverIcons = { rental: "projects", estate: "pin", recruitment: "profile" } as const;

function ProjectCover({ project }: { project: Project }) {
  const image = project.images?.[0];
  if (image) return <ProjectImage image={image} thumbnail />;
  const icon = projectCoverIcons[project.slug as keyof typeof projectCoverIcons] ?? "projects";
  return <div className="m-project-cover" data-theme={project.slug} aria-hidden="true"><Icon name={icon} /></div>;
}

function ProjectCard({ project, variant = "feature" }: { project: Project; variant?: "feature" | "compact" | "deck" }) {
  return (
    <Link className={`m-project m-project-${variant}`} data-scene={variant === "deck" ? undefined : variant === "compact" ? "row" : "cover"}
      href={`/mobile/projects/${project.slug}`} scroll={false} prefetch={false} data-project-link>
      <ProjectCover project={project} />
      <div className="m-project-copy">
        <p className="m-kicker">{project.category}</p>
        <h3>{project.title}</h3>
        {variant === "feature" && <Tags values={project.technologies.slice(0, 3)} />}
      </div>
      <span className="m-project-arrow"><Icon name="arrow" /></span>
    </Link>
  );
}

function Metrics() {
  return (
    <dl className="m-metrics">
      {achievements.slice(0, 2).map(({ to, suffix, label }) => (
        <div key={label} data-scene="metric"><dt>{label}</dt><dd>{to}{suffix}</dd></div>
      ))}
    </dl>
  );
}

export function HomeScreen() {
  const featured = projects.slice(0, 2);
  return (
    <>
      <section className="m-hero">
        <MobileHeroTitle name="Amaan Khatri" designation="Frontend Developer" />
        <div className="m-home-intro">
          <p data-scene="sparkle">I build scalable web applications with React, Next.js and TypeScript.</p>
          <div className="m-hero-actions">
            <Link data-scene="control" className="m-action m-primary" href="/mobile/projects" scroll={false} prefetch={false}>
              Explore work <Icon name="arrow" />
            </Link>
            <a data-scene="control" className="m-action m-quiet" href={contact.resume} download><Icon name="download" /> Résumé</a>
          </div>
        </div>
      </section>

      <section className="m-section">
        <div className="m-row m-between">
          <h2 data-scene="sparkle">Selected work</h2>
          <Link data-scene="control" className="m-text-link" href="/mobile/projects" scroll={false} prefetch={false}>All projects <Icon name="next" /></Link>
        </div>
        <SwipeDeck count={featured.length} label="featured projects">
          {featured.map((project) => <li key={project.id}><ProjectCard project={project} variant="deck" /></li>)}
        </SwipeDeck>
      </section>

      <section className="m-section m-home-career">
        <div className="m-row m-between">
          <h2 data-scene="sparkle">Experience</h2>
          <Link data-scene="control" className="m-text-link" href="/mobile/experience" scroll={false} prefetch={false}>Career timeline <Icon name="next" /></Link>
        </div>
        <Metrics />
        <div className="m-latest" data-scene="">
          <span className="m-category-icon"><Icon name="experience" /></span>
          <div><h3>{experience[0].company}</h3><p>{experience[0].dates}</p></div>
        </div>
      </section>
    </>
  );
}

export function ProjectsScreen() {
  return (
    <>
      <header className="m-screen-heading">
        <p className="m-kicker" data-scene="">{projects.length} case studies</p>
        <h1 data-scene="text">Selected work</h1>
      </header>
      <section className="m-section" aria-label="Featured case study"><ProjectCard project={projects[0]} /></section>
      <section className="m-section m-index-list" aria-label="More case studies">
        {projects.slice(1).map((project) => <ProjectCard key={project.id} project={project} variant="compact" />)}
      </section>
    </>
  );
}

export function ProjectScreen({ project }: { project: Project }) {
  const screenshots = project.images ?? [];
  return (
    <>
      <header className="m-screen-heading m-case-heading">
        <p className="m-kicker" data-scene="">{project.category}</p>
        <h1 data-scene="text">{project.title}</h1>
        <p data-scene="">{project.summary}</p>
        {(project.liveUrl || project.githubUrl) && (
          <div className="m-row">
            {project.liveUrl && <a data-scene="control" className="m-action m-primary" href={project.liveUrl}>Live demo <Icon name="external" /></a>}
            {project.githubUrl && <a data-scene="control" className="m-action m-quiet" href={project.githubUrl}>GitHub <Icon name="external" /></a>}
          </div>
        )}
      </header>
      {screenshots.length > 0 ? (
        <SwipeDeck treatment="gallery" count={screenshots.length} label="project screenshots">
          {screenshots.map((image) => (
            <li key={image.src}><figure className="m-screenshot"><ProjectImage image={image} /><figcaption>{image.label}</figcaption></figure></li>
          ))}
        </SwipeDeck>
      ) : <ProjectCover project={project} />}
      {project.achievement && <div className="m-outcome" data-scene="highlight"><Icon name="spark" /><p>{project.achievement}</p></div>}
      <div className="m-case-notes">
        <div><h2 data-scene="text">Overview</h2><p data-scene="">{project.description}</p></div>
        <div><h2 data-scene="text">My responsibilities</h2><p data-scene="">{project.responsibilities}</p></div>
        <div><h2 data-scene="text">Engineering challenge</h2><p data-scene="">{project.challenge}</p></div>
        <div><h2 data-scene="text">Features</h2><ul data-scene="" className="m-bullets">{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>
        <div><h2 data-scene="text">Technology stack</h2><div data-scene=""><Tags values={project.technologies} /></div></div>
      </div>
    </>
  );
}

export function ExperienceScreen() {
  return (
    <>
      <header className="m-screen-heading"><h1 data-scene="text">Experience</h1></header>
      <Metrics />
      <ol className="m-timeline">
        {experience.map((job) => (
          <li key={job.company}>
            <p className="m-kicker" data-scene="">{job.dates}</p>
            <h2 data-scene="text">{job.company}</h2>
            <p data-scene="">{job.role}</p>
            <div className="m-role-projects">
              {job.projects.map((project) => (
                <details data-scene="timeline" className="m-disclosure" key={project.title}>
                  <summary>{project.title}</summary>
                  {"result" in project && <p className="m-result">{project.result.score} · {project.result.label}</p>}
                  <ul className="m-bullets">{project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                </details>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export function SkillsScreen() {
  return (
    <>
      <header className="m-screen-heading"><h1 data-scene="text">Toolkit</h1><p data-scene="">Languages, frameworks and tools I work with.</p></header>
      <div className="m-skill-bank">
        {skillGroups.map((group, index) => (
          <details data-scene="toolkit" className="m-skill" key={group.name} name="m-skills" open={index === 0}>
            <summary>
              <span className="m-category-icon"><Icon name={index < 3 ? "layers" : index < 6 ? "skills" : "terminal"} /></span>
              <span>{group.name}</span>
            </summary>
            <p>{group.description}</p>
            <Tags values={group.tools} />
          </details>
        ))}
      </div>
    </>
  );
}

export function ProfileScreen() {
  return (
    <>
      <header className="m-screen-heading m-profile-head">
        <MobileHeroTitle name="Amaan Khatri" designation="Frontend Developer" />
        <p className="m-location" data-scene=""><Icon name="pin" />{contact.location}</p>
        <div className="m-row">
          <a data-scene="control" className="m-action m-primary" href={`mailto:${contact.email}`}><Icon name="mail" /> Email me</a>
          <a data-scene="control" className="m-action m-quiet" href={contact.resume} download><Icon name="download" /> Résumé</a>
        </div>
      </header>
      <section className="m-section m-profile-copy">
        <h2 data-scene="text">About me</h2>
        {aboutCopy.map((paragraph) => <p key={paragraph} data-scene="">{paragraph}</p>)}
      </section>
      <section className="m-section m-profile-copy">
        <h2 data-scene="text">Education &amp; certifications</h2>
        {education.map((item) => (
          <div className="m-education" data-scene="" key={item.qualification}>
            <time dateTime={item.year}>{item.year}</time>
            <div><h3>{item.qualification}</h3><p>{item.institution}</p></div>
          </div>
        ))}
      </section>
      <section className="m-section m-profile-copy">
        <h2 data-scene="text">Get in touch</h2>
        <p data-scene="">{contact.introduction}</p>
        <div className="m-contact-list">
          <a data-scene="control" href={`mailto:${contact.email}`}>{contact.email}<Icon name="mail" /></a>
          <a data-scene="control" href={contact.phoneUrl}>{contact.phone}<Icon name="arrow" /></a>
          <a data-scene="control" href={contact.linkedin}>LinkedIn <Icon name="external" /></a>
          <a data-scene="control" href={contact.github}>GitHub <Icon name="external" /></a>
        </div>
      </section>
    </>
  );
}
