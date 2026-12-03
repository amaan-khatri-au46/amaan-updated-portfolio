"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";
import { experience } from "./experience-data";

export function Experience() {
  const timeline = useRef<HTMLOListElement>(null);

  useLayoutEffect(() => {
    const list = timeline.current;
    if (!list) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".experience__trace", { scaleY: 0 }, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: list, start: "top 75%", end: "clamp(bottom 68%)", scrub: 0.4 },
      });
    }, list);
    return () => media.revert();
  }, []);

  return (
    <section id="experience" className="experience" aria-labelledby="experience-title">
      <div className="portfolio__inner">
        <header className="experience__header" data-reveal-group>
          <h2 id="experience-title" data-reveal>Experience</h2>
        </header>
        <ol className="experience__timeline" ref={timeline}>
          {experience.map(({ company, role, dates, projects }, index) => (
            <li key={company} className="experience__entry" data-reveal-group>
              {index === 0 && <span className="experience__trace" aria-hidden="true" />}
              <span className="experience__marker" aria-hidden="true" />
              <p className="experience__dates" data-reveal>{dates}</p>
              <div className="experience__content">
                <h3 data-reveal>{company}</h3>
                <p className="experience__role" data-reveal>{role}</p>
                <div className="experience__projects">
                  {projects.map((project) => (
                    <article key={project.title} className="experience-project" data-experience-project data-reveal-group>
                      <span className="experience-project__star" aria-hidden="true" />
                      <h4>{project.title}</h4>
                      {"result" in project && (
                        <p className="experience-project__result">
                          <strong>{project.result.score}</strong>
                          <span>{project.result.label}</span>
                        </p>
                      )}
                      <ul>
                        {project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                      </ul>
                    </article>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
