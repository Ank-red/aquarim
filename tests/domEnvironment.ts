/**
 * 外部パッケージ依存ゼロで Svelte 5 クライアントランタイム（`mount` / `flushSync` / `unmount`）と Top
 * Layer（`<dialog>` / `[popover]` Light Dismiss）・Observer 群を決定論的に実行するテスト用 DOM
 * 環境
 */

interface ListenerRecord {
  readonly callback: EventListenerOrEventListenerObject;
  readonly capture: boolean;
  readonly once: boolean;
}

function invokeListener(
  listener: EventListenerOrEventListenerObject,
  thisArg: unknown,
  event: TestEvent,
): void {
  const domEv = event as unknown as Event;
  if (typeof listener === "function") {
    listener.call(thisArg, domEv);
  } else {
    listener.handleEvent(domEv);
  }
}

function toKebabAttrKey(camelKey: string): string {
  return `data-${camelKey.replace(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`)}`;
}

/** W3C Event 互換のテストイベント基底クラス */
export class TestEvent {
  readonly type: string;
  readonly bubbles: boolean;
  readonly cancelable: boolean;
  defaultPrevented = false;
  cancelBubble = false;
  immediateStopped = false;
  target: TestEventTarget | null = null;
  currentTarget: TestEventTarget | null = null;
  eventPhase = 0;
  path: TestEventTarget[] = [];

  constructor(
    type: string,
    init?: { readonly bubbles?: boolean; readonly cancelable?: boolean },
  ) {
    this.type = type;
    this.bubbles = init?.bubbles ?? false;
    this.cancelable = init?.cancelable ?? false;
  }

  preventDefault(): void {
    if (this.cancelable) {
      this.defaultPrevented = true;
    }
  }

  stopPropagation(): void {
    this.cancelBubble = true;
  }

  stopImmediatePropagation(): void {
    this.cancelBubble = true;
    this.immediateStopped = true;
  }

  composedPath(): TestEventTarget[] {
    return [...this.path];
  }
}

/** キーボードイベント */
export class TestKeyboardEvent extends TestEvent {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly shiftKey: boolean;
  readonly altKey: boolean;
  readonly isComposing: boolean;
  readonly keyCode: number;
  readonly repeat: boolean;

  constructor(
    type: string,
    init?: {
      readonly key?: string;
      readonly ctrlKey?: boolean;
      readonly metaKey?: boolean;
      readonly shiftKey?: boolean;
      readonly altKey?: boolean;
      readonly isComposing?: boolean;
      readonly keyCode?: number;
      readonly repeat?: boolean;
      readonly bubbles?: boolean;
      readonly cancelable?: boolean;
    },
  ) {
    const opts = init ?? {};
    super(type, {
      bubbles: opts.bubbles ?? true,
      cancelable: opts.cancelable ?? true,
    });
    this.key = opts.key ?? "";
    this.ctrlKey = Boolean(opts.ctrlKey);
    this.metaKey = Boolean(opts.metaKey);
    this.shiftKey = Boolean(opts.shiftKey);
    this.altKey = Boolean(opts.altKey);
    this.isComposing = Boolean(opts.isComposing);
    this.keyCode = opts.keyCode ?? 0;
    this.repeat = Boolean(opts.repeat);
  }
}

/** マウス・ポインタイベント */
export class TestPointerEvent extends TestEvent {
  readonly clientX: number;
  readonly clientY: number;
  readonly button: number;
  readonly detail: number;
  readonly pointerId: number;
  readonly relatedTarget: TestEventTarget | null;

  constructor(
    type: string,
    init?: {
      readonly clientX?: number;
      readonly clientY?: number;
      readonly button?: number;
      readonly detail?: number;
      readonly pointerId?: number;
      readonly relatedTarget?: TestEventTarget | null;
      readonly bubbles?: boolean;
      readonly cancelable?: boolean;
    },
  ) {
    const defaultBubbles =
      type !== "pointerenter" &&
      type !== "pointerleave" &&
      type !== "mouseenter" &&
      type !== "mouseleave";
    super(type, {
      bubbles: init?.bubbles ?? defaultBubbles,
      cancelable: init?.cancelable ?? true,
    });
    this.clientX = init?.clientX ?? 0;
    this.clientY = init?.clientY ?? 0;
    this.button = init?.button ?? 0;
    this.detail = init?.detail ?? 1;
    this.pointerId = init?.pointerId ?? 1;
    this.relatedTarget = init?.relatedTarget ?? null;
  }
}

/** フォーカスイベント */
export class TestFocusEvent extends TestEvent {
  readonly relatedTarget: TestEventTarget | null;

  constructor(
    type: string,
    init?: {
      readonly relatedTarget?: TestEventTarget | null;
      readonly bubbles?: boolean;
    },
  ) {
    const defaultBubbles = type === "focusin" || type === "focusout";
    super(type, {
      bubbles: init?.bubbles ?? defaultBubbles,
      cancelable: false,
    });
    this.relatedTarget = init?.relatedTarget ?? null;
  }
}

/** Popover ToggleEvent */
class TestToggleEvent extends TestEvent {
  readonly oldState: "open" | "closed";
  readonly newState: "open" | "closed";

  constructor(
    type: string,
    init: {
      readonly oldState: "open" | "closed";
      readonly newState: "open" | "closed";
    },
  ) {
    super(type, { bubbles: false, cancelable: false });
    this.oldState = init.oldState;
    this.newState = init.newState;
  }
}

/** ドラッグイベント */
export class TestDragEvent extends TestPointerEvent {
  readonly dataTransfer: {
    readonly files: readonly { readonly name: string; readonly type: string }[];
  } | null;

  constructor(
    type: string,
    init?: {
      readonly relatedTarget?: TestEventTarget | null;
      readonly files?: readonly {
        readonly name: string;
        readonly type: string;
      }[];
    },
  ) {
    super(type, {
      relatedTarget: init?.relatedTarget ?? null,
      bubbles: true,
      cancelable: true,
    });
    const fileList = init?.files ?? [];
    this.dataTransfer = {
      files: fileList,
    };
  }
}

function resolveParentTarget(target: TestEventTarget): TestEventTarget | null {
  if (target instanceof TestNode) {
    if (target.parentNode) return target.parentNode;
    if (target.nodeType === 9) {
      return (target as unknown as TestDocument).defaultView;
    }
  }
  return null;
}

function collectPropagationChain(leaf: TestEventTarget): TestEventTarget[] {
  const chain: TestEventTarget[] = [];
  let cur: TestEventTarget | null = leaf;
  while (cur) {
    chain.push(cur);
    cur = resolveParentTarget(cur);
  }
  return chain;
}

/** W3C EventTarget 互換実装（Capture / Target / Bubble 3 フェーズ対応） */
class TestEventTarget {
  private readonly listeners = new Map<string, ListenerRecord[]>();

  addEventListener(
    type: string,
    callback: EventListenerOrEventListenerObject | null,
    options?: boolean | AddEventListenerOptions,
  ): void {
    if (!callback) return;
    const capture =
      typeof options === "boolean" ? options : Boolean(options?.capture);
    const once = typeof options === "object" ? Boolean(options?.once) : false;
    const list = this.listeners.get(type) ?? [];
    if (!list.some((r) => r.callback === callback && r.capture === capture)) {
      list.push({ callback, capture, once });
      this.listeners.set(type, list);
    }
  }

  removeEventListener(
    type: string,
    callback: EventListenerOrEventListenerObject | null,
    options?: boolean | EventListenerOptions,
  ): void {
    if (!callback) return;
    const capture =
      typeof options === "boolean" ? options : Boolean(options?.capture);
    const list = this.listeners.get(type);
    if (!list) return;
    this.listeners.set(
      type,
      list.filter((r) => !(r.callback === callback && r.capture === capture)),
    );
  }

  private runListenersAtPhase(event: TestEvent, capturePhase: boolean): void {
    const list = this.listeners.get(event.type);
    if (!list || list.length === 0) return;
    const snapshot = Array.from(list);
    for (const rec of snapshot) {
      if (rec.capture !== capturePhase) continue;
      if (rec.once) {
        this.removeEventListener(event.type, rec.callback, rec.capture);
      }
      Object.defineProperty(event, "currentTarget", {
        value: this,
        configurable: true,
        writable: true,
      });
      invokeListener(rec.callback, this, event);
      if (event.immediateStopped) break;
    }
  }

  dispatchEvent(rawEvent: Event | TestEvent): boolean {
    const event = rawEvent as unknown as TestEvent;
    event.cancelBubble = false;
    event.immediateStopped = false;
    event.target = this;

    const chain = collectPropagationChain(this);
    event.path = chain;

    // 1. Capture phase (root -> parent)
    event.eventPhase = 1;
    for (let i = chain.length - 1; i >= 1; i -= 1) {
      if (event.cancelBubble) break;
      chain[i]?.runListenersAtPhase(event, true);
    }

    // 2. Target phase
    if (!event.cancelBubble) {
      event.eventPhase = 2;
      this.runListenersAtPhase(event, true);
      if (!event.immediateStopped) {
        this.runListenersAtPhase(event, false);
      }
    }

    // 3. Bubble phase (parent -> root)
    if (event.bubbles && !event.cancelBubble) {
      event.eventPhase = 3;
      for (let i = 1; i < chain.length; i += 1) {
        if (event.cancelBubble) break;
        chain[i]?.runListenersAtPhase(event, false);
      }
    }

    // 4. Browser default action: Popover Light Dismiss (JS リスナー実行後に開いている [popover="auto"] 外の pointerdown を閉じる)
    if (
      event.type === "pointerdown" &&
      !event.defaultPrevented &&
      this instanceof TestNode
    ) {
      this.ownerDocument?.handlePopoverLightDismiss(this);
    }

    event.eventPhase = 0;
    return !event.defaultPrevented;
  }
}

interface ActiveMutationObserverRecord {
  readonly target: TestNode;
  readonly options: MutationObserverInit;
  readonly observer: TestMutationObserver;
}

const activeMutationObservers = new Set<ActiveMutationObserverRecord>();

function notifyMutationObservers(
  changedNode: TestNode,
  type: "childList" | "attributes",
  attributeName?: string,
): void {
  for (const rec of activeMutationObservers) {
    const matchesTarget =
      rec.target === changedNode ||
      (Boolean(rec.options.subtree) && rec.target.contains(changedNode));
    if (!matchesTarget) continue;
    if (type === "childList" && !rec.options.childList) continue;
    if (type === "attributes") {
      if (!rec.options.attributes) continue;
      if (
        rec.options.attributeFilter &&
        attributeName &&
        !rec.options.attributeFilter.includes(attributeName)
      ) {
        continue;
      }
    }
    rec.observer.scheduleFlush();
  }
}

function isNodeConnectedToDoc(start: TestNode): boolean {
  let cur: TestNode | null = start;
  while (cur) {
    if (cur.nodeType === 9) return true;
    cur = cur.parentNode;
  }
  return false;
}

/** W3C Node 互換基底クラス（Svelte 5 `init_operations` 向けにプロトタイプ getter を定義） */
class TestNode extends TestEventTarget {
  readonly nodeType: number;
  readonly nodeName: string;
  parentNode: TestNode | null = null;
  readonly childNodes: TestNode[] = [];
  ownerDocument: TestDocument | null = null;
  protected dataValue: string | null = null;

  constructor(
    nodeType: number,
    nodeName: string,
    ownerDoc: TestDocument | null,
  ) {
    super();
    this.nodeType = nodeType;
    this.nodeName = nodeName;
    this.ownerDocument = ownerDoc;
  }

  get firstChild(): TestNode | null {
    return this.childNodes[0] ?? null;
  }

  get lastChild(): TestNode | null {
    return this.childNodes.at(-1) ?? null;
  }

  get nextSibling(): TestNode | null {
    if (!this.parentNode) return null;
    const idx = this.parentNode.childNodes.indexOf(this);
    return idx >= 0 ? (this.parentNode.childNodes[idx + 1] ?? null) : null;
  }

  get previousSibling(): TestNode | null {
    if (!this.parentNode) return null;
    const idx = this.parentNode.childNodes.indexOf(this);
    return idx > 0 ? (this.parentNode.childNodes[idx - 1] ?? null) : null;
  }

  get isConnected(): boolean {
    return isNodeConnectedToDoc(this);
  }

  get nodeValue(): string | null {
    return this.dataValue;
  }

  set nodeValue(val: string | null) {
    this.dataValue = val ?? "";
  }

  get textContent(): string {
    if (this.nodeType === 3 || this.nodeType === 8) {
      return this.dataValue ?? "";
    }
    return this.childNodes
      .filter((c) => c.nodeType !== 8)
      .map((c) => c.textContent)
      .join("");
  }

  set textContent(val: string) {
    if (this.nodeType === 3 || this.nodeType === 8) {
      this.dataValue = String(val);
      return;
    }
    for (const c of Array.from(this.childNodes)) {
      c.parentNode = null;
    }
    this.childNodes.length = 0;
    if (val !== "") {
      const doc = this.ownerDocument;
      if (doc) {
        this.appendChild(doc.createTextNode(String(val)));
      }
    }
    notifyMutationObservers(this, "childList");
  }

  appendChild<T extends TestNode>(child: T): T {
    return this.insertBefore(child, null);
  }

  append(...nodes: TestNode[]): void {
    for (const n of nodes) {
      this.appendChild(n);
    }
  }

  prepend(...nodes: TestNode[]): void {
    const first = this.firstChild;
    for (const n of nodes) {
      this.insertBefore(n, first);
    }
  }

  insertBefore<T extends TestNode>(newNode: T, refNode: TestNode | null): T {
    if (newNode.nodeType === 11) {
      for (const fragChild of Array.from(newNode.childNodes)) {
        this.insertBefore(fragChild, refNode);
      }
      return newNode;
    }
    if (newNode.parentNode) {
      newNode.parentNode.removeChild(newNode);
    }
    if (this.ownerDocument) {
      setOwnerDocRecursive(newNode, this.ownerDocument);
    }
    if (refNode === null) {
      this.childNodes.push(newNode);
    } else {
      const idx = this.childNodes.indexOf(refNode);
      if (idx >= 0) {
        this.childNodes.splice(idx, 0, newNode);
      } else {
        this.childNodes.push(newNode);
      }
    }
    newNode.parentNode = this;
    notifyMutationObservers(this, "childList");
    return newNode;
  }

  removeChild<T extends TestNode>(child: T): T {
    const idx = this.childNodes.indexOf(child);
    if (idx >= 0) {
      this.childNodes.splice(idx, 1);
      child.parentNode = null;
      notifyMutationObservers(this, "childList");
    }
    return child;
  }

  remove(): void {
    this.parentNode?.removeChild(this);
  }

  before(...nodes: TestNode[]): void {
    const parent = this.parentNode;
    if (!parent) return;
    for (const n of nodes) {
      parent.insertBefore(n, this);
    }
  }

  after(...nodes: TestNode[]): void {
    const parent = this.parentNode;
    if (!parent) return;
    const ref = this.nextSibling;
    for (const n of nodes) {
      parent.insertBefore(n, ref);
    }
  }

  replaceWith(...nodes: TestNode[]): void {
    const parent = this.parentNode;
    if (!parent) return;
    const ref = this.nextSibling;
    parent.removeChild(this);
    for (const n of nodes) {
      parent.insertBefore(n, ref);
    }
  }

  contains(other: TestNode | null): boolean {
    let cur: TestNode | null = other;
    while (cur) {
      if (cur === this) return true;
      cur = cur.parentNode;
    }
    return false;
  }

  cloneNode(deep = false): TestNode {
    const doc = this.ownerDocument;
    if (this.nodeType === 3) {
      return new TestText(this.dataValue ?? "", doc);
    }
    if (this.nodeType === 8) {
      return new TestComment(this.dataValue ?? "", doc);
    }
    if (this.nodeType === 11) {
      const frag = new TestDocumentFragment(doc);
      if (deep) {
        for (const c of this.childNodes) {
          frag.appendChild(c.cloneNode(true));
        }
      }
      return frag;
    }
    if (this instanceof TestElement && doc) {
      const el = doc.createElement(this.tagName.toLowerCase());
      for (const [k, v] of this.attrMap.entries()) {
        el.setAttribute(k, v);
      }
      if (
        this instanceof TestTemplateElement &&
        el instanceof TestTemplateElement
      ) {
        if (deep) {
          for (const c of this.content.childNodes) {
            el.content.appendChild(c.cloneNode(true));
          }
        }
        return el;
      }
      if (deep) {
        for (const c of this.childNodes) {
          el.appendChild(c.cloneNode(true));
        }
      }
      return el;
    }
    return new TestNode(this.nodeType, this.nodeName, doc);
  }
}

function setOwnerDocRecursive(node: TestNode, doc: TestDocument): void {
  node.ownerDocument = doc;
  for (const child of node.childNodes) {
    setOwnerDocRecursive(child, doc);
  }
}

class TestText extends TestNode {
  constructor(text: string, ownerDoc: TestDocument | null) {
    super(3, "#text", ownerDoc);
    this.dataValue = text;
  }
}

class TestComment extends TestNode {
  constructor(text: string, ownerDoc: TestDocument | null) {
    super(8, "#comment", ownerDoc);
    this.dataValue = text;
  }
}

class TestDocumentFragment extends TestNode {
  constructor(ownerDoc: TestDocument | null) {
    super(11, "#document-fragment", ownerDoc);
  }

  querySelector<E extends TestElement = TestElement>(
    selector: string,
  ): E | null {
    return queryInSubtree<E>(this, selector, true)[0] ?? null;
  }

  querySelectorAll<E extends TestElement = TestElement>(selector: string): E[] {
    return queryInSubtree<E>(this, selector, false);
  }
}

class StyleDeclaration {
  private readonly props = new Map<string, string>();
  private readonly owner: TestElement;

  constructor(owner: TestElement) {
    this.owner = owner;
  }

  setProperty(name: string, value: string | null): void {
    if (value === null || value === "") {
      this.props.delete(name);
    } else {
      this.props.set(name, String(value));
    }
    this.syncAttr();
  }

  getPropertyValue(name: string): string {
    return this.props.get(name) ?? "";
  }

  removeProperty(name: string): string {
    const prev = this.props.get(name) ?? "";
    this.props.delete(name);
    this.syncAttr();
    return prev;
  }

  get cssText(): string {
    return Array.from(this.props.entries())
      .map(([k, v]) => `${k}: ${v};`)
      .join(" ");
  }

  set cssText(raw: string) {
    this.props.clear();
    for (const part of raw.split(";")) {
      const colon = part.indexOf(":");
      if (colon > 0) {
        const k = part.slice(0, colon).trim();
        const v = part.slice(colon + 1).trim();
        if (k && v) {
          this.props.set(k, v);
        }
      }
    }
    this.syncAttr();
  }

  private syncAttr(): void {
    const txt = this.cssText;
    if (txt) {
      this.owner.setRawStyleAttribute(txt);
    } else {
      this.owner.setRawStyleAttribute(null);
    }
  }
}

/** W3C Element / HTMLElement 互換クラス */
export class TestElement extends TestNode {
  readonly tagName: string;
  readonly attrMap = new Map<string, string>();
  readonly style: StyleDeclaration;
  readonly dataset: Record<string, string | undefined>;
  readonly classList: {
    add: (...tokens: string[]) => void;
    remove: (...tokens: string[]) => void;
    toggle: (token: string, force?: boolean) => boolean;
    contains: (token: string) => boolean;
  };
  popoverOpen = false;
  private readonly capturedPointerIds = new Set<number>();
  customRect: DOMRect = {
    x: 20,
    y: 20,
    left: 20,
    top: 20,
    width: 200,
    height: 40,
    right: 220,
    bottom: 60,
    toJSON: () => ({}),
  };

  constructor(tagName: string, ownerDoc: TestDocument | null) {
    const upper = tagName.toUpperCase();
    super(1, upper, ownerDoc);
    this.tagName = upper;
    this.style = new StyleDeclaration(this);

    this.dataset = new Proxy<Record<string, string | undefined>>(
      {},
      {
        get: (_, prop) => {
          if (typeof prop !== "string") return undefined;
          const attr = this.getAttribute(toKebabAttrKey(prop));
          return attr === null ? undefined : attr;
        },
        set: (_, prop, val) => {
          if (typeof prop === "string") {
            if (val === undefined) {
              this.removeAttribute(toKebabAttrKey(prop));
            } else {
              this.setAttribute(toKebabAttrKey(prop), String(val));
            }
          }
          return true;
        },
      },
    );

    this.classList = {
      add: (...tokens: string[]) => {
        const set = new Set(this.getClassTokens());
        for (const t of tokens) {
          if (t) set.add(t);
        }
        this.className = Array.from(set).join(" ");
      },
      remove: (...tokens: string[]) => {
        const set = new Set(this.getClassTokens());
        for (const t of tokens) set.delete(t);
        this.className = Array.from(set).join(" ");
      },
      toggle: (token: string, force?: boolean) => {
        const set = new Set(this.getClassTokens());
        const shouldHave = force ?? !set.has(token);
        if (shouldHave) {
          set.add(token);
        } else {
          set.delete(token);
        }
        this.className = Array.from(set).join(" ");
        return shouldHave;
      },
      contains: (token: string) => this.getClassTokens().includes(token),
    };
  }

  private getClassTokens(): string[] {
    return (this.attrMap.get("class") ?? "").split(/\s+/).filter(Boolean);
  }

  setRawStyleAttribute(txt: string | null): void {
    if (txt === null) {
      this.attrMap.delete("style");
    } else {
      this.attrMap.set("style", txt);
    }
  }

  get id(): string {
    return this.attrMap.get("id") ?? "";
  }

  set id(val: string) {
    this.setAttribute("id", val);
  }

  get className(): string {
    return this.attrMap.get("class") ?? "";
  }

  set className(val: string) {
    if (val) {
      this.setAttribute("class", val);
    } else {
      this.removeAttribute("class");
    }
  }

  get hidden(): boolean {
    return this.attrMap.has("hidden");
  }

  set hidden(val: boolean | string) {
    if (val === false) {
      this.removeAttribute("hidden");
    } else if (typeof val === "string") {
      this.setAttribute("hidden", val);
    } else {
      this.setAttribute("hidden", "");
    }
  }

  get inert(): boolean {
    return this.attrMap.has("inert");
  }

  set inert(val: boolean) {
    if (val) {
      this.setAttribute("inert", "");
    } else {
      this.removeAttribute("inert");
    }
  }

  get tabIndex(): number {
    const raw = this.attrMap.get("tabindex");
    if (raw !== undefined) {
      const n = Number.parseInt(raw, 10);
      return Number.isNaN(n) ? -1 : n;
    }
    if (
      this.tagName === "BUTTON" ||
      this.tagName === "INPUT" ||
      this.tagName === "SELECT" ||
      this.tagName === "TEXTAREA" ||
      (this.tagName === "A" && this.attrMap.has("href"))
    ) {
      return 0;
    }
    return -1;
  }

  set tabIndex(val: number) {
    this.setAttribute("tabindex", String(val));
  }

  get isContentEditable(): boolean {
    const ce = this.attrMap.get("contenteditable");
    return ce !== undefined && ce.toLowerCase() !== "false";
  }

  get children(): TestElement[] {
    return this.childNodes.filter(
      (c): c is TestElement => c instanceof TestElement,
    );
  }

  getAttribute(name: string): string | null {
    return this.attrMap.get(name.toLowerCase()) ?? null;
  }

  setAttribute(name: string, value: string): void {
    const lower = name.toLowerCase();
    const strVal = String(value);
    const prev = this.attrMap.get(lower);
    this.attrMap.set(lower, strVal);
    if (lower === "style") {
      this.style.cssText = strVal;
    }
    if (prev !== strVal) {
      notifyMutationObservers(this, "attributes", lower);
    }
  }

  setAttributeNS(_ns: string | null, name: string, value: string): void {
    this.setAttribute(name, value);
  }

  removeAttribute(name: string): void {
    const lower = name.toLowerCase();
    const existed = this.attrMap.delete(lower);
    if (lower === "popover" && this.popoverOpen) {
      this.popoverOpen = false;
    }
    if (existed) {
      notifyMutationObservers(this, "attributes", lower);
    }
  }

  hasAttribute(name: string): boolean {
    return this.attrMap.has(name.toLowerCase());
  }

  get innerHTML(): string {
    return serializeChildrenHtml(this.childNodes);
  }

  set innerHTML(html: string) {
    for (const c of Array.from(this.childNodes)) {
      c.parentNode = null;
    }
    this.childNodes.length = 0;
    if (this.ownerDocument && html) {
      const frag = parseHtmlFragment(html, this.ownerDocument);
      this.appendChild(frag);
    }
  }

  get outerHTML(): string {
    return serializeNodeHtml(this);
  }

  getBoundingClientRect(): DOMRect {
    return this.customRect;
  }

  scrollIntoView(): void {
    void this.tagName;
  }

  setPointerCapture(pointerId = 1): void {
    this.capturedPointerIds.add(pointerId);
  }

  releasePointerCapture(pointerId = 1): void {
    this.capturedPointerIds.delete(pointerId);
  }

  focus(): void {
    if (
      "disabled" in this &&
      (this as unknown as { disabled: boolean }).disabled
    ) {
      return;
    }
    this.ownerDocument?.setFocusedElement(this);
  }

  blur(): void {
    if (this.ownerDocument?.activeElement === this) {
      this.ownerDocument.setFocusedElement(this.ownerDocument.body);
    }
  }

  click(): void {
    if (
      "disabled" in this &&
      (this as unknown as { disabled: boolean }).disabled
    ) {
      return;
    }
    this.dispatchEvent(
      new TestPointerEvent("click", { bubbles: true, cancelable: true }),
    );
  }

  showPopover(): void {
    if (this.popoverOpen) return;
    if (this.getAttribute("popover") === "auto") {
      this.ownerDocument?.closeOtherAutoPopovers(this);
    }
    this.popoverOpen = true;
    this.ownerDocument?.openPopovers.add(this);
    this.dispatchEvent(
      new TestToggleEvent("toggle", { oldState: "closed", newState: "open" }),
    );
  }

  hidePopover(): void {
    if (!this.popoverOpen) return;
    this.popoverOpen = false;
    this.ownerDocument?.openPopovers.delete(this);
    this.dispatchEvent(
      new TestToggleEvent("toggle", { oldState: "open", newState: "closed" }),
    );
  }

  matches(selector: string): boolean {
    return matchesSelectorList(this, selector);
  }

  closest<E extends TestElement = TestElement>(selector: string): E | null {
    return findClosestMatchingElement<E>(this, selector);
  }

  querySelector<E extends TestElement = TestElement>(
    selector: string,
  ): E | null {
    return queryInSubtree<E>(this, selector, true)[0] ?? null;
  }

  querySelectorAll<E extends TestElement = TestElement>(selector: string): E[] {
    return queryInSubtree<E>(this, selector, false);
  }
}

class TestTemplateElement extends TestElement {
  readonly content: TestDocumentFragment;

  constructor(ownerDoc: TestDocument | null) {
    super("template", ownerDoc);
    this.content = new TestDocumentFragment(ownerDoc);
  }

  override get innerHTML(): string {
    return serializeChildrenHtml(this.content.childNodes);
  }

  override set innerHTML(html: string) {
    for (const c of Array.from(this.content.childNodes)) {
      c.parentNode = null;
    }
    this.content.childNodes.length = 0;
    if (this.ownerDocument && html) {
      this.content.appendChild(parseHtmlFragment(html, this.ownerDocument));
    }
  }
}

export class TestButtonElement extends TestElement {
  constructor(ownerDoc: TestDocument | null) {
    super("button", ownerDoc);
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(val: boolean) {
    if (val) {
      this.setAttribute("disabled", "");
    } else {
      this.removeAttribute("disabled");
    }
  }
}

export class TestInputElement extends TestElement {
  private rawVal = "";
  defaultValue = "";
  checked = false;
  defaultChecked = false;
  indeterminate = false;
  validity = { badInput: false };

  constructor(ownerDoc: TestDocument | null) {
    super("input", ownerDoc);
  }

  private clampRangeString(raw: string): string {
    const parsed = Number(raw);
    const minAttr = Number(this.getAttribute("min") ?? "0");
    const maxAttr = Number(this.getAttribute("max") ?? "100");
    const lo = Number.isFinite(minAttr) ? minAttr : 0;
    const hi = Number.isFinite(maxAttr) ? maxAttr : 100;
    if (!Number.isFinite(parsed)) {
      return String(lo <= hi ? (lo + hi) / 2 : lo);
    }
    if (hi < lo) return String(lo);
    return String(Math.min(hi, Math.max(lo, parsed)));
  }

  get value(): string {
    return this.type === "range" && this.rawVal !== ""
      ? this.clampRangeString(this.rawVal)
      : this.rawVal;
  }

  set value(val: unknown) {
    let nextStr = "";
    if (typeof val === "string") {
      nextStr = val;
    } else if (typeof val === "number" || typeof val === "boolean") {
      nextStr = String(val);
    }
    this.rawVal =
      this.type === "range" && nextStr !== ""
        ? this.clampRangeString(nextStr)
        : nextStr;
  }

  get min(): string {
    return this.getAttribute("min") ?? "";
  }

  set min(val: string) {
    this.setAttribute("min", String(val));
  }

  get max(): string {
    return this.getAttribute("max") ?? "";
  }

  set max(val: string) {
    this.setAttribute("max", String(val));
  }

  get step(): string {
    return this.getAttribute("step") ?? "";
  }

  set step(val: string) {
    this.setAttribute("step", String(val));
  }

  get type(): string {
    return this.getAttribute("type") ?? "text";
  }

  set type(val: string) {
    this.setAttribute("type", val);
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(val: boolean) {
    if (val) {
      this.setAttribute("disabled", "");
    } else {
      this.removeAttribute("disabled");
    }
  }

  get readOnly(): boolean {
    return this.hasAttribute("readonly");
  }

  set readOnly(val: boolean) {
    if (val) {
      this.setAttribute("readonly", "");
    } else {
      this.removeAttribute("readonly");
    }
  }
}

export class TestTextAreaElement extends TestElement {
  value = "";
  defaultValue = "";

  constructor(ownerDoc: TestDocument | null) {
    super("textarea", ownerDoc);
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(val: boolean) {
    if (val) {
      this.setAttribute("disabled", "");
    } else {
      this.removeAttribute("disabled");
    }
  }
}

export class TestDialogElement extends TestElement {
  returnValue = "";

  constructor(ownerDoc: TestDocument | null) {
    super("dialog", ownerDoc);
    this.customRect = {
      x: 200,
      y: 120,
      left: 200,
      top: 120,
      width: 480,
      height: 360,
      right: 680,
      bottom: 480,
      toJSON: () => ({}),
    };
  }

  get open(): boolean {
    return this.hasAttribute("open");
  }

  set open(val: boolean) {
    if (val) {
      this.setAttribute("open", "");
    } else {
      this.removeAttribute("open");
    }
  }

  showModal(): void {
    if (!this.isConnected) {
      throw new Error("InvalidStateError: dialog is not connected");
    }
    this.open = true;
  }

  close(retVal?: string): void {
    if (!this.open) return;
    if (retVal !== undefined) {
      this.returnValue = retVal;
    }
    this.open = false;
    this.dispatchEvent(new TestEvent("close", { bubbles: false }));
  }
}

class TestDetailsElement extends TestElement {
  constructor(ownerDoc: TestDocument | null) {
    super("details", ownerDoc);
  }

  get open(): boolean {
    return this.hasAttribute("open");
  }

  set open(val: boolean) {
    if (val) {
      this.setAttribute("open", "");
    } else {
      this.removeAttribute("open");
    }
  }
}

class TestStyleElement extends TestElement {
  constructor(ownerDoc: TestDocument | null) {
    super("style", ownerDoc);
  }
}

class TestMetaElement extends TestElement {
  constructor(ownerDoc: TestDocument | null) {
    super("meta", ownerDoc);
  }

  get name(): string {
    return this.getAttribute("name") ?? "";
  }

  set name(val: string) {
    this.setAttribute("name", val);
  }

  get content(): string {
    return this.getAttribute("content") ?? "";
  }

  set content(val: string) {
    this.setAttribute("content", val);
  }
}

/** MutationObserver 決定論的シミュレータ */
class TestMutationObserver {
  private readonly callback: MutationCallback;
  private queued = false;

  constructor(callback: MutationCallback) {
    this.callback = callback;
  }

  observe(target: TestNode, options: MutationObserverInit = {}): void {
    activeMutationObservers.add({ target, options, observer: this });
  }

  disconnect(): void {
    for (const rec of Array.from(activeMutationObservers)) {
      if (rec.observer === this) {
        activeMutationObservers.delete(rec);
      }
    }
  }

  scheduleFlush(): void {
    if (this.queued) return;
    this.queued = true;
    queueMicrotask(() => {
      this.queued = false;
      this.callback([], this as unknown as MutationObserver);
    });
  }
}

const activeResizeObservers = new Map<
  TestElement,
  Set<(entries: ResizeObserverEntry[]) => void>
>();

/** ResizeObserver 決定論的シミュレータ */
class TestResizeObserver {
  private readonly callback: (entries: ResizeObserverEntry[]) => void;
  private readonly targets = new Set<TestElement>();

  constructor(callback: (entries: ResizeObserverEntry[]) => void) {
    this.callback = callback;
  }

  observe(target: TestElement): void {
    this.targets.add(target);
    const set = activeResizeObservers.get(target) ?? new Set();
    set.add(this.callback);
    activeResizeObservers.set(target, set);
  }

  unobserve(target: TestElement): void {
    this.targets.delete(target);
    activeResizeObservers.get(target)?.delete(this.callback);
  }

  disconnect(): void {
    for (const t of this.targets) {
      activeResizeObservers.get(t)?.delete(this.callback);
    }
    this.targets.clear();
  }
}

/** 指定要素に ResizeObserver リサイズ通知を発火するテストヘルパー */
export function triggerElementResize(
  element: TestElement,
  width: number,
  height = 800,
): void {
  element.customRect = {
    x: 0,
    y: 0,
    left: 0,
    top: 0,
    width,
    height,
    right: width,
    bottom: height,
    toJSON: () => ({}),
  };
  const callbacks = activeResizeObservers.get(element);
  if (!callbacks) return;
  const entry = {
    target: element,
    contentRect: element.customRect,
  } as unknown as ResizeObserverEntry;
  for (const cb of Array.from(callbacks)) {
    cb([entry]);
  }
}

/** W3C Document 互換クラス */
class TestDocument extends TestNode {
  readonly documentElement: TestElement;
  readonly head: TestElement;
  readonly body: TestElement;
  defaultView: TestWindow | null = null;
  activeElement: TestElement | null = null;
  readonly openPopovers = new Set<TestElement>();

  constructor() {
    super(9, "#document", null);
    this.ownerDocument = this;
    this.documentElement = this.createElement("html");
    this.head = this.createElement("head");
    this.body = this.createElement("body");
    this.documentElement.appendChild(this.head);
    this.documentElement.appendChild(this.body);
    this.appendChild(this.documentElement);
    this.activeElement = this.body;
  }

  createElement(tag: string): TestElement {
    const lower = tag.toLowerCase();
    if (lower === "template") return new TestTemplateElement(this);
    if (lower === "button") return new TestButtonElement(this);
    if (lower === "input") return new TestInputElement(this);
    if (lower === "textarea") return new TestTextAreaElement(this);
    if (lower === "dialog") return new TestDialogElement(this);
    if (lower === "details") return new TestDetailsElement(this);
    if (lower === "style") return new TestStyleElement(this);
    if (lower === "meta") return new TestMetaElement(this);
    return new TestElement(lower, this);
  }

  createElementNS(_ns: string | null, tag: string): TestElement {
    return this.createElement(tag);
  }

  createTextNode(text: string): TestText {
    return new TestText(String(text), this);
  }

  createComment(text: string): TestComment {
    return new TestComment(String(text), this);
  }

  createDocumentFragment(): TestDocumentFragment {
    return new TestDocumentFragment(this);
  }

  importNode<T extends TestNode>(node: T, deep = false): T {
    const cloned = node.cloneNode(deep);
    setOwnerDocRecursive(cloned, this);
    return cloned as T;
  }

  getElementById(id: string): TestElement | null {
    return this.querySelector(`#${id}`);
  }

  querySelector<E extends TestElement = TestElement>(
    selector: string,
  ): E | null {
    return queryInSubtree<E>(this.documentElement, selector, true)[0] ?? null;
  }

  querySelectorAll<E extends TestElement = TestElement>(selector: string): E[] {
    return queryInSubtree<E>(this.documentElement, selector, false);
  }

  setFocusedElement(next: TestElement | null): void {
    const prev = this.activeElement;
    if (prev === next) return;
    this.activeElement = next ?? this.body;
    if (prev && prev !== this.body) {
      prev.dispatchEvent(
        new TestFocusEvent("focusout", { relatedTarget: this.activeElement }),
      );
    }
    if (this.activeElement && this.activeElement !== this.body) {
      this.activeElement.dispatchEvent(
        new TestFocusEvent("focusin", { relatedTarget: prev }),
      );
    }
  }

  closeOtherAutoPopovers(opening: TestElement): void {
    for (const pop of Array.from(this.openPopovers)) {
      if (
        pop !== opening &&
        pop.getAttribute("popover") === "auto" &&
        !pop.contains(opening)
      ) {
        pop.hidePopover();
      }
    }
  }

  handlePopoverLightDismiss(targetNode: TestNode): void {
    for (const pop of Array.from(this.openPopovers).reverse()) {
      if (pop.getAttribute("popover") !== "auto") continue;
      if (!pop.contains(targetNode)) {
        pop.hidePopover();
      }
    }
  }
}

