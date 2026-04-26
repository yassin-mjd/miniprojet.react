import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  Button,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getInvoice, updateInvoiceStatus } from "../services/invoiceService";
import { getClients } from "../services/clientService";
import { Download, Edit, ArrowBack } from "@mui/icons-material";
import jsPDF from "jspdf";
import "jspdf-autotable";

const InvoiceDetails = () => {
  const { invoiceId } = useParams();
  const { currentUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openStatusDialog, setOpenStatusDialog] = useState(false);
  const [newStatus, setNewStatus] = useState("");

  // Load invoice
  const loadInvoice = async () => {
    if (!currentUser) return;

    setLoading(true);
    setError("");

    try {
      const result = await getInvoice(currentUser.uid, invoiceId);

      if (result.success) {
        setInvoice(result.invoice);
        setNewStatus(result.invoice.statut);

        // Load client
        const clientsResult = await getClients(currentUser.uid);
        if (clientsResult.success) {
          const foundClient = clientsResult.clients.find(
            (c) => c.id === result.invoice.client_id
          );
          setClient(foundClient);
        }
      } else {
        setError("Facture non trouvée");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoice();
  }, [currentUser, invoiceId]);

  // Generate PDF
  const generatePDF = () => {
    if (!invoice) return;

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();

      // Header
      doc.setFontSize(16);
      doc.text("FACTURE", pageWidth / 2, 15, { align: "center" });

      // Invoice details
      doc.setFontSize(10);
      doc.text(`Numéro: ${invoice.numero}`, 10, 30);
      doc.text(
        `Date: ${new Date(invoice.date_creation).toLocaleDateString()}`,
        10,
        37
      );

      // Client info
      doc.text("Client:", 10, 50);
      if (client) {
        doc.text(client.nom, 10, 57);
        doc.text(client.email, 10, 64);
        doc.text(client.tel, 10, 71);
        doc.text(`Adresse: ${client.adresse}`, 10, 78);
      }

      // Table
      const tableData = invoice.articles.map((article) => [
        article.designation,
        article.quantity,
        article.prix_unitaire.toFixed(2),
        article.remise.toFixed(2),
        (article.quantity * article.prix_unitaire - article.remise).toFixed(2),
      ]);

      doc.autoTable({
        head: [["Désignation", "Qté", "P.U.", "Remise", "Total"]],
        body: tableData,
        startY: 90,
      });

      // Totals
      const lastY = doc.autoTable.previous.finalY || 90;
      doc.setFontSize(11);
      doc.text(`Total HT: ${invoice.total_ht.toFixed(2)}`, 10, lastY + 10);
      doc.text(
        `Remise globale: ${invoice.remise.toFixed(2)}`,
        10,
        lastY + 17
      );
      doc.text(`TVA (20%): ${invoice.tva.toFixed(2)}`, 10, lastY + 24);
      doc.setFontSize(13);
      doc.text(
        `Total TTC: ${invoice.total_ttc.toFixed(2)}`,
        10,
        lastY + 32
      );
      doc.text(`Statut: ${invoice.statut}`, 10, lastY + 39);

      // Save PDF
      doc.save(`facture_${invoice.numero}.pdf`);
    } catch (err) {
      alert("Erreur lors de la génération du PDF: " + err.message);
    }
  };

  // Update status
  const handleUpdateStatus = async () => {
    if (!currentUser || newStatus === invoice.statut) {
      setOpenStatusDialog(false);
      return;
    }

    try {
      const result = await updateInvoiceStatus(currentUser.uid, invoiceId, newStatus);

      if (result.success) {
        setInvoice({ ...invoice, statut: newStatus });
        setOpenStatusDialog(false);
      } else {
        setError(result.error || "Erreur lors de la mise à jour");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  if (authLoading || loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !invoice) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">{error || "Facture non trouvée"}</Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowBack />}
          onClick={() => navigate("/factures")}
          sx={{ mt: 2 }}
        >
          Retour aux factures
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 3, display: "flex", gap: 2 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBack />}
          onClick={() => navigate("/factures")}
        >
          Retour
        </Button>
        <Button
          variant="contained"
          startIcon={<Download />}
          onClick={generatePDF}
        >
          Télécharger PDF
        </Button>
        <Button
          variant="outlined"
          startIcon={<Edit />}
          onClick={() => setOpenStatusDialog(true)}
        >
          Modifier le statut
        </Button>
      </Box>

      {/* Header */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="h6">Numéro</Typography>
            <Typography>{invoice.numero}</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="h6">Date</Typography>
            <Typography>
              {new Date(invoice.date_creation).toLocaleDateString()}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="h6">Client</Typography>
            <Typography>{client?.nom || "N/A"}</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="h6">Statut</Typography>
            <Chip
              label={invoice.statut}
              color={
                invoice.statut === "payée"
                  ? "success"
                  : invoice.statut === "en_attente"
                  ? "warning"
                  : "error"
              }
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Client Info */}
      {client && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Informations du Client
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="textSecondary">
                Nom
              </Typography>
              <Typography>{client.nom}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="textSecondary">
                Email
              </Typography>
              <Typography>{client.email}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="textSecondary">
                Téléphone
              </Typography>
              <Typography>{client.tel}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="body2" color="textSecondary">
                Adresse
              </Typography>
              <Typography>{client.adresse}</Typography>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Articles */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Articles
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                <TableCell>Désignation</TableCell>
                <TableCell align="right">Qté</TableCell>
                <TableCell align="right">Prix unitaire</TableCell>
                <TableCell align="right">Remise ligne</TableCell>
                <TableCell align="right">Total</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoice.articles.map((article, idx) => (
                <TableRow key={idx}>
                  <TableCell>{article.designation}</TableCell>
                  <TableCell align="right">{article.quantity}</TableCell>
                  <TableCell align="right">
                    {article.prix_unitaire.toLocaleString("fr-FR")} XOF
                  </TableCell>
                  <TableCell align="right">
                    {article.remise.toLocaleString("fr-FR")} XOF
                  </TableCell>
                  <TableCell align="right">
                    {(
                      article.quantity * article.prix_unitaire -
                      article.remise
                    ).toLocaleString("fr-FR")}{" "}
                    XOF
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Totals */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography>
              Total HT: {invoice.total_ht.toLocaleString("fr-FR")} XOF
            </Typography>
            <Typography>
              Remise globale: {invoice.remise.toLocaleString("fr-FR")} XOF
            </Typography>
            <Typography>TVA (20%): {invoice.tva.toLocaleString("fr-FR")} XOF</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="h6">
              Total TTC: {invoice.total_ttc.toLocaleString("fr-FR")} XOF
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Status Update Dialog */}
      <Dialog
        open={openStatusDialog}
        onClose={() => setOpenStatusDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Modifier le statut de la facture</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <FormControl fullWidth>
            <InputLabel>Nouveau statut</InputLabel>
            <Select
              value={newStatus}
              label="Nouveau statut"
              onChange={(e) => setNewStatus(e.target.value)}
            >
              <MenuItem value="en_attente">En Attente</MenuItem>
              <MenuItem value="payée">Payée</MenuItem>
              <MenuItem value="rejetée">Rejetée</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenStatusDialog(false)}>Annuler</Button>
          <Button
            onClick={handleUpdateStatus}
            variant="contained"
          >
            Mettre à jour
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default InvoiceDetails;
