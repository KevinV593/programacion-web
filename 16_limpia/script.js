let formulario = document.getElementById("formRegistro");
let nombre = document.getElementById("nombre");
let correo = document.getElementById("correo");
let edad = document.getElementById("edad");
let codigo = document.getElementById("codigo");
let mensaje = document.getElementById("mensaje");

let errorNombre = document.getElementById("error-nombre");
let errorCorreo = document.getElementById("error-correo");
let errorEdad = document.getElementById("error-edad");
let errorCodigo = document.getElementById("error-codigo");

let cuerpoTabla = document.getElementById("cuerpoTabla");

// Escuchar el envio de formulario
formulario.addEventListener("submit", (event) => {
    // Evitar que la pagina se recargue
    event.preventDefault();

    // Limpiar errores y quitar bordes rojos anteriores
    errorNombre.textContent = "";
    errorCorreo.textContent = "";
    errorEdad.textContent = "";
    errorCodigo.textContent = "";
    mensaje.textContent = "";

    nombre.classList.remove("invalido");
    correo.classList.remove("invalido");
    edad.classList.remove("invalido");
    codigo.classList.remove("invalido");

    let esValido = true;

    // 1. Validar Nombre
    if (nombre.value.trim() === "") {
        errorNombre.textContent = "El nombre es obligatorio";
        nombre.classList.add("invalido");
        esValido = false;
    }

    // 2. Validar Correo (sin regex)
    let valorCorreo = correo.value.trim();
    let arroba = valorCorreo.indexOf("@");
    let punto = valorCorreo.lastIndexOf(".");

    if (valorCorreo === "") {
        errorCorreo.textContent = "El correo es obligatorio";
        correo.classList.add("invalido");
        esValido = false;
    } else if (
        arroba < 1 ||
        punto <= arroba + 1 ||
        punto === valorCorreo.length - 1 ||
        valorCorreo.includes(" ")
    ) {
        errorCorreo.textContent = "Correo no válido";
        correo.classList.add("invalido");
        esValido = false;
    }

    // 3. Validar Edad
    let edadNum = Number(edad.value);
    if (edad.value.trim() === "") {
        errorEdad.textContent = "La edad es obligatoria";
        edad.classList.add("invalido");
        esValido = false;
    } else if (edadNum <= 0 || !Number.isInteger(edadNum)) {
        errorEdad.textContent = "Edad no válida";
        edad.classList.add("invalido");
        esValido = false;
    }

    // 4. Validar Código (sin regex):
    // - Iniciar con una letra mayúscula
    // - Tener exactamente 11 caracteres
    // - Contener 10 números después de la letra
    // - Los 10 números no pueden repetirse
    let valorCodigo = codigo.value.trim();

    if (valorCodigo === "") {
        errorCodigo.textContent = "El código es obligatorio";
        codigo.classList.add("invalido");
        esValido = false;
    } else if (valorCodigo.length !== 11) {
        errorCodigo.textContent = "Debe tener exactamente 11 caracteres";
        codigo.classList.add("invalido");
        esValido = false;
    } else {
        let primeraLetra = valorCodigo[0];
        let iniciaMayuscula = primeraLetra >= "A" && primeraLetra <= "Z";
        let diezCaracteres = valorCodigo.slice(1);
        let sonNumeros = true;

        for (let i = 0; i < diezCaracteres.length; i++) {
            if (diezCaracteres[i] < "0" || diezCaracteres[i] > "9") {
                sonNumeros = false;
                break;
            }
        }

        if (!iniciaMayuscula || !sonNumeros) {
            errorCodigo.textContent = "1 mayúscula y 10 números";
            codigo.classList.add("invalido");
            esValido = false;
        } else {
            let unicos = new Set(diezCaracteres);
            if (unicos.size !== 10) {
                errorCodigo.textContent = "Los 10 números no deben repetirse";
                codigo.classList.add("invalido");
                esValido = false;
            }
        }
    }

    // Si algún campo falló, no guarda
    if (!esValido) {
        return;
    }

    // Agregar registro dinámicamente a la tabla
    let fila = document.createElement("tr");
    fila.innerHTML = `
        <td>${nombre.value.trim()}</td>
        <td>${valorCorreo}</td>
        <td>${edadNum}</td>
        <td>${valorCodigo}</td>
    `;
    cuerpoTabla.appendChild(fila);

    mensaje.textContent = "Registro realizado correctamente";
    formulario.reset();
});