import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const Dashboard = () => {
    const { user, signOut } = useAuth()
    const navigate = useNavigate()

    const handleSignOut = async () => {
        await signOut()
        navigate('/login')
    }

    return (
        <div className="dashboard-container">
            <h1>Welcome to Tuwaaa Dashboard</h1>
            <p>Hello, <strong>{user.user_metadata?.full_name || 'User'}</strong>!</p>
            <p>Logged in as: <strong>{user.email}</strong></p>

            <div className="dashboard-content">
                <div className="card">
                    <h3>My Plans</h3>
                    <p>View your upcoming trip plans.</p>
                </div>
                <div className="card">
                    <h3>Profile</h3>
                    <p>Manage your account settings.</p>
                </div>
            </div>

            <button onClick={handleSignOut} className="logout-btn">
                Sign Out
            </button>
        </div>
    )
}

export default Dashboard
