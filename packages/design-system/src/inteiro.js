/* INTEIRO: comportamento padrão sem framework. Um <script defer>, sem inline, compatível com CSP e htmx.

   Tabelas: toda table.in-table com cabeçalho ganha ordenação.
     table[data-in-sort="off"] ou th[data-in-sort="off"]  não ordena
     table[data-in-sort="server"]  o servidor ordena; os links e o aria-sort vêm no HTML
     td[data-in-value="1234.5"]    valor de máquina, quando o texto não basta
   Também: [data-in-menu-toggle] (menu do .in-system), [data-in-reveal] (senha), [data-in-select-all]. */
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
  const sortBy = (table, index, direction) => {
    const collator = new Intl.Collator(
      document.documentElement.lang || undefined,
      { numeric: true, sensitivity: "base" },
    );
    for (const body of table.tBodies) {
      const rows = [...body.rows].map((row) => ({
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
        body.append(...ordered.map((item) => item.row));
    }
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

  const syncSelection = (table) => {
    const all = table.querySelector("[data-in-select-all]");
    if (!all) return;
    const boxes = [
      ...table.querySelectorAll("tbody input[type=checkbox]:not(:disabled)"),
    ];
    const count = boxes.filter((box) => box.checked).length;
    all.checked = count > 0 && count === boxes.length;
    all.indeterminate = count > 0 && count < boxes.length;
    for (const box of boxes)
      box.closest("tr").setAttribute("aria-selected", String(box.checked));
    const bar = all.dataset.inSelectAll
      ? document.getElementById(all.dataset.inSelectAll)
      : null;
    if (!bar) return;
    bar.hidden = count === 0;
    const label = bar.querySelector("[data-in-select-count]");
    if (label) label.textContent = String(count);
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
      if (!field) return;
      const show = field.type === "password";
      field.type = show ? "text" : "password";
      reveal.setAttribute("aria-pressed", String(show));
    }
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
      for (const item of table.querySelectorAll(
        "tbody input[type=checkbox]:not(:disabled)",
      ))
        item.checked = box.checked;
    syncSelection(table);
  });

  /* ---- Conteúdo que chega depois ---- */
  const observer = new MutationObserver((records) => {
    const tables = new Set();
    for (const { target, addedNodes } of records) {
      if (!addedNodes.length) continue;
      const owner = target.closest?.("table.in-table");
      if (owner) tables.add(owner);
      for (const node of addedNodes)
        if (node instanceof Element) {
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
    observer.observe(document.body, { childList: true, subtree: true });
  };
  window.Inteiro = { enhanceTable, sortBy };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", start);
  else start();
})();
