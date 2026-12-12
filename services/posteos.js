import { apiRequest } from './api';
import { normalizePosteo, normalizeId } from './normalize';


export async function getPosteos() {
    const data = await apiRequest('/api/posteos');
    const lista = Array.isArray(data) ? data : [];
    return lista.map(normalizePosteo);
}


export async function getMisPosteos() {
    const data = await apiRequest('/api/posteos/mis-posteos');
    const lista = Array.isArray(data) ? data : [];
    return lista.map(normalizePosteo);
}


export async function getPosteoById(id) {
    const data = await apiRequest(`/api/posteos/${id}`);
    return normalizePosteo(data);
}


export async function crearPosteo({ titulo, texto, imagen, animal_id }) {
    const payload = {
        titulo: String(titulo || '').trim(),
        texto: String(texto || '').trim(),
        imagen: String(imagen || '').trim(),
        animal_id: normalizeId(animal_id),
    };

    const data = await apiRequest('/api/posteos', {
        method: 'POST',
        body: JSON.stringify(payload),
    });

    return {
        ...data,
        posteoId: normalizeId(data.posteoId || data.insertedId),
    };
}


export async function actualizarPosteo(id, partial) {
    return apiRequest(`/api/posteos/${id}`, {
        method: 'PUT',
        body: JSON.stringify(partial),
    });
}


export async function eliminarPosteo(id) {
    return apiRequest(`/api/posteos/${id}`, {
        method: 'DELETE',
    });
}
