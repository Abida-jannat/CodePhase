// Phase 4: Intermediate code generation - three-address code
function genTAC(prog) {
  const code = [];
  let n = 0, lbl = 0;
  const g = (e) => {
    if (e.k === "Num") return String(e.v);
    if (e.k === "Str") return `"${e.v}"`;
    if (e.k === "Var") return e.n;
    const a = g(e.l), b = g(e.r), t = "t" + ++n;
    code.push({ d: t, a, o: e.o, b });
    return t;
  };
  function emit(stmts) {
    for (const s of stmts) {
      if (!s) continue;
      if (s.k === "Decl" && s.init) code.push({ d: s.n, a: g(s.init) });
      else if (s.k === "Input") s.vars.forEach((v) => code.push({ inp: v, st: s.st }));
      else if (s.k === "Assign") code.push({ d: s.n, a: g(s.e) });
      else if (s.k === "Print") { const p = s.a.map(g); code.push({ p, st: s.st, fmt: s.fmt }); }
      else if (s.k === "If") {
        const c = g(s.cond), l1 = "L" + ++lbl, l2 = "L" + ++lbl;
        code.push({ ifFalse: c, goto: l1 });
        emit(s.thenB);
        if (s.elseB.length) code.push({ goto: l2 });
        code.push({ label: l1 });
        if (s.elseB.length) { emit(s.elseB); code.push({ label: l2 }); }
      } else if (s.k === "While") {
        const l1 = "L" + ++lbl, l2 = "L" + ++lbl;
        code.push({ label: l1 });
        const c = g(s.cond);
        code.push({ ifFalse: c, goto: l2 });
        emit(s.body);
        code.push({ goto: l1 }, { label: l2 });
      } else if (s.k === "For") {
        if (s.init) emit([s.init]);
        const l1 = "L" + ++lbl, l2 = "L" + ++lbl;
        code.push({ label: l1 });
        const c = g(s.cond);
        code.push({ ifFalse: c, goto: l2 });
        emit(s.body);
        if (s.step) emit([s.step]);
        code.push({ goto: l1 }, { label: l2 });
      }
    }
  }
  emit(prog);
  return code;
}

const formatTAC = (i) =>
  i.inp
    ? `read ${i.inp} (${i.st})`
    : i.label
    ? `${i.label}:`
    : i.ifFalse
    ? `ifFalse ${i.ifFalse} goto ${i.goto}`
    : i.goto
    ? `goto ${i.goto}`
    : i.p
    ? "print " + (i.fmt !== undefined ? [`"${i.fmt}"`] : []).concat(i.p).join(", ")
    : i.o
    ? `${i.d} = ${i.a} ${i.o} ${i.b}`
    : `${i.d} = ${i.a}`;

module.exports = { genTAC, formatTAC };