import type { Chapter } from "./types";

export const classmate: Chapter[] = [
  {
    title: "Finished work stays on the list",
    text: [
      "I kept assignments in order of due date, even after you finish them. When you finish one, its status dot turns green and the name gets crossed out. It stays on the list.",
      "Each class gets a two-letter tag and a color. In these screenshots, two classes both go by IN. The color tells them apart.",
    ],
    figures: [
      {
        src: "/stories/classmate/assignments.webp",
        alt: "Assignments list with nine crossed-out names next to green dots, followed by two uncrossed names next to red dots.",
        width: 368,
        height: 510,
        caption: "Each assignment shows the date and time it’s due.",
      },
    ],
  },
  {
    title: "A place for classes with no meeting time",
    text: [
      "I gave online classes with no meeting time their own section at the bottom of the week, under Asynchronous.",
      "For classes that meet on a schedule, I used a single letter for each day. In these screenshots, T is Tuesday and R is Thursday, a little college shorthand.",
    ],
    figures: [
      {
        src: "/stories/classmate/classes.webp",
        alt: "Classes grouped under Tuesday, Thursday and Friday, with a time and place for each. An online class appears under Asynchronous.",
        width: 368,
        height: 550,
        caption: "A small R badge marks the Thursday class.",
      },
    ],
  },
  {
    title: "One screen to add an assignment",
    text: [
      "I put the whole form on one screen. You can give the assignment a title, pick a type and a class, add notes and set the exact time it’s due.",
    ],
    figures: [
      {
        src: "/stories/classmate/add-assignment.webp",
        alt: "Empty Add Assignment form with fields for the title, type, class, notes, due date and time, and a Save button.",
        width: 368,
        height: 550,
        caption: "The blank form includes a spot for notes.",
      },
    ],
  },
];
