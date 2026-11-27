/**
 * Small, exact re-implementations of Python semantics used by the instant (no-runtime) widgets.
 * JS numbers are IEEE-754 doubles just like Python floats, and BigInt gives us Python's unbounded ints.
 */

export function formatFloat(x) {
  if (Number.isNaN(x)) return "nan";
  if (!Number.isFinite(x)) return x > 0 ? "inf" : "-inf";
  if (Object.is(x, -0)) return "-0.0";
  const abs = Math.abs(x);
  if (abs !== 0 && (abs >= 1e16 || abs < 1e-4)) {
    // Python style exponent: 1e+16, 1e-05
    const [m, e] = x.toExponential().split("e");
    const sign = e[0] === "-" ? "-" : "+";
    const digits = e.replace(/[+-]/, "").padStart(2, "0");
    return `${m}e${sign}${digits}`;
  }
  if (Number.isInteger(x)) return `${x}.0`;
  return String(x);
}

export function parseNumber(text) {
  const s = String(text).trim().replace(/_/g, "");
  if (/^[-+]?\d+$/.test(s)) return { kind: "int", value: BigInt(s) };
  if (/^[-+]?(\d+\.\d*|\.\d+|\d+)(e[-+]?\d+)?$/i.test(s)) return { kind: "float", value: Number(s) };
  return null;
}

const ZERO = 0n;

function floorDivBig(a, b) {
  let q = a / b;
  if (a % b !== ZERO && (a < ZERO) !== (b < ZERO)) q -= 1n;
  return q;
}

function shortInt(big) {
  const s = big.toString();
  if (s.length <= 60) return s;
  return `${s.slice(0, 24)}…${s.slice(-12)}  (${s.replace("-", "").length} digits)`;
}

const err = (text) => ({ error: text });
const int = (v) => ({ type: "int", repr: shortInt(v) });
const flt = (v) => ({ type: "float", repr: formatFloat(v) });

/** Evaluate `a OP b` with Python 3 semantics. Returns {type, repr} or {error}. */
export function pyBinary(op, A, B) {
  if (A.kind === "int" && B.kind === "int") {
    const a = A.value;
    const b = B.value;
    switch (op) {
      case "+": return int(a + b);
      case "-": return int(a - b);
      case "*": return int(a * b);
      case "/":
        if (b === ZERO) return err("ZeroDivisionError: division by zero");
        return flt(Number(a) / Number(b));
      case "//":
        if (b === ZERO) return err("ZeroDivisionError: integer division or modulo by zero");
        return int(floorDivBig(a, b));
      case "%":
        if (b === ZERO) return err("ZeroDivisionError: integer modulo by zero");
        return int(a - b * floorDivBig(a, b));
      case "**":
        if (b < ZERO) {
          if (a === ZERO) return err("ZeroDivisionError: 0.0 cannot be raised to a negative power");
          return flt(Math.pow(Number(a), Number(b)));
        }
        if (b > 4000n) return { type: "int", repr: "(a very big int — Python can hold it, we won't print it)" };
        return int(a ** b);
      default:
        return err("unsupported");
    }
  }
  const a = Number(A.value);
  const b = Number(B.value);
  switch (op) {
    case "+": return flt(a + b);
    case "-": return flt(a - b);
    case "*": return flt(a * b);
    case "/":
      if (b === 0) return err("ZeroDivisionError: float division by zero");
      return flt(a / b);
    case "//":
      if (b === 0) return err("ZeroDivisionError: float floor division by zero");
      return flt(Math.floor(a / b));
    case "%": {
      if (b === 0) return err("ZeroDivisionError: float modulo");
      const r = a % b;
      return flt(r !== 0 && (r < 0) !== (b < 0) ? r + b : r);
    }
    case "**": {
      if (a < 0 && !Number.isInteger(b)) return { type: "complex", repr: "(a complex number)" };
      if (a === 0 && b < 0) return err("ZeroDivisionError: 0.0 cannot be raised to a negative power");
      const v = Math.pow(a, b);
      if (!Number.isFinite(v)) return err("OverflowError: (34, 'Numerical result out of range')");
      return flt(v);
    }
    default:
      return err("unsupported");
  }
}

/** Python slice semantics → list of indices. Returns {indices} or {error}. */
export function sliceIndices(len, start, stop, step) {
  const st = step ?? 1;
  if (st === 0) return { error: "ValueError: slice step cannot be zero" };
  const lower = st > 0 ? 0 : -1;
  const upper = st > 0 ? len : len - 1;
  const norm = (v, dflt) => {
    if (v == null) return dflt;
    if (v < 0) return Math.max(v + len, lower);
    return Math.min(v, upper);
  };
  const s = norm(start, st > 0 ? lower : upper);
  const e = norm(stop, st > 0 ? upper : lower);
  const indices = [];
  for (let i = s; st > 0 ? i < e : i > e; i += st) indices.push(i);
  return { indices };
}

export function pyStrRepr(s) {
  const q = s.includes("'") && !s.includes('"') ? '"' : "'";
  const body = s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/\t/g, "\\t");
  return q + (q === "'" ? body.replace(/'/g, "\\'") : body) + q;
}
