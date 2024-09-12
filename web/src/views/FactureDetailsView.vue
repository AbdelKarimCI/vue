<template>
  <div class="panel-grid">
    <PageHeader
      :title="`Facture ${numero}`"
      subtitle="Details de facturation, quantites et montants HT"
    >
      <RouterLink class="btn btn-secondary" to="/factures">
        Retour aux factures
      </RouterLink>
    </PageHeader>

    <AppCard title="Informations principales" subtitle="Synchronisation API en lecture">
      <div v-if="errors.length" class="alert">
        <ul>
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </div>

      <div v-if="!facture">
        <p class="muted">Facture introuvable.</p>
      </div>

      <div v-else class="grid grid-2">
        <div class="stack">
          <span class="section-title">Client</span>
          <p class="muted">
            {{ facture.Client?.Identifiant ?? '-' }} - {{ facture.Client?.Nom ?? '-' }}
          </p>
        </div>
        <div class="stack">
          <span class="section-title">Date emission</span>
          <p class="muted">{{ formatDate(facture.DateEmission) }}</p>
        </div>
        <div class="stack">
          <span class="section-title">Total HT</span>
          <p class="highlight">{{ formatCurrency(facture.TotalHT) }}</p>
        </div>
        <div class="stack">
          <span class="section-title">Lignes</span>
          <p class="muted">{{ details.length }}</p>
        </div>
      </div>
    </AppCard>

    <AppCard title="Lignes de facture" subtitle="Ajouter, modifier ou supprimer des lignes">
      <div v-if="details.length === 0" class="empty-state">
        Aucune ligne. Ajoutez un produit pour cette facture.
      </div>

      <div v-else class="table-responsive">
        <table class="table table-tight">
          <thead>
            <tr>
              <th>Produit</th>
              <th>Designation</th>
              <th>Quantite</th>
              <th>Prix unitaire</th>
              <th>Total ligne</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="detail in details" :key="detail.Produit.Reference">
              <td>{{ detail.Produit.Reference }}</td>
              <td>{{ detail.Produit.Designation }}</td>
              <td>{{ detail.Quantite }}</td>
              <td>{{ formatCurrency(detail.PrixUnitaire) }}</td>
              <td>{{ formatCurrency(detail.TotalLigne) }}</td>
              <td class="text-right">
                <div class="table-actions">
                  <button class="btn btn-secondary" @click="startEdit(detail)">Modifier</button>
                  <button class="btn btn-danger" @click="remove(detail)">Supprimer</button>
                </div>
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4" class="text-right">Total HT</td>
              <td>{{ formatCurrency(totalHT) }}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </AppCard>

    <AppCard :title="editorTitle" subtitle="Edition dynamique basee sur defineModel">
      <form ref="detailForm" class="form-grid splitted" @submit.prevent="save">
        <SelectField
          label="Produit"
          v-model="form.reference"
          v-model:dirty="formTouched.reference"
          :options="produitOptions"
          :required="true"
          :error="formErrors.reference"
          placeholder="Selectionner un produit"
        />

        <BaseField
          label="Quantite"
          v-model="form.quantite"
          v-model:dirty="formTouched.quantite"
          type="number"
          min="1"
          step="1"
          :required="true"
          :error="formErrors.quantite"
        />

        <BaseField
          label="Prix unitaire (EUR)"
          v-model="form.prixUnitaire"
          v-model:dirty="formTouched.prixUnitaire"
          type="number"
          step="0.01"
          min="0"
          :required="true"
          :error="formErrors.prixUnitaire"
        />

        <p v-if="dirtyFields.length" class="text-muted text-small">
          Champs modifies : {{ dirtyFields.join(', ') }}.
        </p>

        <div class="toolbar">
          <button class="btn btn-primary" type="submit" :disabled="saving">
            Enregistrer la ligne
          </button>
          <button class="btn btn-secondary" type="button" @click="cancel" :disabled="saving">
            Annuler
          </button>
        </div>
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
  name: 'FactureDetailsView'
});

const props = defineProps({
  numero: {
    type: String,
    required: true
  }
});

const store = useBillingStore();
const { factures, produits } = storeToRefs(store);
const errors = ref([]);
const saving = ref(false);
const details = ref([]);

const form = reactive({
  reference: '',
  quantite: 1,
  prixUnitaire: '',
  _isEdit: false
});

