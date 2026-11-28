// One address for a friend test (scripts/share.sh): /api and /ws → gateway :8080, everything else → website :3030.
// Same origin = the login cookie stays first-party. No packages needed.
import http from "node:http";
import net from "node:net";
const PORT = 8899;
const target = (url) => (url.startsWith("/api/") || url.startsWith("/ws") ? 8080 : 3030);
const server = http.createServer((req, res) => {
  const up = http.request({ host: "127.0.0.1", port: target(req.url), path: req.url, method: req.method, headers: req.headers }, (r) => {
    res.writeHead(r.statusCode, r.headers);
    r.pipe(res);
  });
  up.on("error", () => { if (!res.headersSent) res.writeHead(502); res.end(); });
  req.pipe(up);
});
server.on("upgrade", (req, sock, head) => {   // WebSockets (chat + calls)
  const up = net.connect(target(req.url), "127.0.0.1", () => {
    up.write(`${req.method} ${req.url} HTTP/1.1\r\n` + Object.entries(req.headers).map(([k, v]) => `${k}: ${v}`).join("\r\n") + "\r\n\r\n");
    up.write(head); up.pipe(sock); sock.pipe(up);
  });
  up.on("error", () => sock.destroy()); sock.on("error", () => up.destroy());
});
server.listen(PORT, "127.0.0.1", () => console.log(`share proxy on :${PORT}`));
