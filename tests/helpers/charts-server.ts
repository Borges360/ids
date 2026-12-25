/** Serve o repositório sob a política de segurança do Reelpost, sem exceção para estilo ou script em linha. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import { extname, resolve, sep } from "node:path";

export const CSP =
  "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; object-src 'none'; base-uri 'none'";
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
};
export const PAGE = "/packages/design-system/examples/graficos.html";
export async function serveCharts(root = process.cwd()) {
  const server = createServer(async (request, response) => {
    const path = resolve(
      root,
      `.${decodeURIComponent(new URL(request.url!, "http://x").pathname)}`,
    );
    const type = types[extname(path)];
    if (!path.startsWith(root + sep) || !type) {
      response.writeHead(404).end();
      return;
    }
    try {
      const body = await readFile(path);
      response
        .writeHead(200, {
          "content-type": type,
          "content-security-policy": CSP,
        })
        .end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((done) => server.close(() => done())),
  };
}
