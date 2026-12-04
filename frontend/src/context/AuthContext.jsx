import React, { createContext, useState, useContext, useEffect } from 'react';
import supabase from '../utils/SupabaseClient';

const AuthContext = createContext();

// Define the hook separately as a named function (better for Fast Refresh)
function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Define the provider component as a named function component
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState('public');
  const [loading, setLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = async () => {
      setLoading(true);
      try {
        // Get current session
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Error getting session:', error);
          return;
        }

        if (session) {
          setUser(session.user);

          // Fetch user role from user_roles table
          const { data: roleData, error: roleError } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', session.user.id)
            .maybeSingle();

          if (!roleError && roleData) {
            setRole(roleData.role);
          } else {
            if (roleError) console.error('Error fetching role:', roleError);
            setRole('public'); // Default to public role
          }
        }
      } catch (error) {
        console.error('Auth error:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Listen for auth changes.
    // IMPORTANT: this callback must NOT await other Supabase calls directly.
    // Doing so deadlocks supabase-js (login stays on "Processing..." forever),
    // so the role lookup is deferred with setTimeout.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session) {
          setUser(session.user);

          setTimeout(async () => {
            try {
              const { data: roleData } = await supabase
                .from('user_roles')
                .select('role')
                .eq('user_id', session.user.id)
                .maybeSingle();

              setRole(roleData?.role || 'public');
            } catch (err) {
              console.error('Error fetching role:', err);
              setRole('public');
            }
          }, 0);
        } else {
          setUser(null);
          setRole('public');
        }
      }
    );

    // Cleanup subscription
    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Login function
  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    // Fetch user role
    const { data: roleData, error: roleError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (!roleError && roleData) {
      setRole(roleData.role);
    } else {
      if (roleError) console.error('Error fetching role:', roleError);
      setRole('public'); // Default to public role
    }

    return { user: data.user, role: roleData?.role || 'public' };
  };

  // Logout function
  const logout = async () => {
    try {
      // First update state to prevent UI inconsistencies
      setUser(null);
      setRole('public');

      // Then sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Error during sign out:', error);
        throw error;
      }

      return true;
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  const value = {
    user,
    role,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
    isOfficial: role === 'official',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Export the hook and provider separately
export { useAuth, AuthProvider };