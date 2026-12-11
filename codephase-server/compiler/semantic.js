// Phase 3: Semantic Analysis
function analyzeSemantics(program, language) {

  const symbolTable = {};

  const log = [];

  const errors = [];

  function getType(expression) {

    if (!expression) {
      return "int";
    }

    if (expression.k === "Num") {
      return expression.f ? "double" : "int";
    }

    if (expression.k === "Str") {
      return "string";
    }

    if (expression.k === "Var") {

      const variable = symbolTable[expression.n];

      if (!variable) {
        errors.push(
          `Variable '${expression.n}' is used before declaration`
        );

        return "int";
      }

      if (!variable.init) {
        log.push(
          `Warning: '${expression.n}' may be used uninitialized`
        );
      }

      return variable.ty;
    }

    const leftType = getType(expression.l);
    const rightType = getType(expression.r);

    if (leftType === "string" || rightType === "string") {

      if (expression.o !== "+") {

        errors.push(
          `Operator '${expression.o}' cannot be applied to a string`
        );

      } else if (language !== "java") {

        errors.push(
          "String concatenation with + is not supported in C/C++"
        );
      }

      return "string";
    }

    if (
      (expression.o === "/" || expression.o === "%") &&
      expression.r.k === "Num" &&
      expression.r.v === 0
    ) {
      errors.push("Division by zero");
    }

    if (leftType === "double" || rightType === "double") {
      return "double";
    }

    return "int";
  }

  function checkStatements(statements) {

    for (const statement of statements) {

      if (!statement) continue;
      if (statement.k === "Decl") {

        const name = statement.n;

        if (symbolTable[name]) {

          errors.push(
            `Variable '${name}' is already declared`
          );
        }

        if (statement.init) {

          const valueType = getType(statement.init);
          if (
            valueType === "string" &&
            statement.ty !== "String"
          ) {

            errors.push(
              `Cannot assign a string to ${statement.ty} '${name}'`
            );

          }

          else if (
            statement.ty === "int" &&
            valueType === "double"
          ) {

            log.push(
              `Warning: narrowing double to int in '${name}'`
            );

          } else {

            log.push(
              `OK: ${name} (${statement.ty}) = ${valueType} expression`
            );
          }
        }
        symbolTable[name] = {
          ty: statement.ty,
          init: !!statement.init
        };
      }

      else if (statement.k === "Input") {

        for (const name of statement.vars) {

          if (!symbolTable[name]) {

            errors.push(
              `Variable '${name}' in ${statement.st} is used before declaration`
            );

          } else {

            symbolTable[name].init = true;

            log.push(
              `OK: ${name} (${symbolTable[name].ty}) initialized via ${statement.st}`
            );
          }
        }
      }
      else if (statement.k === "Assign") {

        const name = statement.n;

        if (!symbolTable[name]) {

          errors.push(
            `Variable '${name}' is used before declaration`
          );

        } else {

          const valueType = getType(statement.e);
          if (
            valueType === "string" &&
            symbolTable[name].ty !== "String"
          ) {

            errors.push(
              `Cannot assign a string to '${name}'`
            );

          } else {

            log.push(`OK: assignment to ${name}`);
          }

          symbolTable[name].init = true;
        }
      }

      else if (statement.k === "If") {

        getType(statement.cond);

        checkStatements(statement.thenB);
        checkStatements(statement.elseB);
      }


      else if (statement.k === "While") {

        getType(statement.cond);

        checkStatements(statement.body);
      }

      else if (statement.k === "For") {

        if (statement.init) {
          checkStatements([statement.init]);
        }

        getType(statement.cond);

        if (statement.step) {
          checkStatements([statement.step]);
        }

        checkStatements(statement.body);
      }
      else if (statement.k === "Print") {

        statement.a.forEach((value) => {
          getType(value);
        });
      }
    }
  }

  checkStatements(program);

  const symbols = Object.entries(symbolTable).map(
    ([name, variable]) => {

      return {
        name: name,
        type: variable.ty,
        initialized: variable.init,
        scope: "main"
      };
    }
  );

  return {
    symbols: symbols,
    log: log,
    errors: errors
  };
}

module.exports = { analyzeSemantics };

