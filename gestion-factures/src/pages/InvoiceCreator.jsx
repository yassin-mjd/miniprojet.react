import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  Container,
  Paper,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  Grid,
  Card,
  CircularProgress,
  Alert,
} from "@mui/material";
import { Add, Delete } from "@mui/icons-material";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { getClients } from "../services/clientService";
import { getArticles, getCategories } from "../services/jsonService";
import { addInvoice } from "../services/invoiceService";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const invoiceValidationSchema = Yup.object().shape({
  client_id: Yup.string().required("Le client est obligatoire"),
  numero: Yup.string().required("Le numéro de facture est obligatoire"),
  remise_pourcentage: Yup.number().min(0).max(100),
});

const InvoiceCreator = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [invoiceLines, setInvoiceLines] = useState([
    { id: 1, article_id: "", quantity: 1, prix_unitaire: 0, remise: 0 },
  ]);

  const toSafeNumber = (value, fallback = 0) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  // Load data
  const loadData = async () => {
    if (!currentUser) return;

    setLoading(true);
    setError("");

    try {
      const clientsResult = await getClients(currentUser.uid);
      const articlesResult = await getArticles();
      const categoriesResult = await getCategories();

      if (clientsResult.success) {
        setClients(clientsResult.clients);
      }
      if (articlesResult.success) {
        setArticles(articlesResult.articles);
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
  }, [currentUser]);

  // Add new line
  const addInvoiceLine = () => {
    const newId = Math.max(...invoiceLines.map((l) => l.id), 0) + 1;
    setInvoiceLines([
      ...invoiceLines,
      { id: newId, article_id: "", quantity: 1, prix_unitaire: 0, remise: 0 },
    ]);
  };

  // Remove line
  const removeLine = (id) => {
    if (invoiceLines.length > 1) {
      setInvoiceLines(invoiceLines.filter((line) => line.id !== id));
    }
  };

  // Update line
  const updateLine = (id, field, value) => {
    setInvoiceLines(
      invoiceLines.map((line) => {
        if (line.id === id) {
          let normalizedValue = value;
          if (field === "quantity") {
            normalizedValue = Math.max(1, Math.floor(toSafeNumber(value, 1)));
          }
          if (field === "remise") {
            normalizedValue = Math.max(0, toSafeNumber(value, 0));
          }

          const updatedLine = { ...line, [field]: normalizedValue };

          // If article changes, update prix_unitaire
          if (field === "article_id" && value) {
            const article = articles.find((a) => a.id === parseInt(value));
            if (article) {
              updatedLine.prix_unitaire = Math.max(
                0,
                toSafeNumber(article.prix_unitaire, 0)
              );
            }
          }

          return updatedLine;
        }
        return line;
      })
    );
  };

  // Calculate totals
  const calculateTotals = (remisePourcentage) => {
    let totalHT = 0;

    invoiceLines.forEach((line) => {
      const quantity = Math.max(1, Math.floor(toSafeNumber(line.quantity, 1)));
      const unitPrice = Math.max(0, toSafeNumber(line.prix_unitaire, 0));
      const lineDiscount = Math.max(0, toSafeNumber(line.remise, 0));
      const lineTotal = quantity * unitPrice - lineDiscount;
      totalHT += lineTotal;
    });

    // Apply global discount
    const remiseGlobale = (totalHT * remisePourcentage) / 100;
    const totalHTAfterRemise = totalHT - remiseGlobale;

    // Calculate TVA (20%)
    const tva = totalHTAfterRemise * 0.2;
    const totalTTC = totalHTAfterRemise + tva;

    return {
      totalHT,
      remiseGlobale,
      totalHTAfterRemise,
      tva,
      totalTTC,
    };
  };

  const handleSubmit = async (values) => {
    if (invoiceLines.length === 0) {
      setError("Veuillez ajouter au moins une ligne");
      return;
    }

    if (!currentUser) return;

    const invalidLine = invoiceLines.find(
      (line) =>
        !line.article_id ||
        !Number.isFinite(Number(line.article_id)) ||
        toSafeNumber(line.quantity, 0) <= 0 ||
        toSafeNumber(line.prix_unitaire, -1) < 0 ||
        toSafeNumber(line.remise, -1) < 0
    );
    if (invalidLine) {
      setError(
        "Chaque ligne doit avoir un article, une quantité valide et des montants valides."
      );
      return;
    }

    setLoading(true);
    setError("");

    try {
      const totals = calculateTotals(parseFloat(values.remise_pourcentage || 0));

      const invoiceData = {
        numero: values.numero,
        date_creation: new Date().toISOString(),
        client_id: values.client_id,
        articles: invoiceLines.map((line) => ({
          article_id: String(line.article_id),
          designation: articles.find((a) => a.id === parseInt(line.article_id))
            ?.designation,
          quantity: Math.max(1, Math.floor(toSafeNumber(line.quantity, 1))),
          prix_unitaire: Math.max(0, toSafeNumber(line.prix_unitaire, 0)),
          remise: Math.max(0, toSafeNumber(line.remise, 0)),
        })),
        total_ht: totals.totalHTAfterRemise,
        tva: totals.tva,
        total_ttc: totals.totalTTC,
        remise_pourcentage: parseFloat(values.remise_pourcentage || 0),
        remise: totals.remiseGlobale,
        statut: "en_attente",
        validated_by_admin: false,
      };

      const result = await addInvoice(currentUser.uid, invoiceData);

      if (result.success) {
        alert("Facture créée avec succès!");
        navigate("/factures");
      } else {
        setError(result.error || "Erreur lors de la création");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  const totals = calculateTotals(0);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 4 }}>
        Créer une nouvelle facture
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Formik
        initialValues={{
          numero: "",
          client_id: "",
          remise_pourcentage: "0",
        }}
        validationSchema={invoiceValidationSchema}
        onSubmit={handleSubmit}
      >
        {({ errors, touched, values, setFieldValue }) => (
          <Form>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Client</InputLabel>
                  <Select
                    name="client_id"
                    value={values.client_id}
                    onChange={(e) => setFieldValue("client_id", e.target.value)}
                    label="Client"
                  >
                    <MenuItem value="">Sélectionner un client</MenuItem>
                    {clients.map((client) => (
                      <MenuItem key={client.id} value={client.id}>
                        {client.nom}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Field
                  as={TextField}
                  name="numero"
                  label="Numéro de facture"
                  fullWidth
                  error={touched.numero && Boolean(errors.numero)}
                  helperText={touched.numero && errors.numero}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Field
                  as={TextField}
                  name="remise_pourcentage"
                  label="Remise (%)"
                  type="number"
                  fullWidth
                  error={
                    touched.remise_pourcentage &&
                    Boolean(errors.remise_pourcentage)
                  }
                  helperText={
                    touched.remise_pourcentage && errors.remise_pourcentage
                  }
                />
              </Grid>
            </Grid>

            {/* Invoice Lines */}
            <Paper sx={{ mb: 3 }}>
              <Box sx={{ overflowX: "auto" }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                      <TableCell>Article</TableCell>
                      <TableCell align="right">Qté</TableCell>
                      <TableCell align="right">Prix unitaire</TableCell>
                      <TableCell align="right">Remise ligne</TableCell>
                      <TableCell align="right">Total</TableCell>
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {invoiceLines.map((line, index) => {
                      const selectedArticle = articles.find(
                        (a) => a.id === parseInt(line.article_id)
                      );
                      const lineTotal =
                        line.quantity * line.prix_unitaire - line.remise;

                      return (
                        <TableRow key={line.id}>
                          <TableCell>
                            <FormControl fullWidth size="small">
                              <Select
                                value={line.article_id}
                                onChange={(e) =>
                                  updateLine(line.id, "article_id", e.target.value)
                                }
                              >
                                <MenuItem value="">Sélectionner</MenuItem>
                                {articles.map((article) => (
                                  <MenuItem
                                    key={article.id}
                                    value={article.id}
                                  >
                                    {article.designation}
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          </TableCell>
                          <TableCell align="right">
                            <TextField
                              type="number"
                              size="small"
                              value={line.quantity}
                              onChange={(e) =>
                                updateLine(
                                  line.id,
                                  "quantity",
                                  parseInt(e.target.value)
                                )
                              }
                              sx={{ width: 60 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            {line.prix_unitaire.toLocaleString("fr-FR")}
                          </TableCell>
                          <TableCell align="right">
                            <TextField
                              type="number"
                              size="small"
                              value={line.remise}
                              onChange={(e) =>
                                updateLine(
                                  line.id,
                                  "remise",
                                  parseFloat(e.target.value)
                                )
                              }
                              sx={{ width: 80 }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            {lineTotal.toLocaleString("fr-FR")}
                          </TableCell>
                          <TableCell align="center">
                            <IconButton
                              size="small"
                              onClick={() => removeLine(line.id)}
                              color="error"
                              disabled={invoiceLines.length === 1}
                            >
                              <Delete />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Box>

              <Box sx={{ p: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={addInvoiceLine}
                >
                  Ajouter une ligne
                </Button>
              </Box>
            </Paper>

            {/* Totals */}
            <Card sx={{ p: 2, mb: 3 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography>
                    Total HT: {totals.totalHT.toLocaleString("fr-FR")} XOF
                  </Typography>
                  <Typography>
                    Remise: {totals.remiseGlobale.toLocaleString("fr-FR")} XOF
                  </Typography>
                  <Typography>
                    Total HT après remise:{" "}
                    {totals.totalHTAfterRemise.toLocaleString("fr-FR")} XOF
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography>
                    TVA (20%): {totals.tva.toLocaleString("fr-FR")} XOF
                  </Typography>
                  <Typography variant="h6" sx={{ mt: 1 }}>
                    Total TTC: {totals.totalTTC.toLocaleString("fr-FR")} XOF
                  </Typography>
                </Grid>
              </Grid>
            </Card>

            <Box sx={{ display: "flex", gap: 2 }}>
              <Button
                variant="contained"
                type="submit"
                disabled={loading}
              >
                Créer la facture
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate("/factures")}
              >
                Annuler
              </Button>
            </Box>
          </Form>
        )}
      </Formik>
    </Container>
  );
};

export default InvoiceCreator;
