import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Landing = () => {
    const { user } = useAuth()

    return (
        <div className="landing-page">
            <header className="landing-header">
                <nav className="landing-nav">
                    <div className="logo">Tuwaaa</div>
                    <div className="nav-links">
                        {user ? (
                            <Link to="/dashboard" className="btn-primary">Ir al Dashboard</Link>
                        ) : (
                            <>
                                <Link to="/login" className="btn-secondary">Iniciar Sesión</Link>
                                <Link to="/register" className="btn-primary">Registrarse</Link>
                            </>
                        )}
                    </div>
                </nav>
            </header>

            <main className="landing-hero">
                <div className="hero-content">
                    <h1>Tuwaaa: Vive Tierra Bomba</h1>
                    <p>
                        Descubre los mejores servicios turísticos en la isla de Tierra Bomba.
                        Planes, combos y experiencias únicas diseñadas para ti.
                    </p>
                    {!user && (
                        <div className="hero-cta">
                            <Link to="/register" className="btn-hero">Empieza tu aventura</Link>
                        </div>
                    )}
                </div>
            </main>

            <section className="landing-features">
                <div className="feature-card">
                    <h3>🏖️ Planes Exclusivos</h3>
                    <p>Encuentra los mejores planes para pasar un día inolvidable en la playa.</p>
                </div>
                <div className="feature-card">
                    <h3>🥥 Combos Especiales</h3>
                    <p>Ahorra con nuestros combos de comida y transporte.</p>
                </div>
                <div className="feature-card">
                    <h3>🚢 Transporte Fácil</h3>
                    <p>Reserva tu transporte desde Cartagena de forma rápida y segura.</p>
                </div>
            </section>

            <footer className="landing-footer">
                <p>&copy; 2026 Tuwaaa - Tierra Bomba, Cartagena</p>
            </footer>
        </div>
    )
}

export default Landing
