/**
 * Accessible dialog light-dismiss fallback and form validation ARIA synchronization.
 * Follows Modern Web Guidance patterns for <dialog closedby="any"> and :user-invalid.
 */

export function installDialogLightDismiss(dialog: HTMLDialogElement): () => void {
  if (typeof HTMLDialogElement === 'undefined' || 'closedBy' in HTMLDialogElement.prototype) {
    return () => {};
  }

  const onClick = (event: MouseEvent) => {
    if (event.target !== dialog) return;

    const rect = dialog.getBoundingClientRect();
    const isInsideDialog =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;

    if (!isInsideDialog) {
      dialog.close();
    }
  };

  dialog.addEventListener('click', onClick);
  return () => {
    dialog.removeEventListener('click', onClick);
  };
}

type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

interface DirtyState {
  hasInteracted: boolean;
  hasBlurred: boolean;
}

const ANNOUNCER_ATTR = 'data-observatorio-live-announcer';

function getSharedAnnouncer(): HTMLElement {
  const existing = document.querySelector<HTMLElement>(`[${ANNOUNCER_ATTR}="true"]`);
  if (existing) return existing;

  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.setAttribute(ANNOUNCER_ATTR, 'true');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);
  return announcer;
}

function linkError(el: FormField, shown: boolean): void {
  const errorId = el.dataset.error;
  if (!errorId) return;

  const ids = (el.getAttribute('aria-describedby') || '')
    .split(/\s+/)
    .filter((id) => id && id !== errorId);

  if (shown) ids.push(errorId);

  if (ids.length > 0) {
    el.setAttribute('aria-describedby', ids.join(' '));
  } else {
    el.removeAttribute('aria-describedby');
  }
}

function spokenText(node: Node): string {
  const copy = node.cloneNode(true) as Element;
  copy.querySelectorAll?.('[aria-hidden="true"]').forEach((n) => n.remove());
  copy.querySelectorAll?.('[role="img"][aria-label]').forEach((n) => {
    n.replaceWith(`${n.getAttribute('aria-label')}: `);
  });
  return (copy.textContent || '').replace(/\s+/g, ' ').trim();
}

function isFormField(target: EventTarget | null): target is FormField {
  return (
    target instanceof HTMLElement &&
    target.matches('input, select, textarea') &&
    'validity' in target
  );
}

export function initFormA11y(form: HTMLFormElement): () => void {
  const supportsUserInvalid =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('selector(:user-invalid)');

  const announcer = getSharedAnnouncer();
  const flagged = new WeakSet<FormField>();
  const announced = new WeakSet<FormField>();
  const dirtyState = new WeakMap<FormField, DirtyState>();

  let announceTimer: number | undefined;
  let announcedField: FormField | undefined;

  const announceError = (el: FormField) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const errorEl = document.getElementById(errorId);
    if (!errorEl) return;

    const labelEl = 'labels' in el ? el.labels?.[0] : null;
    const labelPrefix = labelEl ? `${spokenText(labelEl)}: ` : '';

    if (announceTimer !== undefined) {
      window.clearTimeout(announceTimer);
    }
    announcer.textContent = '';
    announcedField = el;

    // Delay briefly so the screen reader announces the next focused control first.
    announceTimer = window.setTimeout(() => {
      announcer.textContent = `${labelPrefix}${spokenText(errorEl)}`;
    }, 500);
  };

  const applyAriaState = (el: FormField, isInvalid: boolean, announce: boolean) => {
    if (isInvalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        if (announceTimer !== undefined) {
          window.clearTimeout(announceTimer);
        }
        announcer.textContent = '';
      }
    }
  };

  const syncAria = (el: FormField, announce = false) => {
    if (supportsUserInvalid) {
      applyAriaState(el, el.matches(':user-invalid'), announce);
      return;
    }

    const state = dirtyState.get(el);
    const shouldShow = Boolean(state?.hasInteracted && state?.hasBlurred);
    if (!shouldShow) {
      el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
      applyAriaState(el, false, false);
      return;
    }

    const isValid = el.validity.valid;
    el.classList.toggle('user-invalid-fallback', !isValid);
    el.classList.toggle('user-valid-fallback', isValid);
    applyAriaState(el, !isValid, announce);
  };

  // Start every field at aria-invalid="false" to prevent premature screen-reader announcements.
  form.querySelectorAll<FormField>('input, select, textarea').forEach((el) => {
    if (supportsUserInvalid) {
      syncAria(el, false);
    } else if (!el.hasAttribute('aria-invalid')) {
      el.setAttribute('aria-invalid', 'false');
    }
  });

  const onBlur = (event: FocusEvent) => {
    if (!isFormField(event.target)) return;
    if (!supportsUserInvalid) {
      const state = dirtyState.get(event.target) || { hasInteracted: false, hasBlurred: false };
      state.hasBlurred = true;
      dirtyState.set(event.target, state);
    }
    syncAria(event.target, true);
  };

  const onInput = (event: Event) => {
    if (!isFormField(event.target)) return;
    if (!supportsUserInvalid) {
      const state = dirtyState.get(event.target) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(event.target, state);
    }
    if (event.target.hasAttribute('aria-invalid')) {
      syncAria(event.target, false);
    }
  };

  const onChange = (event: Event) => {
    if (!isFormField(event.target)) return;
    if (!supportsUserInvalid) {
      const state = dirtyState.get(event.target) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(event.target, state);
    }
    syncAria(event.target, true);
  };

  const onInvalid = (event: Event) => {
    if (!isFormField(event.target)) return;
    if (!supportsUserInvalid) {
      dirtyState.set(event.target, { hasInteracted: true, hasBlurred: true });
    }
    announced.add(event.target);
    syncAria(event.target, false);
  };

  const onReset = () => {
    window.setTimeout(() => {
      Array.from(form.elements).forEach((node) => {
        if (!isFormField(node)) return;
        dirtyState.delete(node);
        node.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        flagged.delete(node);
        announced.delete(node);
        node.setAttribute('aria-invalid', 'false');
        linkError(node, false);
      });
    }, 0);
  };

  form.addEventListener('blur', onBlur, true);
  form.addEventListener('input', onInput);
  form.addEventListener('change', onChange, true);
  form.addEventListener('invalid', onInvalid, true);
  form.addEventListener('reset', onReset, true);

  return () => {
    if (announceTimer !== undefined) {
      window.clearTimeout(announceTimer);
    }
    form.removeEventListener('blur', onBlur, true);
    form.removeEventListener('input', onInput);
    form.removeEventListener('change', onChange, true);
    form.removeEventListener('invalid', onInvalid, true);
    form.removeEventListener('reset', onReset, true);
  };
}
