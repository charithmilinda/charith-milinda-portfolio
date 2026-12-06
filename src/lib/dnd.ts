import type { Modifier } from "@dnd-kit/core";

/** Lets list items move up and down only (no sideways wobble while dragging). */
export const restrictToVerticalAxis: Modifier = ({ transform }) => ({ ...transform, x: 0 });
