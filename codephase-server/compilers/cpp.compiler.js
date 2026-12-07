module.exports = {
  language: "cpp",
  label: "C++",
  getPlan() {
    return { file: "main.cpp", build: ["g++", "main.cpp", "-o", "main"], exe: true };
  },
};
