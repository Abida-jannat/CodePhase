// Phase 3: Semantic analysis - symbol table and type checking
function analyzeSemantics(prog, lang) {
  const sym = {}, log = [], errs = [];

  function ty(e) {
    if (!e) return "int";
    if (e.k === "Num") return e.f ? "double" : "int";
    if (e.k === "Str") return "string";
    if (e.k === "Var") {
      const s = sym[e.n];
      if (!s) { errs.push(`Variable '${e.n}' is used before declaration`); return "int"; }
      if (!s.init) log.push(`Warning: '${e.n}' may be used uninitialized`);
      return s.ty;
    }
    const a = ty(e.l), b = ty(e.r);
    if (a === "string" || b === "string") {
      if (e.o !== "+") errs.push(`Operator '${e.o}' cannot be applied to a string`);
      else if (lang !== "java") errs.push("String concatenation with + is not supported in C/C++");
      return "string";
    }
    if ((e.o === "/" || e.o === "%") && e.r.k === "Num" && e.r.v === 0) errs.push("Division by zero");
    return a !== "int" || b !== "int" ? "double" : "int";
  }

  function checkBlock(stmts) {
    for (const s of stmts) {
      if (!s) continue;
      if (s.k === "Decl") {
        if (sym[s.n]) errs.push(`Variable '${s.n}' is already declared`);
        if (s.init) {
          const t = ty(s.init);
          if (t === "string" && s.ty !== "String") errs.push(`Cannot assign a string to ${s.ty} '${s.n}'`);
          else if (s.ty === "int" && t === "double") log.push(`Warning: narrowing double to int in '${s.n}'`);
          else log.push(`OK: ${s.n} (${s.ty}) = ${t} expression`);
        }
        sym[s.n] = { ty: s.ty, init: !!s.init };
      } else if (s.k === "Input") {
        for (const v of s.vars) {
          if (!sym[v]) errs.push(`Variable '${v}' in ${s.st} is used before declaration`);
          else {
            sym[v].init = true;
            log.push(`OK: ${v} (${sym[v].ty}) initialized via ${s.st}`);
          }
        }
      } else if (s.k === "Assign") {
        if (!sym[s.n]) errs.push(`Variable '${s.n}' is used before declaration`);
        else {
          const t = ty(s.e);
          if (t === "string" && sym[s.n].ty !== "String") errs.push(`Cannot assign a string to '${s.n}'`);
          else log.push(`OK: assignment to ${s.n}`);
          sym[s.n].init = true;
        }
      } else if (s.k === "If") {
        ty(s.cond); checkBlock(s.thenB); checkBlock(s.elseB);
      } else if (s.k === "While") {
        ty(s.cond); checkBlock(s.body);
      } else if (s.k === "For") {
        if (s.init) checkBlock([s.init]);
        ty(s.cond);
        if (s.step) checkBlock([s.step]);
        checkBlock(s.body);
      } else if (s.k === "Print") {
        s.a.forEach(ty);
      }
    }
  }

  checkBlock(prog);

  const symbols = Object.entries(sym).map(([name, s]) => ({
    name, type: s.ty, initialized: s.init, scope: "main",
  }));
  return { symbols, log, errors: errs };
}

module.exports = { analyzeSemantics };
