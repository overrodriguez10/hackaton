// Seller Dashboard Logic (SPA)

let sellerUser = null;

// This function is called by window.enterApp in index.html when role is seller
async function loadSellerServices() {
    sellerUser = await getCurrentUser();
    if (!sellerUser) return;

    const listContainer = document.getElementById('services-list');
    if (!listContainer) return;

    // Fetch from Supabase
    const { data, error } = await sb
        .from('services')
        .select('*')
        .eq('seller_id', sellerUser.id)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error loading services:', error);
        listContainer.innerHTML = '<p class="text-rose-500">Error al cargar servicios.</p>';
        return;
    }

    if (data.length === 0) {
        listContainer.innerHTML = '<div class="col-span-full text-center text-slate-400 italic">No tienes servicios publicados.</div>';
        return;
    }

    listContainer.innerHTML = '';
    data.forEach(service => {
        // Robust check for image_urls
        let imgUrl = 'https://via.placeholder.com/150';
        if (service.image_urls) {
            if (Array.isArray(service.image_urls) && service.image_urls.length > 0) {
                imgUrl = service.image_urls[0];
            } else if (typeof service.image_urls === 'string') {
                imgUrl = service.image_urls; // fallback
            }
        }

        const card = document.createElement('div');
        card.className = 'group bg-white p-6 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all';
        card.innerHTML = `
            <div class="relative mb-4 overflow-hidden rounded-[2rem] h-48">
                <img src="${imgUrl}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" onerror="this.src='https://placehold.co/400?text=No+Image'">
                <button onclick="deleteService('${service.id}')" class="absolute top-4 right-4 bg-white/80 p-3 rounded-full text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-lg backdrop-blur-sm">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <h4 class="font-black text-xl mb-2 text-slate-900">${service.name}</h4>
            <div class="flex justify-between items-center">
                <p class="text-[10px] font-black uppercase tracking-widest text-slate-400">Precio</p>
                <p class="font-black text-lg text-blue-600">$${service.price.toLocaleString()}</p>
            </div>
        `;
        listContainer.appendChild(card);
    });
}

// Function exposed to HTML for form submit
async function handleCreateService(event) {
    event.preventDefault();
    if (!sellerUser) sellerUser = await getCurrentUser();

    const name = document.getElementById('serviceName').value;
    const price = document.getElementById('servicePrice').value;
    const desc = document.getElementById('serviceDesc').value;
    const fileInput = document.getElementById('serviceImageFile');

    let uploadedImageUrl = null;

    const btn = event.target.querySelector('button');
    const originalText = btn.innerText;
    btn.disabled = true;
    btn.innerText = 'Subiendo...';

    // 1. Upload File if present
    if (fileInput.files.length > 0) {
        const file = fileInput.files[0];
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
        const filePath = `${fileName}`;

        try {
            const { error } = await sb.storage
                .from('images-service')
                .upload(filePath, file);

            if (error) throw error;

            const { data: publicUrlData } = sb.storage
                .from('images-service')
                .getPublicUrl(filePath);

            uploadedImageUrl = publicUrlData.publicUrl;

        } catch (uploadError) {
            console.error('Error subiendo imagen:', uploadError);
            window.showToast('Error al subir imagen');
            btn.disabled = false;
            btn.innerText = originalText;
            return;
        }
    }

    btn.innerText = 'Guardando...';

    const images = uploadedImageUrl ? [uploadedImageUrl] : [];

    try {
        const { error } = await sb
            .from('services')
            .insert([{
                seller_id: sellerUser.id,
                name: name,
                description: desc,
                price: price,
                image_urls: images,
                is_active: true
            }]);

        if (error) throw error;

        // Success
        event.target.reset();
        document.getElementById('image-preview').classList.add('hidden');
        document.getElementById('seller-create-form').classList.add('hidden'); // Hide form
        window.showToast('Servicio publicado');
        await loadSellerServices();

    } catch (error) {
        console.error('Error:', error);
        window.showToast('Error: ' + error.message);
    } finally {
        btn.disabled = false;
        btn.innerText = originalText;
    }
}

async function deleteService(serviceId) {
    if (!confirm('¿Eliminar servicio?')) return;
    try {
        const { error } = await sb.from('services').delete().eq('id', serviceId);
        if (error) throw error;
        window.showToast('Servicio eliminado');
        loadSellerServices();
    } catch (error) {
        console.error(error);
        window.showToast('Error al eliminar');
    }
}

function previewFile() {
    const preview = document.getElementById('image-preview');
    const file = document.getElementById('serviceImageFile').files[0];
    const reader = new FileReader();

    reader.addEventListener("load", function () {
        preview.src = reader.result;
        preview.classList.remove('hidden');
    }, false);

    if (file) {
        reader.readAsDataURL(file);
    }
}
