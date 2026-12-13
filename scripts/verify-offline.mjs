import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const event = {};
const removed = [];
const saved = [];
const path = '/offline';
const offline = new Response('Vista sin conexión');
let online = true;
let hasOffline = true;
const cache = {
  add: async () => {},
  match: async (key) => key === path && hasOffline ? offline.clone() : undefined,
  put: async (key) => { saved.push(key); },
};
vm.runInNewContext(readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), {
  URL, Response,
  fetch: async () => {
    if (!online) throw new Error('offline');
    return new Response('Página de prueba');
  },
  caches: {
    keys: async () => ['rr-hub-v1', 'rr-hub-v2', 'archivo-de-otra-app'],
    open: async (name) => { assert.equal(name, 'rr-hub-v2'); return cache; },
    delete: async (name) => { removed.push(name); },
  },
  self: {
    location: { origin: 'https://example.test' },
    addEventListener: (name, fn) => { event[name] = fn; },
    clients: { claim: async () => {} },
  },
});

let activation;
event.activate({ waitUntil: (promise) => { activation = promise; } });
await activation;
assert.deepEqual(removed, ['rr-hub-v1']);
function navigate() {
  let response;
  event.fetch({
    request: { method: 'GET', mode: 'navigate', url: 'https://example.test/ficha' },
    respondWith: (promise) => { response = promise; },
  });
  return response;
}

assert.equal(await (await navigate()).text(), 'Página de prueba');
assert.deepEqual(saved, []);
online = false;
assert.equal(await (await navigate()).text(), 'Vista sin conexión');
hasOffline = false;
assert.equal((await navigate()).status, 503);
console.log('PASS: la navegación no se guarda y el respaldo offline queda aislado');
