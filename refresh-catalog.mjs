// Rebuilds catalog.json from the same Apps Script the storefront uses (the Google Sheet stays the source of truth).
import fs from 'node:fs';
const API = 'https://script.google.com/macros/s/AKfycbytoD06vgl4mLH20Is1yVeLSMyjzbVJJzlgPYx5t-EXs-kEZEcUVIAMvoz8zy785SYM/exec';
const get = a => fetch(API + '?action=' + a, { redirect: 'follow' })
  .then(r => { if (!r.ok) throw new Error(a + ' -> HTTP ' + r.status); return r.json(); });

const [products, shipping, settings, offers] = await Promise.all(['products', 'shipping', 'settings', 'offers'].map(get));
if (!Array.isArray(products) || products.length === 0) {
  console.error('The sheet returned no products. Keeping the current catalog.json as it is.');
  process.exit(1);
}
const body = {
  products,
  shipping: Array.isArray(shipping) ? shipping : [],
  settings: settings || {},
  offers: Array.isArray(offers) ? offers : []
};
const next = JSON.stringify(body);
let prev = '';
try {
  const old = JSON.parse(fs.readFileSync('catalog.json', 'utf8'));
  const { updated, ...rest } = old;
  prev = JSON.stringify(rest);
} catch (e) { /* no previous file */ }

if (prev === next) {
  console.log('catalog.json is already current (' + products.length + ' products). Nothing to do.');
  process.exit(0);
}
fs.writeFileSync('catalog.json', JSON.stringify({ updated: new Date().toISOString(), ...body }));
console.log('catalog.json rebuilt: ' + products.length + ' products, ' +
  Math.round(products.reduce((a, p) => a + (p.images || '').split(',').filter(Boolean).length, 0)) + ' photos, ' +
  Math.round(JSON.stringify(body).length / 1024) + ' KB.');
