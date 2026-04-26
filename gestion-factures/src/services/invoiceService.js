import { jsonServerClient } from "../config/api";

// Factures : persistance via JSON Server (même principe que les articles / clients).

const handleAxiosError = (error) => {
  if (error.response) {
    return error.response.data?.message || String(error.response.data) || error.message;
  }
  return error.message;
};

const normalizeInvoice = (raw) => {
  if (!raw) return null;
  return {
    ...raw,
    id: String(raw.id),
    client_id: raw.client_id != null ? String(raw.client_id) : raw.client_id,
  };
};

// Add new invoice
export const addInvoice = async (userId, invoiceData) => {
  try {
    const payload = {
      userId,
      numero: invoiceData.numero,
      date_creation: invoiceData.date_creation || new Date().toISOString(),
      client_id: String(invoiceData.client_id),
      articles: Array.isArray(invoiceData.articles) ? invoiceData.articles : [],
      total_ht: Number(invoiceData.total_ht) || 0,
      tva: Number(invoiceData.tva) || 0,
      total_ttc: Number(invoiceData.total_ttc) || 0,
      statut: invoiceData.statut || "en_attente",
      date_depot: invoiceData.date_depot ?? null,
      date_encaissement: invoiceData.date_encaissement ?? null,
      type_virement: invoiceData.type_virement ?? null,
      validated_by_admin: Boolean(invoiceData.validated_by_admin),
      remise: Number(invoiceData.remise) || 0,
      remise_pourcentage: Number(invoiceData.remise_pourcentage) || 0,
      notes: invoiceData.notes || "",
      createdAt: new Date().toISOString(),
    };

    const response = await jsonServerClient.post("/factures", payload);
    return { success: true, invoiceId: String(response.data.id) };
  } catch (error) {
    return { success: false, error: handleAxiosError(error) };
  }
};

// Get all invoices for a user
export const getInvoices = async (userId) => {
  try {
    const response = await jsonServerClient.get("/factures");
    const list = Array.isArray(response.data) ? response.data : [];
    const sorted = list
      .map(normalizeInvoice)
      .filter((inv) => inv && inv.userId === userId)
      .sort(
        (a, b) => new Date(b.date_creation) - new Date(a.date_creation)
      );
    return { success: true, invoices: sorted };
  } catch (error) {
    return { success: false, error: handleAxiosError(error) };
  }
};

// Get single invoice
export const getInvoice = async (userId, invoiceId) => {
  try {
    const response = await jsonServerClient.get(`/factures/${invoiceId}`);
    const data = response.data;
    if (!data || data.userId !== userId) {
      return { success: false, error: "Invoice not found" };
    }
    return { success: true, invoice: normalizeInvoice(data) };
  } catch (error) {
    if (error.response?.status === 404) {
      return { success: false, error: "Invoice not found" };
    }
    return { success: false, error: handleAxiosError(error) };
  }
};

// Update invoice
export const updateInvoice = async (userId, invoiceId, invoiceData) => {
  try {
    const existing = await getInvoice(userId, invoiceId);
    if (!existing.success) return existing;
    const merged = { ...existing.invoice, ...invoiceData, userId, id: existing.invoice.id };
    await jsonServerClient.put(`/factures/${invoiceId}`, merged);
    return { success: true };
  } catch (error) {
    return { success: false, error: handleAxiosError(error) };
  }
};

// Delete invoice
export const deleteInvoice = async (userId, invoiceId) => {
  try {
    const existing = await getInvoice(userId, invoiceId);
    if (!existing.success) {
      return { success: false, error: existing.error || "Facture introuvable" };
    }
    await jsonServerClient.delete(`/factures/${invoiceId}`);
    return { success: true };
  } catch (error) {
    return { success: false, error: handleAxiosError(error) };
  }
};

// Update invoice status
export const updateInvoiceStatus = async (
  userId,
  invoiceId,
  status,
  additionalData = {}
) => {
  try {
    const existing = await getInvoice(userId, invoiceId);
    if (!existing.success) {
      return { success: false, error: existing.error || "Facture introuvable" };
    }
    const updateData = { statut: status, ...additionalData };
    if (status === "payée" && !additionalData.date_encaissement) {
      updateData.date_encaissement = new Date().toISOString();
    }
    const merged = { ...existing.invoice, ...updateData, userId, id: existing.invoice.id };
    await jsonServerClient.put(`/factures/${invoiceId}`, merged);
    return { success: true };
  } catch (error) {
    return { success: false, error: handleAxiosError(error) };
  }
};

// Get all invoices for admin (all users)
export const getAllInvoices = async () => {
  try {
    const response = await jsonServerClient.get("/factures");
    const list = Array.isArray(response.data) ? response.data : [];
    return {
      success: true,
      invoices: list.map(normalizeInvoice).filter(Boolean),
    };
  } catch (error) {
    return { success: false, error: handleAxiosError(error) };
  }
};
