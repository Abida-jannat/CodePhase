
/*
  Phase 2: Syntax Analysis
  Builds an Abstract Syntax Tree (AST)
*/

// ========================================
// 1. MAIN PARSER FUNCTION
// ========================================

function parse(tokens) {

  const mainIndex = tokens.findIndex((token, index) =>
    token.v === "main" &&
    tokens[index + 1]?.v === "("
  );

  if (mainIndex === -1) {
    throw new Error("Syntax error: no main function found");
  }
  const startIndex = tokens.findIndex(
    (token, index) => index > mainIndex && token.v === "{"
  );

  if (startIndex === -1) {
    throw new Error("Syntax error: missing '{' after main()");
  }

  let depth = 0;
  let endIndex = -1;

  for (let i = startIndex; i < tokens.length; i++) {

    if (tokens[i].v === "{") depth++;

    if (tokens[i].v === "}") {
      depth--;

      if (depth === 0) {
        endIndex = i;
        break;
      }
    }
  }

  if (endIndex === -1) {
    throw new Error("Syntax error: missing closing '}'");
  }
  const code = tokens.slice(startIndex + 1, endIndex);

  let position = 0;

  function peek(offset = 0) {
    return code[position + offset];
  }

  function next() {
    return code[position++];
  }

  function expect(value) {

    const token = next();

    if (!token || token.v !== value) {
      throw new Error(
        `Syntax error${token ? " at line " + token.line : ""}: ` +
        `expected '${value}' but found '${token ? token.v : "end of block"}'`
      );
    }

    return token;
  }

  function parsePrimary() {

    const token = next();

    if (!token) {
      throw new Error("Syntax error: unexpected end of expression");
    }
    if (token.t === "Number") {
      return {
        k: "Num",
        v: Number(token.v),
        f: token.v.includes(".")
      };
    }
    if (token.t === "String") {
      return {
        k: "Str",
        v: token.v.slice(1, -1)
      };
    }


    if (token.t === "Identifier") {
      return {
        k: "Var",
        n: token.v
      };
    }


    if (token.v === "(") {
      const expression = parseExpression();
      expect(")");
      return expression;
    }

    throw new Error(
      `Syntax error at line ${token.line}: unexpected '${token.v}'`
    );
  }
  function parseBinary(operators, nextFunction) {

    let left = nextFunction();

    while (peek() && operators.includes(peek().v)) {

      const operator = next().v;
      const right = nextFunction();

      left = {
        k: "Bin",
        o: operator,
        l: left,
        r: right
      };
    }

    return left;
  }

  function parseTerm() {
    return parseBinary(["*", "/", "%"], parsePrimary);
  }

  function parseAddition() {
    return parseBinary(["+", "-"], parseTerm);
  }

  function parseExpression() {
    return parseBinary(
      ["<", ">", "<=", ">=", "==", "!=", "&&", "||"],
      parseAddition
    );
  }

  function parseBlock() {

    if (peek() && peek().v === "{") {

      expect("{");

      const statements = [];

      while (peek() && peek().v !== "}") {
        statements.push(...parseStatement());
      }

      expect("}");

      return statements;
    }
    return parseStatement();
  }
  function parseDeclaration(type, firstToken) {

    const declarations = [];

    while (true) {

      const name = next();

      if (!name || name.t !== "Identifier") {
        throw new Error(
          `Syntax error at line ${firstToken.line}: expected variable name`
        );
      }

      let initialValue = null;
      if (peek() && peek().v === "=") {
        next();
        initialValue = parseExpression();
      }

      declarations.push({
        k: "Decl",
        ty: type,
        n: name.v,
        init: initialValue
      });
      if (peek() && peek().v === ",") {
        next();
        continue;
      }

      break;
    }

    expect(";");

    return declarations;
  }
  function parseInput(statement) {

    const variables = [];

    if (statement.v === "scanf") {

      expect("(");

      const format = next();

      if (!format || format.t !== "String") {
        throw new Error("scanf needs a format string");
      }

      while (peek() && peek().v === ",") {

        next();
        if (peek() && peek().v === "&") {
          next();
        }

        const variable = next();

        if (!variable || variable.t !== "Identifier") {
          throw new Error("Expected variable in scanf");
        }

        variables.push(variable.v);
      }

      expect(")");
      expect(";");

      return {
        k: "Input",
        st: "scanf",
        vars: variables
      };
    }
    if (statement.v === "cin") {

      while (peek() && peek().v === ">>") {

        next();

        const variable = next();

        if (!variable || variable.t !== "Identifier") {
          throw new Error("Expected variable after >>");
        }

        variables.push(variable.v);
      }

      expect(";");

      return {
        k: "Input",
        st: "cin",
        vars: variables
      };
    }

    return null;
  }

  function parseOutput(statement) {
    if (statement.v === "printf") {

      expect("(");

      const format = next();

      if (!format || format.t !== "String") {
        throw new Error("printf needs a format string");
      }

      const argumentsList = [];

      while (peek() && peek().v === ",") {
        next();
        argumentsList.push(parseExpression());
      }

      expect(")");
      expect(";");

      return {
        k: "Print",
        st: "printf",
        fmt: format.v.slice(1, -1),
        a: argumentsList
      };
    }
    if (statement.v === "cout") {

      const argumentsList = [];

      while (peek() && peek().v === "<<") {

        next();

        if (peek() && peek().v === "endl") {
          next();

          argumentsList.push({
            k: "Str",
            v: "\\n"
          });

        } else {
          argumentsList.push(parseExpression());
        }
      }

      expect(";");

      return {
        k: "Print",
        st: "cout",
        a: argumentsList
      };
    }
    if (statement.v === "System") {

      expect(".");
      expect("out");

      const method = next();

      expect("(");

      const argumentsList =
        peek() && peek().v !== ")"
          ? [parseExpression()]
          : [];

      expect(")");
      expect(";");

      return {
        k: "Print",
        st: method.v,
        a: argumentsList
      };
    }

    return null;
  }

  function parseIf() {

    expect("(");
    const condition = parseExpression();
    expect(")");
    const thenBlock = parseBlock();
    let elseBlock = [];
    if (peek() && peek().v === "else") {
      next();
      elseBlock = parseBlock();
    }

    return {
      k: "If",
      cond: condition,
      thenB: thenBlock,
      elseB: elseBlock
    };
  }

  function parseWhile() {

    expect("(");

    const condition = parseExpression();

    expect(")");

    const body = parseBlock();

    return {
      k: "While",
      cond: condition,
      body
    };
  }
  function parseFor() {

    expect("(");
    const init =
      peek() && peek().v !== ";"
        ? parseStatement()[0]
        : (expect(";"), null);

    const condition =
      peek() && peek().v !== ";"
        ? parseExpression()
        : { k: "Num", v: 1, f: false };

    expect(";");
    let step = null;

    if (peek() && peek().v !== ")") {

      const variable = next();

      if (peek() && (peek().v === "++" || peek().v === "--")) {

        const operator = next().v[0];

        step = {
          k: "Assign",
          n: variable.v,
          e: {
            k: "Bin",
            o: operator,
            l: { k: "Var", n: variable.v },
            r: { k: "Num", v: 1, f: false }
          }
        };

      } else {

        expect("=");

        step = {
          k: "Assign",
          n: variable.v,
          e: parseExpression()
        };
      }
    }

    expect(")");

    const body = parseBlock();

    return {
      k: "For",
      init,
      cond: condition,
      step,
      body
    };
  }
  function parseAssignment(variable) {

    if (peek() && (peek().v === "++" || peek().v === "--")) {

      const operator = next().v[0];

      expect(";");

      return {
        k: "Assign",
        n: variable.v,
        e: {
          k: "Bin",
          o: operator,
          l: { k: "Var", n: variable.v },
          r: { k: "Num", v: 1, f: false }
        }
      };
    }

    expect("=");

    if (
      peek() &&
      peek().t === "Identifier" &&
      peek(1) &&
      peek(1).v === "."
    ) {

      while (peek() && peek().v !== ";") {
        next();
      }

      expect(";");

      return {
        k: "Input",
        st: "Scanner",
        vars: [variable.v]
      };
    }

    const expression = parseExpression();

    expect(";");

    return {
      k: "Assign",
      n: variable.v,
      e: expression
    };
  }

  function parseStatement() {

    const statement = next();

    if (!statement) {
      throw new Error("Unexpected end of statement");
    }
    if (statement.v === "return") {

      while (peek() && peek().v !== ";") {
        next();
      }

      expect(";");

      return [];
    }
    const dataTypes = [
      "int", "float", "double", "char",
      "long", "short", "boolean", "String"
    ];

    if (dataTypes.includes(statement.v)) {

      return parseDeclaration(statement.v, statement);
    }

    if (statement.v === "Scanner") {

      while (peek() && peek().v !== ";") {
        next();
      }

      expect(";");

      return [];
    }
    const input = parseInput(statement);

    if (input) return [input];

    const output = parseOutput(statement);

    if (output) return [output];

    if (statement.v === "if") {
      return [parseIf()];
    }

    if (statement.v === "while") {
      return [parseWhile()];
    }

    if (statement.v === "for") {
      return [parseFor()];
    }

  
    if (statement.t === "Identifier") {
      return [parseAssignment(statement)];
    }

    throw new Error(
      `Syntax error at line ${statement.line}: unexpected '${statement.v}'`
    );
  }

  const syntaxTree = [];

  while (position < code.length) {

    const statements = parseStatement();

    syntaxTree.push(...statements);
  }

  return syntaxTree;
}

