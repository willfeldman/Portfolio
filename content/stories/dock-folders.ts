import type { Chapter } from "./types";

export const dockFolders: Chapter[] = [
  {
    title: "Each folder is a tiny app",
    text: [
      "The Mac Dock knows what to do with an app. So when you make a folder, Dock Folders builds a tiny app on your Mac and pins it to the Dock.",
      "Click the tile and macOS tells that little app to reopen. If the folder is already open, the same click closes it. You won’t see the folder in Command-Tab when you switch between apps.",
      "All Dock Folders saves for each folder is a name and a list of apps in the order you put them in. Delete the folder and the apps stay put.",
    ],
    figures: [
      {
        src: "/stories/dock-folders/opening.webp",
        alt: "Three frames show Everyday growing from a small, see-through panel above its Dock tile to nearly full size with nine app icons.",
        width: 1400,
        height: 519,
        caption: "Everyday opening, from left to right.",
      },
    ],
  },
  {
    title: "The Dock puts transparent icons on a gray plate",
    text: [
      "A transparent icon sounds like it ought to do the trick. Give macOS anything short of a solid square, though, and it puts a gray plate behind it.",
      "I use a plug-in, a small addition to the Dock itself, to draw the glass. It redraws the tile whenever you change what’s in the folder, without restarting the Dock.",
      "There’s one catch. The Dock only loads a plug-in from an app that macOS has seen run at least once. So each new folder starts quietly in the background. That also makes the first click instant.",
    ],
  },
  {
    title: "The icons jiggle out of step",
    text: [
      "I borrowed a few small details from the iPhone. An icon shrinks a little when you press it. The icons all rock at the same speed, but each starts at a different point in the wobble, so they don’t move in step.",
      "The folder springs out of the tile you clicked, even if you keep your Dock on the left or right side of the screen.",
      "I also borrowed the iPhone’s way of naming folders. The first app’s category becomes the folder name. If there’s no category to go on, you get “Folder.”",
    ],
    figures: [
      {
        src: "/stories/dock-folders/jiggle.webp",
        alt: "Everyday in edit mode with nine icons tilted at different angles, a minus button on each icon, and plus and checkmark buttons at the top.",
        width: 820,
        height: 848,
        caption: "A still frame catches the icons leaning different ways.",
      },
      {
        src: "/stories/dock-folders/renamed.webp",
        alt: "The folder is now called Essentials. Eight apps remain, with Weather gone and the last spot in the grid empty.",
        width: 820,
        height: 848,
        caption:
          "A few seconds later, Everyday is Essentials and Weather is out.",
      },
    ],
  },
  {
    title: "A small download with a five-second safety net",
    text: [
      "The download is about 400 KB. Run the install line again and it updates both the app and the folders you’ve already made.",
      "An open folder covers the whole screen, even the parts that look empty. That’s how you can click anywhere outside the grid to close it. It also means a frozen folder could swallow every click on your Mac. I added a separate check that keeps running while the folder is open. If the folder doesn’t answer for five seconds, it quits and a fresh copy takes over.",
      "In version 1.0.1, I fixed a freeze in New Folder. On a busy Mac, the macOS Open window could take over a minute to appear. Now you get a searchable grid of your apps right away. “Browse…” still opens the Mac’s own window.",
    ],
  },
];
