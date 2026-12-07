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
  const pk = (offset = 0) => T[p + offset];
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
  const addExpr = () => bin(["+", "-"], term);
  function expr() { return bin(["<", ">", "<=", ">=", "==", "!=", "&&", "||"], addExpr); }

  function parseBlock() {
    if (pk() && pk().v === "{") {
      ex("{");
      const stmts = [];
      while (pk() && pk().v !== "}") stmts.push(parseStmt());
      ex("}");
      return stmts;
    }
    return [parseStmt()];
  }

  function parseStmt() {
    const t = nx();
    if (t.v === "return") { while (pk() && pk().v !== ";") p++; ex(";"); return { k: "Return" }; }

    // Single & multiple variable declarations: int a = 10; or int a, b;
    if (["int", "float", "double", "char", "long", "short", "boolean", "String"].includes(t.v)) {
      const decls = [];
      while (true) {
        const n = nx();
        if (!n || n.t !== "Identifier") throw new Error(`Syntax error at line ${t.line}: expected variable name after '${t.v}'`);
        let init = null;
        if (pk() && pk().v === "=") { p++; init = expr(); }
        decls.push({ k: "Decl", ty: t.v, n: n.v, init });
        if (pk() && pk().v === ",") { p++; continue; }
        break;
      }
      ex(";");
      return decls.length === 1 ? decls[0] : { k: "MultiDecl", decls };
    }

    // Java Scanner declaration: Scanner sc = new Scanner(System.in);
    if (t.v === "Scanner") {
      while (pk() && pk().v !== ";") p++;
      ex(";");
      return { k: "ScannerInit" };
    }

    // C input: scanf("%d %d", &a, &b);
    if (t.v === "scanf") {
      ex("(");
      const f = nx();
      if (!f || f.t !== "String") throw new Error(`Syntax error at line ${t.line}: scanf needs a format string`);
      const vars = [];
      while (pk() && pk().v === ",") {
        p++;
        if (pk() && pk().v === "&") p++;
        const v = nx();
        if (!v || v.t !== "Identifier") throw new Error(`Syntax error at line ${t.line}: expected variable in scanf`);
        vars.push(v.v);
      }
      ex(")"); ex(";");
      return { k: "Input", st: "scanf", vars };
    }

    // C++ input: cin >> a >> b;
    if (t.v === "cin") {
      const vars = [];
      while (pk() && pk().v === ">>") {
        p++;
        const v = nx();
        if (!v || v.t !== "Identifier") throw new Error(`Syntax error at line ${t.line}: expected variable after '>>'`);
        vars.push(v.v);
      }
      ex(";");
      return { k: "Input", st: "cin", vars };
    }

    if (t.v === "printf") {
      ex("(");
      const f = nx();
      if (!f || f.t !== "String") throw new Error(`Syntax error at line ${t.line}: printf needs a format string`);
      const a = [];
      while (pk() && pk().v === ",") { p++; a.push(expr()); }
      ex(")"); ex(";");
      return { k: "Print", st: "printf", fmt: f.v.slice(1, -1), a };
    }
    if (t.v === "cout") {
      const a = [];
      while (pk() && pk().v === "<<") {
        p++;
        if (pk() && pk().v === "endl") { p++; a.push({ k: "Str", v: "\\n" }); }
        else a.push(expr());
      }
      ex(";");
      return { k: "Print", st: "cout", a };
    }
    if (t.v === "System") {
      ex("."); ex("out"); ex(".");
      const f = nx();
      ex("(");
      const a = pk() && pk().v !== ")" ? [expr()] : [];
      ex(")"); ex(";");
      return { k: "Print", st: f.v, a };
    }

    // If / Else statement
    if (t.v === "if") {
      ex("("); const cond = expr(); ex(")");
      const thenB = parseBlock();
      let elseB = [];
      if (pk() && pk().v === "else") { p++; elseB = parseBlock(); }
      return { k: "If", cond, thenB, elseB };
    }

    // While loop
    if (t.v === "while") {
      ex("("); const cond = expr(); ex(")");
      const body = parseBlock();
      return { k: "While", cond, body };
    }

    // For loop
    if (t.v === "for") {
      ex("(");
      const init = pk() && pk().v !== ";" ? parseStmt() : (ex(";"), null);
      const cond = pk() && pk().v !== ";" ? expr() : { k: "Num", v: 1, f: false };
      ex(";");
      let step = null;
      if (pk() && pk().v !== ")") {
        const id = nx();
        if (pk() && (pk().v === "++" || pk().v === "--")) {
          const op = nx().v[0];
          step = { k: "Assign", n: id.v, e: { k: "Bin", o: op, l: { k: "Var", n: id.v }, r: { k: "Num", v: 1, f: false } } };
        } else {
          ex("=");
          step = { k: "Assign", n: id.v, e: expr() };
        }
      }
      ex(")");
      const body = parseBlock();
      return { k: "For", init, cond, step, body };
    }

    // Assignment, Java Scanner nextInt(), or i++ / i--
    if (t.t === "Identifier") {
      if (pk() && (pk().v === "++" || pk().v === "--")) {
        const op = nx().v[0];
        ex(";");
        return { k: "Assign", n: t.v, e: { k: "Bin", o: op, l: { k: "Var", n: t.v }, r: { k: "Num", v: 1, f: false } } };
      }
      ex("=");
      // Java Scanner: a = sc.nextInt();
      if (pk() && pk().t === "Identifier" && pk(1) && pk(1).v === ".") {
        while (pk() && pk().v !== ";") p++;
        ex(";");
        return { k: "Input", st: "Scanner", vars: [t.v] };
      }
      const x = expr();
      ex(";");
      return { k: "Assign", n: t.v, e: x };
    }
    throw new Error(`Syntax error at line ${t.line}: unexpected '${t.v}' (not supported by the phase analyzer yet)`);
  }

  const out = [];
  while (p < T.length) {
    const stmt = parseStmt();
    if (stmt.k === "MultiDecl") out.push(...stmt.decls);
    else if (stmt.k !== "Return" && stmt.k !== "ScannerInit") out.push(stmt);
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
  if (n.k === "Input") return { l: `Input (${n.st}: ${n.vars.join(", ")})`, c: [] };
  if (n.k === "If") return { l: "If Statement", c: [toTree(n.cond), ...n.thenB.map(toTree), ...(n.elseB.length ? [{ l: "Else", c: n.elseB.map(toTree) }] : [])] };
  if (n.k === "While") return { l: "While Loop", c: [toTree(n.cond), ...n.body.map(toTree)] };
  if (n.k === "For") return { l: "For Loop", c: [toTree(n.cond), ...n.body.map(toTree)] };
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