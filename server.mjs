import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "app");
const port = Number(process.env.PORT || 4173);

createServer(async (req, res) => {
  const file = req.url === "/" ? "index.html" : req.url.slice(1);
  try {
    const body = await readFile(path.join(root, file));
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("Not found");
  }
}).listen(port, () => console.log(`QA lab app at http://localhost:${port}`));
