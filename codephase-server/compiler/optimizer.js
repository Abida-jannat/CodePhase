// Phase 5: Optimization - constant folding, constant propagation, dead code elimination
const calc = (o, l, r) => {
  const f = l.f || r.f;
  const v = o === "+" ? l.v + r.v
    : o === "-" ? l.v - r.v
    : o === "*" ? l.v * r.v
    : o === "/" ? (f ? l.v / r.v : Math.trunc(l.v / r.v))
    : o === "%" ? l.v % r.v
    : o === "<" ? +(l.v < r.v)
    : o === ">" ? +(l.v > r.v)
    : o === "<=" ? +(l.v <= r.v)
    : o === ">=" ? +(l.v >= r.v)
    : o === "==" ? +(l.v === r.v)
    : +(l.v !== r.v);
  return { v, f };
};

function fold(e, env) {
  if (!e) return e;
  if (e.k === "Var") return env[e.n] ? { ...env[e.n] } : e;
  if (e.k === "Bin") {
    const l = fold(e.l, env), r = fold(e.r, env);
    if (l.k === "Num" && r.k === "Num" && !((e.o === "/" || e.o === "%") && r.v === 0)) {
      return { k: "Num", ...calc(e.o, l, r) };
    }
    return { k: "Bin", o: e.o, l, r };
  }
  return e;
}

function propagate(prog) {
  const env = {};
  return prog.map((s) => {
    if (s.k === "Decl") {
      const i = s.init && fold(s.init, env);
      if (i && i.k === "Num") env[s.n] = i; else delete env[s.n];
      return { ...s, init: i };
    }
    if (s.k === "Input") {
      s.vars.forEach((v) => delete env[v]);
      return s;
    }
    if (s.k === "Assign") {
      const x = fold(s.e, env);
      if (x.k === "Num") env[s.n] = x; else delete env[s.n];
      return { ...s, e: x };
    }
    if (s.k === "Print") return { ...s, a: s.a.map((x) => fold(x, env)) };
    return s;
  });
}

function dce(p) {
  let changed = true;
  while (changed) {
    changed = false;
    const used = new Set();
    const vs = (e) => {
      if (!e) return;
      if (e.k === "Var") used.add(e.n);
      if (e.k === "Bin") { vs(e.l); vs(e.r); }
    };
    const scan = (list) => list.forEach((s) => {
      if (!s) return;
      vs(s.init); vs(s.e); vs(s.cond);
      (s.a || []).forEach(vs);
      if (s.thenB) scan(s.thenB);
      if (s.elseB) scan(s.elseB);
      if (s.body) scan(s.body);
    });
    scan(p);
    const q = p.filter((s) => ["Print", "Input", "If", "While", "For"].includes(s.k) || used.has(s.n));
    if (q.length !== p.length) { changed = true; p = q; }
  }
  return p;
}

const optimizeProgram = (prog) => dce(propagate(prog));

module.exports = { optimizeProgram };
