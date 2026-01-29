// Main App Logic

document.addEventListener('DOMContentLoaded', async () => {
    // Check if user is logged in to adjust navbar
    const user = await getCurrentUser();
    const authButtons = document.getElementById('auth-buttons');

    if (user) {
        // Fetch profile to know name/role
        const profile = await getUserProfile(user.id);

        let dashboardLink = 'dashboard_comprador.html';
        if (profile && profile.role === 'seller') {
            dashboardLink = 'dashboard_vendedor.html';
        }

        authButtons.innerHTML = `
            <a href="${dashboardLink}" class="btn btn-primary">Ir a mi Perfil</a>
            <button onclick="logoutUser()" class="btn btn-outline" style="margin-left: 0.5rem;">Salir</button>
        `;
    }
});
