"use strict";

importScripts("./vendor/jscpp.js");

function adaptVoidParameters(code) {
  const tokens = /\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|(\b[A-Za-z_]\w*\s*\(\s*)void(\s*\))/g;
  return code.replace(tokens, (part, before, after) => before === undefined ? part : before + "    " + after);
}

self.onmessage = ({ data }) => {
  let output = "";
  try {
    const exit = JSCPP.run(adaptVoidParameters(data.code), data.input, {
      stdio: {
        write(text) {
          output += String(text);
          if (output.length > 30000) throw new Error("输出超过 30000 个字符。");
        },
      },
    });
    self.postMessage({ ok: true, exit, output });
  } catch (error) {
    self.postMessage({ ok: false, error: String(error.message ?? error).slice(0, 1300), output });
  }
};
