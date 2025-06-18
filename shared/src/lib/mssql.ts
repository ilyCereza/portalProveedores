import * as sql from 'mssql';

const config: sql.config = {
    user: process.env['DB_USERNAME'],
    password: process.env['DB_PASSWORD'],
    server: process.env['DB_HOST'] || 'localhost',
    port: process.env['DB_PORT'] ? parseInt(process.env['DB_PORT']) : 1433,
    database: process.env['DB_NAME'],
    options: {
        encrypt: true,  // Si tu servidor requiere cifrado
        trustServerCertificate: true,  // Si usas un certificado auto-firmado
    },
};

class DBClient {
    private static poolPromise: Promise<sql.ConnectionPool> | null = null;

    static getPool(): Promise<sql.ConnectionPool> {
        if (!DBClient.poolPromise) {
            DBClient.poolPromise = sql.connect(config)
                .then(pool => {
                    console.log('Conexión exitosa a SQL Server');
                    return pool;
                })
                .catch(error => {
                    console.error('Error al conectar a SQL Server:', error);
                    throw error;
                });
        }
        return DBClient.poolPromise;
    }

    static async closeConnection() {
        if (DBClient.poolPromise) {
            const pool = await DBClient.poolPromise;
            await pool.close();
            DBClient.poolPromise = null;
            console.log('Conexión cerrada correctamente.');
        }
    }
}

export default DBClient;
