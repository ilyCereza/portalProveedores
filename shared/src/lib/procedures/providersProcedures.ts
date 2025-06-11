import { string, z } from 'zod';
import { publicProcedure } from './../trpc';
import { prisma } from './../prisma';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { TRPCError } from '@trpc/server';
// import { sendClientCertRequest } from '../api';
import { getConnection } from './../mssql';
import * as sql from 'mssql';
import {Provider, ProviderSae, User} from './../interfaces/bdProcedures'


const pool = getConnection();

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

            const users = (providers as User[])
            .filter((u): u is User & { providers: Provider } => u.providers !== null)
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

  deleteProviderRequest: publicProcedure
  .input(
    z.object({
        email: z.string()
    })
  ).mutation(
    async ({input}) => {
        try {
            const user = await prisma.users.findFirst({
                where:{
                    email: input.email,
                    id_provider: {
                        not: null
                    }
                }
            });

            if(!user || !user.id_provider){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Usuario no encontrado.'
                });
            }

            const deleteProvider = await prisma.providers.update({
                where: {
                    id: user.id_provider
                },
                data: {
                    company: null,
                    id_sae: null,
                    verified: false
                }
            });

            if(!deleteProvider.id){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Proveedor no actualizado.'
                });
            }

            return {
                status: 'success',
                message: 'Solicitud completada.',
                accomplished: true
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

  getProvidersFromDB: publicProcedure
  .input(
    z.object({
        name: z.string()
    })
  )
  .query(
    async (input) => {
        try {
            const result = await (await pool).request()
            .input('name', sql.VarChar, `%${input.input.name}%`)
            .input('lower', sql.VarChar, `%${input.input.name.toLowerCase()}%`)
            .input('upper', sql.VarChar, `%${input.input.name.toUpperCase()}%`)
            .query(`
                SELECT *
                FROM PROV03
                WHERE STATUS = 'A'
                AND (
                    NOMBRE LIKE @name
                    OR NOMBRE LIKE @lower
                    OR NOMBRE LIKE @upper
                )
            `);

            const proveedores: ProviderSae[] = result.recordset;

            console.log(result.recordset);
            console.log(proveedores);

            return {
                status: 'success',
                accomplished: true,
                providers: proveedores
            };    
        } catch (error) {
            console.log(error);
            
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: error + ""
            });
        }
    }
  ),

  countProvidersRequest: publicProcedure
  .query(
    async () => {
        try {
            const count = await prisma.providers.count(
                {
                    where: {
                        id_sae: {
                            not: null
                        },

                        company: {
                            not: null
                        },

                        verified: {
                            equals: false
                        },
                    }
                }
            );
            
            return {
                status: 'success',
                accomplished: true,
                num: count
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
  )
};

