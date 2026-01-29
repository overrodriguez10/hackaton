// Inicializar el cliente de Supabase
// Dependencia: https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js

const { createClient } = supabase;

const _supabaseUrl = window.TUWAA_CONFIG.supabaseUrl;
const _supabaseKey = window.TUWAA_CONFIG.supabaseKey;

const sb = createClient(_supabaseUrl, _supabaseKey);

console.log("Supabase Client Initialized");

// Funciones Helper Globales

/**
 * Verifica si hay un usuario logueado
 * @returns {Promise<User|null>}
 */
async function getCurrentUser() {
    const { data: { user } } = await sb.auth.getUser();
    return user;
}

/**
 * Obtiene el perfil del usuario (role, avatar, etc)
 * @param {string} userId 
 */
async function getUserProfile(userId) {
    const { data, error } = await sb
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) {
        console.error('Error fetching profile:', error);
        return null;
    }
    return data;
}

/**
 * Cerrar sesión
 */
async function logoutUser() {
    const { error } = await sb.auth.signOut();
    if (!error) {
        window.location.href = 'index.html';
    } else {
        alert('Error cerrando sesión');
    }
}
