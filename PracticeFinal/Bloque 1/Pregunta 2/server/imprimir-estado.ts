// globalTeardown: se ejecuta antes de que Playwright apague el servidor falso.
export default async function imprimirEstado() {
    const res = await fetch("http://localhost:3100/api/state");
    console.log(`ESTADO FINAL /api/state: ${await res.text()}`);
}
