import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

const TripPlans = () => {
    const { profile } = useAuth()
    const [plans, setPlans] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchPlans()
    }, [])

    const fetchPlans = async () => {
        const { data, error } = await supabase
            .from('trip_plans')
            .select('*, plan_items(*, services(name), combos(name))')
            .eq('buyer_id', profile.id)
            .order('created_at', { ascending: false })

        if (error) console.error(error)
        else setPlans(data)
        setLoading(false)
    }

    return (
        <div className="plans-page">
            <h1>Mis Planes de Viaje</h1>

            {loading ? <p>Cargando viajes...</p> : (
                <div className="plans-list">
                    {plans.map(plan => (
                        <div key={plan.id} className="plan-card">
                            <div className="plan-header">
                                <h2>{plan.name}</h2>
                                <span className={`status-badge ${plan.status}`}>{plan.status}</span>
                            </div>

                            <div className="plan-items">
                                {plan.plan_items.map(item => (
                                    <div key={item.id} className="plan-item">
                                        <span>{item.services?.name || item.combos?.name}</span>
                                        <span>x{item.quantity}</span>
                                        <span>${item.unit_price * item.quantity}</span>
                                    </div>
                                ))}
                                {plan.plan_items.length === 0 && <p>Aún no has añadido nada a este plan.</p>}
                            </div>

                            <div className="plan-footer">
                                <div className="total">
                                    Total: <strong>${plan.plan_items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0)}</strong>
                                </div>
                                {plan.status === 'draft' && (
                                    <button className="btn-primary">Confirmar Reserva</button>
                                )}
                            </div>
                        </div>
                    ))}
                    {plans.length === 0 && <p className="empty-msg">No tienes planes creados. ¡Ve al marketplace!</p>}
                </div>
            )}
        </div>
    )
}

export default TripPlans
