import Link from "next/link";
import { site } from "@/content/site";
import { Icon } from "./Icon";
import { CopyEmail } from "./CopyEmail";
import { HighFive } from "./people/HighFive";
import "./people/footer.css";

export function Footer() {
  return (
    <footer id="contact" className="site-footer">
      <div className="ft">
        <div className="ft-talk">
          <div>
            <h2>Let’s talk.</h2>
            <div className="row-wrap">
              <a className="gr-btn gr-btn--primary gr-btn--lg" href={`mailto:${site.email}`}>
                <Icon name="mail" />
                <span>{site.email}</span>
              </a>
              <CopyEmail />
            </div>
          </div>
          <HighFive />
        </div>
        <ul className="ft-links">
          <li>
            <a href={site.github}>GitHub</a>
          </li>
          <li>
            <a href={site.linkedin}>LinkedIn</a>
          </li>
          <li>
            <a href={site.appStore}>App Store</a>
          </li>
          <li>
            <a href={site.resume}>Resume</a>
          </li>
          <li>
            <Link href="/privacy">Privacy</Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
