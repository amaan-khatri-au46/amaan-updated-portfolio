"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ProjectPreview } from "./ProjectPreview";
import { projects, type Project } from "./projects";

const desktop = "(min-width: 1000px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";
const travel = 0.9;

function LiveProjectLink({ url }: { url: string }) {
  return <a className="work-case-button work-case-button--live" href={url} target="_blank" rel="noopener noreferrer" aria-label="Open live project in a new tab">
    Live project <span aria-hidden="true">↗</span>
  </a>;
}

export function SelectedWork() {
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const position = useRef<ScrollTrigger | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const active = useRef(0);
  const [caseStudy, setCaseStudy] = useState<Project | null>(null);

  useLayoutEffect(() => {
    if (!stage.current || !track.current) return;
    const frame = stage.current;
    const rail = track.current;
    const slides = [...rail.querySelectorAll<HTMLElement>(".work-slide")];
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add(desktop, () => {
      frame.dataset.pinned = "true";
      let current = -1;
      const update = (raw: number) => {
        const progress = Math.min(raw / travel, 1);
        frame.style.setProperty("--work-progress", String(progress));
        const offset = progress * (slides.length - 1);
        slides.forEach((slide, i) => {
          const distance = gsap.utils.clamp(-1, 1, offset - i);
          slide.style.setProperty("--visual-shift", `${distance * 23}px`);
        });
        const index = Math.round(offset);
        if (index === current) return;
        const focused = document.activeElement;
        if (current >= 0 && slides[current].contains(focused)) frame.focus({ preventScroll: true });
        current = index;
        slides.forEach((slide, i) => { slide.inert = i !== index; });
        active.current = index;
      };

      update(0);
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: frame,
          start: "top top",
          end: () => `+=${frame.clientHeight * 3.6}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: ({ progress: value }) => update(value),
          onRefresh: ({ progress: value }) => update(value),
        },
      });
      timeline.to(rail, { xPercent: -100 * (slides.length - 1), ease: "none", duration: travel });
      timeline.to({}, { duration: 1 - travel });
      position.current = timeline.scrollTrigger ?? null;

      return () => {
        position.current = null;
        delete frame.dataset.pinned;
        slides.forEach((slide) => {
          slide.inert = false;
          slide.style.removeProperty("--visual-shift");
        });
        frame.style.removeProperty("--work-progress");
      };
    }, frame);
    return () => media.revert();
  }, []);

  useEffect(() => {
    const modal = dialog.current;
    if (caseStudy && modal && !modal.open) modal.showModal();
  }, [caseStudy]);

  function jump(index: number) {
    const trigger = position.current;
    if (!trigger || index < 0 || index >= projects.length) return;
    const progress = index / (projects.length - 1) * travel;
    window.scrollTo({ top: Math.ceil(trigger.start + (trigger.end - trigger.start) * progress), behavior: "smooth" });
  }

  return (
    <section className="work-showcase" aria-label="Featured projects">
      <div className="work-stage" ref={stage} tabIndex={0} aria-label="Project showcase" onKeyDown={(event) => {
        if (!position.current || event.target !== event.currentTarget) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        jump(active.current + (event.key === "ArrowRight" ? 1 : -1));
      }}>
        <div className="work-window">
          <div className="work-track" ref={track}>
            {projects.map((project) => (
              <article key={project.id} className="work-slide" aria-labelledby={`work-${project.slug}`}>
                <div className="work-slide__content">
                  <div className="work-slide__copy">
                    <p className="work-slide__category">{project.category}</p>
                    <h3 id={`work-${project.slug}`}>{project.title}</h3>
                    <p className="work-slide__summary">{project.summary}</p>
                    <div className="work-slide__actions">
                      {project.liveUrl && <LiveProjectLink url={project.liveUrl} />}
                      <button className="work-case-button" type="button" onClick={(event) => {
                        opener.current = event.currentTarget;
                        setCaseStudy(project);
                      }}>View case study <span aria-hidden="true">→</span></button>
                    </div>
                  </div>
                  <ProjectPreview project={project} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
      <dialog className={`work-dialog work-dialog--${caseStudy?.slug ?? "default"}`} ref={dialog} aria-labelledby="work-case-title" onClose={() => {
        setCaseStudy(null);
        if (opener.current?.closest("[inert]")) stage.current?.focus({ preventScroll: true });
        else opener.current?.focus({ preventScroll: true });
      }}>
        {caseStudy && <>
          <form method="dialog" className="work-dialog__bar"><button className="work-dialog__close" aria-label="Close case study" autoFocus>×</button></form>
          <div className="work-dialog__body">
            <div className="work-dialog__hero">
              <header className="work-dialog__intro">
                <p className="work-slide__category">{caseStudy.category}</p>
                <h3 id="work-case-title">{caseStudy.title}</h3>
                <p>{caseStudy.description}</p>
                {caseStudy.liveUrl && <div className="work-dialog__actions"><LiveProjectLink url={caseStudy.liveUrl} /></div>}
              </header>
              <ProjectPreview key={caseStudy.id} project={caseStudy} />
            </div>
            <div className="work-dialog__details">
              {caseStudy.achievement && <section className="work-dialog__result"><h4>Result</h4><p>{caseStudy.achievement}</p></section>}
              <section><h4>My role</h4><p>{caseStudy.responsibilities}</p></section>
              <section><h4>Engineering challenge</h4><p>{caseStudy.challenge}</p></section>
              <section><h4>Key features</h4><ul>{caseStudy.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>
              <section><h4>Technologies</h4><ul className="work-dialog__tech">{caseStudy.technologies.map((tech) => <li key={tech}>{tech}</li>)}</ul></section>
            </div>
            {caseStudy.video && <video controls preload="none" src={caseStudy.video} />}
            {caseStudy.githubUrl && <p><a href={caseStudy.githubUrl}>GitHub repository</a></p>}
          </div>
        </>}
      </dialog>
    </section>
  );
}
