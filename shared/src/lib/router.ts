import { z } from 'zod';
import { publicProcedure, router } from './trpc'; // Import helpers

const procedures = {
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

export const appRouter = router(procedures);

export type AppRouter = typeof appRouter;
