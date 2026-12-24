import type { Chapter } from "./types";

export const inReserve: Chapter[] = [
  {
    title: "Six bodies, 588 ways to move",
    text: [
      "There isn’t a single video in the app. Each demo is a small file that tells a 3D body how to move. The iPhone draws the movement as it happens, so you can turn a lift around mid-rep or slow it to quarter speed. I use six body models across all 588 motion files. Small files add up. The motions account for about 206 MB of the roughly 268 MB download.",
      "I gave each exercise its own starting camera angle. The camera takes in the full movement from that angle, so it can stay put through the whole rep. In 55 exercises, the orange highlights shift as different muscles take over.",
      "The base body model comes from the MakeHuman community (Data Collection AB, Joel Palmius and Jonas Hauquier), CC0 1.0. The exercise motions and equipment were created for this project.",
    ],
    figures: [
      {
        src: "/stories/in-reserve/library.webp",
        alt: "Grid of 12 exercises, including a deadlift, a box jump and a cycling sprint. Gray figures appear against black with the working muscles in orange.",
        width: 1400,
        height: 800,
        caption:
          "I use the same 3D models for the little pictures in the library and the full demos.",
      },
      {
        src: "/stories/in-reserve/angles.webp",
        alt: "Front and side views of a dumbbell Bulgarian split squat. The back foot rests on a box, and the front thigh and glute glow orange.",
        width: 1020,
        height: 680,
        caption: "The same instant in a split squat from two angles.",
      },
    ],
  },
  {
    title: "When to go up in weight",
    text: [
      "After the last set, the app asks how many reps you had left. For a timed hold, it asks how many seconds you had left.",
      "Say the target is three sets of 8 to 12. If you hit 12 every time with one rep left at the end, the app keeps the weight the same. With two left, the next target comes with an explanation like this one. “12, 12, 12 at 45 with 2 left in the tank. Add 2.5 lb each.”",
      "The app only counts sessions on the same equipment. The numbers on one machine’s weight stack don’t carry over to another. If you fix a set you logged wrong, the app works out the target again. Any target you set by hand stays put.",
    ],
    figures: [
      {
        src: "/stories/in-reserve/reps-left.webp",
        alt: "Workout screen with a target of 8 to 12 reps per set. Set 1 shows 10 reps at 45 lb, Set 2 is highlighted as current, and Set 3 is empty. Below are a Left in tank box, the previous workout and a Complete Set button.",
        width: 992,
        height: 580,
        caption:
          "Sample data for the second set. Last time was 12, 10 and 10 reps at 45 lb each, with two left.",
      },
    ],
  },
  {
    title: "From your first lift to heavy and light days",
    text: [
      "For a new lift, the app starts you with three sets of 8 to 12 and one note. “New lift. Find a weight that leaves 2 to 3 reps.” Once you have heavy and light days for the same lift, the app keeps track of their progress separately.",
      "I put 68 exercises marked essential at the front of the library. On each exercise page, you can look for an easier way to learn the movement or see how to do it with different equipment.",
      "If you’d like the app to pick the exercises, tell it where you’re training and how much time you have. You can also choose a focus and a goal. On iPhones with Apple’s built-in AI model, that model makes the plan right on the phone. On other iPhones, the app follows a set of rules. Either way, the app checks the picks against the library and your equipment and leaves out advanced and specialty exercises. The first workout the app builds is free. Plus lets you build as many as you like.",
    ],
    figures: [
      {
        src: "/stories/in-reserve/builder.webp",
        alt: "Build a workout screen with Gym, Home, Hotel and a button to add a place. The duration is set to 45 minutes. Small body figures illustrate the focus options for what’s due, full body, upper body and lower body.",
        width: 857,
        height: 1400,
        caption:
          "You can plan anything from 20 to 75 minutes and add your own place to train.",
      },
    ],
  },
];
