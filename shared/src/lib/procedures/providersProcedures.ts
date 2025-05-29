import { z } from 'zod';
import { publicProcedure } from './../trpc';
import { prisma } from './../prisma';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { TRPCError } from '@trpc/server';

export const providersProcedures = {

  providerVerifyRequest: publicProcedure
  .input(
    z.object({
        email: z.string(),
        id_sae: z.string(),
        company: z.string()
    })
  )
  .mutation(
    async ({input}) => {

        try {
            const findUser = await prisma.users.findFirst({
                where: {
                    email: input.email
                }
            });

            if(!findUser || !findUser.id_provider){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Usuario no encontrado.'
                });
            }

            const updateProvider = await prisma.providers.update({
                where: {
                    id: findUser.id_provider
                },
                data: {
                    id_sae: input.id_sae,
                    company: input.company
                }
            });

            if(!updateProvider){
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Error durante la solicitud.'
                });
            }

        } catch (error) {
            if (error instanceof PrismaClientKnownRequestError) {
                console.error("Error conocido de Prisma:", error.message);
                console.error("Código de error:", error.code);
            }else{
                console.error(error);
            }          
            
            if (error instanceof Error){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: error.message
                });                
            }else{
                throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Algo ha salido mal.'
                });
            }   
        }

        return {
            status: 'success',
            title: 'Solicitud recibida.',
            message: 'Espere a ser verificado por favor.',
            accomplished: true
        };

    }
  ),


  getAllProviders: publicProcedure
  .query(
    async () => {
        try {
            // const providers = await prisma.providers.findMany({
            //     select:{
            //         id: true,
            //         id_sae: true,
            //         company: true,
            //         verified: true
            //     }
            // });

            const providers = await prisma.users.findMany({
                where: {
                    providers: {
                        isNot: null
                    },
                    id_provider: {
                        not: null
                    }
                },
                select:{
                    id: true,
                    email: true,
                    providers: {
                        select: {
                            id: true,
                            id_sae: true,
                            company: true,
                            verified: true
                        }
                    }
                }
            });

            const users = (providers as user[])
            .filter((u): u is user & { providers: provider } => u.providers !== null)
            .map((u) => ({
                ...u,
                providers: u.providers
            }));

            if(!providers){
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Error al consultar proveedores.' 
                });
            }

            return {
                status: 'success',
                message: 'Proveedores.',
                accomplished: true,
                providers: users
            };
        } catch (error) {
            if (error instanceof PrismaClientKnownRequestError) {
                console.error("Error conocido de Prisma:", error.message);
                console.error("Código de error:", error.code);
            }else{
                console.error(error);
            }          
            
            if (error instanceof Error){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: error.message
                });                
            }else{
                throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Algo ha salido mal.'
                });
            }
        }
    }
  ),

  approveProvider: publicProcedure
  .input(
    z.object({
        email: z.string(),
    })
  )
  .mutation(
    async ({input}) => {
        try {
            const findUser = await prisma.users.findFirst({
                where: {
                    email: input.email
                }
            });

            if(!findUser || !findUser.id_provider){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Usuario no encontrado.'
                });
            }

            const updateProvider = await prisma.providers.update({
                where: {
                    id: findUser.id_provider
                },
                data: {
                    verified: true
                }
            });

            if(!updateProvider){
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Error durante la solicitud.'
                });
            }            
            
        } catch (error) {
            if (error instanceof PrismaClientKnownRequestError) {
                console.error("Error conocido de Prisma:", error.message);
                console.error("Código de error:", error.code);
            }else{
                console.error(error);
            }          
            
            if (error instanceof Error){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: error.message
                });                
            }else{
                throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Algo ha salido mal.'
                });
            }            
        }

        return {
            status: 'success',
            title: 'Aprovado',
            message: 'Proveedor aprovado exitosamente.',
            accomplished: true
        };
    } 
  ),

};


interface provider{
  id: number,
  id_sae: string | null,
  company: string | null,
  verified: boolean
}

interface user{
  id: number,
  email: string,
  providers: provider | null
}