import { z } from 'zod';
import { publicProcedure } from './../trpc';
import { prisma } from './../prisma';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';


export const userProcedures = {
  findAllUsers: publicProcedure
  .query(async () => {
    const users = await prisma.users.findMany();

    return users;
  }),  

  insertUser: publicProcedure
  .input(
    z.object({
        id_role: z.number(),
        email: z.string(),
        password: z.string()
    })
  )
  .mutation(
    async ({ input }) => {
        const expiredDate = new Date(Date.now() + 1000 * 60 * 60 * 24);
        const activationToken = await crypto.randomBytes(32).toString('hex');

        const user = await prisma.users.create({
            data: {
                id_role: input.id_role,
                email: input.email,
                password: await bcrypt.hash(input.password, 10),
                activation_token: activationToken,
                expires_at: expiredDate
            }
        });

        console.log(user);

        const url = 'http://localhost:4200/verifyAccount';

        const activationUrl = `${url}?activation_token=${encodeURIComponent(activationToken)}`;

        console.log(activationUrl);
 
        return true;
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
        
        const user = await prisma.users.findUnique({
            where: { 
                activation_token: input.token,
            }
        })

        console.log("Inicio -------");
        console.log(user);

        if (!user) {
            throw new Error('Token invalido');
        }else{
            
            if(user.expires_at == null){
            
                throw new Error('Usuario inválido');
            
            }else{

                if (user.expires_at < new Date()) {
                    throw new Error('Token expirado');
                }

            }
        }

        const newUser = await prisma.users.update({
            where: {
                id: user.id
            },
            data: {
                verified: true,
                activation_token: null,
                expires_at: null
            }
        });

        console.log("Usuario ---------------------");
        console.log(newUser);
        
        return true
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
  ),

  recoverPassword: publicProcedure
  .input(
    z.object({
        email: z.string()
    })
  )
  .mutation(
    async ({input}) => {
        console.log("a");
    
        const user = await prisma.users.findUnique({
            where: { 
                email: input.email,
                verified: true
            }
        })

        if(!user){
            throw new Error("Usuario no encontrado");
        }

        const expiredDate = new Date(Date.now() + 1000 * 60 * 60 * 24);
        const recoveryToken = await crypto.randomBytes(32).toString('hex');

        const updateUser = await prisma.users.update({
            where: {
                id: user.id
            },
            data: {
                expires_at: expiredDate,
                recovery_token: recoveryToken
            }
        });

        console.log(updateUser);

        const url = 'http://localhost:4200/verifyToken';

        const activationUrl = `${url}?recovery_token=${encodeURIComponent(recoveryToken)}`;

        console.log(activationUrl);

        return true;
    }
  ),


  verifyRecoveryToken: publicProcedure
  .input(
    z.object({
        token: z.string()
    })
  )
  .mutation(
    async ({input}) => {
        console.log(input);

        const user = await prisma.users.findFirst({
            where:{
                recovery_token: input.token
            }
        });

        if(!user){
            throw new Error("Usuario no encontrado");
        }

        return true;
    }
  ),


  changePassword: publicProcedure
  .input(
    z.object({
        token: z.string(),
        password: z.string()
    })
  )
  .mutation(
    async ({input}) => {

        const user = await prisma.users.findFirst({
            where:{
                recovery_token: input.token
            }
        });

        if(!user){
            throw new Error("Usuario no encontrado");
        }

        const updateUser = await prisma.users.update({
            where:{
                id: user.id
            },
            data:{
                recovery_token: null,
                expires_at: null,
                password: await bcrypt.hash(input.password, 10)
            }
        });

        if(!updateUser){
            throw new Error("Error al actualizar");
        }

        return true;
        
    }
  )

};
