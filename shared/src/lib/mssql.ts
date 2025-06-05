import * as sql from 'mssql';

const config: sql.config = {
    user: process.env['DB_USERNAME'],
    password: process.env['DB_PASSWORD'],
    server: process.env['DB_HOST'] || 'localhost',
    port: process.env['DB_PORT'] ? parseInt(process.env['DB_PORT']) : 1433,
    database: process.env['DB_NAME'],
    options: {
        encrypt: true, 
        trustServerCertificate: true
    }
};

export async function getConnection() {
    try {
        const pool = await sql.connect(config);
        console.log('Conexión exitosa a SQL Server');
        return pool;
    } catch (error) {
        console.error('Error al conectar a SQL Server:', error);
        throw error;
    }
}
