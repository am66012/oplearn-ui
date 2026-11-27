import { useState } from "react";
import { ArrowCounterClockwise, CheckCircle, Gauge, Scales, XCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RichText } from "@/components/learn/rich-text";
import { WidgetFrame } from "./widget-frame";
import { cn } from "@/lib/utils";

/**
 * Generic two-bucket sorting game.
 * deck: [{ v, yes: boolean, why }]   labels: [yesLabel, noLabel]
 */
export function BinarySorter({ deck, labels, icon, title, description, before, after, testId, cardClass }) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState([]);
  const done = idx >= deck.length;
  const card = deck[idx];
  const score = answers.filter((a) => a.correct).length;
  const last = answers[answers.length - 1];
  const label = (yes) => (yes ? labels[0] : labels[1]);

  const answer = (yes) => {
    if (done) return;
    setAnswers((a) => [...a, { ...card, correct: yes === card.yes }]);
    setIdx((i) => i + 1);
  };

  const reset = () => {
    setIdx(0);
    setAnswers([]);
  };

  return (
    <WidgetFrame icon={icon} title={title} description={description} badge="Game" testId={testId}>
      <div className="mb-4 flex items-center gap-3">
        <Progress value={(answers.length / deck.length) * 100} className="h-1.5" />
        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
          {answers.length}/{deck.length} · {score} correct
        </span>
      </div>

      {!done ? (
        <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto]">
          <div className="space-y-2">
            {before && <div className="text-xs text-muted-foreground">{before}</div>}
            <div
              className={cn(
                "flex h-20 items-center justify-center rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 px-3 text-center font-mono text-3xl font-semibold",
                cardClass
              )}
              data-testid={`${testId}-card`}
            >
              {card.v}
            </div>
            {after && <div className="text-right text-xs text-muted-foreground">{after}</div>}
          </div>
          <div className="flex gap-2 sm:flex-col">
            <Button className="flex-1 font-mono" onClick={() => answer(true)} data-testid={`${testId}-yes`}>
              {labels[0]}
            </Button>
            <Button variant="outline" className="flex-1 font-mono" onClick={() => answer(false)} data-testid={`${testId}-no`}>
              {labels[1]}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm">
              <span className="font-semibold">
                {score}/{deck.length}
              </span>{" "}
              <span className="text-muted-foreground">{score === deck.length ? "— perfect score." : "— review the misses below."}</span>
            </div>
            <Button variant="outline" size="sm" onClick={reset}>
              <ArrowCounterClockwise className="h-3.5 w-3.5" /> Play again
            </Button>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {answers.map((a) => (
              <div key={a.v} className={cn("flex items-start gap-2 rounded-md border px-2.5 py-2 text-xs", a.correct ? "border-success/30" : "border-destructive/30 bg-destructive/5")}>
                {a.correct ? <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-success" weight="fill" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" weight="fill" />}
                <div>
                  <code className="font-mono font-semibold">{a.v}</code> <span className="text-muted-foreground">→ {label(a.yes)}</span>
                  {!a.correct && (
                    <div className="mt-0.5 text-muted-foreground">
                      <RichText text={a.why} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!done && last && (
        <div className={cn("mt-4 flex items-start gap-2 rounded-md px-3 py-2 text-xs", last.correct ? "bg-success/10" : "bg-destructive/10")}>
          {last.correct ? <CheckCircle className="h-4 w-4 shrink-0 text-success" weight="fill" /> : <XCircle className="h-4 w-4 shrink-0 text-destructive" weight="fill" />}
          <span>
            <code className="font-mono font-semibold">{last.v}</code> → {label(last.yes)}. <RichText text={last.why} />
          </span>
        </div>
      )}
    </WidgetFrame>
  );
}

const TRUTHY_DECK = [
  { v: "0", yes: false, why: "Zero of any numeric type is falsy." },
  { v: '"hello"', yes: true, why: "Any non-empty string is truthy." },
  { v: '""', yes: false, why: "The empty string is falsy." },
  { v: '" "', yes: true, why: "A single space is still a non-empty string → truthy." },
  { v: "None", yes: false, why: "`None` is always falsy." },
  { v: "[]", yes: false, why: "Empty containers are falsy." },
  { v: "[0]", yes: true, why: "The list is not empty (it holds one item) — what's inside doesn't matter." },
  { v: "-1", yes: true, why: "Any non-zero number is truthy, negatives included." },
  { v: "0.0", yes: false, why: "`0.0` is zero → falsy." },
  { v: '"False"', yes: true, why: "It's a non-empty **string** that happens to spell False." },
  { v: "{}", yes: false, why: "An empty dict is falsy." },
  { v: '"0"', yes: true, why: "A non-empty string — `bool(\"0\")` is `True`." },
];

export function TruthySorter() {
  return (
    <BinarySorter
      deck={TRUTHY_DECK}
      labels={["Truthy", "Falsy"]}
      icon={Scales}
      title="Truthy or falsy?"
      description="Sort each value: would `if value:` run?"
      before="bool("
      after=")"
      testId="truthy"
    />
  );
}

const COMPLEXITY_DECK = [
  { v: "nums.append(x)", yes: true, why: "Adds at the end — nothing moves. **Amortized** O(1): occasionally the list grows its storage, but that cost is spread out." },
  { v: "nums.pop()", yes: true, why: "Removes the last item — nothing else moves." },
  { v: "nums.pop(0)", yes: false, why: "Every remaining item shifts one slot left → O(n). Use `collections.deque.popleft()` for queues." },
  { v: "nums.insert(0, x)", yes: false, why: "Every existing item shifts one slot right → O(n)." },
  { v: "x in nums", yes: false, why: "A list has no index of its values — Python scans item by item. Use a `set` for O(1) membership." },
  { v: "nums[i]", yes: true, why: "Lists are arrays under the hood, so jumping to an index is direct." },
  { v: "nums.remove(x)", yes: false, why: "Search for `x`, then shift everything after it → O(n)." },
  { v: "nums[i] = x", yes: true, why: "Overwriting one slot by index is direct." },
  { v: "len(nums)", yes: true, why: "The length is stored on the list object — no counting needed." },
  { v: "nums[::-1]", yes: false, why: "Slicing builds a **new** list, copying every item → O(n)." },
];

export function ComplexitySorter() {
  return (
    <BinarySorter
      deck={COMPLEXITY_DECK}
      labels={["O(1)", "O(n)"]}
      icon={Gauge}
      title="O(1) or O(n)?"
      description="For a list of n items — fast constant time, or does it grow with the list?"
      testId="complexity"
      cardClass="text-xl sm:text-2xl"
    />
  );
}

const MIXED_DECK = [
  { v: "x in my_set", yes: true, why: "Sets are hash tables — hash `x`, jump to its slot. O(1) average." },
  { v: "d[key]", yes: true, why: "Dict lookup hashes the key — O(1) average." },
  { v: "set(my_list)", yes: false, why: "Building a set visits every item once → O(n). Worth it when you'll do many lookups afterwards." },
  { v: "x in d.values()", yes: false, why: "Values aren't hashed — only keys are. This scans every value → O(n)." },
  { v: "key in d.keys()", yes: true, why: "`d.keys()` is a view backed by the hash table, so this is O(1) — same as `key in d`." },
  { v: "for k in d: ...", yes: false, why: "Looping touches every key → O(n)." },
  { v: "s.add(x)", yes: true, why: "Hash and insert — O(1) average." },
  { v: "d.pop(key)", yes: true, why: "Find by hash, delete — O(1) average." },
  { v: "sorted(nums)", yes: false, why: "Sorting is O(n log n) — definitely not constant." },
  { v: "len(d)", yes: true, why: "The size is stored on the object." },
];

const DECKS = { lists: COMPLEXITY_DECK, mixed: MIXED_DECK };

export function ComplexitySorterDeck({ deck = "lists" }) {
  return (
    <BinarySorter
      deck={DECKS[deck]}
      labels={deck === "mixed" ? ["O(1)", "Not O(1)"] : ["O(1)", "O(n)"]}
      icon={Gauge}
      title={deck === "mixed" ? "Constant time or not? (dicts & sets)" : "O(1) or O(n)?"}
      description="Is this operation constant time, or does its cost grow with the size of the collection?"
      testId={`complexity-${deck}`}
      cardClass="text-xl sm:text-2xl"
    />
  );
}

const TUPLE_DECK = [
  { v: "(5)", yes: false, why: "Parentheses alone just group an expression — this is the int `5`." },
  { v: "(5,)", yes: true, why: "The trailing comma makes a one-element tuple." },
  { v: "5,", yes: true, why: "No parentheses needed — the comma creates the tuple." },
  { v: "()", yes: true, why: "Empty parentheses are the empty tuple." },
  { v: "[1, 2]", yes: false, why: "Square brackets make a list." },
  { v: '("a")', yes: false, why: "Just the string `'a'` in parentheses." },
  { v: 'tuple("ab")', yes: true, why: "`tuple()` turns any iterable into a tuple: `('a', 'b')`." },
  { v: "1, 2, 3", yes: true, why: "Comma-separated values form a tuple." },
  { v: "{1, 2}", yes: false, why: "Curly braces with values make a **set**." },
];

export function TupleSorter() {
  return (
    <BinarySorter
      deck={TUPLE_DECK}
      labels={["tuple", "not a tuple"]}
      icon={Scales}
      title="Tuple or not?"
      description="Would `type(...)` be `tuple`?"
      before="type("
      after=")"
      testId="tuple-sorter"
    />
  );
}

const HASHABLE_DECK = [
  { v: '"name"', yes: true, why: "Strings are immutable → hashable." },
  { v: "42", yes: true, why: "Numbers are hashable." },
  { v: "[1, 2]", yes: false, why: "Lists are mutable, so they can't be hashed: `TypeError: unhashable type: 'list'`." },
  { v: "(1, 2)", yes: true, why: "A tuple of hashable items is hashable — great for coordinates as keys." },
  { v: "(1, [2, 3])", yes: false, why: "A tuple is hashable only if **all** its items are. This one holds a list." },
  { v: "{1, 2}", yes: false, why: "Sets are mutable → unhashable. Use `frozenset` instead." },
  { v: "frozenset({1, 2})", yes: true, why: "The immutable set — hashable, so it can be a key." },
  { v: "None", yes: true, why: "`None` is hashable." },
  { v: '{"a": 1}', yes: false, why: "Dicts are mutable → unhashable." },
  { v: "True", yes: true, why: "Booleans are hashable (they're ints)." },
];

export function HashableSorter() {
  return (
    <BinarySorter
      deck={HASHABLE_DECK}
      labels={["valid key", "TypeError"]}
      icon={Scales}
      title="Can it be a dict key?"
      description="Keys (and set items) must be **hashable** — roughly: immutable all the way down."
      before="d["
      after="] = 1"
      testId="hashable-sorter"
      cardClass="text-2xl"
    />
  );
}
