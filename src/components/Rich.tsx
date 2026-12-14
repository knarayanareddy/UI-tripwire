import { Fragment } from "react";

/** Renders `inline code` spans inside plain strings. */
export function Rich({ text }: { text: string }) {
  const parts = text.split("`");
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <code key={i} className="mono bg-paper-3 px-1 py-px text-[0.88em] [overflow-wrap:anywhere]">
            {p}
          </code>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        )
      )}
    </>
  );
}
