import { CalendarCheck, CheckSquare, Code, ListChecks, Repeat, Target } from "@phosphor-icons/react";

/**
 * Milestone guide: Coding exercises — P0 (no graded exercises; a plan, hints and a self-check block)
 * Source: AMJ/docs/01-python-for-ml.md → "Practice Milestones · Coding Exercises — P0", AMJ/notebooks/python_exercises.md
 */
const SELF_CHECK = `# Write your solutions in the functions below, then press Run.
# Each line prints PASS or FAIL so you can see what still needs work.

def fizzbuzz(n):
    """Return a list of strings for 1..n: 'Fizz' (÷3), 'Buzz' (÷5), 'FizzBuzz' (both), else the number."""
    return []

def is_palindrome(s):
    """True if s reads the same backwards, ignoring case, spaces and punctuation."""
    return False

def is_anagram(a, b):
    """True if a and b use the same letters the same number of times (ignore case and spaces)."""
    return False

def flatten(items):
    """Flatten arbitrarily nested lists: [1, [2, [3, 4]], 5] -> [1, 2, 3, 4, 5]."""
    return []

def word_freq(text):
    """Dict of lowercase word -> count, ignoring punctuation."""
    return {}

def merge_sorted(a, b):
    """Merge two sorted lists into one sorted list in O(len(a) + len(b)) — don't call sorted()."""
    return []

checks = [
    ("fizzbuzz", lambda: fizzbuzz(15)[-1] == "FizzBuzz" and fizzbuzz(5) == ["1", "2", "Fizz", "4", "Buzz"]),
    ("is_palindrome", lambda: is_palindrome("A man, a plan, a canal: Panama") and not is_palindrome("hello")),
    ("is_anagram", lambda: is_anagram("Listen", "Silent") and not is_anagram("aab", "abb")),
    ("flatten", lambda: flatten([1, [2, [3, [4]]], [], 5]) == [1, 2, 3, 4, 5]),
    ("word_freq", lambda: word_freq("The cat. The hat!") == {"the": 2, "cat": 1, "hat": 1}),
    ("merge_sorted", lambda: merge_sorted([1, 4, 9], [2, 3, 10, 11]) == [1, 2, 3, 4, 9, 10, 11] and merge_sorted([], [1]) == [1]),
]
for name, check in checks:
    try:
        ok = bool(check())
    except Exception as e:
        ok = False
        print(f"FAIL  {name}  ({type(e).__name__}: {e})")
        continue
    print(("PASS  " if ok else "FAIL  ") + name)`;

