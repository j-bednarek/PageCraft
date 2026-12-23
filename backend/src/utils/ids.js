// zmiana id z parametru na liczbe i check czy jest w zakresie bazy danych
const MAX_DATABASE_ID = 2147483647;
function parseId(value) {
    const id = Number(value);
    if (!Number.isInteger(id) || id < 1 || id > MAX_DATABASE_ID) {
        return null;
    }
    return id;
}
module.exports = { parseId };
