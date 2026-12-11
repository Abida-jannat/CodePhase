function codegen(tac, lang) {
  const output = [];
  const stringVariables = new Set();

  let registerCount = 1;
  function newRegister() {
    return "R" + registerCount++;
  }

  output.push("; Register-Based Target Code");
  output.push("; Language: " + lang.toUpperCase());
  output.push("");
  output.push("PROGRAM_START");
  output.push("");

  for (const instruction of tac) {

    if (instruction.inp) {

      output.push(`INPUT ${instruction.inp}`);

    }

    else if (instruction.label) {

      output.push(`LABEL ${instruction.label}`);

    }

    else if (instruction.ifFalse) {

      output.push(
        `JUMP_IF_FALSE ${instruction.ifFalse}, ${instruction.goto}`
      );

    }

  
    else if (instruction.goto) {

      output.push(`JUMP ${instruction.goto}`);

    }

  
    else if (instruction.p) {

      output.push(`OUTPUT ${instruction.p.join(", ")}`);

    }

    else if (instruction.o) {

      const a = instruction.a;
      const b = instruction.b;
      const destination = instruction.d;

      const result = newRegister();

      if (
        instruction.o === "+" &&
        (stringVariables.has(a) || stringVariables.has(b) ||
         (typeof a === "string" && a.startsWith('"')) ||
         (typeof b === "string" && b.startsWith('"')))
      ) {

        output.push(`CONCAT ${result}, ${a}, ${b}`);
        stringVariables.add(destination);

      }

      else if (
        ["+", "-", "*", "/", "%"].includes(instruction.o)
      ) {

        const operations = {
          "+": "ADD",
          "-": "SUB",
          "*": "MUL",
          "/": "DIV",
          "%": "MOD"
        };

        output.push(
          `LOAD ${result}, ${a}`,
          `${operations[instruction.o]} ${result}, ${b}`,
          `STORE ${destination}, ${result}`
        );

      }

      else if (
        ["<", ">", "<=", ">=", "==", "!="].includes(instruction.o)
      ) {

        output.push(
          `COMPARE ${result}, ${a}, ${instruction.o}, ${b}`,
          `STORE ${destination}, ${result}`
        );

      }

      else {

        throw new Error(
          "Unsupported operator: " + instruction.o
        );

      }

    }

    else {

      if (instruction.a === undefined) {
        throw new Error(
          "Unknown TAC instruction: " +
          JSON.stringify(instruction)
        );
      }

      const result = newRegister();

      output.push(
        `LOAD ${result}, ${instruction.a}`,
        `STORE ${instruction.d}, ${result}`
      );

      if (
        typeof instruction.a === "string" &&
        (instruction.a.startsWith('"') ||
         stringVariables.has(instruction.a))
      ) {
        stringVariables.add(instruction.d);
      }

    }

    output.push("");
  }
  output.push("PROGRAM_END");

  return output;
}

module.exports = { codegen };
