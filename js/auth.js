// Auth Logic for SPA

// Global state variables (defined in index.html) are accessible here

document.addEventListener('DOMContentLoaded', async () => {
    // Check if user is already logged in
    const currentUser = await getCurrentUser();
    if (currentUser) {
        // Fetch profile and enter app
        const profile = await getUserProfile(currentUser.id);
        if (profile) {
            window.enterApp(profile);
        } else {
            // Edge case: user exists in auth but no profile (?)
            window.showToast("Error: Perfil no encontrado.");
            await sb.auth.signOut();
        }
    } else {
        // Stay on Landing Page
    }

    // Attach Form Listener
    const authForm = document.getElementById('auth-form');
    if (authForm) {
        authForm.addEventListener('submit', handleAuthSubmit);
    }
});

async function handleAuthSubmit(event) {
    event.preventDefault();
    window.showLoader(true);

    const email = document.getElementById('auth-email').value;
    const password = document.getElementById('auth-password').value;
    const errorMsg = document.getElementById('auth-error-msg');

    if (errorMsg) errorMsg.innerText = '';

    try {
        if (currentAuthMode === 'register') {
            const name = document.getElementById('auth-name').value;
            // Use selected role or fallback to buyer
            const roleInput = document.querySelector('input[name="auth-role"]:checked');
            const role = roleInput ? roleInput.value : (currentRole || 'buyer');

            const { data, error } = await sb.auth.signUp({
                email: email,
                password: password,
                options: {
                    data: {
                        full_name: name,
                        role: role
                    }
                }
            });

            if (error) throw error;

            window.showToast("Registro exitoso. Iniciando...");
            // Session usually established immediately
            const profile = await getUserProfile(data.user.id);
            // Wait a moment for trigger
            setTimeout(async () => {
                const updatedProfile = await getUserProfile(data.user.id);
                window.enterApp(updatedProfile || { full_name: name, role: role });
            }, 1000);

        } else {
            // Login
            const { data, error } = await sb.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) throw error;

            const profile = await getUserProfile(data.user.id);
            window.enterApp(profile);
        }

    } catch (error) {
        console.error('Auth Error:', error);
        if (errorMsg) errorMsg.innerText = error.message;
        window.showLoader(false);
    }
}

async function logoutUser() {
    await sb.auth.signOut();
    location.reload();
}
