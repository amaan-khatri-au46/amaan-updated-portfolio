import { type CSSProperties, useRef, useState } from "react";
import type { Project } from "./projects";

const workflowNodes = [
  { icon: "↳", kind: "Trigger", name: "Request intake" },
  { icon: "✧", kind: "Process", name: "AI agent" },
  { icon: "✓", kind: "Output", name: "Send response" },
];

function Workflow() {
  const [selected, setSelected] = useState(1);

  return <div className="work-demo__graph" role="group" aria-label="Conceptual workflow steps">
    <div className="work-demo__connection" aria-hidden="true" />
    {workflowNodes.map(({ icon, kind, name }, index) => (
      <button type="button" key={kind} className="work-demo__node" aria-pressed={index === selected}
        onClick={() => setSelected(index)}>
        <i aria-hidden="true">{icon}</i><span><small>{kind}</small>{name}</span>
      </button>
    ))}
  </div>;
}

function Learning() {
  return <div className="work-demo__lesson">
    <div className="work-demo__lesson-art"><div /></div>
    <div className="work-demo__quiz"><small>SPANISH PRACTICE</small><strong>At the market</strong>
      <div>¿Cómo se dice “apple”?</div><b>Manzana <span>✓</span></b><div>Naranja</div>
    </div>
    <div className="work-demo__chat"><small>CONVERSATION</small> ¿Cuánto cuesta?</div>
  </div>;
}

function Rental() {
  return <div className="work-demo__rental">
    <div className="work-demo__computer"><div /></div>
    <div className="work-demo__rental-copy"><small>DEVICE RENTAL</small><strong>Studio laptop</strong><span>Choose a plan</span><div>Monthly <b>✓</b></div><div>Quarterly</div></div>
    <div className="work-demo__phone"><i /><small>Your plan</small><b>Monthly</b><span>Continue</span></div>
  </div>;
}

function Estate() {
  return <div className="work-demo__estate">
    <div className="work-demo__map"><i /><i /><i /><i /><span>RIVERSIDE</span></div>
    <div className="work-demo__listings"><small>PROPERTY SEARCH</small><strong>Riverside</strong><div>River House</div><div>Park View</div><div>Canal Studio</div></div>
  </div>;
}

function Recruitment() {
  return <div className="work-demo__recruitment">
    <div className="work-demo__profile"><i>AE</i><div><small>SAMPLE PROFILE</small><strong>Alex Ellis</strong>Frontend Engineer</div></div>
    <div className="work-demo__message"><small>OUTREACH DRAFT</small><p>Hi Alex, your work on accessible interfaces caught my eye.</p><div /></div>
  </div>;
}

const visuals = { workflow: Workflow, learning: Learning, rental: Rental, estate: Estate, recruitment: Recruitment };

function ScreenshotGallery({ project, images }: { project: Project; images: NonNullable<Project["images"]> }) {
  const [selected, setSelected] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const image = images[selected];
  const count = `${selected + 1} / ${images.length}`;

  function step(direction: number) {
    setSelected((current) => (current + direction + images.length) % images.length);
  }

  const navigation = <div className="work-gallery__arrows">
    <button type="button" aria-label="Previous screenshot" onClick={() => step(-1)}>←</button>
    <button type="button" aria-label="Next screenshot" onClick={() => step(1)}>→</button>
  </div>;

  return <>
    <div className={`work-preview work-gallery work-preview--${project.slug}`}>
      <button className="work-demo work-gallery__image" type="button" onClick={() => viewer.current?.showModal()} aria-label={`Enlarge ${image.label} screenshot`}>
        <img src={image.src} loading="lazy" alt="" />
        <span className="work-gallery__expand" aria-hidden="true">⤢</span>
      </button>
      <div className="work-gallery__caption">
        <span aria-live="polite">{image.label} <small>{count}</small></span>
        {navigation}
      </div>
      <div className="work-gallery__views" style={{ "--gallery-columns": images.length } as CSSProperties } role="group" aria-label={`${project.title} screenshots`}>
        {images.map(({ src, label }, index) => (
          <button key={src} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
            <img src={src} loading="lazy" alt="" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
    <dialog className="work-gallery-viewer" ref={viewer} aria-label={`${project.title} screenshot viewer`} onKeyDown={(event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    }}>
      <div className="work-gallery-viewer__bar">
        <span aria-live="polite">{image.label} <small>{count}</small></span>
        {navigation}
        <form method="dialog"><button className="work-case-button" autoFocus>Close</button></form>
      </div>
      <img src={image.src} alt={image.label} loading="lazy" />
    </dialog>
  </>;
}

export function ProjectPreview({ project }: { project: Project }) {
  if (project.images?.length) return <ScreenshotGallery project={project} images={project.images} />;
  const Visual = visuals[project.slug as keyof typeof visuals];

  return <figure className={`work-preview work-preview--${project.slug}`}>
    <div className="work-demo" aria-hidden={project.slug !== "workflow" ? true : undefined}>
      <Visual />
    </div>
    <figcaption>Concept preview</figcaption>
  </figure>;
}
