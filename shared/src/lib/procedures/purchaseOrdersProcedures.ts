import { date, record, string, z } from 'zod';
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

                for(let i = 0; i < records.length; i++){
                    const result = await (await pool).request()
                    .input('product', sql.VarChar, records[i].CVE_ART)       
                    .query(`
                        SELECT
                        P.CANT
                        P.COST
                        I.DESC
                        FROM PAR_COMPO03 P
                        INNER JOIN INVE03 I ON P.CVE_ART = I.CVE_ART
                        WHERE CVE_DOC = @product
                    `);

                    records[i].Products = result.recordset;
                    console.log(result.recordset);
                }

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
        pageSize: z.number(),
        received: z.boolean(),
        date: z.number() ||  z.null()
    })
  )
  .query(
    async (input) => {
        try {
            const date = new Date();
            console.log(
                new Date(new Date(date).getFullYear(), new Date(date).getMonth() + 1, 1).toISOString()   
            );
            console.log(
                new Date(new Date().getFullYear() + 1, 1, 1).toISOString()
            );

            const structure = (received: boolean, date: number | null) => {
            const baseQuery = `
                SELECT 
                CVE_DOC, 
                FECHA_PAG, 
                FECHA_REC, 
                CVE_CLPV,
                CAN_TOT,
                STATUS,
                SU_REFER
                FROM COMPO03
                WHERE (STATUS = 'E' OR STATUS = 'O')
                AND CVE_CLPV = @customer
                AND FECHA_REC ${received ? 'IS NOT NULL' : 'IS NULL'}
                ${date && date != null ?  'AND FECHA_DOC >= ' + new Date(date).toISOString() + '' : ''}
                ${date && date != null && date != undefined && new Date(date).getMonth() + 1 < 12  ? 
                ' AND FECHA_DOC < ' + new Date(new Date(date).getFullYear(), new Date(date).getMonth() + 1, 1).toISOString() + '  ' : 
                ' AND FECHA_DOC < ' + new Date(new Date().getFullYear() + 1, 1, 1).toISOString() + '  '}
                ORDER BY FECHA_DOC    
                OFFSET @offset ROWS
                FETCH NEXT @pageSize ROWS ONLY;
            `;

            const paginationQuery = `
                SELECT COUNT(*) AS totalCount
                FROM COMPO03
                WHERE (STATUS = 'E' OR STATUS = 'O')
                AND CVE_CLPV = @customer
                AND FECHA_REC ${received ? 'IS NOT NULL' : 'IS NULL'}
                ${date ?  'AND FECHA_DOC >= ' + new Date(date).toISOString() + ' ' : ''}
                ${date && date != null && date != undefined && new Date(date).getMonth() + 1 < 12  ? 
                ' AND FECHA_DOC < ' + new Date(new Date(date).getFullYear(), new Date(date).getMonth() + 1, 1).toISOString() + ' ': 
                ' AND FECHA_DOC < ' + new Date(new Date().getFullYear() + 1, 1, 1).toISOString() + ' '}
                ;
            `;

            return baseQuery + paginationQuery;
            };
            console.log(structure(input.input.received, input.input.date));
            const result = await (await pool).request()
            .input('customer', sql.VarChar, input.input.customerKey)       
            .input('pageSize', sql.Int, input.input.pageSize)
            .input('offset', sql.Int, (input.input.page - 1) * input.input.pageSize)
            .query(structure(input.input.received, input.input.date));   

            if (Array.isArray(result.recordsets)) {
                const records: PurchaseOrder[] = result.recordsets[0];
                const totalCount = result.recordsets[1][0].totalCount;
                const totalPages = Math.ceil(totalCount / input.input.pageSize);

                for(let i = 0; i < records.length; i++){
                    const result = await (await pool).request()
                    .input('product', sql.VarChar, records[i].CVE_DOC)       
                    .query(`
                        SELECT
                        P.CANT,
                        P.COST,
                        I.DESCR
                        FROM PAR_COMPO03 P
                        INNER JOIN INVE03 I ON P.CVE_ART = I.CVE_ART
                        WHERE P.CVE_DOC = @product
                    `);

                    records[i].Products = result.recordset;
                }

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
        pageSize: z.number(),
        received: z.boolean(),
        date: z.number()
    })
  )
  .mutation(
    async (input) => {
        try {
            const query = (x: boolean, date: number) => {
                const body = 
                    `SELECT 
                    CVE_DOC, 
                    FECHA_PAG, 
                    FECHA_REC, 
                    CVE_CLPV,
                    CAN_TOT,
                    STATUS,
                    SU_REFER
                    FROM COMPO03
                    WHERE (STATUS = 'E' OR STATUS = 'O')
                    AND (
                        CVE_DOC LIKE @name
                        OR CVE_DOC LIKE @lower
                        OR CVE_DOC LIKE @upper
                    )                       
                ${date ?  'AND FECHA_DOC >= ' + new Date(date) : ''}
                ${date && date != null && date != undefined && new Date(date).getMonth() + 1 < 12  ? 
                ' AND FECHA_DOC <' + new Date(new Date(date).getFullYear(), new Date(date).getMonth() + 1, 1) : 
                ' AND FECHA_DOC < ' + new Date(new Date().getFullYear() + 1, 1, 1)}
                `;

                const body2 = 
                `
                AND CVE_CLPV = @customer
                ORDER BY FECHA_DOC
                OFFSET @offset ROWS
                FETCH NEXT @pageSize ROWS ONLY
                SELECT COUNT(*) AS totalCount
                FROM COMPO03
                WHERE (STATUS = 'E' OR STATUS = 'O')
                AND (
                    CVE_DOC LIKE @name
                    OR CVE_DOC LIKE @lower
                    OR CVE_DOC LIKE @upper
                )
                AND CVE_CLPV = @customer     
                ${date ?  'AND FECHA_DOC >= ' + new Date(date) : ''}
                ${date && date != null && date != undefined && new Date(date).getMonth() + 1 < 12  ? 
                ' AND FECHA_DOC <' + new Date(new Date(date).getFullYear(), new Date(date).getMonth() + 1, 1) : 
                ' AND FECHA_DOC < ' + new Date(new Date().getFullYear() + 1, 1, 1)}
                `;
                
                if(x){
                    return body +
                    `AND FECHA_REC IS NOT NULL`
                    + body2 + 
                    `AND FECHA_REC IS NOT NULL`;
                }else{
                    return body +
                    `AND FECHA_REC IS NULL`
                    + body2 + 
                    `AND FECHA_REC IS NULL`;
                }
            }

            const result = await (await pool).request()
            .input('customer', sql.VarChar, input.input.customerKey)            
            .input('name', sql.VarChar, `%${input.input.name}%`)
            .input('lower', sql.VarChar, `%${input.input.name.toLowerCase()}%`)
            .input('upper', sql.VarChar, `%${input.input.name.toUpperCase()}%`)
            .input('pageSize', sql.Int, input.input.pageSize)
            .input('offset', sql.Int, (input.input.page - 1) * input.input.pageSize)
            .query(query(input.input.received, input.input.date));            

            if (Array.isArray(result.recordsets)) {
                console.log(result.recordsets[0]);
                const records: PurchaseOrder[] = result.recordsets[0];
                const totalCount = result.recordsets[1][0].totalCount;
                const totalPages = Math.ceil(totalCount / input.input.pageSize);

                for(let i = 0; i < records.length; i++){
                    const result = await (await pool).request()
                    .input('product', sql.VarChar, records[i].CVE_DOC)       
                    .query(`
                        SELECT
                        P.CANT,
                        P.COST,
                        I.DESCR
                        FROM PAR_COMPO03 P
                        INNER JOIN INVE03 I ON P.CVE_ART = I.CVE_ART
                        WHERE P.CVE_DOC = @product
                    `);

                    records[i].Products = result.recordset;
                    console.log(result.recordset);
                }

                console.log(totalCount);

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

