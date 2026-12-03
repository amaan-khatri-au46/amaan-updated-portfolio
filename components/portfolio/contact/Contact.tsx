const email = "kurehiamaan91@gmail.com";

export function Contact() {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="portfolio__inner contact__inner">
        <div className="contact__intro" data-reveal-group>
          <p className="portfolio__label" data-reveal>Contact</p>
          <h2 id="contact-title" data-reveal>Let&apos;s build something <span>extraordinary.</span></h2>
          <p className="contact__description" data-reveal>
            I&apos;m interested in building meaningful digital products, solving complex frontend
            engineering challenges and collaborating with ambitious teams worldwide.
          </p>
          <div className="contact__direct">
            <a className="contact__email" href={`mailto:${email}`}>{email}</a>
            <a className="contact__phone" href="tel:+919106822086">+91 91068 22086</a>
          </div>
        </div>
        <footer className="contact__footer">
          <p>Gujarat, India</p>
          <nav aria-label="Contact and résumé">
            <a href="https://www.linkedin.com/in/amaan-khatri-ab2b42266/">LinkedIn</a>
            <a href="https://github.com/amaan-khatri-au46">GitHub</a>
            <a href="/amaan-khatri-resume.pdf" download>Download résumé</a>
          </nav>
          <a className="contact__top" href="#top">Back to top</a>
        </footer>
      </div>
    </section>
  );
}
