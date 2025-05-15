import { z } from 'zod';
import { publicProcedure } from './../trpc';
import { prisma } from './../prisma';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { Prisma, sessionLog } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import * as jwt from 'jsonwebtoken';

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
        password: z.string(),
        confirmPassword: z.string()
    })
  )
  .mutation(
    async ({ input }) => {
        const url = 'http://localhost:4200/verifyAccount';
        const expiredDate = new Date(Date.now() + 1000 * 60 * 60 * 24);
        const activationToken = await crypto.randomBytes(32).toString('hex');
        const activationUrl = `${url}?activation_token=${encodeURIComponent(activationToken)}`;

        if(input.password !== input.confirmPassword){
            throw new TRPCError ({
                code: 'BAD_REQUEST',
                message: "Las contraseñas no coinciden."
            });
        }

        if(input.password.length < 8){
            throw new TRPCError ({
                code: 'BAD_REQUEST',
                message: "La contraseña debe contener 8 caracteres."
            });
        }

        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if(!regex.test(input.email)){
            throw new TRPCError ({
                code: 'BAD_REQUEST',
                message: "Correo no valido."
            });
        }

        const verifyExistingUser = await prisma.users.findFirst({
            where:{
                email: input.email
            }
        });

        if(verifyExistingUser?.id && verifyExistingUser?.verified == true){
            throw new TRPCError ({
                code: 'BAD_REQUEST',
                message: "Este correo ya esta en uso."
            });
        }

        if(verifyExistingUser?.verified == false){
            const updateUser = await prisma.users.update({
                where:{
                    id: verifyExistingUser.id
                },
                data:{
                    activation_token: activationToken,
                    expires_at: expiredDate
                }
            });;

            console.log(activationUrl);

            return {
                status: "Success",
                title: "Usuario existente",
                message: "Correo reenviado."
            };
        }


        try {
            const user = await prisma.users.create({
            data: {
                id_role: input.id_role,
                email: input.email,
                password: await bcrypt.hash(input.password, 10),
                activation_token: activationToken,
                expires_at: expiredDate
            }
            });


            console.log(activationUrl);

        } catch (error) {
            
            if (error instanceof Prisma.PrismaClientKnownRequestError) {

                if (error.code === 'P2002') {

                    throw new TRPCError ({
                        code: 'BAD_REQUEST',
                        message: "Este correo ya esta en uso."
                    });
                }

            } else {
                throw new TRPCError ({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Algo a salido mal.'
                });
            }
            
        }
 
        return {
            status: "Success",
            title: "Registro exitoso",
            message: "Te has registrado correctamente."
        };
    }
  ),

  reSendEmailVerification: publicProcedure.input(
    z.object({
        email: z.string()
    })
  )
  .mutation(
    async ({input}) => {

        const user = await prisma.users.findFirst({
            where: {
                email: input.email,
                verified: false
            }
        });

        if(!user){
            throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Usuario no encontrado.',
                cause: 'user'
            });
        }

        if(user?.verified === true){
            throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Usuario actualmente verificado.',
                cause: 'user verified'
            });
        }

        const expiredDate = new Date(Date.now() + 1000 * 60 * 60 * 24);
        const activationToken = await crypto.randomBytes(32).toString('hex');

        const userUpdate = await prisma.users.update({
            where:{
                id: user.id
            },
            data:{
                activation_token: activationToken,
                expires_at: expiredDate
            }
        });

        const url = 'http://localhost:4200/verifyAccount';

        const activationUrl = `${url}?activation_token=${encodeURIComponent(activationToken)}`;

        console.log(activationUrl);

        return{
            status: "Success",
            message: "Correo reenviado correctamente."
        }
    }
  ),

  verifyExistingToken: publicProcedure
  .input(
    z.object({
        token: z.string()
    })
  )
  .mutation(
    async ({input}) => {
        const user = await prisma.users.findFirst({
            where:{
                activation_token: input.token,
                verified: false
            }
        });

        if(!user){
            throw new TRPCError({
                code:'BAD_REQUEST',
                message: 'Usuario no encontrado.'
            });
        }

        if(user.expires_at && user.expires_at < new Date()){
            throw new TRPCError({
                code:'BAD_REQUEST',
                message: 'El token ha expirado.'
            });
        }

        return {
            status: "Success",
            title: "Token valido",
            message: "Token valido."
        };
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
            throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Token invalido',
                cause: 'user'
            });
        }else{
            
            if(user.expires_at == null){
            
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Usuario inválido',
                    cause: 'expires null'
                });
            
            }else{

                if (user.expires_at < new Date()) {
                    throw new TRPCError({
                        code: 'BAD_REQUEST',
                        message: 'Token expirado',
                        cause: 'expires invalid'
                    });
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
            throw new TRPCError ({
                code: 'BAD_REQUEST',
                message: "Usuario  no encontrado."
            });
        }

        if(!await bcrypt.compare(input.password, user.password)){
            throw new TRPCError ({
                code: 'BAD_REQUEST',
                message: "Contraseña incorrecta"
            });
        }

        const sessionLog = await prisma.sessionLog.create({
            data:{
                id_user: user.id
            }
        })

        
        
        const sessionPayload : logSessionPayload = {
            sessionId: sessionLog.id
        };

        const secretKey = 'mysecretkey';

        const options: jwt.SignOptions = {
        expiresIn: '1h',
        };

        const token = jwt.sign(sessionPayload, secretKey, options);

        const updateLog = await prisma.sessionLog.update({
            where:{
                id: sessionLog.id
            },
            data:{
                token: token
            }
        });

        return {
            status: "success",
            message: "Sesion iniciada correctamente.",
            token: token
        };
    }
  ),

  verifyTokenSession: publicProcedure
  .input(
    z.object({
        token: z.string()
    })
  )
  .mutation(
    async ({input}) => {

        const session = await prisma.sessionLog.findFirst({
            where:{
                token: input.token
            }
        });

        if(!session){
            throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Token invalido',
                cause: 'no session'
            });
        }

        if(session.expires_at && session.expires_at < new Date(Date.now())){
            const deleteSession = await prisma.sessionLog.delete({
                where:{
                    id: session.id
                }
            });
            
            throw new TRPCError({
                code: 'BAD_REQUEST',
                message: 'Token expirado',
                cause: 'invalid session'
            });
        }

        return {
            status: 'success',
            message: 'Token valido.'
        };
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
        password: z.string(),
        confirmPassword: z.string()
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

        if(input.password !== input.confirmPassword){
            throw new TRPCError ({
                code: 'BAD_REQUEST',
                message: "Las contraseñas no coinciden."
            });
        }

        if(input.password.length < 8){
            throw new TRPCError ({
                code: 'BAD_REQUEST',
                message: "La contraseña debe contener 8 caracteres."
            });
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

interface logSessionPayload {
  sessionId: number;
}