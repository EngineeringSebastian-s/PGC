// Servidor falso para validar la Pregunta 2. Solo node:http, estado en memoria.
const http = require("node:http");

const PORT = 3100;
const users = new Map([["qa@tienda.com", "Clave123*"]]);

const page = (title, body = "") => `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>${title}</title></head>
<body><h1>${title}</h1>${body}</body></html>`;

const loginForm = (error = "") =>
    page(
        "Login",
        `
<p role="alert">${error}</p>
<form method="post" action="/login">
  <label for="email">Correo</label> <input id="email" name="email" type="email">
  <label for="password">Contraseña</label> <input id="password" name="password" type="password">
  <button type="submit">Ingresar</button>
</form>`,
    );

const html = (res, status, content) => {
    res.writeHead(status, { "content-type": "text/html; charset=utf-8" });
    res.end(content);
};

const json = (res, status, data) => {
    res.writeHead(status, {
        "content-type": "application/json; charset=utf-8",
    });
    res.end(JSON.stringify(data));
};

const readBody = (req) =>
    new Promise((resolve) => {
        const chunks = [];
        req.on("data", (c) => chunks.push(c));
        req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    });

http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, `http://localhost:${PORT}`);
    const route = `${req.method} ${pathname}`;
    const body = await readBody(req);

    if (route === "GET /catalogo") return html(res, 200, page("Catálogo"));
    if (route === "GET /login") return html(res, 200, loginForm());
    if (route === "GET /inicio") return html(res, 200, page("Bienvenido"));

    if (route === "POST /login") {
        const form = new URLSearchParams(body);
        if (users.get(form.get("email")) === form.get("password")) {
            res.writeHead(303, { location: "/inicio" });
            return res.end();
        }
        return html(res, 401, loginForm("Credenciales inválidas"));
    }

    if (route === "GET /api/state")
        return json(res, 200, Object.fromEntries(users));

    if (route === "POST /api/users") {
        const { email, password } = JSON.parse(body);
        if (users.has(email)) return json(res, 409, { error: "ya existe" });
        users.set(email, password);
        return json(res, 201, { email });
    }

    const match = pathname.match(/^\/api\/users\/([^/]+)(\/password)?$/);
    if (match) {
        const email = decodeURIComponent(match[1]);
        if (!users.has(email)) return json(res, 404, { error: "no existe" });
        if (req.method === "DELETE" && !match[2]) {
            users.delete(email);
            return json(res, 200, { email });
        }
        if (req.method === "POST" && match[2]) {
            users.set(email, JSON.parse(body).password);
            return json(res, 200, { email });
        }
    }

    json(res, 404, { error: "ruta no encontrada" });
}).listen(PORT);
