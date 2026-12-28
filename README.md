# SmartCRM

CRM en español para un contratista general con dos compañías: ventas retail e insurance claims.

- **Hoy:** pendientes, ventas y cobros del mes, visitas de ajustador y obras en curso.
- **Clientes:** datos, notas, historial e importación desde Excel (CSV o copiar y pegar).
- **Trabajos:** un tablero por compañía, con datos del claim, trades, subcontratistas, costos y ganancia.
- **Agenda, Cobros y Subs:** pendientes con fecha, pagos parciales, y seguro (COI) y W-9 de cada sub.

## Cómo funciona

- `index.html`, `app.css`, `app.js`: la app base (clientes, trabajos, agenda, cobros y subs).
- `mas.js`: estimados y facturas, fotos, mensajes, seguimientos automáticos, equipo, reportes y leads.
- `formulario.html`: el formulario público que manda leads al CRM.
- `nube.js`: la conexión con Firebase (entrada con contraseña y base de datos).
- `firebase-config.js`: los datos de tu proyecto de Firebase. No son secretos.
- `firestore.rules`: ejemplo de los permisos que se pegan en Firebase, en Firestore > Rules.
- `manifest.webmanifest`, `sw.js` e `iconos/`: lo que permite instalarla como app.
- `vendor/firebase.js`: la librería oficial de Firebase 13.5.1, en un solo archivo.

Los datos de clientes se guardan en Firebase, no en este repositorio. No subas aquí archivos con datos de clientes: el repositorio es público.

## Dar acceso a otra persona

1. En Firebase, abre Authentication > Users > Add user y crea su usuario.
2. En Firestore > Rules, agrega su correo a la lista, en minúsculas, y publica. Todas las personas de la lista pueden ver y cambiar todo.
