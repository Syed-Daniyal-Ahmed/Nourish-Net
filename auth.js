// auth.js
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { dbConnect } from "./lib/db"
import { User } from "./models/User"

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "Credentials",
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        // 1. Connect to MongoDB
        await dbConnect()

        // 2. Find the user
        const user = await User.findOne({ email: credentials.email })
        if (!user) {
          return null
        }

        // 3. Plaintext password check (For Testing Only)
        const isPasswordValid = credentials.password === user.password

        if (!isPasswordValid) {
          return null
        }

        // 4. Return user object for the session
        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
      }
      return token
    },
    async session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub
        session.user.role = token.role
      }
      return session
    },
  },
})