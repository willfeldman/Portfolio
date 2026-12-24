import type { Chapter } from "./types";

export const settle: Chapter[] = [
  {
    title: "By day 12, questions are often due",
    text: [
      "For our 2026 midyear report, we looked at 29,591 public RFPs posted from August 2025 through July 2026. We used RFP Hunter, our free public database of open RFPs.",
      "The median response window was 22 days. That’s how long a team had to find the RFP, decide whether to bid, ask questions, gather proof and write the response.",
      "Of those RFPs, 46.4% listed a deadline for questions. Among them, the median was 12 days after posting. Find one two weeks after it goes up and you’re usually too late to ask the buyer a question.",
    ],
    points: [
      "24.7% gave teams less than two weeks to respond. Overall, 45.9% gave them fewer than 21 days.",
      "In Maryland and Washington, DC, the median response window was 14 days.",
      "Only 10.7% disclosed a budget.",
    ],
  },
  {
    title: "We started with the response",
    text: [
      "A serious RFP could pull people away from their regular jobs to answer questions they’d answered plenty of times before. The trick was finding the last answer. It might be in an old proposal, somewhere on a shared drive or in the head of a very busy teammate.",
      "Our first product made it easier to reuse approved answers, company knowledge and material from past wins. That helped. Then customers told us about the weeks or months before an RFP landed, when budgets shifted and requirements started showing up in drafts. Nobody had time to watch for all of that every day.",
      "That changed what we built. On September 15, 2026, we introduced Signals to watch for signs that a buyer was getting ready to make a purchase.",
    ],
    figures: [
      {
        src: "/stories/settle/times-square.webp",
        alt: "Four members of the Settle team take a selfie in Times Square. A digital billboard behind them reads “Win more of the right RFPs.”",
        width: 1050,
        height: 1400,
        caption: "Our team and our ad in Times Square.",
      },
    ],
  },
  {
    title: "What makes a signal worth following",
    text: [
      "A signal is public evidence that a buyer is preparing to make a purchase before the RFP goes up. Our test is whether it changes a decision about what to pursue. A passing mention of “modernization” might mean very little. A funded modernization plan with a known buyer and requirements that match work you’ve won before is worth a closer look.",
      "A team can tell Settle in plain English to watch for organizations replacing legacy phone lines, for example. Settle keeps watch in the background. Each signal links to the source and explains how it fits the team’s criteria. Settle suggests a next step, and the team decides whether to keep watching, investigate, get sales involved or start a response.",
      "How much notice you get depends on the source. Here’s how far ahead of an RFP these signals typically appear.",
    ],
    points: [
      "Budget approvals and capital plans give 6 to 12 months’ notice.",
      "Contract renewals give 3 to 9 months’ notice.",
      "Board and committee minutes give 3 to 6 months’ notice.",
      "Draft requirements give 1 to 3 months’ notice.",
    ],
    figures: [
      {
        src: "/stories/settle/signals.webp",
        alt: "Illustration of signals for a contract renewal, new funding and campus modernization. A “Private 5G campus planning” card marked “Great fit” has a “Source document” button, a “Decision-makers identified” label and an “Outreach in your voice” button.",
        width: 1200,
        height: 850,
        caption: "An illustration from our fall 2026 product update using example data.",
      },
    ],
  },
  {
    title: "When Settle doesn’t know, it flags the gap",
    text: [
      "Once a team decides to bid, Settle reads the RFP files and organizes the questionnaires, written responses and required attachments. It drafts from the company’s library of reusable questions and answers, taking the buyer’s scoring rubric and response limits into account. If the library doesn’t cover a requirement, Settle flags it for a person instead of making up an answer.",
      "A checklist tracks what still needs someone’s attention, like setting a price or signing an acknowledgment. Where supported, Settle puts answers back into the buyer’s original files, including complex Word documents and Excel workbooks. The team reviews, edits and submits the response.",
      "As our customer Crafty grew, it took on more enterprise RFPs. Each questionnaire needed input from several teams. Crafty built its process around reusable Q&A so answers carried over from one submission to the next. It reported an 80% drop in time to submit and triple the capacity to handle RFPs. Crafty has won over $5 million in contracts using Settle.",
    ],
    figures: [
      {
        src: "/stories/settle/settle-ai.webp",
        alt: "Illustration of an RFP project checklist on the left with two questionnaires marked “Ready to review” and two items marked “Needs input.” On the right, Settle AI adds a note to the project guidance in a chat.",
        width: 1400,
        height: 788,
        caption: "An example RFP from our fall 2026 product update, with two items still waiting on the team.",
      },
    ],
  },
];
