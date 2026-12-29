const app = require('./app');
const db = require('./db');

const port = Number(process.env.API_PORT || 3000);
const server = app.listen(port, '0.0.0.0', () => console.log(`API listening on port ${port}.`));
function shutdown() {
    server.close(async () => {
        await db.end();
        process.exit(0);
    });
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
