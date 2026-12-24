import { CopyEmail } from "@/components/CopyEmail";
import { Icon } from "@/components/Icon";
import { Frame } from "@/components/ink/Rough";
import { Greetings } from "@/components/people/Greetings";
import { Postcard } from "@/components/people/Postcard";
import { World } from "@/components/World";
import { contactCopy } from "@/content/pages";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/pages";
import { ContactLd } from "@/lib/structured-data";
import "@/components/people/contact.css";

export const metadata = pageMeta("/contact");

export default function Contact() {
  return (
    <World name="contact">
      <main id="main" className="page pc">
        <ContactLd />
        <header className="pc-head">
          <h1>Get in touch</h1>
          <Greetings city={site.location.split(",")[0]} />
          <div>
            <p className="lede">{contactCopy.lede}</p>
            <div className="row-wrap">
              <a className="gr-btn gr-btn--primary gr-btn--lg" href={`mailto:${site.email}`}>
                <Icon name="mail" />
                <span>{site.email}</span>
              </a>
              <CopyEmail />
            </div>
          </div>
        </header>
        <section className="pc-desk" aria-labelledby="card-title">
          <h2 id="card-title" className="sr-only">
            Send me a postcard
          </h2>
          <Postcard to={site.location} />
        </section>
        <section className="pc-more" aria-labelledby="ways-title">
          <div className="prose">
            <h2 id="ways-title" className="heading">
              Other ways to reach me
            </h2>
            {contactCopy.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <ul className="pc-links">
            {contactCopy.links.map((l, i) => (
              <li key={l.label}>
                <a className="boxed" href={l.href}>
                  <Frame w={260} h={80} r={12} seed={i + 5} fill="var(--paper)" fillStyle="solid" sw={2.5} />
                  <span>{l.label}</span>
                  <b>{l.value}</b>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </World>
  );
}
