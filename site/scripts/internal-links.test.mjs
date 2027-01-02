import assert from 'node:assert/strict';
import test from 'node:test';
import { rehypeInternalLinks } from '../plugins/rehype-internal-links.mjs';

const TOKENS = '/blog/what-is-a-token-ai-billing/';
const text = (value) => ({ type: 'text', value });
const p = (...children) => ({ type: 'element', tagName: 'p', properties: {}, children: children.map(text) });
const links = (...paragraphs) => {
  const tree = { type: 'root', children: paragraphs };
  rehypeInternalLinks()(tree, { path: 'an-article.md' });
  const found = [];
  const walk = (node) => {
    if (node.tagName === 'a') found.push(node.properties.href);
    (node.children ?? []).forEach(walk);
  };
  walk(tree);
  return found;
};

test('"tokens" links to the explainer when it means pieces of text', () => {
  assert.deepEqual(links(p('The model writes tokens one by one, and 1,000 tokens cost little.')), [TOKENS]);
});

test('"tokens" stays plain text in an article about access tokens', () => {
  assert.deepEqual(links(p('No report says these tokens were taken.'), p('Revoke the GitHub token and every access token.')), []);
});

test('one access token in passing does not remove the link from a billing article', () => {
  assert.deepEqual(links(p('You pay per million tokens, and input tokens are cheaper.'), p('Keep your access token secret.')), [TOKENS]);
});

test('the rule touches only the word "tokens", not the other links', () => {
  assert.deepEqual(links(p('Its tokens expire.'), p('A GitHub token reached the KV cache team.')), ['/blog/kv-cache-explained/']);
});

test('"API tokens" alone says nothing about which meaning is used', () => {
  assert.deepEqual(links(p('Teams measure GPU bills, API tokens and seat licenses.')), [TOKENS]);
});
