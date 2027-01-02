<script setup>
import { ref } from 'vue';
import { DataTable } from '@inteiro/design-system/html';
const name = ref('');
const saved = ref(false);
const escolhidas = ref(0);
const tabela = String(DataTable({
  caption: 'Despesas', rowKey: 'id',
  rows: [{ id: '1', name: 'Aluguel', amount: 1250 }, { id: '2', name: 'Internet', amount: 99.9 }],
  columns: [{ key: 'name', label: 'Despesa' }, { key: 'amount', label: 'Valor' }],
  selection: { selected: [], onChange: true },
}));
</script>
<template>
  <main class="in-content-container"><h1>Vue fixture</h1>
    <form class="in-form-layout" @submit.prevent="saved = true">
      <div class="in-field-group"><label for="name">Nome</label><input id="name" v-model="name" required /></div>
      <button type="submit">Salvar rascunho</button>
      <p v-if="saved" role="status">Rascunho salvo</p>
    </form>
    <div v-html="tabela" @in-change="(event) => escolhidas = event.detail.length" />
    <p>{{ escolhidas }} na lista</p>
  </main>
</template>
