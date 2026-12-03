require('dotenv').config();
const app = require('./src/app');
const { startJobs } = require('./src/jobs');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Serwer wystartował pod adresem http://localhost:${PORT}`);
    startJobs();
});