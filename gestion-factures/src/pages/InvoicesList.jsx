import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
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
  Typography,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
} from "@mui/material";
import { Edit, Delete, Download, Visibility } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  getInvoices,
  deleteInvoice,
  updateInvoiceStatus,
} from "../services/invoiceService";
import { getClients } from "../services/clientService";
import jsPDF from "jspdf";
import "jspdf-autotable";

const InvoicesList = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState(null);
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  // Load invoices
  const loadInvoices = async () => {
    if (!currentUser) return;

    setLoading(true);
    setError("");

    try {
      const invoicesResult = await getInvoices(currentUser.uid);
      const clientsResult = await getClients(currentUser.uid);

      if (invoicesResult.success) {
        setInvoices(invoicesResult.invoices);
      } else {
        setError("Erreur lors du chargement des factures");
      }

      if (clientsResult.success) {
        setClients(clientsResult.clients);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, [currentUser]);

  // Filter invoices
  const filteredInvoices = filterStatus
    ? invoices.filter((inv) => inv.statut === filterStatus)
    : invoices;

  // Delete invoice
  const handleDeleteClick = (invoice) => {
    setInvoiceToDelete(invoice);
    setOpenDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!invoiceToDelete || !currentUser) return;

    const result = await deleteInvoice(currentUser.uid, invoiceToDelete.id);

    if (result.success) {
      setInvoices(invoices.filter((inv) => inv.id !== invoiceToDelete.id));
      setOpenDeleteDialog(false);
      setInvoiceToDelete(null);
    } else {
      setError(result.error || "Erreur lors de la suppression");
    }
  };

  // View details
  const handleViewDetails = (invoice) => {
    setSelectedInvoice(invoice);
    setNewStatus(invoice.statut);
    setOpenDetailsDialog(true);
  };

  // Update status
  const handleUpdateStatus = async () => {
    if (!selectedInvoice || !currentUser || newStatus === selectedInvoice.statut) {
      setOpenDetailsDialog(false);
      return;
    }

    const result = await updateInvoiceStatus(
      currentUser.uid,
      selectedInvoice.id,
      newStatus
    );

    if (result.success) {
      const updatedInvoices = invoices.map((inv) =>
        inv.id === selectedInvoice.id ? { ...inv, statut: newStatus } : inv
      );
      setInvoices(updatedInvoices);
      setOpenDetailsDialog(false);
      setSelectedInvoice(null);
    } else {
      setError(result.error || "Erreur lors de la mise à jour");
    }
  };

  // Generate PDF
  const generatePDF = (invoice) => {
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
      const client = clients.find((c) => c.id === invoice.client_id);
      doc.text("Client:", 10, 50);
      if (client) {
        doc.text(client.nom, 10, 57);
        doc.text(client.email, 10, 64);
        doc.text(client.tel, 10, 71);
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
        startY: 85,
      });

      // Totals
      const lastY = doc.autoTable.previous.finalY || 85;
      doc.setFontSize(11);
      doc.text(`Total HT: ${invoice.total_ht.toFixed(2)}`, 10, lastY + 10);
      doc.text(`TVA (20%): ${invoice.tva.toFixed(2)}`, 10, lastY + 17);
      doc.setFontSize(13);
      doc.text(`Total TTC: ${invoice.total_ttc.toFixed(2)}`, 10, lastY + 25);
      doc.text(`Statut: ${invoice.statut}`, 10, lastY + 32);

      // Save PDF
      doc.save(`facture_${invoice.numero}.pdf`);
    } catch (err) {
      alert("Erreur lors de la génération du PDF: " + err.message);
    }
  };

  if (authLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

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
          Gestion des Factures
        </Typography>
        <Button
          variant="contained"
          onClick={() => navigate("/factures/nouveau")}
        >
          Nouvelle Facture
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Box sx={{ mb: 3 }}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Filtrer par statut</InputLabel>
          <Select
            value={filterStatus}
            label="Filtrer par statut"
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <MenuItem value="">Tous</MenuItem>
            <MenuItem value="en_attente">En Attente</MenuItem>
            <MenuItem value="payée">Payée</MenuItem>
            <MenuItem value="rejetée">Rejetée</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
          <CircularProgress />
        </Box>
      ) : filteredInvoices.length === 0 ? (
        <Alert severity="info">Aucune facture trouvée</Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                <TableCell>Numéro</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Client</TableCell>
                <TableCell align="right">Montant TTC</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredInvoices.map((invoice) => {
                const client = clients.find((c) => c.id === invoice.client_id);
                return (
                  <TableRow key={invoice.id} hover>
                    <TableCell>{invoice.numero}</TableCell>
                    <TableCell>
                      {new Date(invoice.date_creation).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{client?.nom || "N/A"}</TableCell>
                    <TableCell align="right">
                      {invoice.total_ttc.toLocaleString("fr-FR")} XOF
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={invoice.statut}
                        color={
                          invoice.statut === "payée"
                            ? "success"
                            : invoice.statut === "en_attente"
                            ? "warning"
                            : "error"
                        }
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => handleViewDetails(invoice)}
                        title="Voir détails"
                      >
                        <Visibility />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => generatePDF(invoice)}
                        title="Télécharger PDF"
                      >
                        <Download />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteClick(invoice)}
                        color="error"
                        title="Supprimer"
                      >
                        <Delete />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Details Dialog */}
      {selectedInvoice && (
        <Dialog
          open={openDetailsDialog}
          onClose={() => setOpenDetailsDialog(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>Détails de la Facture {selectedInvoice.numero}</DialogTitle>
          <DialogContent sx={{ pt: 2 }}>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12}>
                <Typography variant="body2">
                  Client: {clients.find((c) => c.id === selectedInvoice.client_id)?.nom}
                </Typography>
                <Typography variant="body2">
                  Date: {new Date(selectedInvoice.date_creation).toLocaleDateString()}
                </Typography>
              </Grid>
            </Grid>

            {/* Articles Table */}
            <TableContainer component={Paper} sx={{ mb: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableCell>Désignation</TableCell>
                    <TableCell align="right">Qté</TableCell>
                    <TableCell align="right">P.U.</TableCell>
                    <TableCell align="right">Remise</TableCell>
                    <TableCell align="right">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {selectedInvoice.articles.map((article, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{article.designation}</TableCell>
                      <TableCell align="right">{article.quantity}</TableCell>
                      <TableCell align="right">
                        {article.prix_unitaire.toFixed(2)}
                      </TableCell>
                      <TableCell align="right">{article.remise.toFixed(2)}</TableCell>
                      <TableCell align="right">
                        {(
                          article.quantity * article.prix_unitaire -
                          article.remise
                        ).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Totals */}
            <Box sx={{ mb: 2 }}>
              <Typography>Total HT: {selectedInvoice.total_ht.toFixed(2)}</Typography>
              <Typography>TVA: {selectedInvoice.tva.toFixed(2)}</Typography>
              <Typography variant="h6">
                Total TTC: {selectedInvoice.total_ttc.toFixed(2)}
              </Typography>
            </Box>

            {/* Status Update */}
            <FormControl fullWidth>
              <InputLabel>Statut</InputLabel>
              <Select
                value={newStatus}
                label="Statut"
                onChange={(e) => setNewStatus(e.target.value)}
              >
                <MenuItem value="en_attente">En Attente</MenuItem>
                <MenuItem value="payée">Payée</MenuItem>
                <MenuItem value="rejetée">Rejetée</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDetailsDialog(false)}>Fermer</Button>
            <Button
              onClick={handleUpdateStatus}
              variant="contained"
            >
              Mettre à jour
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {/* Delete Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>
          Êtes-vous sûr de vouloir supprimer la facture "{invoiceToDelete?.numero}"?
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

export default InvoicesList;
