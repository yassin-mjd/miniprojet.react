import { jsonServerClient } from "../config/api";

// ===== ARTICLES =====

// Get all articles
export const getArticles = async () => {
  try {
    const response = await jsonServerClient.get("/articles");
    return { success: true, articles: response.data };
  } catch (error) {
    console.error("Error fetching articles:", error);
    return { success: false, error: error.message };
  }
};

// Get single article
export const getArticle = async (id) => {
  try {
    const response = await jsonServerClient.get(`/articles/${id}`);
    return { success: true, article: response.data };
  } catch (error) {
    console.error("Error fetching article:", error);
    return { success: false, error: error.message };
  }
};

// Add article
export const addArticle = async (articleData) => {
  try {
    const response = await jsonServerClient.post("/articles", {
      designation: articleData.designation,
      prix_unitaire: articleData.prix_unitaire,
      categorie_id: articleData.categorie_id,
      ...articleData,
    });
    return { success: true, article: response.data };
  } catch (error) {
    console.error("Error adding article:", error);
    return { success: false, error: error.message };
  }
};

// Update article
export const updateArticle = async (id, articleData) => {
  try {
    const response = await jsonServerClient.put(`/articles/${id}`, articleData);
    return { success: true, article: response.data };
  } catch (error) {
    console.error("Error updating article:", error);
    return { success: false, error: error.message };
  }
};

// Delete article
export const deleteArticle = async (id) => {
  try {
    await jsonServerClient.delete(`/articles/${id}`);
    return { success: true };
  } catch (error) {
    console.error("Error deleting article:", error);
    return { success: false, error: error.message };
  }
};

// ===== CATEGORIES =====

// Get all categories
export const getCategories = async () => {
  try {
    const response = await jsonServerClient.get("/categories");
    return { success: true, categories: response.data };
  } catch (error) {
    console.error("Error fetching categories:", error);
    return { success: false, error: error.message };
  }
};

// Get single category
export const getCategory = async (id) => {
  try {
    const response = await jsonServerClient.get(`/categories/${id}`);
    return { success: true, category: response.data };
  } catch (error) {
    console.error("Error fetching category:", error);
    return { success: false, error: error.message };
  }
};

// Add category
export const addCategory = async (categoryData) => {
  try {
    const response = await jsonServerClient.post("/categories", {
      nom: categoryData.nom,
      ...categoryData,
    });
    return { success: true, category: response.data };
  } catch (error) {
    console.error("Error adding category:", error);
    return { success: false, error: error.message };
  }
};

// Update category
export const updateCategory = async (id, categoryData) => {
  try {
    const response = await jsonServerClient.put(`/categories/${id}`, categoryData);
    return { success: true, category: response.data };
  } catch (error) {
    console.error("Error updating category:", error);
    return { success: false, error: error.message };
  }
};

// Delete category
export const deleteCategory = async (id) => {
  try {
    await jsonServerClient.delete(`/categories/${id}`);
    return { success: true };
  } catch (error) {
    console.error("Error deleting category:", error);
    return { success: false, error: error.message };
  }
};
