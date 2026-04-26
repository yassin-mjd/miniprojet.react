import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Container,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import {
  getArticles,
  addArticle,
  updateArticle,
  deleteArticle,
  getCategories,
} from "../services/jsonService";

const articleValidationSchema = Yup.object().shape({
  designation: Yup.string().required("La désignation est obligatoire"),
  prix_unitaire: Yup.number()
    .required("Le prix est obligatoire")
    .positive("Le prix doit être positif"),
  categorie_id: Yup.number().required("La catégorie est obligatoire"),
});

const ArticlesManager = () => {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState(null);

  // Load articles and categories
  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const articlesResult = await getArticles();
      const categoriesResult = await getCategories();

      if (articlesResult.success) {
        setArticles(articlesResult.articles);
      } else {
        setError("Erreur lors du chargement des articles");
      }

      if (categoriesResult.success) {
        setCategories(categoriesResult.categories);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddArticle = () => {
    setSelectedArticle(null);
    setOpenForm(true);
  };

  const handleEditArticle = (article) => {
    setSelectedArticle(article);
    setOpenForm(true);
  };

  const handleDeleteClick = (article) => {
    setArticleToDelete(article);
    setOpenDeleteDialog(true);
  };

  const handleSubmit = async (values, { resetForm }) => {
    try {
      let result;

      if (selectedArticle) {
        result = await updateArticle(selectedArticle.id, {
          designation: values.designation,
          prix_unitaire: parseFloat(values.prix_unitaire),
          categorie_id: parseInt(values.categorie_id),
        });
      } else {
        result = await addArticle({
          designation: values.designation,
          prix_unitaire: parseFloat(values.prix_unitaire),
          categorie_id: parseInt(values.categorie_id),
        });
      }

      if (result.success) {
        resetForm();
        setOpenForm(false);
        loadData();
      } else {
        setError(result.error || "Une erreur est survenue");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!articleToDelete) return;

    const result = await deleteArticle(articleToDelete.id);

    if (result.success) {
      loadData();
      setOpenDeleteDialog(false);
      setArticleToDelete(null);
    } else {
      setError(result.error || "Erreur lors de la suppression");
    }
  };

  const getCategoryName = (id) => {
    const category = categories.find((c) => c.id === id);
    return category ? category.nom : "N/A";
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box
        sx={{
          mb: 3,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h4" component="h1">
          Gestion des Articles
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleAddArticle}
        >
          Ajouter un article
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
          <CircularProgress />
        </Box>
      ) : articles.length === 0 ? (
        <Alert severity="info">Aucun article pour le moment</Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                <TableCell>Désignation</TableCell>
                <TableCell>Catégorie</TableCell>
                <TableCell align="right">Prix unitaire</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {articles.map((article) => (
                <TableRow key={article.id} hover>
                  <TableCell>{article.designation}</TableCell>
                  <TableCell>{getCategoryName(article.categorie_id)}</TableCell>
                  <TableCell align="right">
                    {parseFloat(article.prix_unitaire).toLocaleString("fr-FR", {
                      style: "currency",
                      currency: "XOF",
                    })}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => handleEditArticle(article)}
                      color="primary"
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDeleteClick(article)}
                      color="error"
                    >
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Form Dialog */}
      <Dialog open={openForm} onClose={() => setOpenForm(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {selectedArticle ? "Modifier l'article" : "Ajouter un article"}
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          <Formik
            initialValues={{
              designation: selectedArticle?.designation || "",
              prix_unitaire: selectedArticle?.prix_unitaire || "",
              categorie_id: selectedArticle?.categorie_id || "",
            }}
            validationSchema={articleValidationSchema}
            onSubmit={handleSubmit}
            enableReinitialize={true}
          >
            {({ errors, touched, values, setFieldValue }) => (
              <Form>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <Field
                    as={TextField}
                    name="designation"
                    label="Désignation"
                    fullWidth
                    error={touched.designation && Boolean(errors.designation)}
                    helperText={touched.designation && errors.designation}
                  />

                  <Field
                    as={TextField}
                    name="prix_unitaire"
                    label="Prix unitaire"
                    type="number"
                    fullWidth
                    error={
                      touched.prix_unitaire && Boolean(errors.prix_unitaire)
                    }
                    helperText={touched.prix_unitaire && errors.prix_unitaire}
                  />

                  <FormControl fullWidth>
                    <InputLabel>Catégorie</InputLabel>
                    <Select
                      name="categorie_id"
                      value={values.categorie_id}
                      onChange={(e) =>
                        setFieldValue("categorie_id", e.target.value)
                      }
                      label="Catégorie"
                    >
                      <MenuItem value="">Sélectionner une catégorie</MenuItem>
                      {categories.map((cat) => (
                        <MenuItem key={cat.id} value={cat.id}>
                          {cat.nom}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
              </Form>
            )}
          </Formik>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenForm(false)}>Annuler</Button>
          <Formik
            initialValues={{
              designation: selectedArticle?.designation || "",
              prix_unitaire: selectedArticle?.prix_unitaire || "",
              categorie_id: selectedArticle?.categorie_id || "",
            }}
            validationSchema={articleValidationSchema}
            onSubmit={handleSubmit}
            enableReinitialize={true}
          >
            {({ isValid, handleSubmit: formikSubmit }) => (
              <Button
                variant="contained"
                onClick={formikSubmit}
                disabled={!isValid}
              >
                Enregistrer
              </Button>
            )}
          </Formik>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>
          Êtes-vous sûr de vouloir supprimer l'article "
          {articleToDelete?.designation}" ?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Annuler</Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
          >
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ArticlesManager;
