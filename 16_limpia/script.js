let formulario = document.getElementById("formRegistro");
let nombre = document.getElementById("nombre");
let correo = document.getElementById("correo");
let edad = document.getElementById("edad");
let mensaje = document.getElementById("mensaje");

formulario.addEventListener("submit", (event) => {
    event.preventDefault();

    if(nombre.value.trim() === ""){
        mensaje.textContent = "El nombre es obligatorio."
        nombre.style.border = "2px solid orange"
        return;
    }
    if(correo.value.trim() === ""){
        mensaje.textContent = "El correo es obligatorio."
        correo.style.border = "2px solid orange"
        return;
    }
    if(edad.value.trim() === ""){
        mensaje.textContent = "El edad es obligatorio."
        edad.style.border = "2px solid orange"
        return;
    }

    mensaje.textContent = "Registro realizado correctamente."

})