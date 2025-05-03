import express from 'express';
import cors from 'cors';
import * as trpcExpress from '@trpc/server/adapters/express';
import path from 'path';

// --- Import the appRouter INSTANCE from the library ---
import { appRouter } from '@portal-proveedores/shared';

// Define context (can be empty if not needed)
const createContext = ({
  req,
  res,
}: trpcExpress.CreateExpressContextOptions) => ({});

const app = express();

// --- Middleware ---
app.use(cors({ origin: 'http://localhost:4200' })); // Adjust port if needed

// --- tRPC Endpoint ---
app.use(
  '/trpc',
  trpcExpress.createExpressMiddleware({
    router: appRouter, // Use the imported router
    createContext,
  })
);

// --- Standard Express Setup ---
app.use('/assets', express.static(path.join(__dirname, 'assets')));

const port = process.env.PORT || 3333;
const server = app.listen(port, () => {
  console.log(`Express server with tRPC listening at http://localhost:${port}`);
});
server.on('error', console.error);
