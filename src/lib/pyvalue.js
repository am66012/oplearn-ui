/**
 * Tiny Python-literal model for the instant widgets:
 * ints, floats, strings, True/False/None, (nested) lists and tuples.
 * Values: {k:"int"|"float"|"str"|"bool"|"none"|"list"|"tuple", v}
 */
import { formatFloat, pyStrRepr } from "./pysim";

export const py = {
  int: (v) => ({ k: "int", v }),
  str: (v) => ({ k: "str", v }),
  list: (v) => ({ k: "list", v }),
  tuple: (v) => ({ k: "tuple", v }),
};

export const TYPE_NAME = { int: "int", float: "float", str: "str", bool: "bool", none: "NoneType", list: "list", tuple: "tuple" };

export function parsePy(text) {
  const src = String(text).trim();
  let i = 0;
  const ws = () => {
    while (i < src.length && /\s/.test(src[i])) i++;
  };

  // Parses "a, b, c" items until `close` (or end of input when close is null).
  // Returns { items, sawComma }.
  const sequence = (close) => {
    const items = [];
    let sawComma = false;
    ws();
    if (close && src[i] === close) {
      i++;
      return { items, sawComma };
    }
    for (;;) {
      items.push(value());
      ws();
      if (src[i] === ",") {
        sawComma = true;
        i++;
        ws();
        if (close ? src[i] === close : i >= src.length) {
          if (close) i++;
          return { items, sawComma };
        }
        continue;
      }
      if (close ? src[i] === close : i >= src.length) {
        if (close) i++;
        return { items, sawComma };
      }
      throw new Error(close ? `SyntaxError: expected ',' or '${close}'` : "SyntaxError: invalid syntax");
    }
  };

  const value = () => {
    ws();
    const c = src[i];
    if (c === "[") {
      i++;
      return py.list(sequence("]").items);
    }
    if (c === "(") {
      i++;
      const { items, sawComma } = sequence(")");
      // (42) is just 42 — the comma makes the tuple, not the parentheses
      if (items.length === 1 && !sawComma) return items[0];
      return py.tuple(items);
    }
    if (c === '"' || c === "'") {
      const end = src.indexOf(c, i + 1);
      if (end < 0) throw new Error("SyntaxError: unterminated string literal");
      const s = src.slice(i + 1, end);
      i = end + 1;
      return py.str(s);
    }
    const m = /^-?(\d+\.\d*|\.\d+|\d+)(e[-+]?\d+)?|^True|^False|^None/.exec(src.slice(i));
    if (!m) throw new Error(`NameError: can't read ${src.slice(i) || "an empty value"}`);
    i += m[0].length;
    if (m[0] === "True" || m[0] === "False") return { k: "bool", v: m[0] === "True" };
    if (m[0] === "None") return { k: "none", v: null };
    if (/[.e]/i.test(m[0])) return { k: "float", v: Number(m[0]) };
    return py.int(Number(m[0]));
  };

  if (!src) throw new Error("SyntaxError: empty expression");
  // Top level: bare `1, 2` is a tuple too
  const { items, sawComma } = sequence(null);
  return items.length === 1 && !sawComma ? items[0] : py.tuple(items);
}

export function reprPy(x) {
  switch (x.k) {
    case "int":
      return String(x.v);
    case "float":
      return formatFloat(x.v);
    case "str":
      return pyStrRepr(x.v);
    case "bool":
      return x.v ? "True" : "False";
    case "none":
      return "None";
    case "list":
      return `[${x.v.map(reprPy).join(", ")}]`;
    case "tuple":
      return x.v.length === 1 ? `(${reprPy(x.v[0])},)` : `(${x.v.map(reprPy).join(", ")})`;
    default:
      return "?";
  }
}

const numeric = (x) => x.k === "int" || x.k === "float" || x.k === "bool";
const num = (x) => (x.k === "bool" ? (x.v ? 1 : 0) : x.v);

/** Python `==` */
export function eqPy(a, b) {
  if (numeric(a) && numeric(b)) return num(a) === num(b);
  if (a.k !== b.k) return false;
  if (a.k === "list" || a.k === "tuple") return a.v.length === b.v.length && a.v.every((x, i) => eqPy(x, b.v[i]));
  return a.v === b.v;
}

/** Items produced by iterating x, or a TypeError. */
export function iterPy(x) {
  if (x.k === "list" || x.k === "tuple") return x.v;
  if (x.k === "str") return [...x.v].map(py.str);
  throw new Error(`TypeError: '${TYPE_NAME[x.k]}' object is not iterable`);
}
