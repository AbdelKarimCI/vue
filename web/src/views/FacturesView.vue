<template>
  <div class="panel-grid">
    <PageHeader
      title="Factures"
      subtitle="Creation et suivi des factures. Les lignes se gerent dans la vue dediee."
    >
      <button class="btn btn-primary" @click="startCreate">
        Nouvelle facture
      </button>
    </PageHeader>

    <AppCard title="Liste des factures" subtitle="Synchronisee avec l'API">
      <div v-if="errors.length" class="alert">
        <ul>
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </div>

      <div v-if="factures.length === 0" class="empty-state">
        Aucune facture. Creez-en une pour commencer votre cycle de facturation.
      </div>

      <div v-else class="table-responsive">
        <table class="table table-tight">
          <thead>
            <tr>
              <th>Numero</th>
              <th>Date emission</th>
              <th>Client</th>
              <th>Total HT</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="facture in factures" :key="facture.Numero">
              <td>{{ facture.Numero }}</td>
              <td>{{ formatDate(facture.DateEmission) }}</td>
              <td>{{ facture.Client?.Identifiant ?? '-' }}</td>
              <td>{{ formatCurrency(facture.TotalHT) }}</td>
              <td class="text-right">
                <div class="table-actions">
                  <RouterLink class="btn btn-secondary" :to="{ name: 'facture-details', params: { numero: facture.Numero } }">
                    Details
                  </RouterLink>
                  <button class="btn btn-secondary" @click="startEdit(facture)">Modifier</button>
                  <button class="btn btn-danger" @click="remove(facture)">Supprimer</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AppCard>

    <AppCard v-if="showForm" :title="editorTitle" subtitle="Edition du header de facture">
      <form ref="factureForm" class="form-grid" @submit.prevent="save">
        <BaseField
          label="Numero"
          v-model="form.numero"
          v-model:dirty="formTouched.numero"
          placeholder="FAC-2023-0001"
          :required="true"
          :autofocus="true"
          :readonly="form._isEdit"
          :error="formErrors.numero"
        />

        <BaseField
          label="Date d'emission"
          v-model="form.dateEmission"
          v-model:dirty="formTouched.dateEmission"
          type="date"
          :required="true"
          :error="formErrors.dateEmission"
        />

        <SelectField
          label="Client"
          v-model="form.clientId"
          v-model:dirty="formTouched.clientId"
          :options="clientOptions"
          :required="true"
          :error="formErrors.clientId"
          placeholder="Choisir un client"
        />

        <p v-if="dirtyFields.length" class="text-muted text-small">
          Champs modifies : {{ dirtyFields.join(', ') }}.
        </p>

        <div class="toolbar">
          <button class="btn btn-primary" type="submit" :disabled="saving">
            Enregistrer
          </button>
          <button class="btn btn-secondary" type="button" @click="cancel" :disabled="saving">
            Annuler
          </button>
        </div>

        <p class="muted">
          Une fois la facture creee, utilisez la vue "Details" pour ajouter les lignes.
        </p>
      </form>
    </AppCard>
  </div>
</template>

<script setup>
import { computed, nextTick, onWatcherCleanup, reactive, ref, useTemplateRef, watch } from 'vue';
import { storeToRefs } from 'pinia';
import PageHeader from '@/components/ui/PageHeader.vue';
import AppCard from '@/components/ui/AppCard.vue';
import BaseField from '@/components/forms/BaseField.vue';
import SelectField from '@/components/forms/SelectField.vue';
import { useBillingStore } from '@/stores/billing';
import { formatCurrency, formatDate } from '@/services/api';

defineOptions({
  name: 'FacturesView'
});

const store = useBillingStore();
const { factures, clients } = storeToRefs(store);

const errors = ref([]);
const saving = ref(false);
const showForm = ref(false);

const form = reactive({
  numero: '',
  dateEmission: '',
  clientId: '',
  originalNumero: '',
  _isEdit: false
});

const formTouched = reactive({
  numero: false,
  dateEmission: false,
  clientId: false
});

const formErrors = reactive({
  numero: '',
  dateEmission: '',
  clientId: ''
});

const editorTitle = computed(() =>
  form._isEdit ? `Modifier ${form.numero}` : 'Nouvelle facture'
);

const dirtyFields = computed(() =>
  Object.entries(formTouched)
    .filter(([, value]) => value)
    .map(([key]) => key)
);

const factureForm = useTemplateRef('factureForm');

const clientOptions = computed(() => {
  if (!clients.value.length) {
    return [];
  }
  return clients.value.map((client) => ({
    label: `${client.Identifiant} - ${client.Nom}`,
    value: client.Identifiant
  }));
});

function resetForm() {
  form.numero = '';
  form.dateEmission = '';
  form.clientId = '';
  form.originalNumero = '';
  form._isEdit = false;
  Object.keys(formTouched).forEach((key) => {
    formTouched[key] = false;
  });
  Object.keys(formErrors).forEach((key) => {
    formErrors[key] = '';
  });
}

function startCreate() {
  resetForm();
  showForm.value = true;
}

function fillForm(facture) {
  resetForm();
  form.numero = facture.Numero;
  form.dateEmission = facture.DateEmission ? facture.DateEmission.slice(0, 10) : '';
  form.clientId = facture.Client?.Identifiant ?? '';
  form.originalNumero = facture.Numero;
  form._isEdit = true;
}

function startEdit(facture) {
  errors.value = [];
  fillForm(facture);
  showForm.value = true;
}

function cancel() {
  showForm.value = false;
  resetForm();
}

function validate() {
  Object.keys(formErrors).forEach((key) => {
    formErrors[key] = '';
  });

  if (!form.numero) {
    formErrors.numero = 'Numero requis.';
  }
  if (!form.dateEmission) {
    formErrors.dateEmission = 'Date requise.';
  }
  if (!form.clientId) {
    formErrors.clientId = 'Client requis.';
  }

  return !Object.values(formErrors).some(Boolean);
}

function toIsoDate(dateInput) {
  if (!dateInput) {
    return new Date().toISOString();
  }
  const iso = new Date(`${dateInput}T00:00:00Z`).toISOString();
  return iso;
}

async function save() {
  if (!validate()) {
    return;
  }
  saving.value = true;
  errors.value = [];
  try {
    await store.saveFacture({
      ...form,
      dateEmission: toIsoDate(form.dateEmission),
      details: []
    });
    showForm.value = false;
    resetForm();
  } catch (error) {
    errors.value.push(error.message || String(error));
  } finally {
    saving.value = false;
  }
}

async function remove(facture) {
  if (!window.confirm(`Supprimer ${facture.Numero} ?`)) {
    return;
  }
  errors.value = [];
  try {
    await store.deleteFacture(facture.Numero);
  } catch (error) {
    errors.value.push(error.message || String(error));
  }
}

watch(
  () => showForm.value,
  async (value) => {
    if (!value) {
      resetForm();
      return;
    }
    let cancelled = false;
    onWatcherCleanup(() => {
      cancelled = true;
    });
    await nextTick();
    if (cancelled) {
      return;
    }
    const formElement = factureForm.value;
    if (formElement) {
      const firstInput = formElement.querySelector('input, select');
      firstInput?.focus();
    }
  }
);

if (!clients.value.length) {
  store.fetchClients().catch((error) => {
    errors.value.push(error.message || String(error));
  });
}

if (!factures.value.length) {
  store.fetchFactures().catch((error) => {
    errors.value.push(error.message || String(error));
  });
}
</script>
