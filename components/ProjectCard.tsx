import Link from "next/link";
import type { Project } from "@/content/site";
import { Doodle } from "@/components/ink/doodles";
import { Frame } from "@/components/ink/Rough";
import "@/components/indexes/projects.css";

export type CardProject = Pick<Project, "slug" | "title" | "made" | "preGpt" | "portrait" | "tags" | "description" | "image" | "alt" | "href" | "page" | "writeup">;

// A project as it hangs on the wall. The ones with their own page are big taped-up prints with a
// sticker on the corner; the rest are stickers with a snapshot tucked behind.
export function ProjectCard({ project: p }: { project: CardProject }) {
  return (
    <article className={`proj ${p.page ? "proj--star" : ""}`}>
      <div className="proj__art">
        <div className={`proj__shot boxed ${p.portrait ? "proj__shot--tall" : ""}`}>
          <Frame w={p.page ? 560 : 210} h={p.page ? 340 : 150} r={6} seed={p.slug.length * 3} />
          <img src={p.image} alt={p.alt} loading="lazy" draggable={false} />
        </div>
        <Doodle name={p.slug} size={p.page ? 190 : 180} className="proj__sticker" />
        {p.preGpt && (
          <span className="proj__stamp" title="Made before ChatGPT launched on Nov. 30, 2022">
            Pre-ChatGPT
          </span>
        )}
      </div>
      <div className="proj__text">
        <h2 className={p.page ? "heading" : "title"}>
          {!p.href ? p.title : p.href.startsWith("/") ? <Link href={p.href}>{p.title}</Link> : <a href={p.href}>{p.title}</a>}
        </h2>
        <p>{p.description}</p>
        {p.writeup?.map((text) => <p key={text}>{text}</p>)}
        <p className="proj__meta">
          <b>{p.made}</b> {p.tags.join(", ")}
        </p>
      </div>
    </article>
  );
}