const formTouched = reactive({
  reference: false,
  quantite: false,
  prixUnitaire: false
});

const formErrors = reactive({
  reference: '',
  quantite: '',
  prixUnitaire: ''
});

const facture = computed(() =>
  factures.value.find((item) => item.Numero === props.numero) || null
);

const produitOptions = computed(() =>
  produits.value.map((produit) => ({
    label: `${produit.Reference} - ${produit.Designation}`,
    value: produit.Reference
  }))
);

const editorTitle = computed(() =>
  form._isEdit ? `Modifier la ligne ${form.reference}` : 'Ajouter une ligne'
);

const totalHT = computed(() =>
  details.value.reduce((total, detail) => total + Number(detail.TotalLigne || 0), 0)
);

const dirtyFields = computed(() =>
  Object.entries(formTouched)
    .filter(([, value]) => value)
    .map(([key]) => key)
);

const detailForm = useTemplateRef('detailForm');

function resetForm() {
  form.reference = '';
  form.quantite = 1;
  form.prixUnitaire = '';
  form._isEdit = false;
  Object.keys(formTouched).forEach((key) => {
    formTouched[key] = false;
  });
  Object.keys(formErrors).forEach((key) => {
    formErrors[key] = '';
  });
}

function startEdit(detail) {
  errors.value = [];
  form.reference = detail.Produit.Reference;
  form.quantite = detail.Quantite;
  form.prixUnitaire = detail.PrixUnitaire;
  form._isEdit = true;
}

function cancel() {
  resetForm();
}

function validate() {
  Object.keys(formErrors).forEach((key) => {
    formErrors[key] = '';
  });

  if (!form.reference) {
    formErrors.reference = 'Reference produit requise.';
  }

  const quantity = Number(form.quantite);
  if (Number.isNaN(quantity) || quantity <= 0) {
    formErrors.quantite = 'Quantite positive requise.';
  }

  const price = Number(form.prixUnitaire);
  if (Number.isNaN(price) || price < 0) {
    formErrors.prixUnitaire = 'Prix positif requis.';
  }

  return !Object.values(formErrors).some(Boolean);
}

async function save() {
  if (!validate()) {
    return;
  }

  saving.value = true;
  errors.value = [];
  try {
    await store.saveDetail(props.numero, {
      Produit: { Reference: form.reference },
      Quantite: Number(form.quantite),
      PrixUnitaire: Number(form.prixUnitaire),
      _isEdit: form._isEdit
    });
    await loadDetails();
    resetForm();
    await nextTick();
    const formElement = detailForm.value;
    if (formElement) {
      const firstElement = formElement.querySelector('select, input');
      firstElement?.focus();
    }
  } catch (error) {
    errors.value.push(error.message || String(error));
  } finally {
    saving.value = false;
  }
}

async function remove(detail) {
  if (!window.confirm(`Supprimer la ligne ${detail.Produit.Reference} ?`)) {
    return;
  }
  errors.value = [];
  try {
    await store.deleteDetail(props.numero, detail.Produit.Reference);
    await loadDetails();
  } catch (error) {
    errors.value.push(error.message || String(error));
  }
}

function isAborted(error) {
  if (!error) {
    return false;
  }
  return error.code === 'ERR_CANCELED' || error.name === 'CanceledError' || error.message === 'canceled';
}

async function loadDetails(signal) {
  try {
    details.value = await store.fetchDetails(props.numero, { signal });
  } catch (error) {
    if (isAborted(error)) {
      return;
    }
    errors.value.push(error.message || String(error));
  }
}

function preloadPrice(reference) {
  const produit = produits.value.find((item) => item.Reference === reference);
  if (produit) {
    form.prixUnitaire = produit.PrixUnitaire;
  }
}

watch(
  () => form.reference,
  (reference) => {
    if (!form._isEdit && reference) {
      preloadPrice(reference);
    }
  }
);

Promise.all([
  produits.value.length ? Promise.resolve() : store.fetchProduits(),
  factures.value.length ? Promise.resolve() : store.fetchFactures()
]).catch((error) => {
  errors.value.push(error.message || String(error));
});

watch(
  () => props.numero,
  (numero) => {
    if (!numero) {
      details.value = [];
      return;
    }
    const controller = new AbortController();
    loadDetails(controller.signal);
    onWatcherCleanup(() => controller.abort());
  },
  { immediate: true }
);
</script>
