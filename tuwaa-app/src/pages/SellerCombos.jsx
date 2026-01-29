import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

const SellerCombos = () => {
    const { profile } = useAuth()
    const [combos, setCombos] = useState([])
    const [services, setServices] = useState([])
    const [showForm, setShowForm] = useState(false)
    const [loading, setLoading] = useState(true)

    // Form State
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [price, setPrice] = useState('')
    const [selectedServices, setSelectedServices] = useState([])

    useEffect(() => {
        fetchCombos()
        fetchServices()
    }, [])

    const fetchCombos = async () => {
        const { data, error } = await supabase
            .from('combos')
            .select('*, combo_items(service_id, services(name))')
            .eq('seller_id', profile.id)

        if (error) console.error(error)
        else setCombos(data)
        setLoading(false)
    }

    const fetchServices = async () => {
        const { data, error } = await supabase
            .from('services')
            .select('*')
            .eq('seller_id', profile.id)
        if (error) console.error(error)
        else setServices(data)
    }

    const toggleService = (id) => {
        if (selectedServices.includes(id)) {
            setSelectedServices(selectedServices.filter(s => s !== id))
        } else {
            setSelectedServices([...selectedServices, id])
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (selectedServices.length === 0) return alert('Selecciona al menos un servicio')

        const { data: combo, error: comboError } = await supabase
            .from('combos')
            .insert([{
                name,
                description,
                discounted_price: parseFloat(price),
                seller_id: profile.id
            }])
            .select()
            .single()

        if (comboError) return alert(comboError.message)

        const items = selectedServices.map(sid => ({
            combo_id: combo.id,
            service_id: sid
        }))

        const { error: itemsError } = await supabase.from('combo_items').insert(items)

        if (itemsError) alert(itemsError.message)
        else {
            setShowForm(false)
            setName('')
            setDescription('')
            setPrice('')
            setSelectedServices([])
            fetchCombos()
        }
    }

    return (
        <div className="combos-page">
            <div className="page-header">
                <h1>Mis Combos</h1>
                <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancelar' : 'Crear Combo'}
                </button>
            </div>

            {showForm && (
                <form className="admin-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Nombre del Combo</label>
                        <input value={name} onChange={e => setName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Descripción</label>
                        <textarea value={description} onChange={e => setDescription(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Precio con Descuento</label>
                        <input type="number" value={price} onChange={e => setPrice(e.target.value)} required />
                    </div>

                    <div className="form-group">
                        <label>Seleccionar Servicios Incluidos</label>
                        <div className="checkbox-list">
                            {services.map(s => (
                                <label key={s.id} className="checkbox-item">
                                    <input
                                        type="checkbox"
                                        checked={selectedServices.includes(s.id)}
                                        onChange={() => toggleService(s.id)}
                                    />
                                    {s.name} (${s.price})
                                </label>
                            ))}
                        </div>
                    </div>

                    <button type="submit" className="btn-primary">Guardar Combo</button>
                </form>
            )}

            {loading ? <p>Cargando...</p> : (
                <div className="items-grid">
                    {combos.map(combo => (
                        <div key={combo.id} className="item-card">
                            <h3>{combo.name}</h3>
                            <p>{combo.description}</p>
                            <div className="combo-items-list">
                                <strong>Incluye:</strong>
                                <ul>
                                    {combo.combo_items.map(item => (
                                        <li key={item.service_id}>{item.services?.name}</li>
                                    ))}
                                </ul>
                            </div>
                            <div className="item-meta">
                                <span className="price">${combo.discounted_price}</span>
                                <span className="badge-combo">Combo</span>
                            </div>
                        </div>
                    ))}
                    {combos.length === 0 && <p className="empty-msg">No has creado combos aún.</p>}
                </div>
            )}
        </div>
    )
}

export default SellerCombos
