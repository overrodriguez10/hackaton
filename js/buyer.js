// Buyer Dashboard Logic (SPA)

let allServices = [];

async function loadBuyerServices() {
    const listContainer = document.getElementById('buyer-services-list');
    if (!listContainer) return;

    listContainer.innerHTML = '<p class="text-slate-500">Cargando ofertas...</p>';

    const { data, error } = await sb
        .from('services')
        .select(`
            *,
            profiles (full_name)
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching services:', error);
        listContainer.innerHTML = '<p class="text-rose-500">Error al cargar servicios.</p>';
        return;
    }

    allServices = data;
    renderBuyerServices(allServices);
}

function filterBuyerServices() {
    const term = document.getElementById('buyer-search-input').value.toLowerCase();

    if (!term) {
        renderBuyerServices(allServices);
        return;
    }

    const filtered = allServices.filter(s =>
        s.name.toLowerCase().includes(term) ||
        (s.description && s.description.toLowerCase().includes(term))
    );

    renderBuyerServices(filtered);
}

function renderBuyerServices(services) {
    const grid = document.getElementById('buyer-services-list');
    if (!grid) return;

    if (services.length === 0) {
        grid.innerHTML = '<p class="text-slate-500 italic col-span-full text-center py-10">No encontramos resultados para tu búsqueda.</p>';
        return;
    }

    grid.innerHTML = '';
    services.forEach(service => {
        let imgUrl = 'https://via.placeholder.com/400x300?text=Sin+Imagen';
        if (service.image_urls) {
            if (Array.isArray(service.image_urls) && service.image_urls.length > 0) {
                imgUrl = service.image_urls[0];
            } else if (typeof service.image_urls === 'string') {
                imgUrl = service.image_urls;
            }
        }

        const sellerName = service.profiles ? service.profiles.full_name : 'Vendedor Local';

        const card = document.createElement('div');
        card.className = 'bg-white p-8 rounded-[3rem] shadow-sm hover:shadow-xl transition-all';
        card.innerHTML = `
            <img src="${imgUrl}" class="w-full h-48 object-cover rounded-3xl mb-6 bg-slate-100" onerror="this.src='https://placehold.co/400?text=Sin+Imagen'">
            <h4 class="font-black text-2xl mb-2 text-slate-900">${service.name}</h4>
            <div class="flex items-center gap-2 mb-4">
                <span class="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                    ${sellerName}
                </span>
            </div>
            <p class="text-slate-500 mb-6 text-sm line-clamp-3">${service.description || 'Sin descripción.'}</p>
            <div class="flex items-center justify-between mt-auto">
                <span class="font-black text-xl text-slate-900">$${service.price.toLocaleString()}</span>
                <button onclick="addToCart('${service.id}')" class="px-6 py-3 bg-gradient-custom text-white rounded-full font-black text-[10px] uppercase tracking-widest shadow-lg btn-hover">
                    Reservar
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// --- RESERVATIONS LOGIC ---
let reservations = JSON.parse(localStorage.getItem('tuwaa_reservations') || '[]');
let currentModalService = null;

function openReservationModal(serviceId) {
    const service = allServices.find(s => s.id === serviceId);
    if (!service) return;

    currentModalService = service;

    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('modal-date');
    dateInput.min = today;
    dateInput.value = today;

    // Populate modal
    document.getElementById('modal-service-name').textContent = service.name;
    document.getElementById('modal-service-price').textContent = `$${Number(service.price).toLocaleString()} por unidad`;
    document.getElementById('modal-quantity').value = 1;
    updateModalSubtotal();

    // Show modal
    document.getElementById('reservation-modal').classList.remove('hidden');
}

function closeReservationModal() {
    document.getElementById('reservation-modal').classList.add('hidden');
    currentModalService = null;
}

function changeQuantity(delta) {
    const input = document.getElementById('modal-quantity');
    let val = parseInt(input.value) + delta;
    if (val < 1) val = 1;
    if (val > 10) val = 10;
    input.value = val;
    updateModalSubtotal();
}

function updateModalSubtotal() {
    if (!currentModalService) return;
    const qty = parseInt(document.getElementById('modal-quantity').value) || 1;
    const subtotal = qty * Number(currentModalService.price);
    document.getElementById('modal-subtotal').textContent = '$' + subtotal.toLocaleString();
}

function confirmModalReservation() {
    if (!currentModalService) return;

    const qty = parseInt(document.getElementById('modal-quantity').value) || 1;
    const selectedDate = document.getElementById('modal-date').value;

    if (!selectedDate) {
        window.showToast('Por favor selecciona una fecha');
        return;
    }

    // Format date for display
    const dateObj = new Date(selectedDate + 'T12:00:00');
    const formattedDate = dateObj.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

    const reservation = {
        id: Date.now().toString(),
        serviceId: currentModalService.id,
        serviceName: currentModalService.name,
        sellerName: currentModalService.profiles?.full_name || 'Vendedor Local',
        price: Number(currentModalService.price),
        quantity: qty,
        total: qty * Number(currentModalService.price),
        imageUrl: Array.isArray(currentModalService.image_urls) ? currentModalService.image_urls[0] : currentModalService.image_urls,
        status: 'Pendiente',
        date: formattedDate,
        rawDate: selectedDate
    };

    reservations.unshift(reservation);
    localStorage.setItem('tuwaa_reservations', JSON.stringify(reservations));

    updateReservationBadge();
    closeReservationModal();

    // Show success message
    window.showToast(`¡Reserva para ${formattedDate} confirmada! El vendedor te contactará.`);
}

function addToCart(serviceId) {
    openReservationModal(serviceId);
}

function updateReservationBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
        if (reservations.length > 0) {
            badge.textContent = reservations.length;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
}

function showReservasView() {
    document.getElementById('view-buyer').classList.add('hidden');
    document.getElementById('view-chatbot').classList.add('hidden');
    document.getElementById('view-reservas').classList.remove('hidden');
    renderReservations();
}

function renderReservations() {
    const container = document.getElementById('cart-items');
    const summary = document.getElementById('cart-summary');

    // Hide the summary/confirm button since these are already confirmed
    if (summary) summary.classList.add('hidden');

    if (reservations.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12">
                <div class="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <i class="fas fa-calendar-check text-slate-300 text-3xl"></i>
                </div>
                <h3 class="text-xl font-black text-slate-400 mb-2">Sin reservas aún</h3>
                <p class="text-slate-400 text-sm">Explora servicios y haz tu primera reserva</p>
            </div>
        `;
        return;
    }

    container.innerHTML = reservations.map(item => {
        const imgUrl = item.imageUrl || 'https://placehold.co/100?text=Servicio';
        const statusColor = item.status === 'Pendiente' ? 'bg-yellow-100 text-yellow-600' : 'bg-green-100 text-green-600';
        return `
            <div class="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
                <img src="${imgUrl}" class="w-20 h-20 rounded-xl object-cover" onerror="this.src='https://placehold.co/100?text=Servicio'">
                <div class="flex-1">
                    <h4 class="font-black text-slate-900">${item.serviceName}</h4>
                    <p class="text-slate-500 text-sm">${item.sellerName} • Cant: ${item.quantity}</p>
                    <p class="text-slate-400 text-xs mt-1">${item.date}</p>
                </div>
                <div class="text-right">
                    <span class="font-black text-lg text-slate-900">$${item.total.toLocaleString()}</span>
                    <span class="block text-[10px] font-bold uppercase px-2 py-1 rounded-full ${statusColor} mt-1">${item.status}</span>
                </div>
            </div>
        `;
    }).join('');
}

// --- CHATBOT LOGIC ---

function showChatbotView() {
    document.getElementById('view-buyer').classList.add('hidden');
    document.getElementById('view-chatbot').classList.remove('hidden');
}

function showBuyerView() {
    document.getElementById('view-chatbot').classList.add('hidden');
    document.getElementById('view-buyer').classList.remove('hidden');
}

function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const msg = input.value.trim();
    if (!msg) return;

    // Add User Message
    addChatMessage(msg, 'user');
    input.value = '';

    // Simulate thinking
    setTimeout(() => {
        const response = getBotResponse(msg.toLowerCase());
        addChatMessage(response, 'bot');
    }, 600);
}

function addChatMessage(text, sender) {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');
    const isBot = sender === 'bot';

    div.className = isBot ? "flex gap-3 chat-message" : "flex gap-3 flex-row-reverse chat-message";
    div.innerHTML = `
        <div class="w-10 h-10 ${isBot ? 'bg-gradient-custom' : 'bg-slate-200'} rounded-xl flex items-center justify-center text-white flex-shrink-0">
            <i class="fas ${isBot ? 'fa-robot' : 'fa-user'}"></i>
        </div>
        <div class="${isBot ? 'chat-bubble-bot' : 'chat-bubble-user'} px-6 py-4 rounded-3xl ${isBot ? 'rounded-tl-none' : 'rounded-tr-none'} max-w-lg">
            <p class="font-medium">${text}</p>
        </div>
    `;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

function getBotResponse(msg) {
    // Simple Keyword Matching
    if (msg.includes('playa') || msg.includes('arena') || msg.includes('mar')) {
        return `🏝️ <strong>Para playa te recomiendo:</strong><br>• <span class="text-blue-600 font-bold">Punta Arena:</span> Playas blancas y ambiente chill.<br>• <span class="text-blue-600 font-bold">Playa Linda:</span> Más tranquila y familiar.`;
    }
    if (msg.includes('cabaña') || msg.includes('hotel') || msg.includes('dormir') || msg.includes('hospedaje')) {
        return `🛏️ <strong>Mejores opciones de descanso:</strong><br>• Hotel Fenix Beach (Lujo)<br>• Cabañas Doña Juana (Económico)<br>¡Busca en la sección "Hospedaje"!`;
    }
    if (msg.includes('comida') || msg.includes('restaurante') || msg.includes('pescado') || msg.includes('almuerzo')) {
        return `🐟 <strong>¡Qué rico! Tienes que probar:</strong><br>• Pescado frito con arroz con coco.<br>• Arepa de huevo en la plaza.<br>Revisa la categoría <span class="text-green-600 font-bold">Gastronomía</span>.`;
    }
    if (msg.includes('lancha') || msg.includes('transporte') || msg.includes('llegar')) {
        return `🚤 <strong>Transporte:</strong><br>Las lanchas salen del Hospital de Bocagrande. El trayecto dura 10-15 mins.`;
    }
    if (msg.includes('tour') || msg.includes('paseo') || msg.includes('actividad')) {
        return `🌊 <strong>Tours populares:</strong><br>• Paseo en lancha por los manglares<br>• Snorkeling en arrecifes<br>• Tour histórico de Bocachica<br>Revisa la sección de <span class="text-blue-600 font-bold">Tours Marítimos</span>.`;
    }
    if (msg.includes('hola') || msg.includes('buenas') || msg.includes('hey')) {
        return "¡Hola! 👋 Estoy aquí para ayudarte a descubrir Tierra Bomba. ¿Qué te gustaría hacer?";
    }
    if (msg.includes('precio') || msg.includes('costo') || msg.includes('cuanto')) {
        return "💰 Los precios varían según el servicio. Puedes ver todos los precios en el catálogo de servicios. ¿Buscas algo específico?";
    }

    return "🤔 No estoy seguro de entender. Intenta con palabras clave como 'playa', 'comida', 'hotel', 'tour' o 'lancha'.";
}
