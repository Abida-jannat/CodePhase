// Phase 5: Optimization - constant folding, constant propagation, dead code elimination
const calc = (o, l, r) => {
  const f = l.f || r.f;
  const v = o === "+" ? l.v + r.v
    : o === "-" ? l.v - r.v
    : o === "*" ? l.v * r.v
    : o === "/" ? (f ? l.v / r.v : Math.trunc(l.v / r.v))
    : l.v % r.v;
  return { v, f };
};

function fold(e, env) {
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
    if (s.k === "Assign") {
      const x = fold(s.e, env);
      if (x.k === "Num") env[s.n] = x; else delete env[s.n];
      return { ...s, e: x };
    }
    return { ...s, a: s.a.map((x) => fold(x, env)) };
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
    p.forEach((s) => { vs(s.init); vs(s.e); (s.a || []).forEach(vs); });
    const q = p.filter((s) => s.k === "Print" || used.has(s.n));
    if (q.length !== p.length) { changed = true; p = q; }
  }
  return p;
}

const optimizeProgram = (prog) => dce(propagate(prog));

module.exports = { optimizeProgram };
