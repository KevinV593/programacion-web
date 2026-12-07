# Directorio de usuarios - CRUD API REST

## Información del proyecto

- **Estudiante:** Kevin Vaca
- **Asignatura:** Programación Web
- **Universidad:** Universidad de las Fuerzas Armadas - ESPE
- **Parcial:** 2

## Descripción

Aplicación web que consume la API REST pública JSONPlaceholder mediante JavaScript y `fetch()`. Implementa las operaciones CRUD y actualiza dinámicamente la interfaz mediante la manipulación del DOM, sin recargar manualmente la página.

## Funcionalidades

| Operación | Método HTTP | Recurso |
| --- | --- | --- |
| Consultar usuarios | GET | `/users` |
| Buscar usuario por ID | GET | `/users/{id}` |
| Crear usuario | POST | `/users` |
| Actualizar usuario | PATCH | `/users/{id}` |
| Eliminar usuario | DELETE | `/users/{id}` |

- Formulario de registro y edición con validación de campos.
- Tarjetas generadas dinámicamente y contador de registros visibles.
- Mensajes de carga, éxito y error.
- Confirmación antes de eliminar y limpieza de resultados.
- Diseño adaptable a diferentes tamaños de pantalla.

## Tecnologías

HTML5, CSS3, JavaScript, JSONPlaceholder, Git, GitHub, Docker y Nginx.

## Estructura del proyecto

```text
VACA_KEVIN_CRUD/
├── index.html
├── css/
│   └── estilos.css
├── js/
│   └── app.js
├── Dockerfile
└── README.md
```

## API utilizada

- Recurso: https://jsonplaceholder.typicode.com/users
- Documentación: https://jsonplaceholder.typicode.com/

JSONPlaceholder simula las operaciones POST, PATCH y DELETE. Los cambios no se almacenan permanentemente en el servidor. La aplicación conserva temporalmente las altas, modificaciones y eliminaciones en memoria durante la sesión. Los registros creados localmente se editan y eliminan en el arreglo de JavaScript. Al recargar completamente la página, los cambios temporales se pierden.

## Ejecución local

Abrir `index.html` en un navegador moderno con conexión a Internet. Presionar **Cargar usuarios** antes de realizar las operaciones.

## Ejecución con Docker Hub

Se requiere Docker instalado y en funcionamiento.

```bash
docker pull kevinv593/vaca-kevin-crud:1.0
docker run -d -p 8080:80 --name crud-web kevinv593/vaca-kevin-crud:1.0
```

Abrir http://localhost:8080 y cargar los usuarios. La aplicación necesita conexión a Internet para consultar la API.

## Construcción local de la imagen

Desde el directorio `VACA_KEVIN_CRUD`:

```bash
docker build -t vaca-kevin-crud:1.0 .
docker run -d -p 8080:80 --name crud-web vaca-kevin-crud:1.0
docker ps
```

Elegir una de las dos alternativas de ejecución; ambas usan el mismo nombre de contenedor y puerto. Para detener y eliminar el contenedor al terminar:

```bash
docker stop crud-web
docker rm crud-web
```

## Pruebas

Se utilizaron las herramientas Console, Network y Sources del navegador para verificar las peticiones GET, POST, PATCH y DELETE, inspeccionar respuestas HTTP y depurar el código. También se comprobó la construcción de la imagen, el arranque del contenedor y la apertura de la interfaz mediante Nginx en localhost:8080.

## Enlaces del proyecto

- GitHub: https://github.com/KevinV593/programacion-web/tree/main/parcial-02/VACA_KEVIN_CRUD
- Docker Hub: https://hub.docker.com/r/kevinv593/vaca-kevin-crud
- Imagen publicada: `kevinv593/vaca-kevin-crud:1.0`
