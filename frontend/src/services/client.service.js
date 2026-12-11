import api from './api.js';

export const getClientSectors = async()=>{
    const response = await api.get('/client/sectors');
    return response.data;
}

export const getClientSites = async()=>{
    const response = await api.get('/client/sites');
    return response.data
}
export const createClientSite = async(siteData)=>{
    const response = await api.post('/client/sites', siteData);
    return response.data
}
export const updateClientSite = async(siteId, updateData) =>{
    const response = await api.patch(
        `/client/sites/${siteId}`,
        updateData
    );
    return response.data
}
export const deleteClientSite = async(siteId)=>{
    const response = await api.delete(`/client/sites/${siteId}`);
    return response.data
}
