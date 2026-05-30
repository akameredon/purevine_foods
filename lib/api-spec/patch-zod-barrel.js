const fs = require("fs");
const path = require("path");
const barrelPath = path.resolve(__dirname, "../api-zod/src/index.ts");
const content = fs.readFileSync(barrelPath, "utf8");
const patched = content.replace(/export \* from '\.\/generated\/types';\n?/g, "");
fs.writeFileSync(barrelPath, patched);
