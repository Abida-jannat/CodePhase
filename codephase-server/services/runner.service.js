const { spawn } = require("child_process");
const fs = require("fs/promises");
const path = require("path");
const LANGS = require("../config/languages");

const TEMP_DIR = path.join(__dirname, "..", "temp");

function exec(cmd, args, cwd, stdin = "", timeout = 5000) {
  return new Promise((resolve) => {
    const p = spawn(cmd, args, { cwd });
    let out = "", err = "", killed = false;
    const stop = () => { killed = true; p.kill("SIGKILL"); };
    const timer = setTimeout(stop, timeout);

    p.stdout.on("data", (d) => { out += d; if (out.length > 100000) stop(); });
    p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => {
      clearTimeout(timer);
      resolve({ code: -1, out, err: `Cannot start '${cmd}': ${e.message}` });
    });
    p.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code, out, err: killed ? err + "\n[Stopped: time or output limit exceeded]" : err });
    });
    p.stdin.on("error", () => {});
    p.stdin.end(stdin);
  });
}

async function runCode(language, code, stdin = "") {
  const lang = LANGS[language];
  if (!lang) return { ok: false, stage: "request", output: "Unsupported language" };
  const plan = lang.getPlan(code);

  await fs.mkdir(TEMP_DIR, { recursive: true });
  const dir = await fs.mkdtemp(path.join(TEMP_DIR, "run-"));
  try {
    await fs.writeFile(path.join(dir, plan.file), code);

    const build = await exec(plan.build[0], plan.build.slice(1), dir, "", 20000);
    if (build.code !== 0) {
      return { ok: false, stage: "compile", output: build.err || build.out };
    }

    const [cmd, args] = plan.exe
      ? [path.join(dir, process.platform === "win32" ? "main.exe" : "main"), []]
      : [plan.run[0], plan.run.slice(1)];

    const start = Date.now();
    const r = await exec(cmd, args, dir, stdin);
    const time = (Date.now() - start) / 1000;
    const output = r.out + r.err + `\nProcess exited with code ${r.code}`;
    return { ok: r.code === 0, stage: "run", output, time };
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

module.exports = { runCode };
