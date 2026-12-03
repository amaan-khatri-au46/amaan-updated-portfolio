import { Education } from "../components/portfolio/experience/Education";
import { Contact } from "../components/portfolio/contact/Contact";
import { Experience } from "../components/portfolio/experience/Experience";
import { SkillConstellation } from "../components/portfolio/skills/SkillConstellation";
import { SelectedWork } from "../components/portfolio/work/SelectedWork";
import { aboutCopy, achievements } from "../components/portfolio/about-content";
import { ParticlePassage } from "../components/portfolio/ParticlePassage";
import { ScrollStory } from "../components/portfolio/ScrollStory";

export default function Home() {
  return (
    <ScrollStory>
      <div className="particle-passage">
        <ParticlePassage />
        <section id="about" className="about" aria-labelledby="about-title">
          <div className="portfolio__inner">
            <div className="about__opening" data-reveal-group>
              <p className="portfolio__label" data-reveal>About</p>
              <h2 id="about-title" data-reveal>
                I turn complex ideas into <span>seamless digital experiences.</span>
              </h2>
            </div>
            <div className="about__copy" data-reveal-group>
              {aboutCopy.map((paragraph) => <p key={paragraph} data-reveal>{paragraph}</p>)}
            </div>
            <dl className="about__metrics" data-reveal-group>
              {achievements.map(({ from, to, suffix, label }, index) => (
                <div key={label} className="about__metric" data-reveal>
                  <dt>{label}</dt>
                  <dd>
                    <span className="portfolio__sr-only">{from ? `${from} to ${to}` : `${to}${suffix}`}</span>
                    <span aria-hidden="true">
                      {from > 0 && <>{from}<span className="about__metric-accent"> → </span></>}
                      <span data-metric-value={index}>{to}</span>
                      {suffix && <span className="about__metric-accent">{suffix}</span>}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        <section id="selected-work" className="work-arrival" aria-labelledby="work-title">
          <div className="work-arrival__content portfolio__inner" data-reveal-group>
            <div className="work-arrival__line" aria-hidden="true" />
            <h2 id="work-title" data-reveal>Selected Work</h2>
          </div>
        </section>
        <SelectedWork />
        <SkillConstellation />
        <Experience />
        <Education />
        <Contact />
      </div>
    </ScrollStory>
  );
}
