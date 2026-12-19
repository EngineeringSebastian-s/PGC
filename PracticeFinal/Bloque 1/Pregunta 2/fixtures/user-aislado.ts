// Corrección propuesta en bloque1.md (2.4): un usuario único por test.
import { test as base, expect } from "@playwright/test";

type Fixtures = { user: { email: string; password: string } };

export const test = base.extend<Fixtures>({
    user: async ({ request }, use, testInfo) => {
        const email = `qa+w${testInfo.workerIndex}-${Date.now()}@tienda.com`;
        const password = "Clave123*";

        console.log(`A: creando usuario ${email}`);
        await request.post("/api/users", { data: { email, password } });

        await use({ email, password });

        console.log(`B: limpiando usuario ${email}`);
        await request.delete(`/api/users/${encodeURIComponent(email)}`);
    },
});

export { expect };
