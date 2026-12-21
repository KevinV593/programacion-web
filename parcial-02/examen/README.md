API de Registro de Vuelos

1. Contexto
Una aerolínea regional necesita digitalizar el registro de sus operaciones. Actualmente los vuelos se anotan en hojas de cálculo compartidas, lo que genera duplicados, pérdida de información y errores en los reportes de puntualidad. Se solicita construir una aplicación web completa que permita administrar el catálogo de vuelos y consultarlos desde una interfaz sencilla.

2. Objetivo general
Desarrollar una aplicación web con arquitectura de tres capas —FrontEnd, BackEnd y base de datos MySQL— que exponga una API REST para el registro, consulta, actualización y eliminación de vuelos, y una interfaz que la consuma.

3. Alcance funcional
El sistema debe administrar la entidad Vuelo con los siguientes campos:

Campo	Tipo	Regla
id	Entero, autoincremental	Clave primaria
numero_vuelo	Texto (6)	Único, obligatorio, formato AA1234
aerolinea	Texto (60)	Obligatorio
origen	Texto (3)	Código IATA, obligatorio
destino	Texto (3)	Código IATA, obligatorio, distinto de origen
fecha_salida	Fecha y hora	Obligatoria
fecha_llegada	Fecha y hora	Obligatoria, posterior a fecha_salida
estado	Enum	programado, en_vuelo, aterrizado, cancelado
capacidad	Entero	Mayor que cero
precio_base	Decimal (10,2)	Mayor o igual a cero
creado_en	Fecha y hora	Valor por defecto del sistema
4. Requerimientos del BackEnd
API REST en Node.js con Express (o el stack autorizado por el docente) que escuche en el puerto 3000.
Conexión a MySQL mediante un pool de conexiones y variables de entorno (.env), sin credenciales escritas en el código.
Script schema.sql con la creación de la base de datos vuelos_db, la tabla vuelos y al menos 10 registros de prueba.
Validación de datos en el servidor: campos obligatorios, formatos, coherencia de fechas y unicidad de numero_vuelo.
Manejo centralizado de errores con respuestas JSON coherentes y códigos HTTP correctos.
5. Requerimientos del FrontEnd
Aplicación en HTML/CSS/JS que consuma la API con fetch.
Vista de listado: tabla con todos los vuelos, orden por fecha de salida y paginación o scroll.
Formulario de registro y edición con validación en el cliente antes de enviar.
Buscador con filtros por origen, destino, estado y rango de fechas.
Panel de estadísticas que muestre los datos de /api/estadisticas.
Confirmación antes de eliminar y mensajes claros de éxito o error.
Diseño responsivo y manejo de estado de carga (spinner o esqueleto).
6. Entregables
Repositorio en GitHub con historial de commits significativo.
Código fuente del BackEnd y del FrontEnd.
Script SQL ejecutable con datos de prueba.
Archivo README.md con instrucciones de instalación, variables de entorno y ejemplos de uso de cada endpoint.
Colección de Postman o archivo api.http con todas las peticiones.
Documento breve (2 páginas) con decisiones de diseño y capturas de pantalla.
Sistema en docker.