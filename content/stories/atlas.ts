import type { Chapter } from "./types";

export const atlas: Chapter[] = [
  {
    title: "Knowing the flag buys you no time on the capital",
    text: [
      "I keep a separate review schedule for each clue. You can recognize a country’s flag every time and still need to practice its capital tomorrow.",
      "I use FSRS-4.5, an open spaced repetition model, with its published defaults. After each answer, it estimates how hard that clue is for you and how many days it’ll take for your chance of remembering it to drop to 90%. That’s when Atlas asks again.",
      "If you miss, the clue comes back three questions later and is due for review within a day. Getting it right again today doesn’t push that review back. You’re still relearning it.",
      "Chad, Romania, Andorra and Moldova make up one group of look-alike flags. Mix up two of them and Atlas shows them side by side. It remembers the pair and offers each as a wrong answer for the other later on.",
    ],
    figures: [
      {
        src: "/stories/atlas/daily-mix.webp",
        alt: "The Learn tab shows Trunk waving beside a teal Daily Mix card with 67 places to review, progress of 9/12 and a Continue button. Practice options appear below.",
        width: 1100,
        height: 1077,
        caption:
          "The 12-question Daily Mix starts with the reviews you’re most likely to forget. The progress shown here is sample data.",
      },
    ],
  },
  {
    title: "Trunk sleeps in exactly one place",
    text: [
      "I gave Trunk nine poses. When a country search turns up nothing, Trunk gets out a magnifying glass. Meet your daily goal and Trunk carries a flame. The sleeping pose appears only in a reminder titled “Trunk misses you,” sent after three or more quiet days.",
      "The artwork sits on two sheets. A script finds each suitcase and matches loose marks, like the floating Z’s and the question mark, to the nearest one. Then it softens the edges and cuts out each pose. To update the art, I replace a sheet and run the script again.",
      "On some screens, Trunk hops into view. If you have Reduce Motion turned on, Trunk stays put.",
    ],
    figures: [
      {
        src: "/stories/atlas/trunk-six-poses.webp",
        alt: "Six drawings of a teal suitcase with an orange handle and travel stickers. Trunk cheers, waves, holds up a passport, sleeps under Z’s, carries a flame and looks puzzled under a question mark.",
        width: 1400,
        height: 873,
        caption:
          "Trunk cheers for a correct answer and looks puzzled when you miss.",
      },
      {
        src: "/stories/atlas/trunk-three-poses.webp",
        alt: "Trunk reads a world map, peers through a magnifying glass and waves from atop a globe.",
        width: 1400,
        height: 472,
        caption:
          "The second sheet adds three poses, including the one for an empty search.",
      },
    ],
  },
  {
    title: "How much of France fits in an outline",
    text: [
      "Include French Guiana in a picture of France and the familiar outline has to shrink to fit. Ecuador has the same problem with the Galápagos, and Spain with the Canary Islands.",
      "For the Shapes quiz, I kept nearby islands unless they were specks. Distant land had to be big to stay. Alaska stays with the United States, and Svalbard stays with Norway. I also brought the pieces of Russia and Fiji back together where the date line splits them across opposite edges of a flat map.",
      "I left out 27 countries whose main landmass covers less than about 580 square miles. That leaves 168 to recognize by outline alone. Shapes is a bonus round, so it doesn’t count toward mastering a country.",
    ],
    figures: [
      {
        src: "/stories/atlas/shape-chad.webp",
        alt: "A phone screen shows a rust-colored outline of Chad. Chad is selected and marked correct, with Trunk cheering below.",
        width: 598,
        height: 1300,
        caption:
          "After you answer, Atlas places the country in its region. Chad is in Middle Africa.",
      },
    ],
  },
  {
    title: "The blank rectangles on the map",
    text: [
      "Before version 1.1.1, a quick pan or zoom could leave blank rectangles on the map. I had a layer of ocean tiles underneath 258 separate country and territory layers. Removing the ocean tiles alone didn’t fix it.",
      "I switched to one renderer that draws the ocean, land, borders and highlighted answer together. It picks from four levels of detail, keeping the simplified outlines within half a point on screen. I still check your pin against the full outlines. A pin in Lesotho counts as Lesotho, even though South Africa surrounds it.",
      "You can still catch the edges redrawing briefly during a very fast pan. The borders come from Natural Earth, a public map dataset. Disputed borders follow that source and are not a political statement.",
    ],
    figures: [
      {
        src: "/stories/atlas/find-norway.webp",
        alt: "A phone screen asks you to find Norway on an unlabeled map of Europe and North Africa. Country borders are visible above the instruction to zoom in and tap to place a pin.",
        width: 598,
        height: 1300,
        caption:
          "If you miss Norway, Atlas tells you which country your pin landed in.",
      },
    ],
  },
];
