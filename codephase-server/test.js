
const API = "http://localhost:5000/api";
const samples = {
  c: '#include <stdio.h>\nint main() {\n  int a = 10, b = 20;\n  printf("Sum = %d", a + b);\n  return 0;\n}',
  cpp: '#include <iostream>\nusing namespace std;\nint main() {\n  cout << "Sum = " << 10 + 20 << endl;\n  return 0;\n}',
  java: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Sum = " + (10 + 20));\n  }\n}',
};

async function post(path, body) {
  const r = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return r.json();
}

(async () => {
  for (const [language, code] of Object.entries(samples)) {
    const r = await post("/run", { language, code });
    console.log(`--- RUN ${language}: ok=${r.ok}\n${r.output}\n`);
  }

  const phases = await post("/phases", {
    language: "c",
    code: '#include <stdio.h>\nint main() {\n  int a = 10;\n  int b = 4 * 5 + 2;\n  printf("%d", a + b);\n  return 0;\n}',
  });
  console.log("--- PHASES (c): failedAt =", phases.failedAt);
  console.log("tokens:", phases.tokens.length, "| TAC:", phases.tac, "| optimized:", phases.optimized);

  const bad = await post("/run", { language: "python", code: "print(1)" });
  console.log("--- VALIDATION:", bad.output);
})().catch((e) => console.error("Test failed. Is the server running?", e.message));
