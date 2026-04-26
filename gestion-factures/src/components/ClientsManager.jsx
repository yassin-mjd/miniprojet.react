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
} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";
import { getClients, deleteClient } from "../services/clientService";
import { useAuth } from "../contexts/AuthContext";
import ClientForm from "./ClientForm";

const ClientsManager = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);

  // Load clients
  const loadClients = async () => {
    if (!currentUser) return;

    setLoading(true);
    setError("");

    const result = await getClients(currentUser.uid);

    if (result.success) {
      setClients(result.clients);
    } else {
      setError(result.error || "Erreur lors du chargement des clients");
    }

    setLoading(false);
  };

  useEffect(() => {
    loadClients();
  }, [currentUser]);

  const handleAddClient = () => {
    setSelectedClient(null);
    setOpenForm(true);
  };

  const handleEditClient = (client) => {
    setSelectedClient(client);
    setOpenForm(true);
  };

  const handleDeleteClick = (client) => {
    setClientToDelete(client);
    setOpenDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!clientToDelete || !currentUser) return;

    const result = await deleteClient(currentUser.uid, clientToDelete.id);

    if (result.success) {
      setClients(clients.filter((c) => c.id !== clientToDelete.id));
      setOpenDeleteDialog(false);
      setClientToDelete(null);
    } else {
      setError(result.error || "Erreur lors de la suppression");
    }
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setClientToDelete(null);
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
      <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h4" component="h1">
          Gestion des Clients
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleAddClient}
        >
          Ajouter un client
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
      ) : clients.length === 0 ? (
        <Alert severity="info">Aucun client pour le moment</Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                <TableCell>Nom</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Téléphone</TableCell>
                <TableCell>Adresse</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {clients.map((client) => (
                <TableRow key={client.id} hover>
                  <TableCell>{client.nom}</TableCell>
                  <TableCell>{client.email}</TableCell>
                  <TableCell>{client.tel}</TableCell>
                  <TableCell>{client.adresse}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => handleEditClient(client)}
                      color="primary"
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDeleteClick(client)}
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

      <ClientForm
        open={openForm}
        onClose={() => setOpenForm(false)}
        client={selectedClient}
        onSuccess={loadClients}
      />

      <Dialog open={openDeleteDialog} onClose={handleCloseDeleteDialog}>
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>
          Êtes-vous sûr de vouloir supprimer le client "{clientToDelete?.nom}" ?
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Annuler</Button>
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

export default ClientsManager;
