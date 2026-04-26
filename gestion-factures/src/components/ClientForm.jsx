import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Alert,
} from "@mui/material";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { addClient, updateClient } from "../services/clientService";
import { useAuth } from "../contexts/AuthContext";

// Validation schema
const clientValidationSchema = Yup.object().shape({
  nom: Yup.string().required("Le nom du client est obligatoire"),
  email: Yup.string()
    .email("Email invalide")
    .required("L'email est obligatoire"),
  tel: Yup.string().required("Le téléphone est obligatoire"),
  adresse: Yup.string().required("L'adresse est obligatoire"),
});

const ClientForm = ({ open, onClose, client = null, onSuccess }) => {
  const { currentUser } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const initialValues = client
    ? {
        nom: client.nom,
        email: client.email,
        tel: client.tel,
        adresse: client.adresse,
      }
    : {
        nom: "",
        email: "",
        tel: "",
        adresse: "",
      };

  const handleSubmit = async (values, { resetForm }) => {
    setError("");
    setLoading(true);

    try {
      let result;

      if (client) {
        // Update client
        result = await updateClient(currentUser.uid, client.id, values);
      } else {
        // Add new client
        result = await addClient(currentUser.uid, values);
      }

      if (result.success) {
        resetForm();
        onClose();
        if (onSuccess) {
          onSuccess();
        }
      } else {
        setError(result.error || "Une erreur est survenue");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {client ? "Modifier le client" : "Ajouter un nouveau client"}
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Formik
          initialValues={initialValues}
          validationSchema={clientValidationSchema}
          onSubmit={handleSubmit}
          enableReinitialize={true}
        >
          {({ errors, touched }) => (
            <Form>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Field
                  as={TextField}
                  name="nom"
                  label="Nom du client"
                  fullWidth
                  error={touched.nom && Boolean(errors.nom)}
                  helperText={touched.nom && errors.nom}
                />

                <Field
                  as={TextField}
                  name="email"
                  label="Email"
                  type="email"
                  fullWidth
                  error={touched.email && Boolean(errors.email)}
                  helperText={touched.email && errors.email}
                />

                <Field
                  as={TextField}
                  name="tel"
                  label="Téléphone"
                  fullWidth
                  error={touched.tel && Boolean(errors.tel)}
                  helperText={touched.tel && errors.tel}
                />

                <Field
                  as={TextField}
                  name="adresse"
                  label="Adresse"
                  multiline
                  rows={3}
                  fullWidth
                  error={touched.adresse && Boolean(errors.adresse)}
                  helperText={touched.adresse && errors.adresse}
                />
              </Box>
            </Form>
          )}
        </Formik>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Formik
          initialValues={initialValues}
          validationSchema={clientValidationSchema}
          onSubmit={handleSubmit}
          enableReinitialize={true}
        >
          {({ isValid }) => (
            <Button
              variant="contained"
              onClick={() => {
                const formElement = document.querySelector("form");
                if (formElement) {
                  formElement.dispatchEvent(
                    new Event("submit", { cancelable: true })
                  );
                }
              }}
              disabled={loading || !isValid}
            >
              {loading ? "Enregistrement..." : "Enregistrer"}
            </Button>
          )}
        </Formik>
      </DialogActions>
    </Dialog>
  );
};

export default ClientForm;
