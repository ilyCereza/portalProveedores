import express from 'express';
import cors from 'cors';
import * as trpcExpress from '@trpc/server/adapters/express';
import path from 'path';
import { sendClientCertRequest } from '@portal-proveedores/shared';
import { appRouter } from '@portal-proveedores/shared';
import { prisma } from 'shared/src/lib/prisma';

const createContext = ({
  req,
  res,
}: trpcExpress.CreateExpressContextOptions) => ({});

const app = express();

app.use(cors({ origin: 'http://localhost:4200' }));

app.use(
  '/trpc',
  trpcExpress.createExpressMiddleware({
    router: appRouter,
    createContext,
  })
);

app.use('/assets', express.static(path.join(__dirname, 'assets')));

const port = process.env.PORT_SERVER || 3333;
const server = app.listen(port, () => {
  console.log(`Express server with tRPC listening at http://localhost:${port}`);
});
server.on('error', console.error);
