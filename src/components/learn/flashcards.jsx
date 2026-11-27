import { useState } from "react";
import { ArrowClockwise, ArrowLeft, ArrowRight, Cards } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { RichText } from "./rich-text";
import { cn } from "@/lib/utils";

/** Flip-cards for "say it out loud" interview one-liners. */
export function Flashcards({ cards }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState({});
  const card = cards[i];

  const go = (d) => {
    setFlipped(false);
    setI((x) => (x + d + cards.length) % cards.length);
  };

  return (
    <div className="space-y-3" data-testid="flashcards">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Cards className="h-4 w-4 text-primary" /> Card {i + 1} of {cards.length}
        </span>
        <span>{Object.keys(known).length} marked as known</span>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="group block w-full [perspective:1200px]"
        aria-label={flipped ? "Show question" : "Show answer"}
        data-testid="flashcard"
      >
        <div
          className={cn(
            "relative min-h-[200px] w-full rounded-xl transition-transform duration-500 [transform-style:preserve-3d]",
            flipped && "[transform:rotateY(180deg)]"
          )}
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl border bg-card p-6 text-center shadow [backface-visibility:hidden]">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">Interviewer asks</span>
            <span className="font-heading text-lg font-semibold leading-snug">
              <RichText text={card.q} />
            </span>
            <span className="text-xs text-muted-foreground">Think of your answer, then click to flip</span>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-6 text-center shadow [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">Strong answer</span>
            <span className="text-[15px] leading-relaxed">
              <RichText text={card.a} />
            </span>
          </div>
        </div>
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1">
          <Button variant="outline" size="icon" onClick={() => go(-1)} aria-label="Previous card">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={() => go(1)} aria-label="Next card">
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setKnown((k) => {
                const n = { ...k };
                delete n[i];
                return n;
              });
              go(1);
            }}
          >
            <ArrowClockwise className="h-3.5 w-3.5" /> Review again
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setKnown((k) => ({ ...k, [i]: true }));
              go(1);
            }}
          >
            I knew it
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-1">
        {cards.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setFlipped(false);
              setI(idx);
            }}
            aria-label={`Go to card ${idx + 1}`}
            className={cn(
              "h-1.5 w-6 rounded-full transition-colors",
              idx === i ? "bg-primary" : known[idx] ? "bg-success/60" : "bg-muted-foreground/20"
            )}
          />
        ))}
      </div>
    </div>
  );
}
