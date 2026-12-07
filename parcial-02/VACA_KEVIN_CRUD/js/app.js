
// URL de la API REST
const url = "https://jsonplaceholder.typicode.com/users";

// Selección de elementos del DOM
const btnCargar = document.querySelector("#btnCargar");
const contenedor = document.querySelector("#usuarios");
const totalUsuarios = document.querySelector("#totalUsuarios");
const mensaje = document.querySelector("#mensaje");

// Arreglo de usuarios
let usuarios = [];
let usuariosCargados = false;
let siguienteIdLocal = 11;

// Función para mostrar mensajes
const mostrarMensaje = (texto, tipo) => {
    mensaje.textContent = texto;
    mensaje.className = tipo;
};

// Función para mostrar usuarios en el DOM
const mostrarUsuarios = (datos) => {

    contenedor.innerHTML = "";

    totalUsuarios.textContent = `Total de usuarios: ${datos.length}`;

    datos.forEach(usuario => {

        const tarjeta = document.createElement("article");

        const nombre = document.createElement("h2");
        nombre.textContent = usuario.name;

        tarjeta.appendChild(nombre);

        const informacion = [
            `ID: ${usuario.id}`,
            `Usuario: ${usuario.username}`,
            `Email: ${usuario.email}`,
            `Teléfono: ${usuario.phone}`,
            `Ciudad: ${usuario.address.city}`,
            `Sitio web: ${usuario.website}`
        ];

        informacion.forEach(dato => {
            const parrafo = document.createElement("p");
            parrafo.textContent = dato;
            tarjeta.appendChild(parrafo);
        });

        contenedor.appendChild(tarjeta);
    });
};

// READ - Consultar todos los usuarios
const cargarUsuarios = () => {

    mostrarMensaje("Cargando usuarios...", "info");

    fetch(url, {
        method: "GET"
    })
        .then(respuesta => {

            console.log("GET - Estado HTTP:", respuesta.status);

            if (!respuesta.ok) {
                throw new Error("Error HTTP: " + respuesta.status);
            }

            return respuesta.json();
        })
        .then(datos => {

            console.log("Usuarios obtenidos:", datos);

            const usuariosLocales = usuarios.filter(
                usuario => usuario.creadoLocalmente
            );

            usuarios = [...datos, ...usuariosLocales];

            usuariosCargados = true;

            mostrarUsuarios(usuarios);

            mostrarMensaje(
                "Usuarios cargados correctamente.",
                "exito"
            );
        })
        .catch(error => {

            console.error("Error al consultar usuarios:", error);

            mostrarMensaje(
                "No fue posible cargar los usuarios.",
                "error"
            );
        });
};

// Evento para cargar usuarios
btnCargar.addEventListener("click", cargarUsuarios);


// Selección de elementos del formulario
const formUsuario = document.querySelector("#formUsuario");
const btnGuardar = document.querySelector("#btnGuardar");
const btnCancelar = document.querySelector("#btnCancelar");

// Obtener los datos ingresados en el formulario
const obtenerDatosFormulario = () => {

    return {
        name: document.querySelector("#nombre").value.trim(),
        username: document.querySelector("#username").value.trim(),
        email: document.querySelector("#email").value.trim(),
        phone: document.querySelector("#telefono").value.trim(),
        website: document.querySelector("#sitioWeb").value.trim(),
        address: {
            city: document.querySelector("#ciudad").value.trim()
        }
    };
};

// CREATE - Registrar un nuevo usuario
const crearUsuario = (usuario) => {

    mostrarMensaje("Registrando usuario...", "info");

    btnGuardar.disabled = true;

    fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(usuario)
    })
        .then(respuesta => {

            console.log("POST - Estado HTTP:", respuesta.status);

            if (!respuesta.ok) {
                throw new Error("Error HTTP: " + respuesta.status);
            }

            return respuesta.json();
        })
        .then(datos => {

            console.log("Usuario registrado:", datos);

            const nuevoUsuario = {
                ...datos,
                id: siguienteIdLocal++,
                creadoLocalmente: true
            };

            usuarios.push(nuevoUsuario);

            mostrarUsuarios(usuarios);

            formUsuario.reset();

            mostrarMensaje(
                "Usuario registrado correctamente.",
                "exito"
            );
        })
        .catch(error => {

            console.error("Error al registrar usuario:", error);

            mostrarMensaje(
                "No fue posible registrar el usuario.",
                "error"
            );
        })
        .finally(() => {
            btnGuardar.disabled = false;
        });
};

// Evento de envío del formulario
formUsuario.addEventListener("submit", evento => {

    evento.preventDefault();

    if (!usuariosCargados) {
        mostrarMensaje(
            "Primero debes cargar los usuarios.",
            "error"
        );
        return;
    }

    const usuario = obtenerDatosFormulario();

    if (!usuario.name || !usuario.username ||
        !usuario.email || !usuario.phone ||
        !usuario.website || !usuario.address.city) {

        mostrarMensaje(
            "Completa todos los campos del formulario.",
            "error"
        );

        return;
    }

    crearUsuario(usuario);
});

// Evento para cancelar el registro
btnCancelar.addEventListener("click", () => {

    formUsuario.reset();

    mostrarMensaje("Formulario limpiado.", "info");
});