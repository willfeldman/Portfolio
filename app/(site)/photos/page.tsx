import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Gallery } from "@/components/people/Gallery";
import { World } from "@/components/World";
import { photoCount } from "@/content/site";
import { pageMeta } from "@/lib/pages";
import { PhotosLd } from "@/lib/structured-data";
import "@/components/people/photos.css";

export const metadata = pageMeta("/photos");

export default function Photos() {
  return (
    <World name="photos">
      <main id="main" className="page page--tight">
        <PhotosLd />
        <Link className="gr-btn gr-btn--ghost back-link" href="/about">
          <Icon name="arrowLeft" size={16} />
          <span>About</span>
        </Link>
        <header className="page-head" style={{ marginTop: -16 }}>
          <h1 className="display-lg">Through the lens</h1>
          <p className="lede">{photoCount} photos from along the way.</p>
        </header>
        <Gallery />
      </main>
    </World>
  );
}
