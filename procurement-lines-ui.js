'use strict';

function purchaseLabels() {
  return {
    items: L('採購明細', 'Purchase items', 'បញ្ជីមុខទំនិញ'),
    name: L('品名', 'Item name', 'ឈ្មោះទំនិញ'),
    quantity: L('數量', 'Quantity', 'បរិមាណ'),
    price: L('單價', 'Unit price', 'តម្លៃឯកតា'),
    subtotal: L('小計', 'Subtotal', 'សរុបរង'),
    total: L('合計', 'Total', 'សរុប'),
    add: L('新增品項', 'Add item', 'បន្ថែមមុខទំនិញ'),
    remove: L('移除品項', 'Remove item', 'ដកមុខទំនិញចេញ')
  };
}

function purchaseLineEditor(row = {}) {
  const labels = purchaseLabels();
  const price = Number.isSafeInteger(row.unitPriceCents) ? (row.unitPriceCents / 100).toFixed(2) : '';
  return `<fieldset data-purchase-row>
    <legend>${labels.items}</legend>
    <label>${labels.name}<input data-item-name value="${esc(row.name || '')}" required maxlength="160"></label>
    <label>${labels.quantity}<input type="number" inputmode="decimal" data-item-quantity value="${esc(row.quantity ?? '1')}" min="0.001" max="999999999999.999" step="0.001" required></label>
    <label>${labels.price} (USD)<input type="number" inputmode="decimal" data-item-price value="${esc(price)}" min="0.01" max="1000000000" step="0.01" required></label>
    <div>${labels.subtotal} (USD) <output data-item-subtotal>—</output></div>
    <button type="button" data-purchase-remove>${labels.remove}</button>
  </fieldset>`;
}

function purchaseEditorHTML(items) {
  const labels = purchaseLabels();
  return `<section data-purchase-editor><h3>${labels.items}</h3>
    <div data-purchase-rows>${(items?.length ? items : [{}]).map(purchaseLineEditor).join('')}</div>
    <button type="button" data-purchase-add>${labels.add}</button>
    <strong>${labels.total} (USD) <output data-purchase-total aria-live="polite">—</output></strong>
  </section>`;
}

function purchaseFieldsHTML(existing) {
  if (existing && !Array.isArray(existing.data.items)) {
    return `<div data-legacy-purchase>${input(L('原單金額（USD）','Original total (USD)','ទឹកប្រាក់ដើម (USD)'), 'amount',
      existing.data.amountCents / 100, 'type="number" min="0.01" max="1000000000" step="0.01" required')}
      <button type="button" data-purchase-convert>${L('補登品項明細','Enter item breakdown','បញ្ចូលបញ្ជីមុខទំនិញ')}</button></div>`;
  }
  return purchaseEditorHTML(existing?.data.items);
}

function purchaseScaled(value, digits) {
  const parts = new RegExp('^(\\d{1,12})(?:\\.(\\d{1,' + digits + '}))?$').exec(value);
  if (!parts) return null;
  return BigInt(parts[1]) * 10n ** BigInt(digits) + BigInt((parts[2] || '').padEnd(digits, '0'));
}

function purchaseRowValues(row) {
  const quantity = row.querySelector('[data-item-quantity]').value;
  const unitPriceCents = purchaseScaled(row.querySelector('[data-item-price]').value, 2);
  const thousandths = purchaseScaled(quantity, 3);
  const lineCents = thousandths && unitPriceCents ? (thousandths * unitPriceCents + 500n) / 1000n : null;
  return {name: row.querySelector('[data-item-name]').value.trim(), quantity, unitPriceCents, lineCents};
}

function purchaseUSD(cents) {
  return (cents / 100n).toString() + '.' + (cents % 100n).toString().padStart(2, '0');
}

function refreshPurchaseEditor(editor) {
  if (!editor) return;
  const rows = [...editor.querySelectorAll('[data-purchase-row]')];
  let total = 0n;
  for (const row of rows) {
    const {lineCents} = purchaseRowValues(row);
    row.querySelector('[data-item-subtotal]').textContent = lineCents === null ? '—' : purchaseUSD(lineCents);
    total = total === null || lineCents === null ? null : total + lineCents;
    row.querySelector('[data-purchase-remove]').disabled = rows.length === 1;
  }
  editor.querySelector('[data-purchase-total]').textContent = total === null ? '—' : purchaseUSD(total);
  editor.querySelector('[data-purchase-add]').disabled = rows.length >= 30;
}

function purchasePayload(form) {
  const editor = form.querySelector('[data-purchase-editor]');
  if (!editor) return {};
  const items = [...editor.querySelectorAll('[data-purchase-row]')].map(row => {
    const {name, quantity, unitPriceCents, lineCents} = purchaseRowValues(row);
    if (!name || lineCents === null || unitPriceCents > 100_000_000_000n) {
      throw new Error(L('請核對採購品名、數量及單價。','Check each item name, quantity and unit price.','សូមផ្ទៀងផ្ទាត់ឈ្មោះទំនិញ បរិមាណ និងតម្លៃឯកតា។'));
    }
    return {name, quantity, unitPriceCents: Number(unitPriceCents)};
  });
  return {items};
}

function purchaseDetailsHTML(items) {
  if (!Array.isArray(items) || !items.length) return '';
  const labels = purchaseLabels();
  return `<section><h3>${labels.items}</h3>${table([labels.name, labels.quantity, labels.price + ' (USD)', labels.subtotal + ' (USD)'],
    items.map(row => `<tr><td>${esc(row.name)}</td><td>${esc(row.quantity)}</td><td>${esc((row.unitPriceCents / 100).toFixed(2))}</td><td>${esc((row.lineCents / 100).toFixed(2))}</td></tr>`))}</section>`;
}

document.addEventListener('input', event => {
  if (event.target.matches('[data-item-quantity],[data-item-price]')) refreshPurchaseEditor(event.target.closest('[data-purchase-editor]'));
});
document.addEventListener('click', event => {
  const button = event.target.closest('[data-purchase-add],[data-purchase-remove],[data-purchase-convert]');
  if (!button) return;
  const form = button.closest('form');
  if (button.hasAttribute('data-purchase-convert')) {
    const container = button.closest('[data-legacy-purchase]');
    container.outerHTML = purchaseEditorHTML();
    form.querySelector('[data-item-name]').focus();
  } else if (button.hasAttribute('data-purchase-add')) {
    const rows = form.querySelector('[data-purchase-rows]');
    if (rows.children.length >= 30) return;
    rows.insertAdjacentHTML('beforeend', purchaseLineEditor());
    rows.lastElementChild.querySelector('[data-item-name]').focus();
  } else {
    if (form.querySelectorAll('[data-purchase-row]').length <= 1) return;
    const row = button.closest('[data-purchase-row]');
    const focusTarget = row.nextElementSibling || row.previousElementSibling;
    row.remove();
    focusTarget.querySelector('[data-item-name]').focus();
  }
  refreshPurchaseEditor(form.querySelector('[data-purchase-editor]'));
});
