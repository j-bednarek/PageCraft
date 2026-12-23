function notFoundHandler(req, res) {
    res.status(404).json({ error: 'Nie znaleziono.' });
}

function errorHandler(error, req, res, next) {
    if (res.headersSent) {
        return next(error);
    }
    if (error.type === 'entity.too.large') {
        return res.status(413).json({ error: 'Przesłane dane są za duże.' });
    }
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Nieprawidłowy format danych.' });
    }
    console.error('Nieobsłużony błąd:', error);
    res.status(500).json({ error: 'Wystąpił błąd serwera.' });
}

module.exports = { notFoundHandler, errorHandler };
