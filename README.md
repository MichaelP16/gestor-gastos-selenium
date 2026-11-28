# Gestor de Gastos

Aplicación web para llevar el control de los gastos personales y compararlos con un presupuesto mensual.
Está construida con Node.js (sin dependencias en la aplicación) e incluye pruebas automatizadas de interfaz con Selenium WebDriver.

## Funciones

- Inicio de sesión con usuario y contraseña.
- Registrar, editar y eliminar gastos (descripción, monto, categoría y fecha).
- Presupuesto por mes: no se permite registrar gastos que lo superen.
- Total gastado, saldo disponible y estadísticas del mes.
- Filtros por categoría, mes y quincena.

## Requisitos

- [Node.js](https://nodejs.org) 18 o superior.
- Google Chrome instalado (para las pruebas de Selenium).

## Uso de la aplicación

```bash
npm start     # abre http://localhost:5502
```

Usuario de prueba: `admin` / contraseña: `Admin123*`
(se pueden cambiar con las variables de entorno `APP_USER` y `APP_PASSWORD`).

Primero define el presupuesto del mes y luego registra los gastos.

## Pruebas

### Pruebas de la API (sin navegador)

```bash
npm test
```

### Pruebas automatizadas con Selenium (JavaScript)

```bash
npm install                  # instala selenium-webdriver (una sola vez)
npm run selenium             # abre Chrome y ejecuta las pruebas a la vista
npm run selenium:headless    # ejecuta las pruebas sin abrir ventana
```

Selenium Manager descarga el driver de Chrome automáticamente la primera vez.
Opciones de `selenium/run.js`: `--headless` y `--slow=500` (pausa en milisegundos entre acciones).

Al terminar se generan:

- `reports/report.html`: reporte con el resultado de cada escenario.
- `reports/screenshots/`: una captura de pantalla automática por escenario.

Live Server de VS Code está configurado en el puerto 5501. Desde el workspace actual, abre `http://localhost:5501/gestor-gastos-selenium/reports/report.html` para consultar el reporte.

La aplicación Node se ejecuta en el puerto 5502 (`npm start`) para evitar conflictos con Live Server.

### Qué se prueba

Cada historia de usuario tiene tres escenarios: camino feliz, prueba negativa y prueba de límites.

| Historia | Escenarios |
|---|---|
| HU-01 Iniciar sesión | HU01-T01, T02, T03 |
| HU-02 Registrar un gasto | HU02-T01, T02, T03 |
| HU-03 Editar un gasto | HU03-T01, T02, T03 |
| HU-04 Eliminar un gasto | HU04-T01, T02, T03 |
| HU-05 Definir el presupuesto mensual | HU05-T01, T02, T03 |

Cada historia se ejecuta con un servidor y un navegador nuevos, por lo que los escenarios de una misma historia se ejecutan en orden.

## API

| Método | Ruta | Descripción |
|---|---|---|
| POST | /login | Iniciar sesión (cookie de sesión) |
| POST | /logout | Cerrar sesión |
| POST | /expenses | Registrar un gasto |
| GET | /expenses?category=&month=YYYY-MM&period= | Listar gastos con filtros |
| PUT | /expenses/:id | Editar un gasto |
| DELETE | /expenses/:id | Eliminar un gasto |
| PUT | /budget | Definir el presupuesto de un mes |
| GET | /summary?month=YYYY-MM | Total gastado, restante y por categoría |

## Estructura

```
src/                 servidor, autenticación, almacenamiento y endpoints
public/              interfaz web (login.html, index.html, app.js, style.css)
test/                pruebas de la API
selenium/
  run.js             ejecuta todas las historias y genera el reporte
  lib/               servidor de pruebas, acciones de interfaz y reporte HTML
  stories/           una prueba por historia de usuario
reports/             reporte HTML y capturas (se generan al ejecutar)
```
