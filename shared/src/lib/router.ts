import { z } from 'zod';
import { publicProcedure, router } from './trpc'; // Import helpers
import { userProcedures } from './procedures/usersProcedures';
import { rolesProcedures } from './procedures/rolesProcedures';
import { providersProcedures } from './procedures/providersProcedures';
import { purchaseOrdersProcedures } from './procedures/purchaseOrdersProcedures';

const general = {
  getGreeting: publicProcedure
    .input(z.object({ name: z.string().optional() }).optional())
    .query(({ input }) => {
      console.log('Received input:', input);
      return `Hello, ${input?.name ?? 'World'}! From tRPC library`;
      }),

  addPost: publicProcedure
    .input(z.object({ title: z.string(), content: z.string() }))
    .mutation(async ({ input }) => {
      console.log('Adding post in library:', input);
      return { id: Date.now().toString(), ...input };
    }),
};

export const appRouter = router({
  procedures: {
    ...general,
    ...userProcedures,
    ...rolesProcedures,
    ...providersProcedures,
    ...purchaseOrdersProcedures
  }  
});

export type AppRouter = typeof appRouter;
