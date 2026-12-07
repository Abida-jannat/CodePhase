const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function post(path, body) {
  const res = await fetch(`${API}/api${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

export const runCode = (language, code, stdin) => post("/run", { language, code, stdin });
export const getPhases = (language, code) => post("/phases", { language, code });

export async function checkHealth() {
  try {
    const res = await fetch(`${API}/api/health`);
    return (await res.json()).status === "ok";
  } catch {
    return false;
  }
}