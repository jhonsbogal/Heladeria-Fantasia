// src/context/AuthContext.jsx

import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient'; 
import { Navigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [role, setRole] = useState('publico');
    const [loading, setLoading] = useState(true);

const fetchUserRole = async (userId) => {
        if (!userId) {
            setRole('publico');
            return;
        }
        
        try {
            const { data, error } = await supabase
                .from('users') 
                .select('rol') 
                .eq('id', userId) 
                .single();

            if (error && error.code !== 'PGRST116') throw error; 

            setRole(data?.rol || 'cliente'); 
        } catch (error) {
            console.error('Error fetching user role:', error);
            setRole('publico');
        }
    };

    const register = async (email, password, nombre) => {
        const { data: authData, error: authError } = await supabase.auth.signUp({ email, password });
        
        if (authError) throw authError;

        if (authData.user) {
            const { error: userError } = await supabase
                .from('users')
                .insert([{ 
                    user_id: authData.user.id, 
                    email: email, 
                    nombre: nombre, 
                    rol: 'cliente' 
                }]);
            
            if (userError) throw userError;
        }

        return authData;
    };

    const login = async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        return data;
    };

    const logout = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        setUser(null);
        setRole('publico');
    };

useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            const currentUser = session?.user ?? null;
            setUser(currentUser);
            if (currentUser) {
                fetchUserRole(currentUser.id);
            }
            setLoading(false); 
        });

        const { data: authListener } = supabase.auth.onAuthStateChange(
            (event, session) => {
                const currentUser = session?.user ?? null;
                setUser(currentUser);
                if (currentUser) {
                    fetchUserRole(currentUser.id);
                } else {
                    setRole('publico');
                }
            }
        );

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, []);

    const value = {
        user,
        role,
        loading,
        login,
        logout,
        register,
        fetchUserRole
    };

    return (
        <AuthContext.Provider value={value}>
            {loading ? (
                <div style={{ padding: '20px', textAlign: 'center' }}>Cargando datos de usuario...</div>
            ) : (
                children
            )}
        </AuthContext.Provider>
    );
};

export const ProtectedRoute = ({ element: Element, allowedRoles, redirectTo = '/login' }) => {
    const { user, role, loading } = useAuth();
    
    if (loading) return <div>Cargando...</div>; 

    if (!user) {
        return <Navigate to={redirectTo} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to="/" replace />;
    }
    
    return <Element />;
};