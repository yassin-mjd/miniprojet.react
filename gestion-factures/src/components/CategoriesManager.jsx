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
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} from "../services/jsonService";

const categoryValidationSchema = Yup.object().shape({
  nom: Yup.string().required("Le nom de la catégorie est obligatoire"),
});

const CategoriesManager = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  // Load categories
  const loadCategories = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getCategories();

      if (result.success) {
        setCategories(result.categories);
      } else {
        setError("Erreur lors du chargement des catégories");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleAddCategory = () => {
    setSelectedCategory(null);
    setOpenForm(true);
  };

  const handleEditCategory = (category) => {
    setSelectedCategory(category);
    setOpenForm(true);
  };

  const handleDeleteClick = (category) => {
    setCategoryToDelete(category);
    setOpenDeleteDialog(true);
  };

  const handleSubmit = async (values, { resetForm }) => {
    try {
      let result;

      if (selectedCategory) {
        result = await updateCategory(selectedCategory.id, {
          nom: values.nom,
        });
      } else {
        result = await addCategory({
          nom: values.nom,
        });
      }

      if (result.success) {
        resetForm();
        setOpenForm(false);
        loadCategories();
      } else {
        setError(result.error || "Une erreur est survenue");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;

    const result = await deleteCategory(categoryToDelete.id);

    if (result.success) {
      loadCategories();
      setOpenDeleteDialog(false);
      setCategoryToDelete(null);
    } else {
      setError(result.error || "Erreur lors de la suppression");
    }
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
          Gestion des Catégories
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleAddCategory}
        >
          Ajouter une catégorie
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
      ) : categories.length === 0 ? (
        <Alert severity="info">Aucune catégorie pour le moment</Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                <TableCell>Nom</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id} hover>
                  <TableCell>{category.nom}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => handleEditCategory(category)}
                      color="primary"
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDeleteClick(category)}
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
          {selectedCategory
            ? "Modifier la catégorie"
            : "Ajouter une catégorie"}
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          <Formik
            initialValues={{
              nom: selectedCategory?.nom || "",
            }}
            validationSchema={categoryValidationSchema}
            onSubmit={handleSubmit}
            enableReinitialize={true}
          >
            {({ errors, touched }) => (
              <Form>
                <Field
                  as={TextField}
                  name="nom"
                  label="Nom de la catégorie"
                  fullWidth
                  error={touched.nom && Boolean(errors.nom)}
                  helperText={touched.nom && errors.nom}
                />
              </Form>
            )}
          </Formik>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenForm(false)}>Annuler</Button>
          <Formik
            initialValues={{
              nom: selectedCategory?.nom || "",
            }}
            validationSchema={categoryValidationSchema}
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
          Êtes-vous sûr de vouloir supprimer la catégorie "
          {categoryToDelete?.nom}"?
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

export default CategoriesManager;
