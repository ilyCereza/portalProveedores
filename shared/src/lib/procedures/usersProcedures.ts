import { z } from 'zod';
import { publicProcedure } from './../trpc';
import { prisma } from './../prisma';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

export const userProcedures = {
  findAllUsers: publicProcedure
  .query(() => {
    prisma.users.findMany();
  }),  

  insertUser: publicProcedure
  .input(
    z.object({
        id_role: z.number(),
        email: z.string(),
        password: z.string(),
    })
  )
  .mutation(
    async ({ input }) => {

        const user = await prisma.users.create({
            data: {
                id_role: input.id_role,
                email: input.email,
                password: await bcrypt.hash(input.password, 10),
                activation_token: crypto.randomBytes(32).toString('hex'),
                expires_at: new Date(Date.now() + 1000 * 60 * 60 * 24)
            }
        })

        console.log(user);
    }
  ),

  verifyAccount: publicProcedure
  .input(
    z.object({
        token: z.string()
    })
  )
  .mutation(
    async ({input}) => {
        
        const user = await prisma.users.findFirst({
            where: { 
                activation_token: input.token
            }
        })

        if (!user || user.expires_at == null) {
            throw new Error('Token inválido');
        }else{
            if (user.expires_at < new Date()) {
                throw new Error('Token expirado');
            }
        }

        await prisma.users.update({
            where: {
                id: user.id
            },
            data: {
                verified: true
            }
        });

        console.log(user);
        
        return { message: 'Cuenta activada con exito'}
    }
  ),

  loginUser: publicProcedure
  .input(
    z.object({
        email: z.string(),
        password: z.string()
    })
  )
  .mutation(
    async ({ input }) => {
        const user = await prisma.users.findFirst({
            where: {
                email: input.email
            }
        });

        if(!user){
            throw new Error ("Usuario  no encontrado");
        }

        if(!await bcrypt.compare(input.password, user.password)){
            throw new Error ("Contraseña incorrecta");
        }

        return true;
    }
  )

};
