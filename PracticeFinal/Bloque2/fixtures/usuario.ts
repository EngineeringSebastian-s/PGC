export type Usuario = {
    nombre: string;
    apellido: string;
    correo: string;
    clave: string;
};

function variable(nombre: string) {
    const valor = process.env[nombre];
    if (!valor)
        throw new Error(
            `Falta ${nombre} en el .env: copia .env.example a .env y llénalo.`,
        );
    return valor;
}

export function usuarioDelEnv(): Usuario {
    variable("BASE_URL");
    return {
        nombre: variable("FIRSTNAME"),
        apellido: variable("LASTNAME"),
        correo: variable("MAIL"),
        clave: variable("PASSWORD"),
    };
}
