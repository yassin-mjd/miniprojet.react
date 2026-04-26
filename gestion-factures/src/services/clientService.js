import { jsonServerClient } from "../config/api";

const handleAxiosError = (error) => {
  if (error.response) {
    return error.response.data?.message || String(error.response.data) || error.message;
  }
  return error.message;
};

const normalizeClient = (raw) => {
  if (!raw) return null;
  return { ...raw, id: String(raw.id) };
};

// Add new client
export const addClient = async (userId, clientData) => {
  try {
    const payload = {
      userId,
      nom: clientData.nom,
      email: clientData.email,
      tel: clientData.tel,
      adresse: clientData.adresse,
      createdAt: new Date().toISOString(),
    };
    const response = await jsonServerClient.post("/clients", payload);
    return { success: true, clientId: String(response.data.id) };
  } catch (error) {
    return { success: false, error: handleAxiosError(error) };
  }
};

// Get all clients for a user
export const getClients = async (userId) => {
  try {
    const response = await jsonServerClient.get("/clients");
    const list = Array.isArray(response.data) ? response.data : [];
    const mine = list
      .map(normalizeClient)
      .filter((c) => c && c.userId === userId);
    return { success: true, clients: mine };
  } catch (error) {
    return { success: false, error: handleAxiosError(error) };
  }
};

// Get single client
export const getClient = async (userId, clientId) => {
  try {
    const response = await jsonServerClient.get(`/clients/${clientId}`);
    const data = response.data;
    if (!data || data.userId !== userId) {
      return { success: false, error: "Client not found" };
    }
    return { success: true, client: normalizeClient(data) };
  } catch (error) {
    if (error.response?.status === 404) {
      return { success: false, error: "Client not found" };
    }
    return { success: false, error: handleAxiosError(error) };
  }
};

// Update client
export const updateClient = async (userId, clientId, clientData) => {
  try {
    const existing = await getClient(userId, clientId);
    if (!existing.success) {
      return { success: false, error: existing.error || "Client introuvable" };
    }
    const merged = {
      ...existing.client,
      ...clientData,
      userId,
      id: existing.client.id,
    };
    await jsonServerClient.put(`/clients/${clientId}`, merged);
    return { success: true };
  } catch (error) {
    return { success: false, error: handleAxiosError(error) };
  }
};

// Delete client
export const deleteClient = async (userId, clientId) => {
  try {
    const existing = await getClient(userId, clientId);
    if (!existing.success) {
      return { success: false, error: existing.error || "Client introuvable" };
    }
    await jsonServerClient.delete(`/clients/${clientId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: handleAxiosError(error) };
  }
};

// Tous les clients (tous les utilisateurs) — dashboard admin
export const getAllClients = async () => {
  try {
    const response = await jsonServerClient.get("/clients");
    const list = Array.isArray(response.data) ? response.data : [];
    return { success: true, clients: list.map(normalizeClient).filter(Boolean) };
  } catch (error) {
    return { success: false, error: handleAxiosError(error) };
  }
};
