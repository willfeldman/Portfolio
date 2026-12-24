import { Blob, Box, Dot, Line, Oval, Poly } from "@/components/ink/doodles";
import type { CardProject } from "@/components/ProjectCard";

const tagged = (...tags: string[]) => (p: CardProject) => p.tags.some((t) => tags.includes(t));

// The filters on the Projects page, each with a small drawing.
export const kinds: { label: string; match: (p: CardProject) => boolean; art: React.ReactNode }[] = [
  {
    label: "Everything",
    match: () => true,
    art: (
      <>
        <Box x={3} y={5} w={18} h={18} r={4} wash="var(--red-fill)" />
        <Oval cx={31} cy={14} w={17} wash="var(--blue-fill)" />
        <Poly points={[[12, 22], [23, 38], [3, 38]]} wash="var(--yellow-fill)" />
        <Box x={23} y={24} w={16} h={14} r={3} wash="var(--green-fill)" />
      </>
    ),
  },
  {
    label: "Apps",
    match: tagged("iOS", "macOS"),
    art: (
      <>
        <Box x={10} y={2} w={22} h={37} r={5} wash="var(--blue-fill)" />
        <Line points={[[18, 7], [24, 7]]} />
        <Box x={15} y={14} w={12} h={12} r={3} wash="var(--yellow-fill)" sw={2} />
        <Line points={[[17, 33], [25, 33]]} />
      </>
    ),
  },
  {
    label: "AI",
    match: tagged("Artificial Intelligence"),
    art: (
      <>
        <Line points={[[21, 11], [21, 4]]} />
        <Dot x={21} y={3.5} r={3} c="var(--red)" />
        <Box x={5} y={11} w={32} h={25} r={7} wash="var(--violet-fill)" />
        <Dot x={15} y={21} r={2.6} />
        <Dot x={27} y={21} r={2.6} />
        <Line points={[[15, 29], [21, 31], [27, 29]]} sw={2.2} />
      </>
    ),
  },
  {
    label: "Open source",
    match: tagged("Open source"),
    art: (
      <>
        <Line points={[[14, 6], [8, 9], [9, 17], [3, 21], [9, 25], [8, 33], [14, 36]]} stroke="var(--green)" sw={3.4} />
        <Line points={[[28, 6], [34, 9], [33, 17], [39, 21], [33, 25], [34, 33], [28, 36]]} stroke="var(--green)" sw={3.4} />
        <Dot x={16} y={21} r={2.2} />
        <Dot x={21.5} y={21} r={2.2} />
        <Dot x={27} y={21} r={2.2} />
      </>
    ),
  },
  {
    label: "Personal",
    match: tagged("Personal project"),
    art: <Blob points={[[21, 37], [7, 23], [4, 13], [12, 6], [21, 13], [30, 6], [38, 13], [35, 23]]} wash="var(--red-fill)" fill="var(--red)" gap={6} />,
  },
  {
    label: "For class",
    match: tagged("Class project"),
    art: (
      <>
        <Blob points={[[21, 14], [10, 11], [4, 21], [10, 35], [21, 36], [32, 35], [38, 21], [32, 11]]} wash="var(--red-fill)" />
        <Line points={[[21, 14], [22, 5]]} />
        <Blob points={[[23, 9], [29, 3], [36, 4], [30, 10]]} wash="var(--green-fill)" stroke="var(--green)" sw={2.2} />
      </>
    ),
  },
  {
    label: "Video",
    match: tagged("Final Cut Pro"),
    art: (
      <>
        <Box x={3} y={17} w={36} h={21} r={3} wash="var(--gray-fill)" />
        <Poly points={[[3, 14], [36, 4], [38, 11], [5, 20]]} wash="var(--yellow-fill)" />
        <Line points={[[13, 11], [16, 17]]} />
        <Line points={[[24, 8], [27, 14]]} />
      </>
    ),
  },
  {
    label: "Before ChatGPT",
    match: (p) => !!p.preGpt,
    art: (
      <>
        <Blob points={[[1, 31], [10, 26], [16, 15], [17, 5], [32, 3], [39, 8], [38, 14], [28, 16], [30, 25], [28, 38], [22, 38], [21, 31], [17, 38], [11, 38], [12, 32]]} wash="var(--green-fill)" />
        <Dot x={25} y={8.5} r={2} />
        <Line points={[[29, 20], [35, 22]]} sw={2.4} />
      </>
    ),
  },
];