function toTree(node) {

  if (Array.isArray(node)) {
    return {
      l: "Program (main)",
      c: node.map(toTree)
    };
  }

  if (node.k === "Num") {
    return {
      l: "Number " + node.v,
      c: []
    };
  }

  if (node.k === "Str") {
    return {
      l: `String "${node.v}"`,
      c: []
    };
  }

  if (node.k === "Var") {
    return {
      l: "Identifier " + node.n,
      c: []
    };
  }

  if (node.k === "Bin") {
    return {
      l: `Binary (${node.o})`,
      c: [toTree(node.l), toTree(node.r)]
    };
  }

  if (node.k === "Decl") {
    return {
      l: `Declaration (${node.ty} ${node.n})`,
      c: node.init ? [toTree(node.init)] : []
    };
  }

  if (node.k === "Assign") {
    return {
      l: `Assignment (${node.n} =)`,
      c: [toTree(node.e)]
    };
  }

  if (node.k === "Input") {
    return {
      l: `Input (${node.st}: ${node.vars.join(", ")})`,
      c: []
    };
  }

  if (node.k === "If") {
    return {
      l: "If Statement",
      c: [
        toTree(node.cond),
        ...node.thenB.map(toTree),
        ...(node.elseB.length
          ? [{ l: "Else", c: node.elseB.map(toTree) }]
          : [])
      ]
    };
  }

  if (node.k === "While") {
    return {
      l: "While Loop",
      c: [toTree(node.cond), ...node.body.map(toTree)]
    };
  }

  if (node.k === "For") {
    return {
      l: "For Loop",
      c: [toTree(node.cond), ...node.body.map(toTree)]
    };
  }

  return {
    l: `Print (${node.st})`,
    c: (
      node.fmt !== undefined
        ? [{ l: `Format "${node.fmt}"`, c: [] }]
        : []
    ).concat(node.a.map(toTree))
  };
}


function drawTree(node, prefix = "", last = true, root = true) {

  let result = root
    ? node.l + "\n"
    : prefix + (last ? "└─ " : "├─ ") + node.l + "\n";

  const newPrefix = root
    ? ""
    : prefix + (last ? "   " : "│  ");

  node.c.forEach((child, index) => {

    result += drawTree(
      child,
      newPrefix,
      index === node.c.length - 1,
      false
    );
  });

  return result;
}

module.exports = {
  parse,
  toTree,
  drawTree
};
