<script>
  import { DataTable } from '@inteiro/design-system/html';
  let name = $state('');
  let saved = $state(false);
  let escolhidas = $state(0);
  const tabela = String(DataTable({
    caption: 'Despesas', rowKey: 'id',
    rows: [{ id: '1', name: 'Aluguel', amount: 1250 }, { id: '2', name: 'Internet', amount: 99.9 }],
    columns: [{ key: 'name', label: 'Despesa' }, { key: 'amount', label: 'Valor' }],
    selection: { selected: [], onChange: true },
  }));
</script>
<main class="in-content-container"><h1>Svelte fixture</h1>
  <form class="in-form-layout" onsubmit={(event) => { event.preventDefault(); saved = true; }}>
    <div class="in-field-group"><label for="name">Nome</label><input id="name" bind:value={name} required /></div>
    <button type="submit">Salvar rascunho</button>
    {#if saved}<p role="status">Rascunho salvo</p>{/if}
  </form>
  <div onin-change={(event) => escolhidas = event.detail.length}>{@html tabela}</div>
  <p>{escolhidas} na lista</p>
</main>
