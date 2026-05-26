export const sleep = ms => new Promise(r => setTimeout(r, ms));
//await sleep(5000); //sleep de 5 segundos

/** 
 * @param map {Map}
 */
export function getKeyByValue(map, searchKeyByValue) {
        let myKey = [...map.entries()].filter(({ 1: v }) =>
            v === searchKeyByValue).map(([k]) => k);
        return myKey;
};
//const map = new Map([[0, "ID"], [1, "RECURSO"]]);
//var key = getKeyByValue(map, "RECURSO"); //1

// https://stackoverflow.com/a/18234317
String.prototype.stringFormat = String.prototype.stringFormat ||
function () {
    "use strict";
    var str = this.toString();
    if (arguments.length) {
        var t = typeof arguments[0];
        var key;
        var args = ("string" === t || "number" === t) ?
            Array.prototype.slice.call(arguments)
            : arguments[0];

        for (key in args) {
            str = str.replace(new RegExp("\\{" + key + "\\}", "gi"), args[key]);
        }
    }

    return str;
};

export function convertirStringAFecha(fechaString) {
    if (!fechaString) return null;

    // Soporta 'YYYY-MM-DD HH:MM:SS.ssssss' o 'YYYY-MM-DD HH:MM:SS'
    let match = fechaString.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})(?:\.\d+)?$/);
    if (match) {
        const [ , year, month, day, hour, min, sec ] = match;
        return new Date(
            parseInt(year, 10),
            parseInt(month, 10) - 1,
            parseInt(day, 10),
            parseInt(hour, 10),
            parseInt(min, 10),
            parseInt(sec, 10)
        );
    }

    // Soporta 'YYYY-MM-DD'
    match = fechaString.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
        const [ , year, month, day ] = match;
        return new Date(
            parseInt(year, 10),
            parseInt(month, 10) - 1,
            parseInt(day, 10)
        );
    }

    // Soporta 'DD/MM/YYYY'
    match = fechaString.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (match) {
        const [ , day, month, year ] = match;
        return new Date(
            parseInt(year, 10),
            parseInt(month, 10) - 1,
            parseInt(day, 10)
        );
    }

    // Soporta 'DD-MM-YYYY'
    match = fechaString.match(/^(\d{2})-(\d{2})-(\d{4})$/);
    if (match) {
        const [ , day, month, year ] = match;
        return new Date(
            parseInt(year, 10),
            parseInt(month, 10) - 1,
            parseInt(day, 10)
        );
    }

    // Si ningún formato coincide, lanzar error
    throw new Error("Formato de fecha no válido");
}

function parseFecha(fechaString, separador) {
    var partes = fechaString.split(separador);
    if (partes.length !== 3) {
        return null;
    }

    var dia = parseInt(partes[0], 10);
    var mes = parseInt(partes[1], 10);
    var año = parseInt(partes[2], 10);

    if (isNaN(dia) || isNaN(mes) || isNaN(año)) {
        return null;
    }

    return new Date(año, mes - 1, dia);
}