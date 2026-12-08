import { Lightbulb, TextAa, ArrowsLeftRight, Hash, ArrowsInLineHorizontal, Textbox, Warning } from "@phosphor-icons/react";
import { cells } from "../diagrams";

/**
 * Lesson: Strings — immutability and join, frequency counting (anagrams), valid palindrome, group anagrams,
 * longest palindromic substring (expand around centre), encode/decode with length prefixes
 * Source: AMJ/classnotes/dsa-strings.md · checklist AMJ/docs/03-dsa.md → "Strings — P0"
 */
const lesson = {
  id: "dsa-strings",
  phaseId: "dsa",
  title: "Strings: Anagrams, Palindromes & Encoding",
  subtitle: "Arrays of characters with a few extra rules",
  minutes: 40,
  source: "AMJ/classnotes/dsa-strings.md",
  why: ["text cleaning and tokenization", "the most common easy/medium screen questions", "“check two strings are anagrams in O(n)”", "a warm-up for sliding windows on text"],
  outcomes: [
    "Build strings efficiently (list + join) and know why `+=` in a loop is slow",
    "Solve anagram problems with frequency counts",
    "Check palindromes with two pointers and find the longest one by expanding around centres",
    "Design a lossless encode/decode for a list of strings",
  ],

  sections: [
    {
      id: "big-picture",
      title: "Strings are arrays with rules",
      kicker: "The big picture before the details",
      icon: Lightbulb,
      blocks: [
        { type: "p", text: "A string problem is an array problem on characters, plus three twists: Python strings are **immutable**, the question usually says how to treat **case and punctuation**, and many questions are really about the **multiset of characters** (anagrams), not their order." },
        { type: "table", head: ["The question says…", "Reach for"], rows: [["“same letters”, “rearrange”, “anagram”", "a frequency count (dict or 26-slot list)"], ["“reads the same both ways”", "two pointers from both ends"], ["“longest palindromic substring”", "expand around every centre"], ["“longest substring with/without …”", "a sliding window (next lessons)"], ["“serialize a list of strings”", "length-prefix encoding"]] },
        { type: "callout", tone: "tip", title: "Learn it fast", items: ["Clarify the alphabet: lowercase a–z (26 slots) or any Unicode (dict)?", "Normalise once (`lower()`, `isalnum()`) — not inside every comparison.", "Build output in a list, then `\"\".join(parts)`."] },
        { type: "callout", tone: "interview", text: "“Check if two strings are anagrams in O(n)?” → Compare character counts: return False if lengths differ, then count with a dict (or a 26-slot list for lowercase letters) and compare. O(n) time, O(1) space for a fixed alphabet." },
      ],
    },
    {
      id: "building",
      title: "Immutability and building strings",
      kicker: "Why `s += ch` in a loop is a trap",
      icon: TextAa,
      blocks: [
        { type: "p", text: "Every `s += ch` creates a brand-new string and copies the old one into it, so building a string of length n that way can cost **O(n²)**. Collect pieces in a list and join once: O(n)." },
        { type: "compare", bad: { label: "Avoid — can be O(n²)", code: `s = "A man, a plan, a canal: Panama"\nout = ""\nfor ch in s:\n    if ch.isalnum():\n        out += ch.lower()      # copies out every time\nprint(out)` }, good: { label: "Prefer — O(n)", code: `s = "A man, a plan, a canal: Panama"\nparts = []\nfor ch in s:\n    if ch.isalnum():\n        parts.append(ch.lower())\nout = "".join(parts)           # one copy at the end\nprint(out)` } },
      ],
    },
    {
      id: "anagrams",
      title: "Frequency counting and anagrams",
      kicker: "Same letters, same counts",
      icon: Hash,
      blocks: [
        { type: "p", text: "Two strings are anagrams exactly when every character appears the same number of times in both. Count one string up, the other down, and check everything returns to zero." },
        { type: "table", head: ["char", "a", "e", "g", "m", "n", "r"], rows: [["in “anagram”", "3", "0", "1", "1", "1", "1"], ["in “nagaram”", "3", "0", "1", "1", "1", "1"]] },
        { type: "code", code: `from collections import Counter\n\ndef is_anagram(s, t):\n    if len(s) != len(t):\n        return False\n    counts = [0] * 26                      # lowercase a–z only\n    for a, b in zip(s, t):\n        counts[ord(a) - ord("a")] += 1\n        counts[ord(b) - ord("a")] -= 1\n    return all(c == 0 for c in counts)\n\nprint(is_anagram("anagram", "nagaram"), is_anagram("rat", "car"))\nprint(Counter("anagram") == Counter("nagaram"))   # the one-liner, any alphabet` },
        { type: "p", text: "**Group anagrams** uses the same idea as a dict key: all anagrams share the same sorted letters (or the same 26-count tuple)." },
        { type: "code", code: `from collections import defaultdict\n\ndef group_anagrams(words):\n    groups = defaultdict(list)\n    for w in words:\n        groups[tuple(sorted(w))].append(w)   # key: the letters in order\n    return list(groups.values())\n\nprint(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))` },
        { type: "callout", tone: "info", text: "Sorted keys cost O(k log k) per word; a 26-count tuple costs O(k). Both are fine in interviews — say which you chose and why." },
      ],
    },
    {
      id: "palindrome",
      title: "Valid palindrome",
      kicker: "Two pointers from both ends",
      icon: ArrowsLeftRight,
      blocks: [
        { type: "p", text: "Put `l` at the start and `r` at the end. Skip characters that don't count, compare the rest case-insensitively, and walk inwards. Any mismatch means it isn't a palindrome." },
        {
          type: "diagram",
          caption: "“Race car”: `l` and `r` compare r/r, a/a, c/c, e/e (the space is skipped) and meet in the middle.",
          svg: cells({ rows: [{ cells: ["R", "a", "c", "e", " ", "c", "a", "r"], tones: { 0: "primary", 7: "primary", 1: "blue", 6: "blue" }, faded: [4] }], indices: true, pointers: [{ i: 0, label: "l" }, { i: 7, label: "r" }, { i: 1, label: "l+1", tone: "blue" }, { i: 6, label: "r−1", tone: "blue" }], label: "Two pointers checking a palindrome" }),
        },
        { type: "code", code: `def is_palindrome(s):\n    l, r = 0, len(s) - 1\n    while l < r:\n        while l < r and not s[l].isalnum():\n            l += 1\n        while l < r and not s[r].isalnum():\n            r -= 1\n        if s[l].lower() != s[r].lower():\n            return False\n        l, r = l + 1, r - 1\n    return True\n\nprint(is_palindrome("A man, a plan, a canal: Panama"), is_palindrome("race a car"))` },
      ],
    },
    {
      id: "longest-palindrome",
      title: "Longest palindromic substring",
      kicker: "Expand around every centre",
      icon: ArrowsInLineHorizontal,
      blocks: [
        { type: "p", text: "Every palindrome has a centre: a character (odd length, like “aba”) or the gap between two characters (even length, like “abba”). Try each of the 2n − 1 centres and expand outwards while both ends match. O(n²) time, O(1) space." },
        {
          type: "diagram",
          caption: "Centre on index 2 of “babad”: the first expansion matches (a = a) → “aba”; the next compares b with d, which differ, so it stops. (Centre 1 gives “bab”, the same length, found earlier.)",
          svg: cells({ rows: [{ cells: ["b", "a", "b", "a", "d"], tones: { 0: "red", 1: "primary", 2: "accent", 3: "primary", 4: "red" } }], indices: true, spans: [{ from: 1, to: 3, label: "after 1 step: “aba”" }], pointers: [{ i: 2, label: "centre", tone: "accent" }, { i: 0, label: "b ≠", tone: "red" }, { i: 4, label: "≠ d", tone: "red" }], label: "Expanding around a centre" }),
        },
        { type: "code", code: `def longest_palindrome(s):\n    def expand(l, r):\n        while l >= 0 and r < len(s) and s[l] == s[r]:\n            l, r = l - 1, r + 1\n        return s[l + 1 : r]                       # the last matching window\n\n    best = ""\n    for i in range(len(s)):\n        for cand in (expand(i, i), expand(i, i + 1)):   # odd centre, even centre\n            if len(cand) > len(best):\n                best = cand\n    return best\n\nprint(longest_palindrome("babad"), longest_palindrome("cbbd"))` },
        {
          type: "predict",
          id: "even-centre",
          prompt: "What would `longest_palindrome(\"cbbd\")` return if you only expanded around single characters (`expand(i, i)`)?",
          options: ["\"bb\"", "\"c\"", "\"cbbc\"", "\"\""],
          answer: 1,
          explain: "Without the even centre `expand(i, i + 1)`, “bb” is never found, so the best is a single character: **\"c\"** (the first one seen).",
        },
      ],
    },
    {
      id: "encode",
      title: "Encode and decode strings",
      kicker: "A design question: lossless joins",
      icon: Textbox,
      blocks: [
        { type: "p", text: "Joining with a delimiter like `\",\"` breaks as soon as a string contains a comma. Prefix each string with its **length** and a `#`: the decoder reads the number, skips the `#`, then takes exactly that many characters — whatever they are." },
        {
          type: "diagram",
          caption: "`[\"ab\", \"a#b\", \"\"]` → `2#ab3#a#b0#`. The `#` inside “a#b” is just data: the decoder already knows to take 3 characters.",
          svg: cells({
            rows: [{ cells: ["2", "#", "a", "b", "3", "#", "a", "#", "b", "0", "#"], tones: { 0: "accent", 1: "accent", 2: "primary", 3: "primary", 4: "accent", 5: "accent", 6: "blue", 7: "blue", 8: "blue", 9: "accent", 10: "accent" } }],
            spans: [{ from: 2, to: 3, label: "\"ab\"" }, { from: 6, to: 8, label: "\"a#b\"", tone: "blue" }],
            cell: 38,
            label: "Length-prefixed encoding",
          }),
        },
        { type: "code", code: `def encode(strs):\n    return "".join(f"{len(s)}#{s}" for s in strs)\n\ndef decode(data):\n    out, i = [], 0\n    while i < len(data):\n        j = data.index("#", i)          # end of the length header\n        size = int(data[i:j])\n        out.append(data[j + 1 : j + 1 + size])\n        i = j + 1 + size\n    return out\n\nencoded = encode(["ab", "a#b", ""])\nprint(encoded, decode(encoded))` },
      ],
    },
    {
      id: "pitfalls",
      title: "Pitfalls",
      kicker: "Small slips that fail test cases",
      icon: Warning,
      blocks: [
        { type: "callout", tone: "warn", title: "Watch out for", items: ["Forgetting `lower()` / `isalnum()` on palindrome questions.", "Allocating `[0] * 26` when the input can contain any Unicode character.", "Only expanding odd centres for palindromes (misses “bb”).", "A plain delimiter in encode/decode.", "`s += ch` in a long loop."] },
      ],
    },
  ],

  exercises: [
    {
      id: "is_anagram",
      title: "is_anagram",
      level: "Easy",
      prompt: "Write `is_anagram(s, t)` returning `True` if `t` uses exactly the same characters as `s`, with the same counts. Any characters may appear.",
      hint: "Different lengths → False. Otherwise compare counts (a dict or `Counter`).",
      starter: `def is_anagram(s, t):\n    pass`,
      solution: `from collections import Counter\n\ndef is_anagram(s, t):\n    return len(s) == len(t) and Counter(s) == Counter(t)`,
      tests: [
        { call: "is_anagram('anagram', 'nagaram')", expected: "True" },
        { call: "is_anagram('rat', 'car')", expected: "False" },
        { call: "is_anagram('aab', 'abb')", expected: "False", label: "same letters, different counts" },
      ],
    },
    {
      id: "is_palindrome",
      title: "is_palindrome",
      level: "Easy",
      prompt: "Write `is_palindrome(s)` that ignores case and every non-alphanumeric character. Use two pointers (no reversed copy).",
      hint: "Skip non-alphanumerics from both sides, compare `lower()` values, move inwards.",
      starter: `def is_palindrome(s):\n    pass`,
      solution: `def is_palindrome(s):\n    l, r = 0, len(s) - 1\n    while l < r:\n        while l < r and not s[l].isalnum():\n            l += 1\n        while l < r and not s[r].isalnum():\n            r -= 1\n        if s[l].lower() != s[r].lower():\n            return False\n        l, r = l + 1, r - 1\n    return True`,
      tests: [
        { call: "is_palindrome('A man, a plan, a canal: Panama')", expected: "True" },
        { call: "is_palindrome('race a car')", expected: "False" },
        { call: "is_palindrome(' ')", expected: "True", label: "nothing left to compare" },
      ],
    },
    {
      id: "group_anagrams",
      title: "group_anagrams",
      level: "Medium",
      prompt: "Write `group_anagrams(words)` that groups anagrams together. To make the answer unique, sort the words inside each group and then sort the list of groups.",
      hint: "`defaultdict(list)` keyed by `tuple(sorted(w))`; finish with `sorted(sorted(g) for g in groups.values())`.",
      starter: `def group_anagrams(words):\n    pass`,
      solution: `from collections import defaultdict\n\ndef group_anagrams(words):\n    groups = defaultdict(list)\n    for w in words:\n        groups[tuple(sorted(w))].append(w)\n    return sorted(sorted(g) for g in groups.values())`,
      tests: [
        { call: "group_anagrams(['eat', 'tea', 'tan', 'ate', 'nat', 'bat'])", expected: "[['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']]" },
        { call: "group_anagrams([''])", expected: "[['']]" },
      ],
    },
    {
      id: "longest_palindrome",
      title: "longest_palindrome",
      level: "Medium",
      prompt: "Write `longest_palindrome(s)` returning the longest palindromic substring. If several have the same length, return the one that starts first.",
      hint: "Expand around both centres `(i, i)` and `(i, i + 1)`; keep a candidate only if it's strictly longer.",
      starter: `def longest_palindrome(s):\n    pass`,
      solution: `def longest_palindrome(s):\n    def expand(l, r):\n        while l >= 0 and r < len(s) and s[l] == s[r]:\n            l, r = l - 1, r + 1\n        return s[l + 1 : r]\n    best = ""\n    for i in range(len(s)):\n        for cand in (expand(i, i), expand(i, i + 1)):\n            if len(cand) > len(best):\n                best = cand\n    return best`,
      tests: [
        { call: "longest_palindrome('babad')", expected: "'bab'" },
        { call: "longest_palindrome('cbbd')", expected: "'bb'", label: "even-length centre" },
        { call: "longest_palindrome('forgeeksskeegfor')", expected: "'geeksskeeg'" },
      ],
    },
    {
      id: "encode_decode",
      title: "encode / decode",
      level: "Interview",
      prompt: "Write `encode(strs)` and `decode(data)` so that `decode(encode(strs)) == strs` for any list of strings — including strings that contain `#` or digits, and empty strings. Use the length-prefix format `len#text`.",
      hint: "Encode: `f\"{len(s)}#{s}\"`. Decode: read digits up to the next `#`, then take exactly that many characters.",
      starter: `def encode(strs):\n    pass\n\ndef decode(data):\n    pass`,
      solution: `def encode(strs):\n    return "".join(f"{len(s)}#{s}" for s in strs)\n\ndef decode(data):\n    out, i = [], 0\n    while i < len(data):\n        j = data.index("#", i)\n        size = int(data[i:j])\n        out.append(data[j + 1 : j + 1 + size])\n        i = j + 1 + size\n    return out`,
      tests: [
        { call: "encode(['ab', 'a#b', ''])", expected: "'2#ab3#a#b0#'" },
        { call: "decode(encode(['ab', 'a#b', '']))", expected: "['ab', 'a#b', '']" },
        { call: "decode(encode(['12#x', '#', 'hello world']))", expected: "['12#x', '#', 'hello world']", label: "digits and # inside the data" },
        { call: "decode(encode([]))", expected: "[]" },
      ],
    },
  ],

  flashcards: [
    { q: "How do you check if two strings are anagrams in O(n)?", a: "Equal lengths and equal character counts — a dict/Counter, or a 26-slot list for lowercase letters (O(1) space)." },
    { q: "Why is `s += ch` in a loop slow in Python?", a: "Strings are immutable, so each += copies the whole string — O(n²) overall. Append to a list and `\"\".join` once." },
    { q: "Why expand around two kinds of centres?", a: "Odd-length palindromes centre on a character, even-length ones on the gap between two characters; checking only one kind misses the other." },
    { q: "How do you encode a list of strings without a reserved delimiter?", a: "Length-prefix each one (`len#text`); the decoder reads the length and takes exactly that many characters, so any character can appear in the data." },
    { q: "Group anagrams: what's the key?", a: "The sorted letters (O(k log k)) or a 26-count tuple (O(k)); all anagrams share it." },
  ],

  cheatsheet: `from collections import Counter, defaultdict

print("anagram:", Counter("listen") == Counter("silent"))
clean = [c.lower() for c in "Race car!" if c.isalnum()]
print("palindrome:", clean == clean[::-1])
groups = defaultdict(list)
for w in ["eat", "tea", "tan", "nat"]: groups[tuple(sorted(w))].append(w)
print("groups:", list(groups.values()))
print("encoded:", "".join(f"{len(s)}#{s}" for s in ["a#b", ""]))`,

  resources: [
    { group: "Practice", label: "LeetCode 242 — Valid Anagram", href: "https://leetcode.com/problems/valid-anagram/" },
    { group: "Practice", label: "LeetCode 125 — Valid Palindrome", href: "https://leetcode.com/problems/valid-palindrome/" },
    { group: "Practice", label: "LeetCode 5 — Longest Palindromic Substring", href: "https://leetcode.com/problems/longest-palindromic-substring/" },
    { group: "Practice", label: "LeetCode 49 — Group Anagrams", href: "https://leetcode.com/problems/group-anagrams/" },
  ],
};

export default lesson;
