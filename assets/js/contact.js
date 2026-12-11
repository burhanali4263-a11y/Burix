(() => {
  'use strict';
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('form-status');
  const submit = form.querySelector('button[type="submit"]');
  const submitLabel = submit.querySelector('span');
  const fallback = document.getElementById('email-fallback');
  const fields = Array.from(form.querySelectorAll('input[required], textarea[required]'));
  let sending = false;
  // Native HTML validation remains available when JavaScript is disabled.
  form.noValidate = true;

  function validate(field) {
    const value = field.value.trim();
    let message = '';
    if (!value) message = 'Please complete this field.';
    else if (field.type === 'email' && field.validity.typeMismatch) message = 'Enter a valid email address, such as you@example.com.';
    else if (field.minLength > 0 && value.length < field.minLength) message = `Please use at least ${field.minLength} characters.`;
    else if (field.maxLength > 0 && value.length > field.maxLength) message = `Please use no more than ${field.maxLength} characters.`;
    document.getElementById(`${field.id}-error`).textContent = message;
    field.setAttribute('aria-invalid', String(Boolean(message)));
    return !message;
  }

  function updateFallback() {
    const values = Object.fromEntries(fields.map(field => [field.name, field.value.trim()]));
    const body = `Name: ${values.name}\nEmail: ${values.email}\n\n${values.message}`;
    fallback.href = `mailto:burhanali4263@gmail.com?subject=${encodeURIComponent(values.subject || 'Project enquiry')}&body=${encodeURIComponent(body)}`;
  }

  function showStatus(message, state) {
    status.textContent = message;
    status.dataset.state = state;
  }

  fields.forEach(field => {
    field.addEventListener('blur', () => { if (field.value || field.hasAttribute('aria-invalid')) validate(field); });
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validate(field);
      updateFallback();
    });
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    const validity = fields.map(validate);
    const invalidIndex = validity.indexOf(false);
    if (invalidIndex !== -1) {
      showStatus('Please check the highlighted fields before sending.', 'error');
      fields[invalidIndex].focus();
      return;
    }
    if (form.elements.botcheck.checked) return;
    updateFallback();
    const payload = Object.fromEntries(new FormData(form));
    delete payload.redirect; // Native POST uses redirect; fetch needs a JSON response.
    fields.forEach(field => { payload[field.name] = field.value.trim(); });
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    sending = true;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    submitLabel.textContent = 'Sending your enquiry…';
    showStatus('Sending your enquiry. Please keep this page open.', 'pending');

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) {
        const error = new Error('The form service did not accept this enquiry.');
        error.status = response.status;
        throw error;
      }
      showStatus('Thank you. The form service has accepted your enquiry for delivery. I look forward to learning more about your project.', 'success');
      form.reset();
      fields.forEach(field => field.removeAttribute('aria-invalid'));
      updateFallback();
    } catch (error) {
      const reason = error.name === 'AbortError'
        ? 'The request timed out, so delivery could not be confirmed.'
        : error.status === 429
          ? 'The form service is receiving too many requests. Please try again later.'
          : 'Delivery could not be confirmed. Please check your connection and try again.';
      showStatus(`${reason} Your details are still here. You can also use “Email me directly” below.`, 'error');
    } finally {
      window.clearTimeout(timeout);
      sending = false;
      submit.disabled = false;
      submitLabel.textContent = 'Send project enquiry';
      form.removeAttribute('aria-busy');
      status.focus({ preventScroll: true });
    }
  });
})();
