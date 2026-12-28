# SmartCRM

CRM en español para un contratista general con dos compañías: ventas retail e insurance claims.

- **Hoy:** pendientes, ventas y cobros del mes, visitas de ajustador y obras en curso.
- **Clientes:** datos, notas, historial e importación desde Excel (CSV o copiar y pegar).
- **Trabajos:** un tablero por compañía, con datos del claim, trades, subcontratistas, costos y ganancia.
- **Agenda, Cobros y Subs:** pendientes con fecha, pagos parciales, y seguro (COI) y W-9 de cada sub.

## Cómo funciona

- `index.html`, `app.css`, `app.js`: la app base (clientes, trabajos, agenda, cobros y subs).
- `papel.js`: cómo se ven los estimados y facturas, en la app y en el enlace del cliente.
- `mas.js`: estimados y facturas, fotos, mensajes, seguimientos automáticos, equipo, reportes, leads, envíos automáticos y accesos.
- `formulario.html`: el formulario público que manda leads al CRM.
- `estimado.html`: la página donde el cliente ve y firma su estimado desde un enlace privado.
- `portal.js` y `portal.html`: el portal donde el cliente ve el avance, documentos, fotos y saldo de su trabajo.
- `formulario.html`: formulario público. `o=` dice de qué red vino y `e=1` lo muestra dentro del website del dueño. La red viaja al inicio del mensaje («[facebook] …») para no cambiar las reglas de Firebase.
- `marketing.js`: el agente de marketing. Sugiere a quién volver a buscar, publicaciones y campañas de temporada, y muestra de dónde llegan los clientes.
- `llamada.js`: registra una llamada a partir del resumen pegado o de una captura de la recepcionista del teléfono. Lee la imagen en el aparato con Tesseract, en `vendor/ocr/`.
- `ia.js`: la inteligencia artificial opcional. La app deja la petición en `ia/`, `automatico.gs` llama a Claude con la clave del dueño y guarda ahí el borrador.
- `oficina.js`: los agentes de la oficina. Cada uno revisa un área con reglas fijas y prepara el mensaje o el pendiente.
- `automatico.gs` y `appsscript.json`: el programa que manda los correos desde tu cuenta de Google. Se pega en script.google.com.
- `nube.js`: la conexión con Firebase (entrada con contraseña y base de datos).
- `firebase-config.js`: los datos de tu proyecto de Firebase. No son secretos.
- `firestore.rules`: ejemplo de los permisos que se pegan en Firebase, en Firestore > Rules.
- `manifest.webmanifest`, `sw.js` e `iconos/`: lo que permite instalarla como app.
- `vendor/firebase.js`: la librería oficial de Firebase 13.5.1, en un solo archivo.

Los datos de clientes se guardan en Firebase, no en este repositorio. No subas aquí archivos con datos de clientes: el repositorio es público.

## Dar acceso a otra persona

1. En la app, abre Más > Accesos y escribe su nombre, su correo y una contraseña.
2. Esa persona puede ver y agregar información. No puede borrar trabajos ni clientes, ni cambiar ajustes o accesos.

Solo los correos de la lista de `firestore.rules` son dueños.

## Conectar los envíos automáticos

En la app, abre Más > Envíos automáticos y sigue los pasos. Los correos a clientes empiezan apagados: tú los prendes ahí mismo.

## Idioma
La pantalla sale en inglés; se cambia en Settings > Language / Idioma, por aparato. `idioma.js` traduce solo lo que se ve. El código y los datos guardados siguen en español, así que cada texto nuevo de la app necesita su línea en ese archivo.
