import { ViewTransition } from "react";

// Every page is a different part of one big whiteboard. A page's `name` picks its colors and pen
// (app/styles/worlds.css), and moving between pages pans the camera across the board (PanNav).
export function World({ name = "board", children }: { name?: string; children: React.ReactNode }) {
  return (
    <ViewTransition enter="pan" exit="pan" default="none">
      <div className="world" data-world={name}>
        {children}
      </div>
    </ViewTransition>
  );
}
