
function calculate(operator, left, right) {

  const isFloat = left.f || right.f;
  let result;

  switch (operator) {
    case "+":
      result = left.v + right.v;
      break;

    case "-":
      result = left.v - right.v;
      break;

    case "*":
      result = left.v * right.v;
      break;

    case "/":
      result = isFloat
        ? left.v / right.v
        : Math.trunc(left.v / right.v);
      break;

    case "%":
      result = left.v % right.v;
      break;

    case "<":
      result = left.v < right.v ? 1 : 0;
      break;

    case ">":
      result = left.v > right.v ? 1 : 0;
      break;

    case "<=":
      result = left.v <= right.v ? 1 : 0;
      break;

    case ">=":
      result = left.v >= right.v ? 1 : 0;
      break;

    case "==":
      result = left.v === right.v ? 1 : 0;
      break;

    case "!=":
      result = left.v !== right.v ? 1 : 0;
      break;

    default:
      throw new Error("Unknown operator: " + operator);
  }

  return { v: result, f: isFloat };
}


function fold(expression, variables) {

  if (!expression) return expression;

  if (expression.k === "Var") {
    return variables[expression.n]
      ? { ...variables[expression.n] }
      : expression;
  }

  if (expression.k === "Bin") {

    const left = fold(expression.l, variables);
    const right = fold(expression.r, variables);

    if (
      left.k === "Num" &&
      right.k === "Num" &&
      !(
        (expression.o === "/" || expression.o === "%") &&
        right.v === 0
      )
    ) {
      return {
        k: "Num",
        ...calculate(expression.o, left, right)
      };
    }

    return {
      k: "Bin",
      o: expression.o,
      l: left,
      r: right
    };
  }

  return expression;
}


function propagate(program) {

  const variables = {};

  return program.map((statement) => {

    if (statement.k === "Decl") {

      const initialValue = statement.init
        ? fold(statement.init, variables)
        : null;

      if (initialValue && initialValue.k === "Num") {
        variables[statement.n] = initialValue;
      } else {
        delete variables[statement.n];
      }

      return {
        ...statement,
        init: initialValue
      };
    }

    if (statement.k === "Input") {

      statement.vars.forEach((name) => {
        delete variables[name];
      });

      return statement;
    }

    if (statement.k === "Assign") {

      const value = fold(statement.e, variables);

      if (value.k === "Num") {
        variables[statement.n] = value;
      } else {
        delete variables[statement.n];
      }

      return {
        ...statement,
        e: value
      };
    }

    if (statement.k === "Print") {

      return {
        ...statement,
        a: statement.a.map((item) =>
          fold(item, variables)
        )
      };
    }

    return statement;
  });
}

function removeDeadCode(program) {

  let changed = true;

  while (changed) {

    changed = false;
    const usedVariables = new Set();
    function findVariables(expression) {

      if (!expression) return;

      if (expression.k === "Var") {
        usedVariables.add(expression.n);
      }

      if (expression.k === "Bin") {
        findVariables(expression.l);
        findVariables(expression.r);
      }
    }
    function scanStatements(statements) {

      statements.forEach((statement) => {

        if (!statement) return;

        findVariables(statement.init);
        findVariables(statement.e);
        findVariables(statement.cond);

        (statement.a || []).forEach(findVariables);

        if (statement.thenB) {
          scanStatements(statement.thenB);
        }

        if (statement.elseB) {
          scanStatements(statement.elseB);
        }

        if (statement.body) {
          scanStatements(statement.body);
        }
      });
    }

    scanStatements(program);

    // Remove unused declarations and assignments
    const optimizedProgram = program.filter((statement) => {

      const importantStatements = [
        "Print",
        "Input",
        "If",
        "While",
        "For"
      ];

      return (
        importantStatements.includes(statement.k) ||
        usedVariables.has(statement.n)
      );
    });

    if (optimizedProgram.length !== program.length) {
      changed = true;
      program = optimizedProgram;
    }
  }

  return program;
}

function optimizeProgram(program) {

  const propagatedProgram = propagate(program);
  const optimizedProgram = removeDeadCode(propagatedProgram);

  return optimizedProgram;
}

module.exports = { optimizeProgram };

