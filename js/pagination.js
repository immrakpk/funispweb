import { clamp, element, replaceChildren } from "./utils.js";

export const PAGE_SIZES = Object.freeze([8, 12, 20]);

export function paginate(items, requestedPage = 1, requestedPageSize = 8) {
  const safeItems = Array.isArray(items) ? items : [];
  const pageSize = PAGE_SIZES.includes(Number(requestedPageSize))
    ? Number(requestedPageSize)
    : 8;
  const totalItems = safeItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = clamp(Number.parseInt(requestedPage, 10) || 1, 1, totalPages);
  const startIndex = totalItems ? (page - 1) * pageSize : 0;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  return {
    items: safeItems.slice(startIndex, endIndex),
    page,
    pageSize,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
    hasPrevious: page > 1,
    hasNext: page < totalPages,
    previousPage: page > 1 ? page - 1 : 1,
    nextPage: page < totalPages ? page + 1 : totalPages,
  };
}

export function getPaginationItems(currentPage, totalPages, maximum = 7) {
  const safeTotal = Math.max(1, Number.parseInt(totalPages, 10) || 1);
  const current = clamp(
    Number.parseInt(currentPage, 10) || 1,
    1,
    safeTotal,
  );
  const maxItems = Math.max(7, Number.parseInt(maximum, 10) || 7);

  if (safeTotal <= maxItems) {
    return Array.from({ length: safeTotal }, (_, index) => index + 1);
  }

  if (current <= maxItems - 3) {
    return [
      ...Array.from({ length: maxItems - 2 }, (_, index) => index + 1),
      "ellipsis-end",
      safeTotal,
    ];
  }
  if (current >= safeTotal - (maxItems - 4)) {
    return [
      1,
      "ellipsis-start",
      ...Array.from(
        { length: maxItems - 2 },
        (_, index) => safeTotal - (maxItems - 3) + index,
      ),
    ];
  }

  const middleCount = maxItems - 4;
  const start = current - Math.floor(middleCount / 2);
  return [
    1,
    "ellipsis-start",
    ...Array.from({ length: middleCount }, (_, index) => start + index),
    "ellipsis-end",
    safeTotal,
  ];
}

function pageButton(label, page, { current = false, disabled = false } = {}) {
  return element("button", {
    className: `pagination__button${current ? " is-current" : ""}`,
    text: label,
    attrs: {
      type: "button",
      disabled,
      "aria-current": current ? "page" : null,
      "aria-label":
        typeof page === "number"
          ? current
            ? `Page ${page}, current page`
            : `Go to page ${page}`
          : label,
    },
    dataset: typeof page === "number" ? { page } : {},
  });
}

export function renderPagination(root, model, onNavigate) {
  if (!root || !model) return;
  const rootIsNavigation = root.matches?.("nav");
  const nav = rootIsNavigation
    ? root
    : element("nav", {
        className: "pagination",
        attrs: { "aria-label": "Game catalog pages" },
      });
  if (rootIsNavigation) {
    nav.classList.add("pagination");
    nav.setAttribute("aria-label", "Game catalog pages");
  }
  const list = element("ul", { className: "pagination__list" });

  const controls = [
    {
      label: "First",
      aria: "Go to first page",
      page: 1,
      disabled: !model.hasPrevious,
      className: "pagination__button pagination__button--edge",
    },
    {
      label: "Previous",
      aria: "Go to previous page",
      page: model.previousPage,
      disabled: !model.hasPrevious,
      className: "pagination__button pagination__button--previous",
    },
  ];

  for (const control of controls) {
    const button = element("button", {
      className: control.className,
      text: control.label,
      attrs: {
        type: "button",
        disabled: control.disabled,
        "aria-label": control.aria,
      },
      dataset: { page: control.page },
    });
    list.append(element("li", {}, button));
  }

  for (const item of getPaginationItems(model.page, model.totalPages)) {
    if (typeof item !== "number") {
      list.append(
        element(
          "li",
          {},
          element("span", {
            className: "pagination__ellipsis",
            text: "…",
            attrs: { "aria-hidden": "true" },
          }),
        ),
      );
      continue;
    }
    list.append(
      element(
        "li",
        {},
        pageButton(String(item), item, { current: item === model.page }),
      ),
    );
  }

  const trailingControls = [
    {
      label: "Next",
      aria: "Go to next page",
      page: model.nextPage,
      disabled: !model.hasNext,
      className: "pagination__button pagination__button--next",
    },
    {
      label: "Last",
      aria: "Go to last page",
      page: model.totalPages,
      disabled: !model.hasNext,
      className: "pagination__button pagination__button--edge",
    },
  ];
  for (const control of trailingControls) {
    const button = element("button", {
      className: control.className,
      text: control.label,
      attrs: {
        type: "button",
        disabled: control.disabled,
        "aria-label": control.aria,
      },
      dataset: { page: control.page },
    });
    list.append(element("li", {}, button));
  }

  nav.append(list);
  nav.onclick = (event) => {
    const button = event.target.closest("button[data-page]");
    if (!button || button.disabled) return;
    const page = Number.parseInt(button.dataset.page, 10);
    if (Number.isInteger(page) && page >= 1 && page !== model.page) {
      onNavigate?.(page);
    }
  };
  if (rootIsNavigation) replaceChildren(nav, list);
  else replaceChildren(root, nav);
}
