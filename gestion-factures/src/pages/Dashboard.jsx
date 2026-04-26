import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
} from "@mui/material";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Add, Edit, Visibility, Download } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getInvoices } from "../services/invoiceService";
import { getClients } from "../services/clientService";
import jsPDF from "jspdf";
import "jspdf-autotable";

const Dashboard = () => {
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load data
  const loadData = async () => {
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
    loadData();
  }, [currentUser]);

  // Calculate KPIs
  const calculateKPIs = () => {
    const totalInvoices = invoices.length;
    const totalEncaissé = invoices
      .filter((inv) => inv.statut === "payée")
      .reduce((sum, inv) => sum + inv.total_ttc, 0);
    const enAttente = invoices.filter((inv) => inv.statut === "en_attente").length;
    const rejetées = invoices.filter((inv) => inv.statut === "rejetée").length;
    const montantMoyen =
      totalInvoices > 0
        ? invoices.reduce((sum, inv) => sum + inv.total_ttc, 0) / totalInvoices
        : 0;

    return {
      totalInvoices,
      totalEncaissé,
      enAttente,
      rejetées,
      montantMoyen,
    };
  };

  // Generate monthly data
  const generateMonthlyData = () => {
    const monthlyData = {};
    invoices.forEach((inv) => {
      const date = new Date(inv.date_creation);
      const monthKey = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { month: monthKey, montant: 0, count: 0 };
      }
      monthlyData[monthKey].montant += inv.total_ttc;
      monthlyData[monthKey].count += 1;
    });

    return Object.values(monthlyData).slice(-6);
  };

  // Status distribution
  const getStatusData = () => {
    return [
      {
        name: "Payée",
        value: invoices.filter((inv) => inv.statut === "payée").length,
      },
      {
        name: "En attente",
        value: invoices.filter((inv) => inv.statut === "en_attente").length,
      },
      {
        name: "Rejetée",
        value: invoices.filter((inv) => inv.statut === "rejetée").length,
      },
    ];
  };

  // Generate PDF
  const generatePDF = (invoice) => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // Header
      doc.setFontSize(16);
      doc.text("FACTURE", pageWidth / 2, 15, { align: "center" });

      // Invoice details
      doc.setFontSize(10);
      doc.text(`Numéro: ${invoice.numero}`, 10, 30);
      doc.text(`Date: ${new Date(invoice.date_creation).toLocaleDateString()}`, 10, 37);

      // Find client
      const client = clients.find((c) => c.id === invoice.client_id);

      // Client info
      doc.text("Client:", 10, 50);
      if (client) {
        doc.text(client.nom, 10, 57);
        doc.text(client.email, 10, 64);
        doc.text(client.tel, 10, 71);
        doc.text(client.adresse, 10, 78);
      }

      // Table
      const tableData = invoice.articles.map((article) => [
        article.designation,
        article.quantity,
        article.prix_unitaire,
        article.remise,
        article.quantity * article.prix_unitaire - article.remise,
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
      doc.text(`TVA (20%): ${invoice.tva.toFixed(2)}`, 10, lastY + 17);
      doc.setFontSize(13);
      doc.text(
        `Total TTC: ${invoice.total_ttc.toFixed(2)}`,
        10,
        lastY + 25
      );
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

  const kpis = calculateKPIs();
  const monthlyData = generateMonthlyData();
  const statusData = getStatusData();
  const COLORS = ["#4caf50", "#ff9800", "#f44336"];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h4" component="h1">
          {isAdmin ? "Tableau de Bord Administrateur" : "Tableau de Bord"}
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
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

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* KPIs */}
          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Total Factures
                  </Typography>
                  <Typography variant="h5">{kpis.totalInvoices}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Total Encaissé
                  </Typography>
                  <Typography variant="h5">
                    {kpis.totalEncaissé.toLocaleString("fr-FR")} XOF
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    En Attente
                  </Typography>
                  <Typography variant="h5">{kpis.enAttente}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Montant Moyen
                  </Typography>
                  <Typography variant="h5">
                    {kpis.montantMoyen.toLocaleString("fr-FR")} XOF
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Charts */}
          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Montant Facturé par Mois
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="montant"
                      stroke="#8884d8"
                      name="Montant"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Distribution des Statuts
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
          </Grid>

          {/* Invoices Table */}
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Factures Récentes
            </Typography>
            {invoices.length === 0 ? (
              <Alert severity="info">Aucune facture pour le moment</Alert>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                      <TableCell>Numéro</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Client</TableCell>
                      <TableCell align="right">Montant</TableCell>
                      <TableCell>Statut</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {invoices.slice(0, 10).map((invoice) => {
                      const client = clients.find(
                        (c) => c.id === invoice.client_id
                      );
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
                              onClick={() => generatePDF(invoice)}
                              title="Télécharger PDF"
                            >
                              <Download />
                            </IconButton>
                            <IconButton
                              size="small"
                              onClick={() =>
                                navigate(`/factures/${invoice.id}`)
                              }
                              title="Voir détails"
                            >
                              <Eye />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>

          {/* Quick Actions */}
          {!isAdmin && (
            <Box sx={{ mt: 4, display: "flex", gap: 2 }}>
              <Button
                variant="outlined"
                onClick={() => navigate("/clients")}
              >
                Gérer les Clients
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate("/factures")}
              >
                Voir Toutes les Factures
              </Button>
            </Box>
          )}
        </>
      )}
    </Container>
  );
};

export default Dashboard;
