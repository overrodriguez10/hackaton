import { Link, useNavigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Layout = () => {
    const { profile, signOut } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        await signOut()
        navigate('/')
    }

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <Link to="/">Tuwaaa</Link>
                </div>

                <nav className="sidebar-nav">
                    <Link to="/dashboard">Dashboard</Link>

                    {profile?.role === 'seller' ? (
                        <>
                            <Link to="/services">Mis Servicios</Link>
                            <Link to="/combos">Mis Combos</Link>
                        </>
                    ) : (
                        <>
                            <Link to="/marketplace">Explorar</Link>
                            <Link to="/my-plans">Mis Viajes</Link>
                        </>
                    )}
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <p className="user-name">{profile?.full_name || 'Usuario'}</p>
                        <p className="user-role">{profile?.role === 'seller' ? 'Vendedor' : 'Comprador'}</p>
                    </div>
                    <button onClick={handleLogout} className="logout-link">Cerrar Sesión</button>
                </div>
            </aside>

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    )
}

export default Layout
