<template>
  <div class="panel-grid">
    <PageHeader
      title="Produits"
      subtitle="Catalogue des produits facturables avec prix unitaire."
    >
      <button class="btn btn-primary" @click="startCreate">
        Nouveau produit
      </button>
    </PageHeader>

    <AppCard title="Liste des produits" subtitle="Tarification exposee par l'API">
      <div v-if="errors.length" class="alert">
        <ul>
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </div>

      <div v-if="produits.length === 0" class="empty-state">
        Aucun produit. Ajoutez vos offres pour construire les factures.
      </div>

      <div v-else class="table-responsive">
        <table class="table table-tight">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Designation</th>
              <th>Prix unitaire</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="produit in produits" :key="produit.Reference">
              <td>{{ produit.Reference }}</td>
              <td>{{ produit.Designation }}</td>
              <td>{{ formatCurrency(produit.PrixUnitaire) }}</td>
              <td class="text-right">
                <div class="table-actions">
                  <button class="btn btn-secondary" @click="startEdit(produit)">Modifier</button>
                  <button class="btn btn-danger" @click="remove(produit)">Supprimer</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AppCard>

    <AppCard v-if="showForm" :title="editorTitle" subtitle="Edition via champs lies (defineModel)">
      <form ref="produitForm" class="form-grid" @submit.prevent="save">
        <BaseField
          label="Reference"
          v-model="form.reference"
          v-model:dirty="formTouched.reference"
          placeholder="PRD-001"
          :required="true"
          :autofocus="true"
          :readonly="form._isEdit"
          :error="formErrors.reference"
        />

        <BaseField
          label="Designation"
          v-model="form.designation"
          v-model:dirty="formTouched.designation"
          placeholder="Abonnement SaaS"
          :required="true"
          :error="formErrors.designation"
        />

        <BaseField
          label="Prix unitaire (EUR)"
          v-model="form.prixUnitaire"
          v-model:dirty="formTouched.prixUnitaire"
          type="number"
          step="0.01"
          min="0"
          placeholder="99.90"
          :required="true"
          :error="formErrors.prixUnitaire"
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
import { useBillingStore } from '@/stores/billing';
import { formatCurrency } from '@/services/api';

defineOptions({
  name: 'ProduitsView'
});

const store = useBillingStore();
const { produits } = storeToRefs(store);

const errors = ref([]);
const saving = ref(false);
const showForm = ref(false);

const form = reactive({
  reference: '',
  designation: '',
  prixUnitaire: '',
  _isEdit: false
});

const formTouched = reactive({
  reference: false,
  designation: false,
  prixUnitaire: false
});

const formErrors = reactive({
  reference: '',
  designation: '',
  prixUnitaire: ''
});

const editorTitle = computed(() =>
  form._isEdit ? `Modifier ${form.reference}` : 'Nouveau produit'
);

const dirtyFields = computed(() =>
  Object.entries(formTouched)
    .filter(([, value]) => value)
    .map(([key]) => key)
);

const produitForm = useTemplateRef('produitForm');

function resetForm() {
  form.reference = '';
  form.designation = '';
  form.prixUnitaire = '';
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

function fillForm(produit) {
  resetForm();
  form.reference = produit.Reference;
  form.designation = produit.Designation;
  form.prixUnitaire = produit.PrixUnitaire;
  form._isEdit = true;
}

function startEdit(produit) {
  errors.value = [];
  fillForm(produit);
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

  if (!form.reference) {
    formErrors.reference = 'Reference requise.';
  }
  if (!form.designation) {
    formErrors.designation = 'Designation requise.';
  }

  const value = Number(form.prixUnitaire);
  if (Number.isNaN(value) || value < 0) {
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
    await store.saveProduit({ ...form, prixUnitaire: Number(form.prixUnitaire) });
    showForm.value = false;
    resetForm();
  } catch (error) {
    errors.value.push(error.message || String(error));
  } finally {
    saving.value = false;
  }
}

async function remove(produit) {
  if (!window.confirm(`Supprimer ${produit.Designation} ?`)) {
    return;
  }
  errors.value = [];
  try {
    await store.deleteProduit(produit.Reference);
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
    const formElement = produitForm.value;
    if (formElement) {
      const firstInput = formElement.querySelector('input');
      firstInput?.focus();
    }
  }
);

if (!produits.value.length) {
  store.fetchProduits().catch((error) => {
    errors.value.push(error.message || String(error));
  });
}
</script>
