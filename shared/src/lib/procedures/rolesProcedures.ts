import { z } from 'zod';
import { publicProcedure } from './../trpc';
import { prisma } from './../prisma';
import { TRPCError } from '@trpc/server';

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
    ),

    initializeDatabase: publicProcedure
    .mutation(
        async () => {
            try {
                const adminRole = await prisma.roles.create({
                    data: {
                        rol: 'admin'
                    }
                });

                const providerRole = await prisma.roles.create({
                    data: {
                        rol: 'provider'
                    }
                });

                const adminUser = await prisma.admin_emails.create({
                    data:{
                        id_role: adminRole.id,
                        email: 'admin@gmail.com'
                    }
                });

                return {
                    status: 'success',
                    message: 'Roles y correo de administrador registrados correctamente',
                    accomplished: true
                };

            } catch (error) {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Error al inicializar base de datos'
                });
            }
        }
    )
}