import { Injectable } from '@angular/core';
import { createTRPCClient, httpBatchLink } from '@trpc/client';

import type { AppRouter } from '@portal-proveedores/shared';

@Injectable({
  providedIn: 'root',
})
export class TrpcService {
  // Create the tRPC client
  public client = createTRPCClient<AppRouter>({
    links: [
      httpBatchLink({
        url: 'http://localhost:3333/trpc',
      }),
    ],
  });
}
