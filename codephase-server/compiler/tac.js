// Phase 4: Intermediate code generation - three-address code
function genTAC(prog) {
  const code = [];
  let n = 0;
  const g = (e) => {
    if (e.k === "Num") return String(e.v);
    if (e.k === "Str") return `"${e.v}"`;
    if (e.k === "Var") return e.n;
    const a = g(e.l), b = g(e.r), t = "t" + ++n;
    code.push({ d: t, a, o: e.o, b });
    return t;
  };
  for (const s of prog) {
    if (s.k === "Decl" && s.init) code.push({ d: s.n, a: g(s.init) });
    else if (s.k === "Assign") code.push({ d: s.n, a: g(s.e) });
    else if (s.k === "Print") { const p = s.a.map(g); code.push({ p, st: s.st, fmt: s.fmt }); }
  }
  return code;
}

const formatTAC = (i) =>
  i.p
    ? "print " + (i.fmt !== undefined ? [`"${i.fmt}"`] : []).concat(i.p).join(", ")
    : i.o
    ? `${i.d} = ${i.a} ${i.o} ${i.b}`
    : `${i.d} = ${i.a}`;

module.exports = { genTAC, formatTAC };
