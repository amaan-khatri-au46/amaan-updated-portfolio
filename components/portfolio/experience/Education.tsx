import { education } from "./education-data";

export function Education() {
  return (
    <section id="education" className="education" aria-labelledby="education-title">
      <div className="portfolio__inner education__inner" data-reveal-group>
        <h2 id="education-title" data-reveal>Education &amp; certifications</h2>
        <ul className="education__list">
          {education.map(({ qualification, institution, year }) => (
            <li key={qualification}>
              <time dateTime={year}>{year}</time>
              <div>
                <h3>{qualification}</h3>
                <p>{institution}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
