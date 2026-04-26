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
import { useAuth } from "../contexts/AuthContext";
import { getAllInvoices } from "../services/invoiceService";
import { getAllClients } from "../services/clientService";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load admin data
  const loadData = async () => {
    if (!currentUser) return;

    setLoading(true);
    setError("");

    try {
      const invoicesResult = await getAllInvoices();
      const clientsResult = await getAllClients();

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
    if (!isAdmin) {
      navigate("/dashboard");
    } else {
      loadData();
    }
  }, [currentUser, isAdmin, navigate]);

  // Calculate KPIs
  const calculateKPIs = () => {
    const totalInvoices = invoices.length;
    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.total_ttc, 0);
    const totalEncaissé = invoices
      .filter((inv) => inv.statut === "payée")
      .reduce((sum, inv) => sum + inv.total_ttc, 0);
    const enAttente = invoices.filter((inv) => inv.statut === "en_attente").length;
    const rejetées = invoices.filter((inv) => inv.statut === "rejetée").length;
    const validatedByAdmin = invoices.filter(
      (inv) => inv.validated_by_admin
    ).length;
    const montantMoyen = totalInvoices > 0 ? totalRevenue / totalInvoices : 0;
    const tauxPaiement = totalRevenue > 0 ? (totalEncaissé / totalRevenue) * 100 : 0;

    return {
      totalInvoices,
      totalRevenue,
      totalEncaissé,
      enAttente,
      rejetées,
      validatedByAdmin,
      montantMoyen,
      tauxPaiement,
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
        monthlyData[monthKey] = {
          month: monthKey,
          revenue: 0,
          encaissé: 0,
          count: 0,
        };
      }
      monthlyData[monthKey].revenue += inv.total_ttc;
      if (inv.statut === "payée") {
        monthlyData[monthKey].encaissé += inv.total_ttc;
      }
      monthlyData[monthKey].count += 1;
    });

    return Object.values(monthlyData).slice(-12);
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

  // Top clients
  const getTopClients = () => {
    const clientRevenue = {};
    invoices.forEach((inv) => {
      if (!clientRevenue[inv.client_id]) {
        clientRevenue[inv.client_id] = { revenue: 0, count: 0 };
      }
      clientRevenue[inv.client_id].revenue += inv.total_ttc;
      clientRevenue[inv.client_id].count += 1;
    });

    return Object.entries(clientRevenue)
      .map(([clientId, data]) => {
        const client = clients.find((c) => c.id === clientId);
        return {
          name: client?.nom || "Unknown",
          revenue: data.revenue,
          count: data.count,
        };
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  };

  if (authLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!isAdmin) {
    return (
      <Alert severity="error">
        Accès refusé. Seuls les administrateurs peuvent accéder à cette page.
      </Alert>
    );
  }

  const kpis = calculateKPIs();
  const monthlyData = generateMonthlyData();
  const statusData = getStatusData();
  const topClients = getTopClients();
  const COLORS = ["#4caf50", "#ff9800", "#f44336"];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" sx={{ mb: 4 }}>
        Tableau de Bord Administrateur
      </Typography>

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
          {/* Main KPIs */}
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
                    Total CA
                  </Typography>
                  <Typography variant="h5">
                    {(kpis.totalRevenue / 1000).toFixed(0)} K XOF
                  </Typography>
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
                    {(kpis.totalEncaissé / 1000).toFixed(0)} K XOF
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>
                    Taux de Paiement
                  </Typography>
                  <Typography variant="h5">
                    {kpis.tauxPaiement.toFixed(1)}%
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Secondary KPIs */}
          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={2.4}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="textSecondary">
                    En Attente
                  </Typography>
                  <Typography variant="h6">{kpis.enAttente}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="textSecondary">
                    Rejetées
                  </Typography>
                  <Typography variant="h6">{kpis.rejetées}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="textSecondary">
                    Validées
                  </Typography>
                  <Typography variant="h6">{kpis.validatedByAdmin}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="textSecondary">
                    Montant Moyen
                  </Typography>
                  <Typography variant="h6">
                    {(kpis.montantMoyen / 1000).toFixed(1)} K XOF
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={2.4}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="textSecondary">
                    Clients
                  </Typography>
                  <Typography variant="h6">{clients.length}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Charts */}
          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid item xs={12} lg={8}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Revenu par Mois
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
                      dataKey="revenue"
                      stroke="#8884d8"
                      name="Revenu Total"
                    />
                    <Line
                      type="monotone"
                      dataKey="encaissé"
                      stroke="#82ca9d"
                      name="Encaissé"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>

            <Grid item xs={12} lg={4}>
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

          {/* Top Clients */}
          <Paper sx={{ p: 2, mb: 4 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Top 5 Clients
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={topClients}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" fill="#8884d8" name="Revenu" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>

          {/* Recent Invoices */}
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Factures Récentes
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                    <TableCell>Numéro</TableCell>
                    <TableCell>Client</TableCell>
                    <TableCell align="right">Montant</TableCell>
                    <TableCell>Statut</TableCell>
                    <TableCell>Validée</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {invoices.slice(0, 10).map((invoice) => {
                    const client = clients.find(
                      (c) => c.id === invoice.client_id
                    );
                    return (
                      <TableRow key={invoice.id}>
                        <TableCell>{invoice.numero}</TableCell>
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
                        <TableCell>
                          <Chip
                            label={
                              invoice.validated_by_admin ? "Oui" : "Non"
                            }
                            color={
                              invoice.validated_by_admin ? "success" : "default"
                            }
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>

          {/* Admin Actions */}
          <Box sx={{ mt: 4, display: "flex", gap: 2 }}>
            <Button
              variant="outlined"
              onClick={() => navigate("/admin/articles")}
            >
              Gérer les Articles
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate("/admin/categories")}
            >
              Gérer les Catégories
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate("/admin/users")}
            >
              Gérer les Utilisateurs
            </Button>
          </Box>
        </>
      )}
    </Container>
  );
};

export default AdminDashboard;
