import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

const Marketplace = () => {
    const { profile } = useAuth()
    const [services, setServices] = useState([])
    const [combos, setCombos] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchItems()
    }, [])

    const fetchItems = async () => {
        const { data: sData } = await supabase.from('services').select('*, categories(name)').eq('is_active', true)
        const { data: cData } = await supabase.from('combos').select('*, combo_items(services(name))').eq('is_active', true)

        setServices(sData || [])
        setCombos(cData || [])
        setLoading(false)
    }

    const addToPlan = async (item, type) => {
        // Para simplificar, buscaremos el plan 'draft' activo del usuario
        const { data: plan } = await supabase
            .from('trip_plans')
            .select('id')
            .eq('buyer_id', profile.id)
            .eq('status', 'draft')
            .single()

        let planId = plan?.id

        if (!planId) {
            const { data: newPlan } = await supabase
                .from('trip_plans')
                .insert([{ buyer_id: profile.id, status: 'draft' }])
                .select()
                .single()
            planId = newPlan.id
        }

        const itemData = {
            plan_id: planId,
            seller_id: item.seller_id,
            quantity: 1,
            unit_price: type === 'service' ? item.price : item.discounted_price,
            [type === 'service' ? 'service_id' : 'combo_id']: item.id
        }

        const { error } = await supabase.from('plan_items').insert([itemData])
        if (error) alert(error.message)
        else alert('¡Agregado a tu plan de viaje!')
    }

    return (
        <div className="marketplace-page">
            <h1>Marketplace Tuwaaa</h1>

            {loading ? <p>Explorando la isla...</p> : (
                <>
                    <section>
                        <h2>Combos Especiales</h2>
                        <div className="items-grid">
                            {combos.map(combo => (
                                <div key={combo.id} className="item-card marketplace-card">
                                    <span className="badge-combo">OFERTA</span>
                                    <h3>{combo.name}</h3>
                                    <p>{combo.description}</p>
                                    <div className="item-meta">
                                        <span className="price">${combo.discounted_price}</span>
                                        <button onClick={() => addToPlan(combo, 'combo')} className="btn-add">Añadir al Plan</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section>
                        <h2>Servicios Individuales</h2>
                        <div className="items-grid">
                            {services.map(service => (
                                <div key={service.id} className="item-card marketplace-card">
                                    <span className="badge">{service.categories?.name}</span>
                                    <h3>{service.name}</h3>
                                    <p>{service.description}</p>
                                    <div className="item-meta">
                                        <span className="price">${service.price}</span>
                                        <button onClick={() => addToPlan(service, 'service')} className="btn-add">Añadir al Plan</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </>
            )}
        </div>
    )
}

export default Marketplace
