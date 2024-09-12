<template>
  <div class="panel-grid">
    <PageHeader
      title="Clients"
      subtitle="Gestion des fiches clients exposees par l'API Express."
    >
      <button class="btn btn-primary" @click="startCreate">
        Nouveau client
      </button>
    </PageHeader>

    <AppCard title="Liste des clients" subtitle="Lecture et mise a jour en direct">
      <div v-if="errors.length" class="alert">
        <ul>
          <li v-for="error in errors" :key="error">{{ error }}</li>
        </ul>
      </div>

      <div v-if="clients.length === 0" class="empty-state">
        Aucun client pour le moment. Creez votre premier client pour alimenter les factures.
      </div>

      <div v-else class="table-responsive">
        <table class="table table-tight">
          <thead>
            <tr>
              <th>Identifiant</th>
              <th>Nom</th>
              <th>Email</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="client in clients" :key="client.Identifiant">
              <td>{{ client.Identifiant }}</td>
              <td>{{ client.Nom }}</td>
              <td>{{ client.Email || '-' }}</td>
              <td class="text-right">
                <div class="table-actions">
                  <button class="btn btn-secondary" @click="startEdit(client)">Modifier</button>
                  <button class="btn btn-danger" @click="remove(client)">Supprimer</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AppCard>

    <AppCard v-if="showForm" :title="editorTitle" subtitle="Edition via la macro defineModel">
      <form ref="clientForm" class="form-grid" @submit.prevent="save">
        <BaseField
          label="Identifiant"
          v-model="form.identifiant"
          v-model:dirty="formTouched.identifiant"
          placeholder="CLI-0001"
          :required="true"
          :autofocus="true"
          :error="formErrors.identifiant"
          :readonly="form._isEdit"
        />

        <BaseField
          label="Nom"
          v-model="form.nom"
          v-model:dirty="formTouched.nom"
          placeholder="Acme Corp"
          :required="true"
          :error="formErrors.nom"
        />

        <BaseField
          label="Email"
          v-model="form.email"
          v-model:dirty="formTouched.email"
          placeholder="contact@example.com"
          type="email"
          :error="formErrors.email"
          hint="Optionnel mais recommande pour l'envoi automatique des factures."
        />

        <p v-if="dirtyFields.length" class="text-muted text-small">
          Champs modifies (Vue 3.5 defineModel) : {{ dirtyFields.join(', ') }}.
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

defineOptions({
  name: 'ClientsView'
});

const store = useBillingStore();
const { clients } = storeToRefs(store);

const errors = ref([]);
const saving = ref(false);
const showForm = ref(false);

const form = reactive({
  identifiant: '',
  nom: '',
  email: '',
  _isEdit: false
});

const formTouched = reactive({
  identifiant: false,
  nom: false,
  email: false
});

const formErrors = reactive({
  identifiant: '',
  nom: '',
  email: ''
});

const editorTitle = computed(() =>
  form._isEdit ? `Modifier ${form.identifiant}` : 'Nouveau client'
);

const dirtyFields = computed(() =>
  Object.entries(formTouched)
    .filter(([, value]) => value)
    .map(([key]) => key)
);

const clientForm = useTemplateRef('clientForm');

function resetForm() {
  form.identifiant = '';
  form.nom = '';
  form.email = '';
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

function fillForm(client) {
  resetForm();
  form.identifiant = client.Identifiant;
  form.nom = client.Nom;
  form.email = client.Email || '';
  form._isEdit = true;
}

function startEdit(client) {
  errors.value = [];
  fillForm(client);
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

  if (!form.identifiant) {
    formErrors.identifiant = 'Identifiant requis.';
  }
  if (!form.nom) {
    formErrors.nom = 'Nom requis.';
  }
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    formErrors.email = 'Adresse email invalide.';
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
    await store.saveClient({ ...form });
    showForm.value = false;
    resetForm();
  } catch (error) {
    errors.value.push(error.message || String(error));
  } finally {
    saving.value = false;
  }
}

async function remove(client) {
  if (!window.confirm(`Supprimer ${client.Nom} ?`)) {
    return;
  }
  errors.value = [];
  try {
    await store.deleteClient(client.Identifiant);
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
    const formElement = clientForm.value;
    if (formElement) {
      const firstInput = formElement.querySelector('input');
      firstInput?.focus();
    }
  }
);

if (!clients.value.length) {
  store.fetchClients().catch((error) => {
    errors.value.push(error.message || String(error));
  });
}
</script>
