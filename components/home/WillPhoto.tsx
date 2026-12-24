import { curve, line, type Pt } from "@/lib/rough";
import "./will.css";

// Will's portrait, cut out and gone over in marker. The outline is traced from the photo, in its
// own pixels (1000 by 957), and runs off the bottom, so they stand behind whatever is below.
const edge: Pt[] = [
  [-10, 966], [-6, 922], [8, 882], [29, 842], [50, 802], [73, 766], [99, 730], [129, 698], [151, 662], [171, 622], [196, 586], [226, 550],
  [244, 510], [218, 475], [186, 442], [164, 402], [146, 362], [128, 322], [115, 278], [108, 234], [103, 190], [106, 146], [120, 102], [154, 72],
  [194, 55], [234, 39], [274, 25], [314, 9], [354, -8], [398, -3], [438, 17], [466, 50], [474, 90], [494, 127], [510, 166], [517, 210],
  [508, 254], [512, 298], [521, 342], [522, 386], [519, 430], [550, 456], [590, 472], [634, 481], [678, 487], [722, 494], [766, 507], [806, 528],
  [842, 551], [874, 579], [910, 610], [939, 646], [963, 682], [986, 718], [1008, 758], [1010, 802], [1010, 846], [1010, 890], [1010, 934], [1010, 966],
];
const shape = curve(edge, { seed: 1, rough: 0, passes: 1 });
const first = curve(edge, { seed: 7, rough: 2.4, passes: 1 });
const second = curve(edge, { seed: 11, rough: 5, passes: 1 });

export function WillPhoto() {
  return (
    <span className="will">
      <span className="will__view">
        <span className="will__pop">
          <svg className="will__back" viewBox="0 0 1000 957" aria-hidden="true">
            <pattern id="will-hatch" width="17" height="17" patternUnits="userSpaceOnUse" patternTransform="rotate(-42)">
              <path d="M0 5.5H17" stroke="var(--yellow)" strokeWidth="7.6" />
            </pattern>
            <path className="will__shade" d={shape} fill="url(#will-hatch)" />
            <path className="will__paper" d={shape} />
          </svg>
          <img
            src="/src/will.webp"
            srcSet="/src/will_small.webp 480w, /src/will.webp 1000w"
            sizes="(max-width: 760px) 90vw, (max-width: 1180px) 48vw, 680px"
            width={1000}
            height={957}
            alt="Will Feldman, smiling, in a teal jacket with a patterned fleece collar"
            draggable={false}
            fetchPriority="high"
          />
          <svg className="will__line" viewBox="0 0 1000 957" aria-hidden="true">
            <path d={first} />
            <path d={second} />
            <path className="will__hit" d={shape} />
          </svg>
        </span>
      </span>
      <svg className="will__base" viewBox="0 0 1000 14" preserveAspectRatio="none" aria-hidden="true">
        <path d={line(-70, 7, 1070, 7, { seed: 4, rough: 1.4 })} />
      </svg>
    </span>
  );
}

// Head and shoulders, leaning out of a marker circle.
export function WillBadge() {
  const ring: Pt[] = Array.from({ length: 17 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 - 2.2;
    return [100 + Math.cos(a) * 88, 112 + Math.sin(a) * 88];
  });
  return (
    <svg className="will-badge" viewBox="0 0 200 204" aria-hidden="true">
      <clipPath id="will-badge-clip">
        <path d="M12 -20H188V112A88 88 0 0 1 12 112Z" />
      </clipPath>
      <circle cx="100" cy="112" r="88" fill="var(--yellow-fill)" />
      <image href="/src/will_small.webp" x="-2" y="6" width="246" height="235.4" clipPath="url(#will-badge-clip)" />
      <path className="will-badge__ring" d={curve(ring, { seed: 3, rough: 1.6 })} />
    </svg>
  );
}
