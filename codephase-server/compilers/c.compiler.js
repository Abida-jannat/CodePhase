module.exports = {
  language: "c",
  label: "C",
  getPlan() {
    return { file: "main.c", build: ["gcc", "main.c", "-o", "main", "-lm"], exe: true };
  },
};
