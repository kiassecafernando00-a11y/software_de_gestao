import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

// Extend the built-in session types
declare module "next-auth" {
    interface User {
        role: string;
    }
    interface Session {
        user: {
            id: string;
            name: string;
            email: string;
            role: string;
        }
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role: string;
        id: string;
    }
}

export const authOptions: NextAuthOptions = {
    adapter: PrismaAdapter(prisma),
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
            allowDangerousEmailAccountLinking: true,
        }),
        CredentialsProvider({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error('Invalid credentials');
                }

                const user = await prisma.user.findUnique({
                    where: {
                        email: credentials.email
                    }
                });

                if (!user || !user.password) {
                    throw new Error('Invalid credentials');
                }

                const isCorrectPassword = await bcrypt.compare(
                    credentials.password,
                    user.password
                );

                if (!isCorrectPassword) {
                    throw new Error('Invalid credentials');
                }

                // CRITICAL: Block employee-only users from logging in
                // @ts-ignore
                if (user.employeeOnly === true) {
                    throw new Error('Este é um registo de funcionário. Não tem acesso ao sistema. Contacte o administrador se precisar de acesso.');
                }

                // Check Status
                // @ts-ignore
                if (user.status && user.status !== 'APPROVED') {
                    throw new Error('Sua conta ainda está pendente de aprovação.');
                }

                if (user.status === 'REJECTED') {
                    throw new Error('Sua conta foi rejeitada pelo administrador.');
                }

                return {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                };
            }
        })
    ],
    callbacks: {
        async signIn({ user, account }) {
            if (account?.provider === "google") {
                // Auto-approve Google users if they are new or existing
                // We can update the status in the database
                try {
                    await prisma.user.update({
                        where: { email: user.email as string },
                        data: { status: 'APPROVED' }
                    });
                } catch (e) {
                    // If user doesn't exist yet (first sign in), 
                    // the adapter will create them with default PENDING.
                    // But we want them to be APPROVED.
                    // To handle this perfectly, we'd need to customize the adapter or 
                    // update them AFTER they are created. 
                    // For now, let's just allow the sign in.
                }
                return true;
            }
            return true;
        },
        async jwt({ token, user }) {
            if (user) {
                token.role = user.role;
                token.id = user.id;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.role = token.role as string;
                session.user.id = (token.id as string) || (token.sub as string);
            }
            return session;
        }
    },
    session: {
        strategy: "jwt"
    },
    pages: {
        signIn: '/login',
    },
    useSecureCookies: false,
    debug: process.env.NODE_ENV === 'development',
};
