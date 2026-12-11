const createdElement = document.createElement.bind(document);
document.createElement = (tag: string, options?: ElementCreationOptions) => {
  const element = createdElement(tag, options);
  decorateTree(element);
  return element;
};

const createdSvg = document.createElementNS.bind(document);
document.createElementNS = (namespace: string, tag: string) => {
  const element = createdSvg(namespace, tag);
  decorateTree(element);
  return element;
};

const writeAdjacentHtml = Element.prototype.insertAdjacentHTML;
Element.prototype.insertAdjacentHTML = function insertAdjacentHtml(position, html) {
  writeAdjacentHtml.call(this, position, html);
  decorateTree(this);
};

const writeAttribute = Element.prototype.setAttribute;
Element.prototype.setAttribute = function setElementAttribute(name, value) {
  writeAttribute.call(this, name, value);
  if (name === "data-tip" || name === "data-tip-position") {
    markTip(this);
  }
};

const dropAttribute = Element.prototype.removeAttribute;
Element.prototype.removeAttribute = function removeElementAttribute(name) {
  dropAttribute.call(this, name);
  if (name === "data-tip" || name === "data-tip-position") {
    markTip(this);
  }
};

function markTip(element: Element): void {
  element.toggleAttribute("data-tip-mark", element.hasAttribute("data-tip"));
  element.toggleAttribute(
    "data-tip-mark-bottom",
    element.getAttribute("data-tip-position") === "bottom",
  );
}

const innerHtml = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
if (innerHtml?.set && innerHtml.get) {
  const readInnerHtml = innerHtml.get;
  const writeInnerHtml = innerHtml.set;
  Object.defineProperty(Element.prototype, "innerHTML", {
    configurable: true,
    get() {
      return readInnerHtml.call(this);
    },

    set(value: string) {
      writeInnerHtml.call(this, value);
      decorateTree(this);
    },
  });
}

function decorateTree(root: ParentNode): void {
  const elements: Element[] = [];
  if (root instanceof Element) {
    elements.push(root);
  }
  elements.push(...root.querySelectorAll("*"));
  for (const element of elements) {
    markTip(element);
  }
}

export function initializeShopDom() {
  decorateTree(document.documentElement);
}
