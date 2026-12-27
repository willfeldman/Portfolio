import type { Chapter } from "./types";

export const runflat: Chapter[] = [
  {
    title: "Getting back to my front door",
    text: [
      "Say I want to run four miles from my front door. I can pick a starting point and a distance and have Runflat draw a few loops back home.",
      "I can compare the hills on my phone before I head out. Once I’m running, a glance at my watch tells me how much of the next climb is left.",
    ],
    figures: [
      {
        src: "/stories/runflat/plan.webp",
        width: 800,
        height: 1740,
        alt: "The iPhone route planner shows a 1.85-mile run to the Panhandle with 181 feet of climbing.",
        caption: "The Wiggle saves 156 feet of climbing.",
      },
    ],
  },
  {
    title: "How the planner finds a way around",
    text: [
      "I used OpenStreetMap to see which streets and paths you can take on foot. Then I sampled the elevation along each one. A street that starts and ends at the same height can still have a big hill in the middle.",
      "The planner tries the same trip several times, giving uphill stretches a little more weight each time. You get to decide if the extra distance is worth it.",
      "I put the routing code on GitHub. The web planner includes maps for San Francisco and parts of New York, Seattle, Lisbon and Sydney. You can download a local map for another neighborhood and plan a route right in your browser.",
    ],
  },
];
