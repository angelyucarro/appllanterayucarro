import { createContext, useContext, useEffect, useState } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase, isMock } from '@/lib/supabase'
import { usePermissions } from '@/hooks/usePermissions'

type AuthContextType = {
    session: Session | null
    user: User | null
    loading: boolean
    signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
    session: null,
    user: null,
    loading: true,
    signOut: async () => { },
})

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [session, setSession] = useState<Session | null>(null)
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const { setCurrentUser } = usePermissions()

    useEffect(() => {
        if (isMock) {
            console.log('Running in mock mode (no Supabase creds). Setting default super_admin user.')

            // Mock super_admin user
            const mockUser = {
                id: 'mock-super-admin-id',
                aud: 'authenticated',
                role: 'authenticated',
                email: 'admin@llantera.com',
                phone: '',
                confirmation_sent_at: '',
                confirmed_at: '',
                last_sign_in_at: '',
                app_metadata: {
                    provider: 'email',
                    providers: ['email'],
                    role: 'super_admin' // Important: Set role here
                },
                user_metadata: {
                    full_name: 'Super Admin Mock',
                    role: 'super_admin'
                },
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            } as User

            setUser(mockUser)
            setCurrentUser(mockUser, 'super_admin')
            setLoading(false)
            return
        }

        // Check active session
        try {
            supabase.auth.getSession().then(({ data: { session } }) => {
                setSession(session)
                const user = session?.user ?? null
                setUser(user)
                const role = user?.user_metadata?.role as any || 'viewer'
                setCurrentUser(user, role)
                setLoading(false)
            }).catch((err) => {
                console.error('Auth Init Error:', err)
                setLoading(false)
            })

            // Listen for changes
            const {
                data: { subscription },
            } = supabase.auth.onAuthStateChange((_event, session) => {
                setSession(session)
                const user = session?.user ?? null
                setUser(user)
                const role = user?.user_metadata?.role as any || 'viewer'
                setCurrentUser(user, role)
                setLoading(false)
            })

            return () => subscription.unsubscribe()
        } catch (e) {
            console.error('Auth Setup Error:', e)
            setLoading(false)
        }
    }, [])

    const signOut = async () => {
        if (isMock) {
            setUser(null)
            setCurrentUser(null, null)
            return
        }
        await supabase.auth.signOut()
    }

    return (
        <AuthContext.Provider value={{ session, user, loading, signOut }}>
            {children}
        </AuthContext.Provider>
    )
}
