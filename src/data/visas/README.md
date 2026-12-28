# Visas por país

Una carpeta por país. Acá van **solo los datos** de cada visa; las cuentas están en `src/services/`.

| Archivo | Qué es |
|---|---|
| `index.js` | La lista de países. De acá lee la app. |
| `<país>/index.js` | Junta lo del país: sus visas y sus avisos. |
| `<país>/programs.js` | Las reglas de cada visa: días, fechas límite, fuente y fecha en que se verificó. |
| `<país>/notices.js` | Los avisos de la campana para ese país. |
| `au/postcodes.js` | Solo Australia: códigos postales e industrias que cuentan. |

Las cuentas de Australia están en `services/australia88Service.js` (días) y `services/specifiedWork.js` (si un trabajo cuenta). Qué visa tiene el usuario lo dice `services/visaProfile.js`.

## Cambió una regla

Se cambia el número en `programs.js` y se actualiza `verifiedOn`. No hay que tocar nada más, salvo los textos que lo nombran en `src/locales/`.

## Agregar un país

1. Confirmar las reglas en la página oficial y anotarlas en la auditoría WHV.
2. Copiar la forma de `au/`: carpeta con el código del país (`nz/`) y sus `programs.js`, `notices.js` e `index.js`.
3. En `programs.js`, lo que no esté confirmado va en `pending`, nunca como regla. `null` significa "confirmado: no hay".
4. Sumar el país a `COUNTRIES` en `index.js`.
5. Poner los textos de los avisos en los tres idiomas (`notices.items`).
6. Correr los tests: `visas.test.js` avisa si falta un dato.
