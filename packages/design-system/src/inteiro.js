/* INTEIRO: comportamento padrão sem framework. Um <script defer>, sem inline, compatível com CSP e htmx.

   Tabelas: toda table.in-table com cabeçalho ganha ordenação.
     table[data-in-sort="off"] ou th[data-in-sort="off"]  não ordena
     table[data-in-sort="server"]  o servidor ordena; os links e o aria-sort vêm no HTML
     td[data-in-value="1234.5"]    valor de máquina, quando o texto não basta
   Também: [data-in-menu-toggle] (menu do .in-system), [data-in-reveal] (senha), [data-in-select-all].

   Peças de @inteiro/design-system/html: abas, seções, diálogo, aviso, dica, edição no lugar, arquivo,
   calendário, tabela com busca e páginas, senha, código e telas de acesso. Cada uma avisa com um evento
   que sobe pela página: in-change, in-save, in-dismiss, in-page, in-month, in-open, in-retry, in-export,
   in-disagree, in-resend, in-other, in-provider, in-primary, in-leak, in-unlock. O valor vem em event.detail. */
(() => {
  if (typeof document === "undefined" || window.Inteiro) return;

  /* ---- Valores ---- */
  const scales = { mil: 1e3, k: 1e3, mi: 1e6, m: 1e6, bi: 1e9, b: 1e9 };
  const blank = /^(?:[-–—]|n\/[ad]|)$/i;
  const months = () => {
    const format = new Intl.DateTimeFormat(
      document.documentElement.lang || undefined,
      { month: "long", timeZone: "UTC" },
    );
    return Array.from({ length: 12 }, (_, i) =>
      format.format(Date.UTC(2024, i, 1)).toLowerCase(),
    );
  };
  const parseDate = (text) => {
    let m = text.match(
      /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?.*)?$/,
    );
    if (m)
      return Date.UTC(m[1], m[2] - 1, m[3], m[4] || 0, m[5] || 0, m[6] || 0);
    /* "sex., 25/12, 13:25", "01 de set.", "3 de março de 2026 às 9h30" */
    const clean = text.replace(/^[a-zà-ú]{3,}(?:-feira)?\.?,?\s+(?=\d)/i, "");
    const time = "(?:,?\\s+(?:às\\s+)?(\\d{1,2})[:h](\\d{2})(?::(\\d{2}))?)?$";
    let day, month, year, clock;
    m = clean.match(
      new RegExp(`^(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}|\\d{2}))?${time}`),
    );
    if (m) {
      const english = /^en(?:-US)?$/i.test(document.documentElement.lang);
      [day, month] = english ? [m[2], m[1]] : [m[1], m[2]];
      [year, clock] = [m[3], m.slice(4)];
    } else {
      m = clean.match(
        new RegExp(
          `^(\\d{1,2})º? (?:de )?([a-zç]{3,})\\.?(?:,? (?:de )?(\\d{4}))?${time}`,
          "i",
        ),
      );
      if (!m) return null;
      month =
        months().findIndex((name) => name.startsWith(m[2].toLowerCase())) + 1;
      [day, year, clock] = [m[1], m[3], m.slice(4)];
    }
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    const at = (y) =>
      Date.UTC(y, month - 1, day, clock[0] || 0, clock[1] || 0, clock[2] || 0);
    if (year) return at(year.length === 2 ? 2000 + Number(year) : year);
    /* Sem ano: o mais próximo de hoje, para dezembro vir antes de janeiro. */
    const now = Date.now();
    const base = new Date(now).getUTCFullYear();
    return [base - 1, base, base + 1]
      .map(at)
      .sort((x, y) => Math.abs(x - now) - Math.abs(y - now))[0];
  };
  const parseNumber = (text) => {
    const duration = text.match(/^(?:(\d+):)?(\d{1,3}):(\d{2})$/);
    if (duration)
      return (
        Number(duration[1] || 0) * 3600 +
        Number(duration[2]) * 60 +
        Number(duration[3])
      );
    const m = text
      .replace(/[\u00a0\u202f]/g, " ")
      .replace(/\u2212/g, "-")
      .match(
        /^([+-]?)\s*(?:R\$|US\$|\$|€|£)?\s*([+-]?)(\d[\d.,]*)\s*(mil|mi|bi|[kmb])?\s*(?:%|p\.?p\.?|x)?$/i,
      );
    if (!m) return null;
    const comma = !/^en/i.test(document.documentElement.lang);
    const [group, decimal] = comma ? ["\\.", ","] : [",", "\\."];
    const grouped = new RegExp(
      `^\\d{1,3}(?:${group}\\d{3})+(?:${decimal}\\d+)?$|^\\d+(?:${decimal}\\d+)?$`,
    ).test(m[3]);
    /* "1.5" numa página em português ainda é decimal; "1.2.3" é versão, não número. */
    if (!grouped && !/^\d+\.\d+$/.test(m[3])) return null;
    const digits = !grouped
      ? m[3]
      : comma
        ? m[3].replace(/\./g, "").replace(",", ".")
        : m[3].replace(/,/g, "");
    const value = Number(digits) * (scales[m[4]?.toLowerCase()] ?? 1);
    if (Number.isNaN(value)) return null;
    return m[1] === "-" || m[2] === "-" ? -value : value;
  };
  const cellText = (cell) => {
    if (!cell) return "";
    if (cell.dataset.inValue !== undefined) return cell.dataset.inValue.trim();
    const machine = cell.querySelector("time[datetime], data[value]");
    if (machine)
      return machine.getAttribute(
        machine.localName === "time" ? "datetime" : "value",
      );
    const field = cell.querySelector("select, input:not([type=hidden])");
    if (field)
      return field.type === "checkbox"
        ? String(Number(field.checked))
        : (field.selectedOptions?.[0]?.text ?? field.value);
    return cell.textContent.replace(/\s+/g, " ").trim();
  };
  const cellValue = (cell) => {
    const text = cellText(cell);
    /* Valor de máquina é sempre número com ponto, qualquer que seja o idioma da página. */
    const machine =
      cell?.dataset.inValue !== undefined || cell?.querySelector("data[value]");
    if (machine && text !== "" && !Number.isNaN(Number(text)))
      return { text, number: Number(text) };
    const parse = (value) => parseDate(value) ?? parseNumber(value);
    let number = parse(text);
    /* "50.000" com "Entrada 42.000" embaixo: o valor é a primeira linha. */
    if (number === null && cell?.childElementCount) {
      const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
      let first = "";
      while (!first && walker.nextNode())
        first = walker.currentNode.textContent.replace(/\s+/g, " ").trim();
      number = parse(first);
    }
    return { text, number };
  };

  /* ---- Ordenação ---- */
  const reactOwned = (node) =>
    Object.keys(node).some((name) => name.startsWith("__react"));
  const pagination =
    '[data-in-pagination], [class*="pagin" i], [class*="pager" i], [aria-label*="pagin" i], [aria-label*="página" i]';
  /* Calendário é grade de dias, não lista de registros. */
  const isCalendar = (table, head) => {
    if (table.matches("[role=grid]")) return true;
    if (head.cells.length !== 7) return false;
    const format = new Intl.DateTimeFormat(
      document.documentElement.lang || undefined,
      { weekday: "long", timeZone: "UTC" },
    );
    const days = Array.from({ length: 7 }, (_, i) =>
      format.format(Date.UTC(2024, 0, 7 + i)).toLowerCase(),
    );
    return [...head.cells].every((cell) => {
      const label = cell.textContent.trim().toLowerCase().replace(/\.$/, "");
      return label && days.some((day) => day.startsWith(label));
    });
  };
  /* "Editar" em toda linha não é um dado: a coluna de ações não ordena. */
  const isActions = (table, index) => {
    const title = headerRow(table).cells[index].textContent.trim();
    if (/^(?:ações|ação|actions?)$/i.test(title)) return true;
    const cells = [...table.tBodies].flatMap((body) =>
      [...body.rows].map((row) => row.cells[index]),
    );
    return (
      cells.every((cell) => cell?.querySelector("button, a")) &&
      new Set(cells.map(cellText)).size === 1
    );
  };
  const headerRow = (table) => table.tHead?.rows[table.tHead.rows.length - 1];
  const sortable = (table) => {
    /* Os botões de ordenar já vieram no HTML. */
    if (table.querySelector("thead [data-in-sort-button]") && table.dataset.inPageSize)
      return false;
    if (table.dataset.inSort === "off" || table.dataset.inSort === "server")
      return false;
    /* Linhas do React pertencem ao React; o pacote @inteiro/react ordena os dados. */
    if (reactOwned(table) || table.closest("[data-in-table]")) return false;
    const head = headerRow(table);
    if (!head || [...head.cells].some((cell) => cell.colSpan > 1)) return false;
    if (isCalendar(table, head)) return false;
    /* Ordenar só a página visível de uma lista paginada mentiria sobre o total. */
    if (
      table.dataset.inSort === undefined &&
      table
        .closest(".in-card, section, main")
        ?.querySelector(pagination)
    )
      return false;
    const rows = [...table.tBodies].flatMap((body) => [...body.rows]);
    return (
      rows.length > 1 &&
      rows.every((row) =>
        [...row.cells].every((cell) => cell.colSpan === 1 && cell.rowSpan === 1),
      )
    );
  };
  /* ---- Busca e páginas ---- */
  const views = new WeakMap();
  const showRows = (table, change) => {
    const size = Number(table.dataset.inPageSize);
    if (!size) return;
    const view = { query: "", page: 1, ...views.get(table), ...change };
    const noMatch = table.querySelector("[data-in-no-match]");
    const query = view.query.trim().toLocaleLowerCase();
    const rows = [...table.tBodies]
      .flatMap((body) => [...body.rows])
      .filter((row) => row !== noMatch);
    const found = rows.filter(
      (row) =>
        !query ||
        [...row.cells].some((cell) =>
          cell.textContent.toLocaleLowerCase().includes(query),
        ),
    );
    const pages = Math.max(1, Math.ceil(found.length / size));
    view.page = Math.min(Math.max(1, view.page), pages);
    views.set(table, view);
    const shown = new Set(
      found.slice((view.page - 1) * size, view.page * size),
    );
    for (const row of rows) row.hidden = !shown.has(row);
    if (noMatch) {
      noMatch.hidden = found.length > 0;
      const text = noMatch.querySelector("strong");
      if (text) text.textContent = fill(text, "q", view.query);
    }
    if (table.tFoot) table.tFoot.hidden = !found.length;
    for (const nav of document.querySelectorAll("[data-in-pages]")) {
      if (nav.dataset.inPages !== table.id) continue;
      nav.hidden = pages < 2;
      nav.dataset.inPagination = `${view.page}/${pages}`;
      nav.querySelector("[role=status]").textContent = `${view.page} / ${pages}`;
      for (const button of nav.querySelectorAll("[data-in-page]")) {
        const to = view.page + Number(button.dataset.inPage);
        button.disabled = to < 1 || to > pages;
      }
    }
    syncSelection(table);
  };
  const sortBy = (table, index, direction) => {
    const collator = new Intl.Collator(
      document.documentElement.lang || undefined,
      { numeric: true, sensitivity: "base" },
    );
    for (const body of table.tBodies) {
      const noMatch = body.querySelector(":scope > [data-in-no-match]");
      const rows = [...body.rows].filter((row) => row !== noMatch).map((row) => ({
        row,
        ...cellValue(row.cells[index]),
      }));
      const filled = rows.filter((item) => !blank.test(item.text));
      /* "nada marcado" numa coluna de datas vai depois das datas, sem virar texto tudo. */
      const values = filled.filter((item) => item.number !== null).length;
      const numeric = values * 2 >= filled.length && values > 0;
      const words = numeric ? filled.filter((item) => item.number === null) : [];
      const sorted = numeric
        ? filled.filter((item) => item.number !== null)
        : filled;
      sorted.sort(
        (a, b) =>
          (numeric
            ? a.number - b.number
            : collator.compare(a.text, b.text)) * direction,
      );
      /* Vazio não é o menor valor: fica no fim nos dois sentidos. */
      const ordered = [
        ...sorted,
        ...words,
        ...rows.filter((item) => blank.test(item.text)),
      ];
      if (ordered.some((item, i) => item.row !== body.rows[i]))
        body.append(...ordered.map((item) => item.row), ...(noMatch ? [noMatch] : []));
    }
    showRows(table);
    [...headerRow(table).cells].forEach((cell, i) => {
      if (cell.hasAttribute("aria-sort"))
        cell.setAttribute(
          "aria-sort",
          i !== index ? "none" : direction > 0 ? "ascending" : "descending",
        );
    });
  };
  /* Tabela inteira trocada (htmx, tela que se redesenha): a ordem volta pela identidade dela. */
  const chosen = new Map();
  const identity = (table) =>
    table.id ||
    [
      table.parentElement?.closest("[id]")?.id,
      table.caption?.textContent.trim(),
      ...[...(headerRow(table)?.cells ?? [])].map((c) => c.textContent.trim()),
    ].join("|");
  const current = (table) => {
    const cells = [...(headerRow(table)?.cells ?? [])];
    const index = cells.findIndex((cell) =>
      /^(?:a|de)scending$/.test(cell.getAttribute("aria-sort") ?? ""),
    );
    return (
      index >= 0 && {
        index,
        direction:
          cells[index].getAttribute("aria-sort") === "ascending" ? 1 : -1,
      }
    );
  };
  const enhanceTable = (table) => {
    if (!sortable(table)) return;
    for (const cell of headerRow(table).cells) {
      if (
        cell.dataset.inSort === "off" ||
        cell.querySelector("a, button, input, select") ||
        !cell.textContent.trim() ||
        isActions(table, cell.cellIndex) ||
        cell.querySelector(
          ":scope > :is(.in-sr-only, .in-visually-hidden, .sr-only, .visually-hidden):only-child",
        )
      )
        continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "in-sort";
      button.dataset.inSortButton = "";
      button.append(...cell.childNodes);
      cell.append(button);
      if (!cell.hasAttribute("aria-sort"))
        cell.setAttribute("aria-sort", "none");
    }
    /* Conteúdo novo (htmx, por exemplo) respeita a ordem que a pessoa escolheu. */
    const active =
      table.dataset.inSorted !== undefined
        ? current(table)
        : chosen.get(identity(table));
    if (!active) return;
    table.dataset.inSorted = "";
    sortBy(table, active.index, active.direction);
  };

  /* ---- Menu do sistema ---- */
  /* A casca do React cuida do próprio menu. */
  const openMenu = () =>
    [...document.querySelectorAll('.in-system[data-in-menu="open"]')].find(
      (system) => !reactOwned(system),
    );
  const setMenu = (system, open, toggle) => {
    const sidebar = system.querySelector(".in-system__sidebar");
    const work = system.querySelector(".in-system__work");
    if (open) system.dataset.inMenu = "open";
    else delete system.dataset.inMenu;
    if (work) work.inert = open;
    for (const button of system.querySelectorAll("[data-in-menu-toggle]"))
      button.setAttribute("aria-expanded", String(open));
    if (open) sidebar?.querySelector("a, button")?.focus();
    else (toggle ?? system.querySelector("[data-in-menu-toggle]"))?.focus();
  };

  /* Com páginas, "selecionar todos" vale para as linhas à vista. */
  const boxesOf = (table, shown) =>
    [
      ...table.querySelectorAll("tbody input[type=checkbox]:not(:disabled)"),
    ].filter(
      (box) => !shown || !table.dataset.inPageSize || !box.closest("tr").hidden,
    );
  const syncSelection = (table) => {
    const all = table.querySelector("[data-in-select-all]");
    if (!all) return;
    const boxes = boxesOf(table);
    const count = boxes.filter((box) => box.checked).length;
    const near = boxesOf(table, true);
    const picked = near.filter((box) => box.checked).length;
    all.checked = picked > 0 && picked === near.length;
    all.indeterminate = picked > 0 && picked < near.length;
    for (const box of boxes)
      box.closest("tr").setAttribute("aria-selected", String(box.checked));
    const bar = all.dataset.inSelectAll
      ? document.getElementById(all.dataset.inSelectAll)
      : null;
    if (!bar) return;
    bar.hidden = count === 0;
    const label = bar.querySelector("[data-in-select-count]");
    if (label) label.textContent = String(count);
    for (const text of bar.querySelectorAll("[data-in-count]")) {
      text.hidden = (text.dataset.inCount === "one") !== (count === 1);
      const many = text.dataset.inCount === "many" && (text.firstElementChild ?? text);
      if (many) many.textContent = fill(many, "n", count);
    }
  };

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const sort = target.closest("[data-in-sort-button]");
    if (sort) {
      const cell = sort.closest("th, td");
      const table = sort.closest("table");
      table.dataset.inSorted = "";
      const choice = {
        index: cell.cellIndex,
        direction: cell.getAttribute("aria-sort") === "ascending" ? -1 : 1,
      };
      chosen.set(identity(table), choice);
      sortBy(table, choice.index, choice.direction);
      return;
    }
    const menu = target.closest("[data-in-menu-toggle]");
    if (menu) {
      const system = menu.closest(".in-system");
      if (system) setMenu(system, system.dataset.inMenu !== "open", menu);
      return;
    }
    const open = openMenu();
    if (
      open &&
      (!target.closest(".in-system__sidebar") ||
        target.closest(".in-system__sidebar a[href]"))
    )
      setMenu(open, false);
    const reveal = target.closest("[data-in-reveal]");
    if (reveal) {
      const field = document.getElementById(reveal.dataset.inReveal);
      if (field) showPassword(reveal, field, field.type === "password");
      return;
    }
    pieces(target, event);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    const open = openMenu();
    if (open) setMenu(open, false);
  });
  document.addEventListener("change", (event) => {
    const box = event.target;
    if (!(box instanceof HTMLInputElement) || box.type !== "checkbox") return;
    const table = box.closest("table");
    if (!table || reactOwned(table)) return;
    if (box.dataset.inSelectAll !== undefined)
      for (const item of boxesOf(table, true)) item.checked = box.checked;
    syncSelection(table);
    tell(
      table,
      "change",
      boxesOf(table)
        .filter((item) => item.checked)
        .map((item) => item.value),
    );
  });

  /* ---- Peças ---- */
  /* Texto com lugar marcado, como "{n} selecionados". O modelo fica guardado no elemento. */
  const fill = (node, name, value) =>
    (node.dataset.inTemplate ??= node.textContent).replace(
      `{${name}}`,
      () => value,
    );
  const byId = (id) => (id ? document.getElementById(id) : null);
  /* `false` quando o produto chamou preventDefault(). */
  const tell = (node, name, detail = null) =>
    node.dispatchEvent(
      new CustomEvent(`in-${name}`, {
        bubbles: true,
        cancelable: true,
        detail,
      }),
    );
  const swapText = (node, text) => {
    const old = node.textContent;
    node.textContent = text;
    return old;
  };

  /* Diálogo e gaveta. data-in-dialog="open" abre; vazio fecha. */
  const syncDialog = (dialog) => {
    const open = dialog.dataset.inDialog === "open";
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  };
  const trapTab = (event, dialog) => {
    const items = [
      ...dialog.querySelectorAll(
        'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]',
      ),
    ].filter((item) => item.getClientRects().length);
    const edge = event.shiftKey ? items[0] : items.at(-1);
    const at = document.activeElement;
    if (items.length && at !== edge && !(event.shiftKey && at === dialog))
      return;
    event.preventDefault();
    (event.shiftKey ? items.at(-1) : items[0] ?? dialog)?.focus();
  };

  /* Botão que abre um painel logo abaixo: aviso flutuante e "Mais" das seções. */
  const expand = (button, open) => {
    button.setAttribute("aria-expanded", String(open));
    const panel = byId(button.getAttribute("aria-controls"));
    if (panel) panel.hidden = !open;
  };
  const expanded = (except) =>
    [
      ...document.querySelectorAll(
        "[data-in-popover] > button[aria-expanded=true]",
      ),
    ].filter((button) => !except || !button.parentElement.contains(except));

  /* Abas. */
  const selectTab = (tab, focus) => {
    const list = tab.closest("[data-in-tabs]");
    const tabs = [...list.querySelectorAll("[role=tab]")];
    const change = tab.getAttribute("aria-selected") !== "true";
    if (change) {
      const panels = tabs.map((item) =>
        byId(item.getAttribute("aria-controls")),
      );
      const own = new Set(panels).size === tabs.length;
      tabs.forEach((item, index) => {
        item.setAttribute("aria-selected", String(item === tab));
        item.tabIndex = item === tab ? 0 : -1;
        if (own && panels[index]) panels[index].hidden = item !== tab;
      });
      const sections = list.closest("[data-in-sections]");
      if (sections) fitSections(sections);
    }
    if (focus) tab.focus();
    if (change) tell(list, "change", tab.dataset.inDetail ?? tab.id);
  };
  const moveTab = (event, tab) => {
    const list = tab.closest("[data-in-tabs]");
    const vertical = list.getAttribute("aria-orientation") === "vertical";
    const rtl = getComputedStyle(list).direction === "rtl";
    const tabs = [...list.querySelectorAll("[role=tab]:not(:disabled)")].filter(
      (item) => !item.hidden,
    );
    const at = tabs.indexOf(tab);
    const [next, previous] = vertical
      ? ["ArrowDown", "ArrowUp"]
      : rtl
        ? ["ArrowLeft", "ArrowRight"]
        : ["ArrowRight", "ArrowLeft"];
    const to = {
      [next]: (at + 1) % tabs.length,
      [previous]: (at - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    selectTab(tabs[to], true);
  };

  /* Seções: o que não cabe vai para "Mais", e a atual sempre aparece. */
  let counter = 0;
  const sectionOf = new WeakMap();
  const buildMore = (root) => {
    const more = document.createElement("div");
    more.className = "in-section-nav__more";
    more.dataset.inPopover = "";
    const id = `in-more-${++counter}`;
    more.innerHTML = `<button type="button" class="in-section-nav__item" aria-expanded="false" aria-controls="${id}"><span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg></button><ul id="${id}" class="in-section-nav__menu" hidden></ul>`;
    more.querySelector("span").textContent = root.dataset.inSections;
    return more;
  };
  const isCurrent = (entry) =>
    entry.matches("[aria-selected=true]") ||
    Boolean(entry.querySelector("[aria-current]"));
  const fitSections = (root) => {
    const list = root.querySelector(".in-section-nav__list");
    const bar = list?.parentElement;
    if (!bar?.clientWidth) return;
    const entries = [...list.children];
    if (root.dataset.inSections) {
      const more =
        root.querySelector(".in-section-nav__more") ??
        bar.appendChild(buildMore(root));
      for (const entry of [...entries, more]) entry.hidden = false;
      const gap = parseFloat(getComputedStyle(bar).columnGap) || 0;
      const width = (node) => node.getBoundingClientRect().width + gap;
      const widths = entries.map(width);
      const at = entries.findIndex(isCurrent);
      const total = widths.reduce((sum, value) => sum + value, -gap);
      let room = bar.clientWidth - width(more) - (widths[at] ?? 0);
      let full = false;
      const rest =
        total <= bar.clientWidth
          ? []
          : entries.filter((_, index) => {
              if (index === at) return false;
              full ||= widths[index] > room;
              if (!full) room -= widths[index];
              return full;
            });
      more.hidden = !rest.length;
      for (const entry of rest) entry.hidden = true;
      if (!rest.length) expand(more.firstElementChild, false);
      more.lastElementChild.replaceChildren(
        ...rest.map((entry) => {
          const item = document.createElement("li");
          const tab = entry.matches("[role=tab]");
          const copy = tab
            ? Object.assign(document.createElement("button"), {
                type: "button",
                className: "in-section-nav__item",
                textContent: entry.textContent,
                disabled: entry.disabled,
              })
            : entry.firstElementChild.cloneNode(true);
          if (tab) sectionOf.set(copy, entry);
          item.append(copy);
          return item;
        }),
      );
    }
    const current = entries.find(isCurrent);
    if (!current) return;
    const [a, b] = [
      current.getBoundingClientRect(),
      list.getBoundingClientRect(),
    ];
    if (a.left < b.left) list.scrollLeft -= b.left - a.left;
    else if (a.right > b.right) list.scrollLeft += a.right - b.right;
  };
  /* Ambiente de teste, como o jsdom, não mede tela. */
  const sizes = window.ResizeObserver && new ResizeObserver((entries) => {
    for (const { target } of entries)
      if (target.isConnected) fitSections(target);
      else sizes.unobserve(target);
  });

  /* Senha: com data-in-hide="Ocultar|Ocultar senha", o nome do botão diz o estado. */
  const showPassword = (button, field, show) => {
    field.type = show ? "text" : "password";
    if (button.dataset.inHide === undefined)
      return button.setAttribute("aria-pressed", String(show));
    button.dataset.inShow ??= `${button.textContent}|${button.getAttribute("aria-label")}`;
    const [text, name] = (
      show ? button.dataset.inHide : button.dataset.inShow
    ).split("|");
    button.textContent = text;
    button.setAttribute("aria-label", name);
  };
  const setRule = (rule, met) => {
    rule.toggleAttribute("data-in-met", met);
    const [yes, no] = (rule.dataset.inSaid ?? "|").split("|");
    const said = rule.querySelector(".in-sr-only");
    if (said) said.textContent = `: ${met ? yes : no}`;
  };
  const rulesOf = (field) => [
    ...(byId(`${field.id}-rules`)?.querySelectorAll("[data-in-rule]") ?? []),
  ];
  const leaked = new WeakSet();
  const leakTimers = new WeakMap();
  const checkPassword = (field) => {
    const { value } = field;
    const rules = rulesOf(field);
    let long = true;
    for (const rule of rules) {
      if (rule.dataset.inRule === "leak") continue;
      const met = value.length >= Number(rule.dataset.inRule);
      long &&= met;
      setRule(rule, met);
    }
    const leak = rules.find((rule) => rule.dataset.inRule === "leak");
    clearTimeout(leakTimers.get(field));
    leaked.delete(field);
    if (leak) {
      setRule(leak, false);
      if (long)
        leakTimers.set(
          field,
          setTimeout(
            () =>
              tell(field, "leak", {
                password: value,
                /* true: vazou. false: não vazou. Sem valor: não deu para saber. */
                reply(found) {
                  if (field.value !== value) return;
                  leak.hidden = found === undefined;
                  if (found) leaked.add(field);
                  setRule(leak, found === false);
                  if (!found) markRefused(field, false);
                },
              }),
            400,
          ),
        );
    }
    if (long) markRefused(field, false);
    return long;
  };
  const markRefused = (field, refused) => {
    const id = `${field.id}-message`;
    const old = byId(id);
    if (!refused) {
      if (!old?.dataset.inRefused) return;
      old.remove();
      field.setAttribute("aria-invalid", "false");
      field.setAttribute(
        "aria-describedby",
        (field.getAttribute("aria-describedby") ?? "").replace(` ${id}`, ""),
      );
      return;
    }
    if (old) return;
    const message = document.createElement("p");
    message.id = id;
    message.className = "in-field__message in-field__message--error";
    message.setAttribute("role", "alert");
    message.dataset.inRefused = "1";
    message.textContent = field.dataset.inUnmet;
    field.closest(".in-field").append(message);
    field.setAttribute("aria-invalid", "true");
    field.setAttribute(
      "aria-describedby",
      `${field.getAttribute("aria-describedby") ?? ""} ${id}`,
    );
  };

  /* Envio em andamento. Num envio comum a página muda; em tela sem recarga, o produto chama
     Inteiro.pending(form, true) e, no fim, Inteiro.pending(form, false). */
  const pending = (form, on = true) => {
    form
      .closest(".in-access")
      ?.toggleAttribute("data-in-pending", on);
    for (const field of form.querySelectorAll("input:not([type=hidden])")) {
      if (on && !field.readOnly) field.dataset.inLocked = "";
      if (field.dataset.inLocked !== undefined) field.readOnly = on;
      if (!on) delete field.dataset.inLocked;
    }
    for (const button of form.querySelectorAll("[data-in-pending-label]")) {
      if (on === (button.getAttribute("aria-busy") === "true")) continue;
      if (on) {
        button.dataset.inIdle = swapText(button, button.dataset.inPendingLabel);
        button.setAttribute("aria-busy", "true");
        button.setAttribute("aria-disabled", "true");
      } else {
        button.textContent = button.dataset.inIdle;
        button.removeAttribute("aria-busy");
        button.removeAttribute("aria-disabled");
      }
      const status = button.parentElement.querySelector("[role=status]");
      if (status) status.textContent = on ? button.textContent : "";
    }
  };
  /* Aviso de alterações não salvas. Em tela sem recarga, o produto chama Inteiro.saved(form). */
  const dirty = (form, on) => {
    for (const note of form?.querySelectorAll("[data-in-dirty]") ?? [])
      note.textContent = on ? note.dataset.inDirty : "";
  };
  const saved = (form) => dirty(form, false);

  /* data-in-wait="60|Enviar de novo em {t}|Enviar de novo" */
  const wait = (button) => {
    const [seconds, during, after] = button.dataset.inWait.split("|");
    const end = Date.now() + Number(seconds) * 1000;
    button.disabled = true;
    const tick = () => {
      if (!button.isConnected) return;
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      button.textContent = left
        ? during.replace(
            "{t}",
            `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`,
          )
        : after;
      if (left) return setTimeout(tick, 1000);
      button.disabled = false;
      if (button.type === "submit")
        button.classList.replace("in-button--secondary", "in-button--primary");
    };
    tick();
  };
  const localDay = () => {
    const now = new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
      .map((part) => String(part).padStart(2, "0"))
      .join("-");
  };

  /* Cliques das peças. */
  const pieces = (target, event) => {
    const hit = (name) => target.closest(`[data-in-${name}]`);
    const opener = hit("open");
    if (opener) {
      const dialog = byId(opener.dataset.inOpen);
      if (dialog) dialog.dataset.inDialog = "open";
      return;
    }
    if (hit("close")) return hit("close").closest("dialog")?.close();
    if (hit("menu-close")) {
      const system = target.closest(".in-system");
      if (system) setMenu(system, false);
      return;
    }
    const tab = target.closest("[data-in-tabs] [role=tab]");
    if (tab) return selectTab(tab);
    const trigger = target.closest("[data-in-popover] > button[aria-expanded]");
    if (trigger)
      return expand(trigger, trigger.getAttribute("aria-expanded") !== "true");
    const menu = target.closest(".in-section-nav__menu");
    if (menu) {
      const section = sectionOf.get(target.closest("button"));
      expand(menu.previousElementSibling, false);
      if (section) selectTab(section, true);
      return;
    }
    const dismiss = hit("dismiss");
    if (dismiss) {
      const note = dismiss.closest(".in-alert, .in-badge");
      if (note && tell(note, "dismiss")) note.hidden = true;
      return;
    }
    const edit = hit("edit-open");
    if (edit) {
      const form = edit.nextElementSibling;
      const field = form.querySelector("input");
      field.value = edit.textContent;
      edit.hidden = true;
      form.hidden = false;
      return field.focus();
    }
    if (hit("edit-cancel")) return endEdit(target.closest("[data-in-edit]"));
    const view = hit("view-toggle");
    if (view) {
      const calendar = view.closest(".in-calendar");
      const list = calendar.dataset.inView !== "list";
      if (list) calendar.dataset.inView = "list";
      else delete calendar.dataset.inView;
      view.dataset.inViewToggle = swapText(view, view.dataset.inViewToggle);
      return;
    }
    const more = hit("more");
    if (more) {
      const open = more.getAttribute("aria-expanded") !== "true";
      more.setAttribute("aria-expanded", String(open));
      for (const item of more.parentElement.querySelectorAll("[data-in-extra]"))
        item.hidden = !open;
      more.dataset.inMore = swapText(
        more.firstElementChild,
        more.dataset.inMore,
      );
      return;
    }
    const clear = hit("select-clear");
    if (clear) {
      const table = byId(clear.dataset.inSelectClear);
      /* A barra some com o botão; o foco volta para a tabela. */
      table.querySelector("[data-in-select-all]")?.focus();
      for (const box of boxesOf(table)) box.checked = false;
      syncSelection(table);
      tell(table, "change", []);
      return;
    }
    const reset = hit("search-clear");
    if (reset) {
      const id = reset.dataset.inSearchClear;
      const field = document.querySelector(`[data-in-search="${CSS.escape(id)}"]`);
      if (field) {
        field.value = "";
        field.focus();
      }
      return showRows(byId(id), { query: "", page: 1 });
    }
    const step = hit("page");
    if (step) {
      const nav = step.closest("[data-in-pagination]");
      const page =
        Number(nav.dataset.inPagination.split("/")[0]) +
        Number(step.dataset.inPage);
      const table = byId(nav.dataset.inPages);
      if (table) showRows(table, { page });
      tell(nav, "page", page);
      return;
    }
    const action = hit("action");
    if (action) {
      if (action.getAttribute("aria-disabled") === "true")
        return event.preventDefault();
      let detail = action.dataset.inDetail ?? null;
      if (detail === "today") detail = localDay().slice(0, 7);
      const go = tell(action, action.dataset.inAction, detail);
      if (go && action.dataset.inWait) wait(action);
    }
  };
  const endEdit = (form) => {
    form.hidden = true;
    form.previousElementSibling.hidden = false;
    form.previousElementSibling.focus();
  };

  document.addEventListener("pointerdown", (event) => {
    for (const button of expanded(event.target)) expand(button, false);
  });
  document.addEventListener("focusout", (event) => {
    const more = event.target.closest?.(".in-section-nav__more");
    if (more && event.relatedTarget && !more.contains(event.relatedTarget))
      expand(more.firstElementChild, false);
  });
  for (const type of ["pointerover", "focusin"])
    document.addEventListener(type, (event) => {
      const tip = event.target.closest?.("[data-in-tooltip]");
      if (tip && !tip.contains(event.relatedTarget))
        tip.querySelector("[role=tooltip]").hidden = false;
    });
  document.addEventListener("keydown", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const tab = target.closest("[data-in-tabs] [role=tab]");
    if (tab) return moveTab(event, tab);
    const dialog = target.closest("dialog[data-in-dialog]");
    if (event.key === "Tab" && dialog) return trapTab(event, dialog);
    if (event.key !== "Escape") return;
    const tip = target.closest("[data-in-tooltip]");
    if (tip) tip.querySelector("[role=tooltip]").hidden = true;
    const edit = target.closest("[data-in-edit]");
    if (edit) return endEdit(edit);
    const open = expanded().find((button) =>
      button.parentElement.contains(target),
    );
    if (!open) return;
    event.preventDefault();
    expand(open, false);
    open.focus();
  });
  /* "close" não sobe pela página: só a captura o vê. */
  document.addEventListener(
    "close",
    (event) => {
      if (event.target.dataset?.inDialog) event.target.dataset.inDialog = "";
    },
    true,
  );
  /* Na captura, o produto já recebe o valor limpo. */
  document.addEventListener(
    "input",
    (event) => {
      const field = event.target;
      if (!(field instanceof Element)) return;
      if (field.dataset.inCode) {
        /* Aceita "481 200" e "481-200" colados da mensagem. */
        const digits = field.value
          .replace(/\D/g, "")
          .slice(0, Number(field.dataset.inCode));
        if (digits !== field.value) field.value = digits;
      }
      if (field.dataset.inUnmet !== undefined) checkPassword(field);
      if (field.dataset.inSearch)
        showRows(byId(field.dataset.inSearch), { query: field.value, page: 1 });
      else if (!field.closest("[data-in-edit]")) dirty(field.form, true);
    },
    true,
  );
  document.addEventListener("change", (event) => {
    const frame = event.target.closest?.("[data-in-file]");
    if (frame) showFiles(frame);
  });
  const showFiles = (frame) => {
    const names = Array.from(
      frame.querySelector("input").files ?? [],
      (file) => file.name,
    );
    frame.querySelector(".in-file__names").textContent =
      names.join(", ") || frame.dataset.inFile;
  };
  document.addEventListener("reset", (event) => {
    /* O campo só fica vazio depois do evento. */
    setTimeout(() => {
      event.target.querySelectorAll("[data-in-file]").forEach(showFiles);
      dirty(event.target, false);
    });
  });
  document.addEventListener(
    "submit",
    (event) => {
      const form = event.target;
      const refused = [...form.querySelectorAll("[data-in-unmet]")].filter(
        (field) => !checkPasswordNow(field),
      );
      if (!refused.length && !form.querySelector("[aria-busy=true][data-in-pending-label]"))
        return;
      event.preventDefault();
      event.stopImmediatePropagation();
      for (const field of refused) markRefused(field, true);
    },
    true,
  );
  const checkPasswordNow = (field) =>
    !leaked.has(field) &&
    rulesOf(field).every(
      (rule) =>
        rule.dataset.inRule === "leak" ||
        field.value.length >= Number(rule.dataset.inRule),
    );
  /* Por último, depois dos ouvintes do produto. */
  window.addEventListener("submit", (event) => {
    const form = event.target;
    if (form.matches("[data-in-edit]")) {
      event.preventDefault();
      const { value } = form.querySelector("input");
      const button = form.previousElementSibling;
      if (tell(form, "save", value)) {
        button.textContent = value;
        button.setAttribute("aria-label", `${form.dataset.inEdit}: ${value}`);
      }
      return endEdit(form);
    }
    /* Ao enviar, a senha volta a ficar oculta: o navegador não a guarda como texto. */
    for (const button of form.querySelectorAll("[data-in-hide]")) {
      const field = byId(button.dataset.inReveal);
      if (field?.type === "text") showPassword(button, field, false);
    }
    if (event.defaultPrevented) return;
    dirty(form, false);
    if (form.closest(".in-access")) pending(form);
  });
  /* Voltar pelo navegador mostra a página como estava: o envio já acabou. */
  addEventListener("pageshow", (event) => {
    if (event.persisted)
      document.querySelectorAll(".in-access form").forEach((form) => pending(form, false));
  });
  /* Tela que alarga com o menu aberto: a gaveta deixa de existir. */
  matchMedia("(min-width: 768px)").addEventListener("change", () => {
    const open = openMenu();
    if (open) setMenu(open, false);
  });

  const enhance = (root) => {
    const each = (selector, run) => {
      if (root.matches(selector)) run(root);
      root.querySelectorAll(selector).forEach(run);
    };
    each("dialog[data-in-dialog=open]", syncDialog);
    each("[data-in-sections]", (node) => sizes?.observe(node));
    each("[data-in-wait]:disabled", wait);
    each("[data-in-unlock]", (button) => {
      const left = Number(button.dataset.inUnlock) - Date.now();
      /* setTimeout não aceita mais que 24,8 dias. */
      setTimeout(() => tell(button, "unlock"), Math.min(Math.max(0, left), 2 ** 31 - 1));
    });
    each(".in-calendar[data-in-today]", (calendar) => {
      const day = localDay();
      calendar
        .querySelector(`td > time[datetime="${day}"]`)
        ?.parentElement.setAttribute("aria-current", "date");
      const item = calendar.querySelector(`[data-in-day="${day}"]`);
      if (!item || item.hasAttribute("aria-current")) return;
      item.setAttribute("aria-current", "date");
      const badge = document.createElement("span");
      badge.className = "in-badge";
      badge.textContent = calendar.dataset.inToday;
      item.firstElementChild.append(badge);
    });
    each("table[data-in-page-size]", syncSelection);
  };

  /* ---- Conteúdo que chega depois ---- */
  const observer = new MutationObserver((records) => {
    const tables = new Set();
    for (const { target, addedNodes, type } of records) {
      if (type === "attributes") {
        if (target.matches("[data-in-dialog]")) syncDialog(target);
        else {
          const sections = target.closest("[data-in-sections]");
          if (sections && !target.closest(".in-section-nav__more"))
            fitSections(sections);
        }
        continue;
      }
      if (!addedNodes.length) continue;
      const own = target.closest?.(".in-section-nav__more");
      const changed = !own && target.closest?.("[data-in-sections]");
      if (changed) fitSections(changed);
      const owner = target.closest?.("table.in-table");
      if (owner) tables.add(owner);
      for (const node of addedNodes)
        if (node instanceof Element) {
          if (!own && !node.matches(".in-section-nav__more")) enhance(node);
          if (node.matches("table.in-table")) tables.add(node);
          node
            .querySelectorAll("table.in-table")
            .forEach((table) => tables.add(table));
          if (
            node.matches("[data-in-theme-toggle], [data-in-theme-choice]") ||
            node.querySelector("[data-in-theme-toggle], [data-in-theme-choice]")
          )
            window.InteiroTheme?.sync();
        }
    }
    if (!tables.size) return;
    tables.forEach(enhanceTable);
    observer.takeRecords();
  });
  const start = () => {
    document.querySelectorAll("table.in-table").forEach(enhanceTable);
    enhance(document.body);
    /* A fonte que chega depois muda a largura das seções. */
    document.fonts?.ready.then(() =>
      document.querySelectorAll("[data-in-sections]").forEach(fitSections),
    );
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-current", "data-in-dialog"],
    });
  };
  window.Inteiro = { enhanceTable, sortBy, enhance, pending, saved };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();
