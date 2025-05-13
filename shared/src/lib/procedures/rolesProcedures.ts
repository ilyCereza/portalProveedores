import { z } from 'zod';
import { publicProcedure } from './../trpc';
import { prisma } from './../prisma';

export const rolesProcedures = {
    insertRole: publicProcedure
    .input(
        z.object({
            rol: z.string()
        })
    )
    .mutation(
        async ({input}) => {
            const rol = await prisma.roles.create({
                data: {
                    rol: input.rol
                }
            });

            console.log(rol);
        }
    )
}