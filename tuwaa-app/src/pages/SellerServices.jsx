import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

const SellerServices = () => {
    const { profile } = useAuth()
    const [services, setServices] = useState([])
    const [categories, setCategories] = useState([])
    const [showForm, setShowForm] = useState(false)
    const [loading, setLoading] = useState(true)

    // Form State
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [price, setPrice] = useState('')
    const [categoryId, setCategoryId] = useState('')

    useEffect(() => {
        fetchServices()
        fetchCategories()
    }, [])

    const fetchServices = async () => {
        const { data, error } = await supabase
            .from('services')
            .select('*, categories(name)')
            .eq('seller_id', profile.id)

        if (error) console.error(error)
        else setServices(data)
        setLoading(false)
    }

    const fetchCategories = async () => {
        const { data, error } = await supabase.from('categories').select('*')
        if (error) console.error(error)
        else setCategories(data)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const { error } = await supabase.from('services').insert([
            {
                name,
                description,
                price: parseFloat(price),
                category_id: categoryId || null,
                seller_id: profile.id
            }
        ])

        if (error) alert(error.message)
        else {
            setShowForm(false)
            setName('')
            setDescription('')
            setPrice('')
            fetchServices()
        }
    }

    return (
        <div className="services-page">
            <div className="page-header">
                <h1>Mis Servicios</h1>
                <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
                    {showForm ? 'Cancelar' : 'Agregar Servicio'}
                </button>
            </div>

            {showForm && (
                <form className="admin-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Nombre del Servicio</label>
                        <input value={name} onChange={e => setName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Descripción</label>
                        <textarea value={description} onChange={e => setDescription(e.target.value)} />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Precio</label>
                            <input type="number" value={price} onChange={e => setPrice(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label>Categoría</label>
                            <select value={categoryId} onChange={e => setCategoryId(e.target.value)}>
                                <option value="">Seleccionar...</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <button type="submit" className="btn-primary">Guardar Servicio</button>
                </form>
            )}

            {loading ? <p>Cargando...</p> : (
                <div className="items-grid">
                    {services.map(service => (
                        <div key={service.id} className="item-card">
                            <h3>{service.name}</h3>
                            <p>{service.description}</p>
                            <div className="item-meta">
                                <span className="price">${service.price}</span>
                                <span className="badge">{service.categories?.name || 'Sin Categoría'}</span>
                            </div>
                        </div>
                    ))}
                    {services.length === 0 && <p className="empty-msg">No has creado servicios aún.</p>}
                </div>
            )}
        </div>
    )
}

export default SellerServices
