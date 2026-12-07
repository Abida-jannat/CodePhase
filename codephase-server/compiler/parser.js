// Phase 2: Syntax analysis - builds the syntax tree (recursive descent parser)
function parse(toks) {
  const k = toks.findIndex((t, i) => t.v === "main" && toks[i + 1] && toks[i + 1].v === "(");
  if (k < 0) throw new Error("Syntax error: no main function found");
  const s = toks.findIndex((t, i) => i > k && t.v === "{");
  if (s < 0) throw new Error("Syntax error: missing '{' after main()");

  let depth = 0, e = -1;
  for (let i = s; i < toks.length; i++) {
    if (toks[i].v === "{") depth++;
    if (toks[i].v === "}") { depth--; if (!depth) { e = i; break; } }
  }
  if (e < 0) throw new Error("Syntax error: missing closing '}'");

  const T = toks.slice(s + 1, e);
  let p = 0;
  const pk = () => T[p];
  const nx = () => T[p++];
  const ex = (v) => {
    const t = nx();
    if (!t || t.v !== v) {
      throw new Error(`Syntax error${t ? " at line " + t.line : ""}: expected '${v}' but found '${t ? t.v : "end of block"}'`);
    }
    return t;
  };

  function prim() {
    const t = nx();
    if (!t) throw new Error("Syntax error: unexpected end of expression");
    if (t.t === "Number") return { k: "Num", v: +t.v, f: t.v.includes(".") };
    if (t.t === "String") return { k: "Str", v: t.v.slice(1, -1) };
    if (t.t === "Identifier") return { k: "Var", n: t.v };
    if (t.v === "(") { const x = expr(); ex(")"); return x; }
    throw new Error(`Syntax error at line ${t.line}: unexpected '${t.v}'`);
  }
  const bin = (ops, sub) => {
    let l = sub();
    while (pk() && ops.includes(pk().v)) { const o = nx().v; l = { k: "Bin", o, l, r: sub() }; }
    return l;
  };
  const term = () => bin(["*", "/", "%"], prim);
  function expr() { return bin(["+", "-"], term); }

  const out = [];
  while (p < T.length) {
    const t = nx();
    if (t.v === "return") { while (pk() && pk().v !== ";") p++; ex(";"); continue; }

    if (["int", "float", "double"].includes(t.v)) {
      const n = nx();
      if (!n || n.t !== "Identifier") throw new Error(`Syntax error at line ${t.line}: expected variable name after '${t.v}'`);
      let init = null;
      if (pk() && pk().v === "=") { p++; init = expr(); }
      ex(";");
      out.push({ k: "Decl", ty: t.v, n: n.v, init });
      continue;
    }
    if (t.v === "printf") {
      ex("(");
      const f = nx();
      if (!f || f.t !== "String") throw new Error(`Syntax error at line ${t.line}: printf needs a format string`);
      const a = [];
      while (pk() && pk().v === ",") { p++; a.push(expr()); }
      ex(")"); ex(";");
      out.push({ k: "Print", st: "printf", fmt: f.v.slice(1, -1), a });
      continue;
    }
    if (t.v === "cout") {
      const a = [];
      while (pk() && pk().v === "<<") {
        p++;
        if (pk() && pk().v === "endl") { p++; a.push({ k: "Str", v: "\\n" }); }
        else a.push(expr());
      }
      ex(";");
      out.push({ k: "Print", st: "cout", a });
      continue;
    }
    if (t.v === "System") {
      ex("."); ex("out"); ex(".");
      const f = nx();
      ex("(");
      const a = pk() && pk().v !== ")" ? [expr()] : [];
      ex(")"); ex(";");
      out.push({ k: "Print", st: f.v, a });
      continue;
    }
    if (t.t === "Identifier") {
      ex("=");
      const x = expr();
      ex(";");
      out.push({ k: "Assign", n: t.v, e: x });
      continue;
    }
    throw new Error(`Syntax error at line ${t.line}: unexpected '${t.v}' (not supported by the phase analyzer yet)`);
  }
  return out;
}

// Convert the syntax tree to {l: label, c: children} nodes for display
function toTree(n) {
  if (Array.isArray(n)) return { l: "Program (main)", c: n.map(toTree) };
  if (n.k === "Num") return { l: "Number " + n.v, c: [] };
  if (n.k === "Str") return { l: `String "${n.v}"`, c: [] };
  if (n.k === "Var") return { l: "Identifier " + n.n, c: [] };
  if (n.k === "Bin") return { l: `Binary (${n.o})`, c: [toTree(n.l), toTree(n.r)] };
  if (n.k === "Decl") return { l: `Declaration (${n.ty} ${n.n})`, c: n.init ? [toTree(n.init)] : [] };
  if (n.k === "Assign") return { l: `Assignment (${n.n} =)`, c: [toTree(n.e)] };
  return {
    l: `Print (${n.st})`,
    c: (n.fmt !== undefined ? [{ l: `Format "${n.fmt}"`, c: [] }] : []).concat(n.a.map(toTree)),
  };
}

function drawTree(n, pre = "", last = true, root = true) {
  let s = root ? n.l + "\n" : pre + (last ? "└─ " : "├─ ") + n.l + "\n";
  const np = root ? "" : pre + (last ? "   " : "│  ");
  n.c.forEach((c, i) => (s += drawTree(c, np, i === n.c.length - 1, false)));
  return s;
}

module.exports = { parse, toTree, drawTree };
