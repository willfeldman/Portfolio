import type { Chapter } from "./types";

export const supper: Chapter[] = [
  {
    title: "The receipt gets the last word",
    text: [
      "The phone reads the text on the receipt. An AI model translates grocery shorthand like “BBY SPNCH” into baby spinach. It has to point to the printed line for each item so Supper can check its work.",
      "AI still gets things wrong, so the receipt wins. If it says “EGGS HALF DOZEN” and the model answers 12, you get 6 eggs. If the receipt gives no quantity, Supper leaves it blank.",
      "If the model mistakes “BBY SPNCH” for a banana, Supper keeps “Bby spnch” for you to fix. With Apple Intelligence, every item gets a “Check this item” label with the printed line under it. You can rename or uncheck anything before you tap Add.",
    ],
    figures: [
      {
        src: "/stories/supper/receipt-review.webp",
        alt: "Review receipt screen showing a strip of a Corner Market receipt above a checked grocery list with quantities and an “Add 7 items” button.",
        width: 598,
        height: 1300,
        caption:
          "An example with sample data, not a real receipt. The three lemons are listed at 99¢ each.",
      },
    ],
  },
  {
    title: "Butter in the instructions counts, too",
    text: [
      "I built checks that every AI recipe has to pass before you see it. If a step tells you to melt butter and the ingredient list leaves it out, the recipe fails.",
      "For dietary preferences, I used plain word lists. Oat milk passes the dairy-free check. “Oat milk and butter” fails. Eggplant passes the egg-free check. These lists aren’t a complete allergen database, so you still need to read product labels.",
      "With Apple Intelligence, Supper sends a failed recipe back to the model once with a list of what went wrong. If the next try still fails, Supper tells you. With OpenAI, Supper tells you the recipe didn’t pass and suggests asking for a different dish. Either way, you never see the failed recipe.",
    ],
    figures: [
      {
        src: "/stories/supper/missing-ingredient.webp",
        alt: "A chat about cooking with spinach shows a photo of lemon and spinach orzo and asks “Do you have parmesan?” The choices are Have it, Add to list and Make without.",
        width: 598,
        height: 1300,
        caption:
          "Choose Make without and Supper rewrites both the ingredients and the steps. Example data with an AI-generated food illustration.",
      },
      {
        src: "/stories/supper/cooking-step.webp",
        alt: "Dark cooking screen showing step 2 of 5, “Toast the orzo,” with a food photo, a 2:00 timer button and a Next step button.",
        width: 598,
        height: 1300,
        caption:
          "I only added timers to steps with one clear time. “Cook 10 minutes, then rest 5 minutes” gets none. The food illustration is AI-generated.",
      },
    ],
  },
  {
    title: "I dropped the AI subscription in version 1.1",
    text: [
      "In version 1.0, AI features required a paid subscription. Requests went through Supper’s server to OpenAI and could include a photo of your receipt.",
      "I made Supper free in December 2026. You can leave AI off and still use the starter recipes, pantry and timers. On supported phones, Apple Intelligence handles everything from receipt reading to recipe questions on the device. If it’s unavailable, Supper never switches to OpenAI on its own.",
      "The other option is to bring your own OpenAI API key. Requests go straight from your phone to OpenAI, which bills your API account. For receipts, only the text goes to OpenAI. The photo stays on your phone. Supper keeps the key in your phone’s Keychain and out of iCloud sync, analytics and Supper’s servers. The “Remove key and stop sharing” button in Settings stops future requests without deleting earlier ones or canceling your key at OpenAI.",
    ],
  },
];
