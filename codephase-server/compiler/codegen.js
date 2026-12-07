// Phase 6: Code generation - pseudo x86 assembly (C/C++) or JVM bytecode (Java)
function codegen(tac, lang) {
  const o = [];

  if (lang === "java") {
    const ops = { "+": "iadd", "-": "isub", "*": "imul", "/": "idiv", "%": "irem" };
    const str = new Set();
    const isS = (x) => x[0] === '"' || str.has(x);
    const ld = (x) =>
      x[0] === '"' || /^-?\d/.test(x) ? `ldc ${x}` : `${str.has(x) ? "aload" : "iload"} ${x}`;

    o.push("; JVM bytecode (main)");
    for (const i of tac) {
      if (i.inp) {
        o.push("aload_1", "invokevirtual Scanner.nextInt", "istore " + i.inp);
      } else if (i.label) {
        o.push(`${i.label}:`);
      } else if (i.ifFalse) {
        o.push(`iload ${i.ifFalse}`, `ifeq ${i.goto}`);
      } else if (i.goto) {
        o.push(`goto ${i.goto}`);
      } else if (i.p) {
        o.push("getstatic java/lang/System.out");
        i.p.forEach((x) => o.push(ld(x)));
        o.push(`invokevirtual PrintStream.${i.st}`);
      } else if (i.o) {
        o.push(ld(i.a), ld(i.b));
        if (isS(i.a) || isS(i.b)) {
          o.push("invokedynamic makeConcatWithConstants");
          str.add(i.d);
          o.push("astore " + i.d);
        } else if (ops[i.o]) {
          o.push(ops[i.o], "istore " + i.d);
        } else {
          o.push(`if_icmp ${i.o}`, "istore " + i.d);
        }
      } else {
        o.push(ld(i.a));
        if (isS(i.a)) str.add(i.d);
        o.push((isS(i.a) ? "astore " : "istore ") + i.d);
      }
    }
    o.push("return");
    return o;
  }

  const w = (x) => (x[0] === '"' || /^-?\d/.test(x) ? x : `[${x}]`);
  const ops = { "+": "add", "-": "sub", "*": "imul" };
  o.push("; x86 (NASM-style) pseudo assembly", "section .text", "main:");
  for (const i of tac) {
    if (i.inp) {
      o.push(`  lea eax, [${i.inp}]`, "  push eax", lang === "c" ? "  call scanf" : "  call std::istream::operator>>");
    } else if (i.label) {
      o.push(`${i.label}:`);
    } else if (i.ifFalse) {
      o.push(`  cmp dword [${i.ifFalse}], 0`, `  je ${i.goto}`);
    } else if (i.goto) {
      o.push(`  jmp ${i.goto}`);
    } else if (i.p) {
      i.p.forEach((x) => o.push("  push " + w(x)));
      if (i.fmt !== undefined) o.push(`  push "${i.fmt}"`);
      o.push(lang === "c" ? "  call printf" : "  call std::ostream::operator<<");
    } else if (i.o) {
      o.push("  mov eax, " + w(i.a));
      if (ops[i.o]) o.push(`  ${ops[i.o]} eax, ${w(i.b)}`, `  mov ${w(i.d)}, eax`);
      else if (i.o === "/" || i.o === "%") o.push("  cdq", "  mov ecx, " + w(i.b), "  idiv ecx", `  mov ${w(i.d)}, ${i.o === "/" ? "eax" : "edx"}`);
      else o.push(`  cmp eax, ${w(i.b)}`, `  set${i.o === "<" ? "l" : i.o === ">" ? "g" : "e"} al`, `  mov ${w(i.d)}, eax`);
    } else o.push("  mov eax, " + w(i.a), `  mov ${w(i.d)}, eax`);
  }
  o.push("  xor eax, eax", "  ret");
  return o;
}

module.exports = { codegen };
