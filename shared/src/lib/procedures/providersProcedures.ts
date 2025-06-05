import { string, z } from 'zod';
import { publicProcedure } from './../trpc';
import { prisma } from './../prisma';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { TRPCError } from '@trpc/server';
import { sendClientCertRequest } from '../api';
import { getConnection } from './../mssql';
import * as sql from 'mssql';

const pool = getConnection();

export const providersProcedures = {

  getSaeProviders: publicProcedure
  .query(
    async () => {

        try {
            const data = await sendClientCertRequest('GET', '/api/PROV/1', {});

            if(!data){
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Proveedores no encontrados.'
                });
            }

            
            const respuesta = data as ApiResponse;
            const clientes: Cliente[] = respuesta.message;

            return {
                status: 'success',
                message: 'Proveedores recuperados correctamente',
                accomplished: true,
                providers: clientes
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

        console.log();
    }
  ), 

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
                FROM PROV01
                WHERE NOMBRE LIKE @name
                OR NOMBRE LIKE @lower
                OR NOMBRE LIKE @upper
            `);

            const proveedores: Cliente[] = result.recordset;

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
  )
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

interface Cliente {
  CLAVE: string;
  STATUS: string;
  NOMBRE: string;
  RFC: string;
  CALLE: string;
  NUMINT: string | null;
  NUMEXT: string;
  CRUZAMIENTOS: string | null;
  CRUZAMIENTOS2: string | null;
  COLONIA: string;
  CODIGO: string;
  LOCALIDAD: string;
  MUNICIPIO: string;
  ESTADO: string;
  CVE_PAIS: string;
  NACIONALIDAD: string;
  TELEFONO: string | null;
  CLASIFIC: string;
  FAX: string | null;
  PAG_WEB: string | null;
  CURP: string | null;
  CVE_ZONA: string;
  CON_CREDITO: string;
  DIASCRED: number;
  LIMCRED: number;
  CVE_BITA: string | null;
  ULT_PAGOD: string;
  ULT_PAGOM: number;
  ULT_PAGOF: string;
  ULT_COMPD: string;
  ULT_COMPM: number;
  ULT_COMPF: string;
  SALDO: number;
  VENTAS: number;
  DESCUENTO: string | null;
  TIP_TERCERO: number;
  TIP_OPERA: number;
  CVE_OBS: number;
  CUENTA_CONTABLE: string;
  FORMA_PAGO: number;
  BENEFICIARIO: string;
  TITULAR_CUENTA: string;
  BANCO: string;
  SUCURSAL_BANCO: string;
  CUENTA_BANCO: string;
  CLABE: string;
  DESC_OTROS: string | null;
  IMPRIR: string;
  MAIL: string;
  NIVELSEC: string | null;
  ENVIOSILEN: string;
  EMAILPRED: string | null;
  MODELO: string | null;
  LAT: number;
  LON: number;
  VAL_RFC: number;
  REG_FISC: string | null;
}

interface ApiResponse {
  type: string;
  status: number;
  traceId: string;
  message: Cliente[];
}

