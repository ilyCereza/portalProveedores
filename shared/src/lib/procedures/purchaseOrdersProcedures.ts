import { string, z } from 'zod';
import { publicProcedure } from '../trpc';
import { prisma } from '../prisma';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { TRPCError } from '@trpc/server';
import DBClient from './../mssql';
import * as sql from 'mssql';
import {Provider, ProviderSae, PurchaseOrder, User} from '../interfaces/bdProcedures'

const pool = DBClient.getPool();

export const purchaseOrdersProcedures = {

  getPurchaseOrders: publicProcedure
  .input(
    z.object({
        page: z.number(),
        pageSize: z.number()
    })
  )
  .query(
    async (input) => {
        try {
            const result = await (await pool).request()
            .input('pageSize', sql.Int, input.input.pageSize)
            .input('offset', sql.Int, (input.input.page - 1) * input.input.pageSize)
            .query(`
                SELECT *
                FROM COMPO03
                WHERE (STATUS = 'E' OR STATUS = 'O')
                ORDER BY CVE_DOC
                OFFSET @offset ROWS
                FETCH NEXT @pageSize ROWS ONLY

                SELECT COUNT(*) AS totalCount
                FROM COMPO03
                WHERE (STATUS = 'E' OR STATUS = 'O')
            `);            

            if (Array.isArray(result.recordsets)) {
                const records: PurchaseOrder[] = result.recordsets[0];
                const totalCount = result.recordsets[1][0].totalCount;
                const totalPages = Math.ceil(totalCount / input.input.pageSize);

                return {
                    status: 'success',
                    accomplished: true,
                    totalCount: totalCount,
                    totalPages: totalPages,
                    orders: records
                };
            } else {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Error al consultar datos.'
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
    }
  ),

  searchPurchaseOrder: publicProcedure
  .input(
    z.object({
        name: z.string(),
        page: z.number(),
        pageSize: z.number()
    })
  )
  .mutation(
    async (input) => {
        try {
            const result = await (await pool).request()
            .input('name', sql.VarChar, `%${input.input.name}%`)
            .input('lower', sql.VarChar, `%${input.input.name.toLowerCase()}%`)
            .input('upper', sql.VarChar, `%${input.input.name.toUpperCase()}%`)
            .input('pageSize', sql.Int, input.input.pageSize)
            .input('offset', sql.Int, (input.input.page - 1) * input.input.pageSize)
            .query(`
                SELECT *
                FROM COMPO03
                WHERE (STATUS = 'A' OR STATUS = 'O')
                AND (
                    SU_REFER LIKE @name
                    OR SU_REFER LIKE @lower
                    OR SU_REFER LIKE @upper
                )
                ORDER BY CVE_DOC
                OFFSET @offset ROWS
                FETCH NEXT @pageSize ROWS ONLY

                SELECT COUNT(*) AS totalCount
                FROM COMPO03
                WHERE (STATUS = 'E' OR STATUS = 'O')
                AND (
                    SU_REFER LIKE @name
                    OR SU_REFER LIKE @lower
                    OR SU_REFER LIKE @upper
                )
            `);            

            if (Array.isArray(result.recordsets)) {
                const records: PurchaseOrder[] = result.recordsets[0];
                const totalCount = result.recordsets[1][0].totalCount;
                const totalPages = Math.ceil(totalCount / input.input.pageSize);

                return {
                    status: 'success',
                    accomplished: true,
                    totalCount: totalCount,
                    totalPages: totalPages,
                    orders: records
                };
            } else {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Error al consultar datos.'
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
    }
  ),

getPurchaseOrdersFromProvider: publicProcedure
  .input(
    z.object({
        customerKey: z.string(),
        page: z.number(),
        pageSize: z.number()
    })
  )
  .query(
    async (input) => {
        try {
            const result = await (await pool).request()
            .input('customer', sql.VarChar, input.input.customerKey)       
            .input('pageSize', sql.Int, input.input.pageSize)
            .input('offset', sql.Int, (input.input.page - 1) * input.input.pageSize)
            .query(`
                SELECT *
                FROM COMPO03
                WHERE (STATUS = 'E' OR STATUS = 'O')
                AND CVE_CLPV = @customer
                ORDER BY CVE_DOC
                OFFSET @offset ROWS
                FETCH NEXT @pageSize ROWS ONLY

                SELECT COUNT(*) AS totalCount
                FROM COMPO03
                WHERE (STATUS = 'E' OR STATUS = 'O')
                AND CVE_CLPV = @customer
            `);            

            if (Array.isArray(result.recordsets)) {
                const records: PurchaseOrder[] = result.recordsets[0];
                const totalCount = result.recordsets[1][0].totalCount;
                const totalPages = Math.ceil(totalCount / input.input.pageSize);

                return {
                    status: 'success',
                    accomplished: true,
                    totalCount: totalCount,
                    totalPages: totalPages,
                    orders: records
                };
            } else {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Error al consultar datos.'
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
    }
  ),

  searchPurchaseOrderFromProvider: publicProcedure
  .input(
    z.object({
        customerKey: z.string(),
        name: z.string(),
        page: z.number(),
        pageSize: z.number()
    })
  )
  .mutation(
    async (input) => {
        try {
            const result = await (await pool).request()
            .input('customer', sql.VarChar, input.input.customerKey)            
            .input('name', sql.VarChar, `%${input.input.name}%`)
            .input('lower', sql.VarChar, `%${input.input.name.toLowerCase()}%`)
            .input('upper', sql.VarChar, `%${input.input.name.toUpperCase()}%`)
            .input('pageSize', sql.Int, input.input.pageSize)
            .input('offset', sql.Int, (input.input.page - 1) * input.input.pageSize)
            .query(`
                SELECT *
                FROM COMPO03
                WHERE (STATUS = 'E' OR STATUS = 'O')
                AND (
                    SU_REFER LIKE @name
                    OR SU_REFER LIKE @lower
                    OR SU_REFER LIKE @upper
                )
                AND CVE_CLPV = @customer
                ORDER BY CVE_DOC
                OFFSET @offset ROWS
                FETCH NEXT @pageSize ROWS ONLY

                SELECT COUNT(*) AS totalCount
                FROM COMPO03
                WHERE (STATUS = 'E' OR STATUS = 'O')
                AND (
                    SU_REFER LIKE @name
                    OR SU_REFER LIKE @lower
                    OR SU_REFER LIKE @upper
                )
                AND CVE_CLPV = @customer    
            `);            

            if (Array.isArray(result.recordsets)) {
                const records: PurchaseOrder[] = result.recordsets[0];
                const totalCount = result.recordsets[1][0].totalCount;
                const totalPages = Math.ceil(totalCount / input.input.pageSize);

                return {
                    status: 'success',
                    accomplished: true,
                    totalCount: totalCount,
                    totalPages: totalPages,
                    orders: records
                };
            } else {
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Error al consultar datos.'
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
    }
  ),  

};