/** W3C Window 互換クラス */
class TestWindow extends TestEventTarget {
  readonly document: TestDocument;
  innerWidth = 1280;
  innerHeight = 800;
  prefersDark = false;
  readonly navigator = { userAgent: "AquarimTest/1.0" };

  constructor(doc: TestDocument) {
    super();
    this.document = doc;
    doc.defaultView = this;
  }

  matchMedia(query: string): {
    readonly matches: boolean;
    addEventListener: () => void;
    removeEventListener: () => void;
  } {
    return {
      matches: query.includes("dark") ? this.prefersDark : false,
      addEventListener: () => {},
      removeEventListener: () => {},
    };
  }
}

const VOID_HTML_TAGS: ReadonlySet<string> = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function decodeHtmlEntities(raw: string): string {
  return raw
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

function parseAttributesInto(attrText: string, el: TestElement): void {
  const attrRe =
    /([a-zA-Z0-9_:@.-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (const m of attrText.matchAll(attrRe)) {
    const name = m[1];
    if (!name) continue;
    const rawVal = m[2] ?? m[3] ?? m[4] ?? "";
    el.setAttribute(name, decodeHtmlEntities(rawVal));
  }
}

function parseHtmlFragment(
  html: string,
  doc: TestDocument,
): TestDocumentFragment {
  const root = doc.createDocumentFragment();
  const stack: TestNode[] = [root];
  const tokenRe =
    /<!--([\s\S]*?)-->|<\/([a-zA-Z0-9:-]+)\s*>|<([a-zA-Z0-9:-]+)([^>]*?)(\/?)>|([^<]+)/g;

  for (const m of html.matchAll(tokenRe)) {
    const currentParent = stack.at(-1) ?? root;
    if (m[1] !== undefined) {
      currentParent.appendChild(doc.createComment(m[1]));
      continue;
    }
    if (m[2] !== undefined) {
      const closingLower = m[2].toLowerCase();
      if (stack.length > 1) {
        const top = stack.at(-1);
        if (
          top instanceof TestElement &&
          top.tagName.toLowerCase() === closingLower
        ) {
          stack.pop();
        }
      }
      continue;
    }
    if (m[3] !== undefined) {
      const tagLower = m[3].toLowerCase();
      const attrPart = m[4] ?? "";
      const selfClosing = m[5] === "/" || VOID_HTML_TAGS.has(tagLower);
      const el = doc.createElement(tagLower);
      parseAttributesInto(attrPart, el);
      currentParent.appendChild(el);
      if (!selfClosing) {
        if (el instanceof TestTemplateElement) {
          stack.push(el.content);
        } else {
          stack.push(el);
        }
      }
      continue;
    }
    if (m[6] !== undefined) {
      currentParent.appendChild(doc.createTextNode(decodeHtmlEntities(m[6])));
    }
  }
  return root;
}

function serializeNodeHtml(node: TestNode): string {
  if (node.nodeType === 3) return node.nodeValue ?? "";
  if (node.nodeType === 8) return `<!--${node.nodeValue ?? ""}-->`;
  if (node.nodeType === 11) return serializeChildrenHtml(node.childNodes);
  if (node instanceof TestElement) {
    const tag = node.tagName.toLowerCase();
    const attrs = Array.from(node.attrMap.entries())
      .map(([k, v]) => (v === "" ? k : `${k}="${v}"`))
      .join(" ");
    const open = attrs ? `<${tag} ${attrs}>` : `<${tag}>`;
    if (VOID_HTML_TAGS.has(tag)) return open;
    return `${open}${serializeChildrenHtml(node.childNodes)}</${tag}>`;
  }
  return "";
}

function serializeChildrenHtml(nodes: readonly TestNode[]): string {
  return nodes.map((n) => serializeNodeHtml(n)).join("");
}

function splitTopLevelCommas(selector: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < selector.length; i += 1) {
    const ch = selector[i];
    if (ch === "(" || ch === "[") depth += 1;
    else if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    else if (ch === "," && depth === 0) {
      parts.push(selector.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(selector.slice(start).trim());
  return parts.filter(Boolean);
}

function findClosestMatchingElement<E extends TestElement>(
  start: TestNode,
  selector: string,
): E | null {
  let cur: TestNode | null = start;
  while (cur) {
    if (cur instanceof TestElement && matchesSelectorList(cur, selector)) {
      return cur as E;
    }
    cur = cur.parentNode;
  }
  return null;
}

function matchesSingleAttributeToken(
  el: TestElement,
  attrName: string,
  op: string | undefined,
  expected: string,
): boolean {
  if (!op) return el.hasAttribute(attrName);
  const actual = el.getAttribute(attrName);
  if (actual === null) return false;
  if (op === "=") return actual === expected;
  if (op === "^=") return actual.startsWith(expected);
  if (op === "$=") return actual.endsWith(expected);
  return false;
}

function matchesPseudoToken(el: TestElement, pseudo: string): boolean {
  if (pseudo === "popover-open") return el.popoverOpen;
  if (pseudo === "disabled") {
    return (
      el.hasAttribute("disabled") &&
      (el.tagName === "BUTTON" ||
        el.tagName === "INPUT" ||
        el.tagName === "SELECT" ||
        el.tagName === "TEXTAREA")
    );
  }
  if (pseudo === "checked") {
    return el instanceof TestInputElement && el.checked;
  }
  return true;
}

function stripAndMatchIdAndClasses(
  el: TestElement,
  input: string,
): string | null {
  const idRe = /#([a-zA-Z0-9_:-]+)/g;
  for (const m of input.matchAll(idRe)) {
    if (el.id !== m[1]) return null;
  }
  let rem = input.replace(idRe, "");

  const clsRe = /\.([a-zA-Z0-9_:-]+)/g;
  for (const m of rem.matchAll(clsRe)) {
    if (!el.classList.contains(m[1] ?? "")) return null;
  }
  rem = rem.replace(clsRe, "").trim();
  return rem;
}

function matchesCompoundSelector(
  el: TestElement,
  rawCompound: string,
): boolean {
  let rem = rawCompound.trim();
  if (!rem) return false;

  const notRe = /:not\(([^()]+)\)/g;
  for (const m of rem.matchAll(notRe)) {
    const inner = m[1]?.trim() ?? "";
    if (inner && matchesSelectorList(el, inner)) return false;
  }
  rem = rem.replace(notRe, "");

  const attrRe = /\[([a-zA-Z0-9_:-]+)(?:(\^=|\$=|=)["']?([^"'\]]*)["']?)?\]/g;
  for (const m of rem.matchAll(attrRe)) {
    if (!matchesSingleAttributeToken(el, m[1] ?? "", m[2], m[3] ?? "")) {
      return false;
    }
  }
  rem = rem.replace(attrRe, "");

  const pseudoRe = /:([a-zA-Z-]+)/g;
  for (const m of rem.matchAll(pseudoRe)) {
    if (!matchesPseudoToken(el, m[1] ?? "")) return false;
  }
  rem = rem.replace(pseudoRe, "");

  const tagRem = stripAndMatchIdAndClasses(el, rem);
  if (tagRem === null) return false;
  if (tagRem === "" || tagRem === "*") return true;
  return el.tagName.toLowerCase() === tagRem.toLowerCase();
}

function splitCombinators(singleSelector: string): string[] {
  const tokens: string[] = [];
  let depth = 0;
  let current = "";
  for (let i = 0; i < singleSelector.length; i += 1) {
    const ch = singleSelector[i] ?? "";
    if (ch === "(" || ch === "[") {
      depth += 1;
      current += ch;
    } else if (ch === ")" || ch === "]") {
      depth = Math.max(0, depth - 1);
      current += ch;
    } else if (depth === 0 && (ch === ">" || /\s/.test(ch))) {
      if (current.trim()) {
        tokens.push(current.trim());
        current = "";
      }
      if (ch === ">") {
        if (tokens.at(-1) === " ") {
          tokens[tokens.length - 1] = ">";
        } else if (tokens.at(-1) !== ">") {
          tokens.push(">");
        }
      } else if (
        tokens.length > 0 &&
        tokens.at(-1) !== ">" &&
        tokens.at(-1) !== " "
      ) {
        tokens.push(" ");
      }
    } else {
      current += ch;
    }
  }
  if (current.trim()) tokens.push(current.trim());
  return tokens;
}

function matchesSingleSelector(el: TestElement, selector: string): boolean {
  const parts = splitCombinators(selector);
  if (parts.length === 0) return false;
  const lastCompound = parts.at(-1) ?? "";
  if (!matchesCompoundSelector(el, lastCompound)) return false;

  let curEl: TestElement | null = el;
  let idx = parts.length - 2;
  while (idx >= 0) {
    const comb = parts[idx];
    const targetCompound = parts[idx - 1];
    if (!comb || !targetCompound || !curEl) return false;
    if (comb === ">") {
      const parent: TestNode | null = curEl.parentNode;
      if (
        !(parent instanceof TestElement) ||
        !matchesCompoundSelector(parent, targetCompound)
      ) {
        return false;
      }
      curEl = parent;
    } else {
      let anc: TestNode | null = curEl.parentNode;
      let found: TestElement | null = null;
      while (anc) {
        if (
          anc instanceof TestElement &&
          matchesCompoundSelector(anc, targetCompound)
        ) {
          found = anc;
          break;
        }
        anc = anc.parentNode;
      }
      if (!found) return false;
      curEl = found;
    }
    idx -= 2;
  }
  return true;
}

function matchesSelectorList(el: TestElement, selectorList: string): boolean {
  return splitTopLevelCommas(selectorList).some((sel) =>
    matchesSingleSelector(el, sel),
  );
}

function queryInSubtree<E extends TestElement>(
  root: TestNode,
  selector: string,
  firstOnly: boolean,
): E[] {
  const results: E[] = [];
  const stack: TestNode[] = [...root.childNodes].reverse();
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;
    if (node instanceof TestElement && matchesSelectorList(node, selector)) {
      results.push(node as E);
      if (firstOnly) return results;
    }
    for (let i = node.childNodes.length - 1; i >= 0; i -= 1) {
      const child = node.childNodes[i];
      if (child) stack.push(child);
    }
  }
  return results;
}

/** `globalThis` にテスト用 DOM 環境をセットアップし、フレッシュなコンテナを返す */
export function setupTestDomEnvironment(): {
  readonly window: TestWindow;
  readonly document: TestDocument;
  createContainer: () => TestElement;
} {
  let win = (globalThis as Record<string, unknown>)["window"] as
    TestWindow | undefined;
  let doc = (globalThis as Record<string, unknown>)["document"] as
    TestDocument | undefined;

  if (!(doc instanceof TestDocument) || !(win instanceof TestWindow)) {
    doc = new TestDocument();
    win = new TestWindow(doc);
    const g = globalThis as Record<string, unknown>;
    g["window"] = win;
    g["document"] = doc;
    g["navigator"] = win.navigator;
    g["matchMedia"] = win.matchMedia.bind(win);
    g["EventTarget"] = TestEventTarget;
    g["Event"] = TestEvent;
    g["KeyboardEvent"] = TestKeyboardEvent;
    g["MouseEvent"] = TestPointerEvent;
    g["PointerEvent"] = TestPointerEvent;
    g["FocusEvent"] = TestFocusEvent;
    g["ToggleEvent"] = TestToggleEvent;
    g["DragEvent"] = TestDragEvent;
    g["Node"] = TestNode;
    g["Text"] = TestText;
    g["Comment"] = TestComment;
    g["DocumentFragment"] = TestDocumentFragment;
    g["Element"] = TestElement;
    g["HTMLElement"] = TestElement;
    g["HTMLTemplateElement"] = TestTemplateElement;
    g["HTMLButtonElement"] = TestButtonElement;
    g["HTMLInputElement"] = TestInputElement;
    g["HTMLTextAreaElement"] = TestTextAreaElement;
    g["HTMLDialogElement"] = TestDialogElement;
    g["HTMLDetailsElement"] = TestDetailsElement;
    g["HTMLStyleElement"] = TestStyleElement;
    g["HTMLMetaElement"] = TestMetaElement;
    g["HTMLMediaElement"] = class extends TestElement {};
    g["MutationObserver"] = TestMutationObserver;
    g["ResizeObserver"] = TestResizeObserver;
    g["customElements"] = { get: () => undefined };
  }

  return {
    window: win,
    document: doc,
    createContainer: (): TestElement => {
      doc.body.innerHTML = "";
      doc.openPopovers.clear();
      doc.activeElement = doc.body;
      const host = doc.createElement("div");
      doc.body.appendChild(host);
      return host;
    },
  };
}
