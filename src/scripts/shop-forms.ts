import {
  DATE_PART_DIGIT_COUNT,
  EVENT_DATE_DIGIT_COUNT,
  EVENT_DATE_TEXT_LIMIT,
  MAXIMUM_DAY,
  MAXIMUM_MONTH,
  POSTAL_CODE_DIGIT_COUNT,
  POSTAL_CODE_PREFIX_LENGTH,
  YEAR_SLICE_END,
} from "#shop/shop-constants.ts";
import { copy, formatCopyText } from "#source/copy.ts";

type ShopFormDependencies = {
  whatsappNumber: string;
};

export function initializeShopForms(dependencies: ShopFormDependencies) {
  const { whatsappNumber } = dependencies;
  const eventDateInput = document.querySelector("[data-part='event-date']");
  const eventDateHint = document.querySelector("[data-part='event-date-hint']");
  function maskEventDate(raw) {
    let digits = raw.replace(/\D/g, "").slice(0, EVENT_DATE_DIGIT_COUNT);
    if (digits.length && digits[0] > "3") {
      digits = `0${digits}`;
    }
    let day = digits.slice(0, DATE_PART_DIGIT_COUNT);
    let rest = digits.slice(DATE_PART_DIGIT_COUNT);
    if (day.length === DATE_PART_DIGIT_COUNT) {
      const dayNumber = Number(day);
      if (dayNumber < 1) {
        day = "01";
      } else if (dayNumber > MAXIMUM_DAY) {
        day = "31";
      }
    }
    if (rest.length && rest[0] > "1") {
      rest = `0${rest}`;
    }
    let month = rest.slice(0, DATE_PART_DIGIT_COUNT);
    const year = rest.slice(DATE_PART_DIGIT_COUNT, YEAR_SLICE_END);
    if (month.length === DATE_PART_DIGIT_COUNT) {
      const monthNumber = Number(month);
      if (monthNumber < 1) {
        month = "01";
      } else if (monthNumber > MAXIMUM_MONTH) {
        month = "12";
      }
    }
    let text = day;
    if (month.length || digits.length > DATE_PART_DIGIT_COUNT) {
      text += `/${month}`;
    }
    if (year.length || rest.length > DATE_PART_DIGIT_COUNT) {
      text += `/${year}`;
    }
    return text.slice(0, EVENT_DATE_TEXT_LIMIT);
  }
  function eventDateMessage(value) {
    if (!value) {
      return "";
    }
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
    if (!match) {
      return copy.text.eventDateFormatHint;
    }
    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    if (month < 1 || month > MAXIMUM_MONTH || day < 1) {
      return copy.text.eventDateDayMonthHint;
    }
    const maxDay = new Date(year, month, 0).getDate();
    if (day > maxDay) {
      return copy.text.eventDateDayMonthHint;
    }
    return "";
  }
  function syncEventDate(showMessage) {
    if (!eventDateInput) {
      return "";
    }
    const message = eventDateMessage(eventDateInput.value.trim());
    eventDateInput.setCustomValidity(message);
    if (eventDateHint) {
      eventDateHint.textContent = showMessage ? message : "";
    }
    return message;
  }
  eventDateInput?.addEventListener("input", () => {
    eventDateInput.value = maskEventDate(eventDateInput.value);
    syncEventDate(false);
  });
  eventDateInput?.addEventListener("blur", () => {
    syncEventDate(true);
  });
  function maskPostalCode(raw) {
    const digits = raw.replace(/\D/g, "").slice(0, POSTAL_CODE_DIGIT_COUNT);
    if (digits.length <= POSTAL_CODE_PREFIX_LENGTH) {
      return digits;
    }
    return `${digits.slice(0, POSTAL_CODE_PREFIX_LENGTH)}-${digits.slice(POSTAL_CODE_PREFIX_LENGTH)}`;
  }
  const customSelect = document.querySelector(".custom-select");
  const customSelectButton = document.querySelector("[data-part='categoria']");
  const customSelectList = document.querySelector("[data-part='categoria-list']");
  const customSelectInput = customSelect?.querySelector('input[name="categoria"]');
  function closeCustomSelect() {
    if (!customSelect || !customSelectButton || !customSelectList) {
      return;
    }
    customSelect.removeAttribute("data-open");
    customSelectButton.setAttribute("aria-expanded", "false");
    customSelectList.hidden = true;
  }
  function openCustomSelect() {
    if (!customSelect || !customSelectButton || !customSelectList) {
      return;
    }
    customSelect.setAttribute("data-open", "");
    customSelectButton.setAttribute("aria-expanded", "true");
    customSelectList.hidden = false;
    const current = customSelectList.querySelector('[aria-selected="true"]');
    current?.focus();
  }
  function chooseCustomOption(option) {
    if (!option || !customSelectButton || !customSelectInput || !customSelectList) {
      return;
    }
    customSelectList.querySelectorAll('[role="option"]').forEach((item) => {
      item.setAttribute("aria-selected", String(item === option));
    });
    customSelectButton.textContent = option.textContent;
    customSelectInput.value = option.dataset.value || option.textContent;
    closeCustomSelect();
    customSelectButton.focus();
  }
  customSelectButton?.addEventListener("click", () => {
    if (customSelectButton.getAttribute("aria-expanded") === "true") {
      closeCustomSelect();
    } else {
      openCustomSelect();
    }
  });
  customSelectList?.addEventListener("click", (event) => {
    const option = event.target.closest('[role="option"]');
    if (option) {
      chooseCustomOption(option);
    }
  });
  customSelectButton?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openCustomSelect();
    }
  });
  customSelectList?.addEventListener("keydown", (event) => {
    const options = [...customSelectList.querySelectorAll('[role="option"]')];
    const index = options.indexOf(document.activeElement);
    switch (event.key) {
      case "Escape": {
        event.preventDefault();
        closeCustomSelect();
        break;
      }
      case "ArrowDown": {
        event.preventDefault();
        options[Math.min(options.length - 1, index + 1)]?.focus();
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        options[Math.max(0, index - 1)]?.focus();
        break;
      }
      case "Enter": {
        event.preventDefault();
        chooseCustomOption(document.activeElement);
        break;
      }
      case " ": {
        event.preventDefault();
        chooseCustomOption(document.activeElement);
        break;
      }
    }
  });
  document.addEventListener("click", (event) => {
    if (!customSelect?.contains(event.target)) {
      closeCustomSelect();
    }
  });
  const orderForm = document.querySelector("[data-part='custom-order-form']");
  orderForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (syncEventDate(true)) {
      eventDateInput?.reportValidity();
      eventDateInput?.focus();
      return;
    }
    const formData = new FormData(orderForm);
    const value = (name) => (formData.get(name) || "").toString().trim();
    const line = (label, text) =>
      formatCopyText(copy.text.whatsappFormLineTemplate, {
        label,
        value: text || copy.text.notProvidedLabel,
      });
    const lines = [
      copy.text.siteOrderWhatsAppGreeting,
      line(copy.text.nameLabel, value("nome")),
      line(copy.text.productFieldLabel, value("categoria")),
      line(copy.text.genderLabel, value("genero")),
      line(copy.text.primaryColorLabel, value("cor")),
      line(copy.text.childNameFieldLabel, value("crianca")),
      line(copy.text.ageLabel, value("idade")),
      line(copy.text.themeLabel, value("tema")),
      line(copy.text.pieceQuantityLabel, value("quantidade")),
      line(copy.text.eventDateFieldLabel, value("event-date")),
      line(copy.text.observationsLabel, value("observacoes")),
      line(copy.text.postalCodeLabel, value("postalCode")),
      line(copy.text.streetAddressFieldLabel, value("logradouro")),
      line(copy.text.addressNumberFieldLabel, value("numero")),
      line(copy.text.addressComplementFieldLabel, value("complemento")),
      line(copy.text.addressReferenceFieldLabel, value("referencia")),
      line(copy.text.neighborhoodFieldLabel, value("bairro")),
      line(copy.text.cityFieldLabel, value("cidade")),
      line(copy.text.stateFieldLabel, value("estado")),
    ];
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener");
  });
  return { maskPostalCode };
}
