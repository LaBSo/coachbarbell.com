import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const docs = fileURLToPath(new URL('../docs/', import.meta.url));
const read = (file) => readFileSync(join(docs, file), 'utf8');
const pages = ['index.html', 'privacy/index.html', 'support/index.html'];

test('GitHub Pages serves the site at coachbarbell.com', () => {
  assert.equal(read('CNAME').trim(), 'coachbarbell.com');
});

for (const page of [...pages, '404.html']) {
  const html = read(page);

  test(`${page} has a title, a description and one main heading`, () => {
    assert.match(html, /<title>[^<]*Coach Barbell[^<]*<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]{20,160}"/);
    assert.equal(html.match(/<h1/g)?.length, 1);
  });

  test(`${page} only links to files that exist`, () => {
    for (const [, link] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https:|mailto:|#)/.test(link)) continue;
      const file = link.startsWith('/') ? join(docs, link) : join(docs, dirname(page), link);
      assert.ok(existsSync(link.endsWith('/') ? join(file, 'index.html') : file), `${page}: ${link}`);
    }
  });

  test(`${page} loads nothing from other sites`, () => {
    assert.doesNotMatch(html, /<(?:script|img|iframe)[^>]+src="https?:/);
    assert.doesNotMatch(html, /<link rel="(?:stylesheet|preload|preconnect)"[^>]+href="https?:/);
  });

  test(`${page} doesn't use the old name`, () => assert.doesNotMatch(html, /kehofit/i));
}

for (const page of pages) {
  test(`${page} leads to privacy and support`, () => {
    assert.match(read(page), /href="[^"]*privacy\/"|aria-current="page">Privacy/);
    assert.match(read(page), /href="[^"]*support\/"|aria-current="page">Support/);
  });
}

test('the only email address on the site is the support address', () => {
  for (const page of pages) {
    for (const [address] of read(page).matchAll(/[\w.+-]+@[\w-]+\.\w+/g)) assert.equal(address, 'support@coachbarbell.com');
  }
  assert.match(read('support/index.html'), /href="mailto:support@coachbarbell\.com"/);
  assert.match(read('privacy/index.html'), /href="mailto:support@coachbarbell\.com"/);
});

test('the privacy policy names everything the app saves', () => {
  const html = read('privacy/index.html');
  for (const word of ['goal', 'gender', 'height', 'weight', 'workouts', 'iPhone model', 'Sign in with Apple', 'Delete everything', 'GitHub']) {
    assert.ok(html.includes(word), word);
  }
  assert.match(html, /Last updated <time datetime="\d{4}-\d\d-\d\d">/);
});
