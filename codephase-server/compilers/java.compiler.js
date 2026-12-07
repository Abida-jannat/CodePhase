
const className = (code) =>
  (code.match(/public\s+(?:final\s+)?class\s+([A-Za-z_]\w*)/) || [])[1] || "Main";

module.exports = {
  language: "java",
  label: "Java",
  getPlan(code) {
    const name = className(code);
    return { file: `${name}.java`, build: ["javac", `${name}.java`], run: ["java", name] };
  },
};
