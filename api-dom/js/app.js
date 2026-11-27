const url = "https://jsonplaceholder.typicode.com/users";

const boton = document.querySelector("#btnCargar");
const contenedor = document.querySelector("#usuarios");
const totalUsuarios = document.querySelector("#totalUsuarios");

boton.addEventListener("click", cargarUsuarios);

function cargarUsuarios() {
    fetch(url)
        .then(respuesta => respuesta.json())
        .then(datos => {
            contenedor.innerHTML = "";
            totalUsuarios.textContent = `Total de usuarios: ${datos.length}`;

            datos.forEach(usuario => {
                const tarjeta = document.createElement("article");

                tarjeta.innerHTML = `
                    <h2>${usuario.name}</h2>
                    <p><strong>ID:</strong> ${usuario.id}</p>
                    <p><strong>Usuario:</strong> ${usuario.username}</p>
                    <p><strong>Email:</strong> ${usuario.email}</p>
                    <p><strong>Teléfono:</strong> ${usuario.phone}</p>
                    <p><strong>Ciudad:</strong> ${usuario.address.city}</p>
                    <a href="https://${usuario.website}"
                       target="_blank"
                       rel="noopener noreferrer">
                        Visitar sitio
                    </a>
                `;

                contenedor.appendChild(tarjeta);
            });
        });
}