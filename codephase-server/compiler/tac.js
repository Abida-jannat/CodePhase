function genTAC(prog) {
  const code = [];

  let tempCount = 0;
  let labelCount = 0;

  function generateExpression(e) {
    if (e.k === "Num") return String(e.v);
    if (e.k === "Str") return `"${e.v}"`;
    if (e.k === "Var") return e.n;

    const left = generateExpression(e.l);
    const right = generateExpression(e.r);

    const temp = "t" + (++tempCount);

    code.push({
      d: temp,
      a: left,
      o: e.o,
      b: right
    });

    return temp;
  }

  function generateStatements(statements) {
    for (const s of statements) {

      if (!s) continue;

      if (s.k === "Decl" && s.init) {
        code.push({
          d: s.n,
          a: generateExpression(s.init)
        });
      }
      else if (s.k === "Input") {
        for (const variable of s.vars) {
          code.push({
            inp: variable,
            st: s.st
          });
        }
      }
      else if (s.k === "Assign") {
        code.push({
          d: s.n,
          a: generateExpression(s.e)
        });
      }

      else if (s.k === "Print") {
        const values = s.a.map(generateExpression);

        code.push({
          p: values,
          st: s.st,
          fmt: s.fmt
        });
      }

      else if (s.k === "If") {
        const condition = generateExpression(s.cond);

        const elseLabel = "L" + (++labelCount);
        const endLabel = "L" + (++labelCount);

        code.push({
          ifFalse: condition,
          goto: elseLabel
        });

        generateStatements(s.thenB);

        if (s.elseB.length > 0) {
          code.push({ goto: endLabel });
        }

        code.push({ label: elseLabel });

        if (s.elseB.length > 0) {
          generateStatements(s.elseB);
          code.push({ label: endLabel });
        }
      }

      else if (s.k === "While") {
        const startLabel = "L" + (++labelCount);
        const endLabel = "L" + (++labelCount);

        code.push({ label: startLabel });

        const condition = generateExpression(s.cond);

        code.push({
          ifFalse: condition,
          goto: endLabel
        });

        generateStatements(s.body);

        code.push({ goto: startLabel });
        code.push({ label: endLabel });
      }

      else if (s.k === "For") {
        if (s.init) {
          generateStatements([s.init]);
        }

        const startLabel = "L" + (++labelCount);
        const endLabel = "L" + (++labelCount);

        code.push({ label: startLabel });

        const condition = generateExpression(s.cond);

        code.push({
          ifFalse: condition,
          goto: endLabel
        });

        generateStatements(s.body);

        if (s.step) {
          generateStatements([s.step]);
        }

        code.push({ goto: startLabel });
        code.push({ label: endLabel });
      }
    }
  }

  generateStatements(prog);

  return code;
}

function formatTAC(instruction) {

  if (instruction.inp) {
    return `read ${instruction.inp} (${instruction.st})`;
  }

  if (instruction.label) {
    return `${instruction.label}:`;
  }

  if (instruction.ifFalse) {
    return `ifFalse ${instruction.ifFalse} goto ${instruction.goto}`;
  }

  if (instruction.goto) {
    return `goto ${instruction.goto}`;
  }

  if (instruction.p) {
    const values = instruction.fmt !== undefined
      ? [`"${instruction.fmt}"`, ...instruction.p]
      : instruction.p;

    return "print " + values.join(", ");
  }

  if (instruction.o) {
    return `${instruction.d} = ${instruction.a} ${instruction.o} ${instruction.b}`;
  }

  return `${instruction.d} = ${instruction.a}`;
}

module.exports = { genTAC, formatTAC };
