import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Eraser } from "./Eraser";
import { EraserArt, WayHome } from "./WayHome";
import { World } from "@/components/World";
import "./lost.css";

export function Lost() {
  return (
    <World name="lost">
      <main id="main" className="page lost">
        <header className="page-head lost__head">
          <h1 className="display-lg">Page not found</h1>
          <p className="lede">There’s nothing at this address. It may have moved when the site was rebuilt.</p>
          <Link className="gr-btn gr-btn--primary gr-btn--lg" href="/">
            <span>Go home</span>
            <Icon name="arrowRight" />
          </Link>
        </header>
        <Eraser art={<EraserArt />}>
          <WayHome />
        </Eraser>
      </main>
    </World>
  );
}
