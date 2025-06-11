import { z } from 'zod';
import { publicProcedure } from './../trpc';
import { prisma } from './../prisma';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { TRPCError } from '@trpc/server';
import * as jwt from 'jsonwebtoken';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

export const userProcedures = {
  findAllUsers: publicProcedure
  .query(async () => {
    const users = await prisma.users.findMany();

    return users;
  }),  

  insertUser: publicProcedure
  .input(
    z.object({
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

        try {
            const verifyExistingUser = await prisma.users.findFirst({
                where:{
                    email: input.email
                }
            });

            if(verifyExistingUser?.id && verifyExistingUser?.verified === true){
                throw new TRPCError ({
                    code: 'BAD_REQUEST',
                    message: "Este correo ya esta en uso."
                });
            }

            if(verifyExistingUser?.verified === false){
                const updateUser = await prisma.users.update({
                where:{
                    id: verifyExistingUser.id
                },
                data:{
                    activation_token: activationToken,
                    expires_at: expiredDate
                }
                });;

                if(!updateUser.id){
                    throw new TRPCError({
                        code: 'BAD_REQUEST',
                        message: 'Error al actualizar el usuario.'
                    });
                }

                console.log(activationUrl);

                return {
                    status: 'success',
                    title: 'Usuario existente',
                    message: 'Correo reenviado.',
                    accomplished: true
                };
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
            }
        }

        try {
            const checkEmail = await prisma.admin_emails.findFirst({
                where:{
                    email: input.email
                }
            });

            if(!checkEmail){
                const providerRol = await prisma.roles.findFirst({
                    where:{
                        rol: 'provider'
                    }
                });

                if(!providerRol){
                    throw new TRPCError({
                        code: 'INTERNAL_SERVER_ERROR',
                        message: 'Rol no encontrado.'
                    });
                }

                const provider = await prisma.providers.create({
                    data: {}
                });

                if(!provider){
                    throw new TRPCError({
                        code: 'INTERNAL_SERVER_ERROR',
                        message: 'Error al registrar proveedor'
                    });
                }

                const user = await prisma.users.create({
                    data: {
                        email: input.email,
                        password: await bcrypt.hash(input.password, 10),
                        activation_token: activationToken,
                        expires_at: expiredDate,
                        id_role: providerRol.id,
                        id_provider: provider.id
                    }
                });             
                
                if(!user){
                    throw new TRPCError({
                        code: 'BAD_REQUEST',
                        message: 'Usuario no encontrado.'
                    });
                }                
            }else{
                

                const user = await prisma.users.create({
                    data: {
                        email: input.email,
                        password: await bcrypt.hash(input.password, 10),
                        activation_token: activationToken,
                        expires_at: expiredDate,
                        id_role: checkEmail.id_role
                    }
                });

                if(!user){
                    throw new TRPCError({
                        code: 'BAD_REQUEST',
                        message: 'Usuario no encontrado.'
                    });
                }
            }            

            console.log(activationUrl);
        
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
            title: 'Registro exitoso',
            message: 'Te has registrado correctamente.',
            accomplished: true
        };        
    }
  ),

  reSendEmailVerification: publicProcedure
  .input(
    z.object({
        email: z.string()
    })
  )
  .mutation(
    async ({input}) => {

        try {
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

            if(!userUpdate.id){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Error al asignar el token de verificacion.'
                });
            }

            const url = 'http://localhost:4200/verifyAccount';

            const activationUrl = `${url}?activation_token=${encodeURIComponent(activationToken)}`;

            console.log(activationUrl);        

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

        return{
            status: 'Success',
            title: 'Correo reenviado',
            message: "Revisa tu correo.",
            accomplished: true
        };        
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
        try {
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
            status: "Success",
            title: "Token valido",
            message: "Token valido.",
            accomplished: true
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
        
        try {
            const user = await prisma.users.findUnique({
                where: { 
                    activation_token: input.token,
                }
            });
            
            if (!user) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Token invalido',
                    cause: 'user'
                });
            }

            if(user.expires_at == null){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Usuario inválido',
                    cause: 'expires null'
                });
            }

            if (user.expires_at < new Date()) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Token expirado',
                    cause: 'expires invalid'
                });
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

            if(!newUser.id){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Error en la validacion.',
                    cause: 'invalid user'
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
            title: 'Usuario verificado',
            message: 'Ahora puedes iniciar sesion.',
            accomplished: true
        };        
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
        let token;

        try {
            const user = await prisma.users.findFirst({
                where: {
                    email: input.email
                },
                select: {
                    id: true,
                    password: true,
                    roles: {
                        select:{
                            rol: true
                        }
                    },
                    providers: {
                        select: {
                            id_sae: true,
                            company: true,
                            verified: true
                        }
                    }
                }
            });

            if(!user){
                throw new TRPCError ({
                    code: 'BAD_REQUEST',
                    message: "Usuario  no encontrado."
                });
            }

            const checkOldSession = await prisma.sessionLog.findFirst({
                where:{
                    id_user: user.id
                }
            });

            if(checkOldSession || checkOldSession && !user.id){
                const deleteSession = await prisma.sessionLog.delete({
                    where: {
                        id: checkOldSession.id
                    }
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
            });

            if(!sessionLog.id){
               throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Error al inicializar la sesion'
                }); 
            }

            const sessionPayload : logSessionPayload = {
                sessionId: sessionLog.id
            };

            const secretKey = 'mysecretkey';

            const options: jwt.SignOptions = {
                expiresIn: '1h',
            };

            const generateToken = jwt.sign(sessionPayload, secretKey, options);

            const updateLog = await prisma.sessionLog.update({
                where:{
                    id: sessionLog.id
                },
                data:{
                    token: generateToken
                }
            });

            if(!updateLog.id){
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: "Error al registrar la sesion."
                });
            }

            token = generateToken;

            return {
                status: "success",
                message: "Sesion iniciada correctamente.",
                token: token,
                user: user,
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

  logoutUser: publicProcedure
  .input(
    z.object({
        email: z.string()
    })
  )
  .mutation(
    async ({input}) => {
        try {
            const user = await prisma.users.findFirst({
                where: {
                    email: input.email
                }
            });

            if(!user){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Usuario no encontrado.'
                });
            }

            const deleteSession = await prisma.sessionLog.deleteMany({
                where: {
                    id_user: user.id
                }
            });

            if(deleteSession.count > 0){
                return {
                    status: 'success',
                    message: 'Sesion terminada correctamente.',
                    accomplished: true
                };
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
            message: 'No se han encontrado sesiones.',
            accomplished: true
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
        try {
            const session = await prisma.sessionLog.findFirst({
                where:{
                    token: input.token
                }
            });            

            if(!session){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Token invalido.',
                    cause: 'no session'
                });
            }
            
            if(session.expires_at && session.expires_at < new Date(Date.now())){
            
                const deleteSession = await prisma.sessionLog.delete({
                    where:{
                        id: session.id
                    }
                });
            
                if(!deleteSession){
                    throw new TRPCError({
                        code: 'BAD_REQUEST',
                        message: 'Error al gestionar la sesion.',
                    });
                }

                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Token expirado.',
                    cause: 'invalid session'
                });
            }

            const userData = await prisma.users.findFirst({
                where:{
                    id: session.id_user
                },
                select:{
                    email: true,
                    roles: {
                        select: {
                            rol: true
                        }
                    },
                    providers: {
                        select:{
                            id: true,
                            company: true,
                            id_sae: true,
                            verified: true
                        } 
                    }
                }
            });

            if(!userData){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Usuario no encontrado.'
                });
            }

            return {
                status: 'success',
                message: 'Token valido.',
                user: userData,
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

  recoverPassword: publicProcedure
  .input(
    z.object({
        email: z.string()
    })
  )
  .mutation(
    async ({input}) => {

        try {
            const user = await prisma.users.findUnique({
                where: { 
                    email: input.email,
                    verified: true
                }
            });            

            if(!user || !user.id){
                console.log("aaaaaa");
                throw new TRPCError({
                    code: 'INTERNAL_SERVER_ERROR',
                    message: 'Usuario no encontrado.'
                });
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

            if(!updateUser.id){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Error al asignar token de recuperacion.'
                });
            }

            const url = 'http://localhost:4200/verifyToken';

            const activationUrl = `${url}?recovery_token=${encodeURIComponent(recoveryToken)}`;

            console.log(activationUrl);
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
            title: 'Correo reenviado',
            message: 'Revisa tu correo.',
            accomplished: true
        };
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

        try {
            const user = await prisma.users.findFirst({
                where:{
                    recovery_token: input.token
                }
            });

            if(!user){
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Usuario no encontrado.'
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
            title: 'Token valido',
            message: 'El token puede ser usado.',
            accomplished: true
        };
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

        try {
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
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: 'Error al cambiar contraseña.'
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
            title: 'Contraseña actualizada',
            message: 'Contraseña cambiada correctamente.',
            accomplished: true
        };
    }
  )

};

interface logSessionPayload {
  sessionId: number;
}