const lesson = {
  id: "milestone-coding",
  phaseId: "python-for-ml",
  title: "Milestone: Coding Exercises",
  subtitle: "20 Python exercises and six classics you can write from memory",
  minutes: 20,
  source: "AMJ/notebooks/python_exercises.md",
  why: ["the coding round of every interview", "fluency before DSA (Phase 3)", "writing clean Python under time pressure", "confidence explaining your code"],
  outcomes: [
    "Complete **20** Python exercises (HackerRank Easy/Medium or Codewars 6–7 kyu)",
    "Implement FizzBuzz, palindrome, anagram and flatten from scratch",
    "Write a word-frequency counter with a dict",
    "Merge two sorted lists in linear time",
  ],

  sections: [
    {
      id: "plan",
      title: "The plan",
      kicker: "About 2–3 weeks alongside the lessons",
      icon: CalendarCheck,
      blocks: [
        { type: "p", text: "This milestone isn't graded here — you do it on a practice site and in your own editor. The goal is **fluency**: reading a short problem and writing correct, clean Python without looking things up." },
        { type: "list", items: ["**Where:** [HackerRank — Python](https://www.hackerrank.com/domains/python) (Easy/Medium) or [Codewars](https://www.codewars.com/) kata at 6–7 kyu.", "**Pace:** 3–4 exercises a week, 25 minutes each.", "**Track:** tick them off in `AMJ/notebooks/python_exercises.md` (or any list) with the date.", "**Mix:** follow the plan below — warm-up, core Python, NumPy, pandas."] },
      ],
    },
    {
      id: "twenty",
      title: "A 20-exercise plan",
      kicker: "Pick these in order",
      icon: ListChecks,
      blocks: [
        {
          type: "table",
          head: ["#", "Exercise", "Where", "Skill"],
          rows: [
            ["1–3", "Basic I/O · list slicing & comprehensions · dict frequency count", "HackerRank", "syntax fluency"],
            ["4–5", "FizzBuzz · palindrome check", "HackerRank / Codewars", "loops, strings"],
            ["6–8", "Anagram check · flatten nested list · merge two sorted lists", "Codewars / LeetCode 21", "Counter, recursion, two pointers"],
            ["9–10", "Find duplicates · word frequency counter", "HackerRank / custom", "sets, dicts"],
            ["11–15", "Identity matrix · normalize to 0–1 · dot product · boolean mask · broadcast a vector", "NumPy (your notebook)", "vectorization"],
            ["16–20", "GROUP BY · inner/left join · fillna with median · pivot table · apply a custom function", "pandas (your notebook)", "dataframes"],
          ],
        },
        { type: "callout", tone: "tip", text: "Exercises 11–20 reuse what you learned in the NumPy and pandas lessons — revisit their cheat sheets if you get stuck." },
      ],
    },
    {
      id: "classics",
      title: "The six classics",
      kicker: "What a good answer shows",
      icon: Code,
      blocks: [
        {
          type: "table",
          head: ["Problem", "Approach hint", "Edge cases to test", "Target"],
          rows: [
            ["**FizzBuzz**", "check `% 15` (or both) **before** `% 3` and `% 5`", "n = 1, n = 15, n = 0", "O(n)"],
            ["**Palindrome**", "normalize with `c.lower()` + `c.isalnum()`, compare to `s[::-1]` — or two pointers", "empty string, punctuation, mixed case", "O(n)"],
            ["**Anagram**", "`collections.Counter(a) == Counter(b)` after normalizing; or sort both", "different lengths, spaces, repeated letters", "O(n)"],
            ["**Flatten nested list**", "recursion: if an item is a list, extend with `flatten(item)`; or an explicit stack", "empty lists inside, deep nesting", "O(total items)"],
            ["**Word frequency**", "lowercase, strip punctuation (`re.findall(r\"[a-z']+\", text.lower())`), count with a dict / `Counter`", "punctuation, capitals, empty text", "O(n)"],
            ["**Merge two sorted lists**", "two pointers `i`, `j`; append the smaller; then extend with the leftover tail", "one list empty, duplicates, unequal lengths", "O(n + m), not `sorted(a + b)`"],
          ],
        },
        { type: "callout", tone: "interview", text: "Interviewers care about **edge cases and complexity** as much as the answer. Say the complexity out loud, and test an empty input before you say “done”." },
      ],
    },
    {
      id: "self-check",
      title: "Self-check",
      kicker: "Write your solutions and run",
      icon: Target,
      blocks: [
        { type: "p", text: "Fill in the six functions below and press **Run**. Every check prints PASS or FAIL. This runs in your browser — nothing is saved, so keep a copy of your solutions in your repo." },
        { type: "code", code: SELF_CHECK },
      ],
    },
    {
      id: "practice-loop",
      title: "How to practice",
      kicker: "Turn exercises into skill",
      icon: Repeat,
      blocks: [
        { type: "list", ordered: true, items: ["**Timebox 25 minutes.** If you're stuck at 15, write down what you tried, then read a hint (not the solution).", "**Get it working, then clean it:** clear names, no dead code, a docstring.", "**Read 2–3 top solutions** on the site after you pass — note one idea you didn't use.", "**Rewrite from memory the next day** for the six classics. That's when it sticks.", "**Explain it aloud** in 60 seconds: approach, complexity, edge cases."] },
        { type: "callout", tone: "warn", title: "Avoid", items: ["Copying a solution and marking it done.", "Only doing Easy problems you're already comfortable with.", "Skipping edge cases because the sample tests passed.", "Using `sorted(a + b)` for merge — it's O((n + m) log(n + m)) and misses the point."] },
      ],
    },
    {
      id: "done",
      title: "Done when",
      kicker: "Your checklist",
      icon: CheckSquare,
      blocks: [
        { type: "list", items: ["20 exercises completed and tracked with dates.", "All six classics pass the self-check above — written from memory.", "You can state each classic's time complexity.", "Solutions saved in your repo (e.g. `AMJ/notebooks/python_exercises_solutions.py`).", "You can write a function with `*args` and `**kwargs` and explain list vs tuple vs set without notes."] },
      ],
    },
  ],

  exercises: [],

  flashcards: [
    { q: "Why check divisibility by 15 first in FizzBuzz?", a: "Numbers divisible by 15 are also divisible by 3 and 5; checking 3 first would print 'Fizz' and never reach 'FizzBuzz'." },
    { q: "Two ways to check an anagram — and their complexity?", a: "Compare Counter(a) and Counter(b): O(n). Sort both and compare: O(n log n)." },
    { q: "How do you merge two sorted lists in linear time?", a: "Two pointers: repeatedly append the smaller head, then extend with whatever remains — O(n + m)." },
    { q: "How do you flatten an arbitrarily nested list?", a: "Recursively: for each item, if it's a list extend with flatten(item), else append it. An explicit stack avoids recursion limits." },
    { q: "How do you count word frequency robustly?", a: "Lowercase, extract words with a regex to drop punctuation, then count with a dict or collections.Counter." },
  ],

  cheatsheet: `from collections import Counter
import re

fizz = ["FizzBuzz" if i % 15 == 0 else "Fizz" if i % 3 == 0 else "Buzz" if i % 5 == 0 else str(i) for i in range(1, 16)]
clean = lambda s: [c.lower() for c in s if c.isalnum()]
is_pal = lambda s: clean(s) == clean(s)[::-1]
is_ana = lambda a, b: Counter(clean(a)) == Counter(clean(b))
def flatten(xs): return [y for x in xs for y in (flatten(x) if isinstance(x, list) else [x])]
freq = Counter(re.findall(r"[a-z']+", "The cat. The hat!".lower()))
def merge(a, b):
    i = j = 0; out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]: out.append(a[i]); i += 1
        else: out.append(b[j]); j += 1
    return out + a[i:] + b[j:]
print(fizz[-1], is_pal("Racecar"), is_ana("Listen", "Silent"), flatten([1, [2, [3]]]), dict(freq), merge([1, 4], [2, 3]))`,

  resources: [
    { group: "Practice", label: "HackerRank — Python", href: "https://www.hackerrank.com/domains/python" },
    { group: "Practice", label: "Codewars — Python kata", href: "https://www.codewars.com/kata/search/python" },
    { group: "Practice", label: "LeetCode 21 — Merge Two Sorted Lists", href: "https://leetcode.com/problems/merge-two-sorted-lists/" },
  ],
};

export default lesson;
