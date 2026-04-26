import React, { useState, useEffect } from "react";
import {
  Container,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Box,
  Typography,
  CircularProgress,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import { JSON_SERVER_BASE_URL } from "../config/api";

const apiRoot = JSON_SERVER_BASE_URL;

function ArticleList() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [formData, setFormData] = useState({
    designation: "",
    prix_unitaire: "",
    categorie_id: "",
  });

  // Fetch articles
  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${apiRoot}/articles`);
      const data = await response.json();
      setArticles(data);
    } catch (error) {
      console.error("Erreur lors de la récupération des articles:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (article = null) => {
    if (article) {
      setEditingArticle(article);
      setFormData({
        designation: article.designation,
        prix_unitaire: article.prix_unitaire,
        categorie_id: article.categorie_id,
      });
    } else {
      setEditingArticle(null);
      setFormData({
        designation: "",
        prix_unitaire: "",
        categorie_id: "",
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingArticle(null);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveArticle = async () => {
    try {
      if (editingArticle) {
        // Update existing article
        await fetch(`${apiRoot}/articles/${editingArticle.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      } else {
        // Create new article
        await fetch(`${apiRoot}/articles`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
      }
      fetchArticles();
      handleCloseDialog();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
    }
  };

  const handleDeleteArticle = async (id) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cet article?")) {
      try {
        await fetch(`${apiRoot}/articles/${id}`, {
          method: "DELETE",
        });
        fetchArticles();
      } catch (error) {
        console.error("Erreur lors de la suppression:", error);
      }
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4" component="h1">
          Articles
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Ajouter un article
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Désignation</TableCell>
              <TableCell align="right">Prix Unitaire</TableCell>
              <TableCell>Catégorie ID</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {articles.length > 0 ? (
              articles.map((article) => (
                <TableRow key={article.id}>
                  <TableCell>{article.id}</TableCell>
                  <TableCell>{article.designation}</TableCell>
                  <TableCell align="right">{article.prix_unitaire} DA</TableCell>
                  <TableCell>{article.categorie_id}</TableCell>
                  <TableCell align="center">
                    <Button
                      size="small"
                      startIcon={<EditIcon />}
                      onClick={() => handleOpenDialog(article)}
                      sx={{ mr: 1 }}
                    >
                      Éditer
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      startIcon={<DeleteIcon />}
                      onClick={() => handleDeleteArticle(article.id)}
                    >
                      Supprimer
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                  Aucun article trouvé
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Dialog for add/edit article */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingArticle ? "Modifier l'article" : "Ajouter un article"}
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <TextField
            fullWidth
            label="Désignation"
            name="designation"
            value={formData.designation}
            onChange={handleFormChange}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Prix Unitaire"
            name="prix_unitaire"
            type="number"
            value={formData.prix_unitaire}
            onChange={handleFormChange}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Catégorie ID"
            name="categorie_id"
            type="number"
            value={formData.categorie_id}
            onChange={handleFormChange}
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Annuler</Button>
          <Button onClick={handleSaveArticle} variant="contained" color="primary">
            {editingArticle ? "Modifier" : "Ajouter"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}

export default ArticleList;
