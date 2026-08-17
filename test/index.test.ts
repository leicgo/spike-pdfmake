import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createGreeting } from '../src/index';

describe('createGreeting', () => {
  it('uses the default name', () => {
    assert.equal(createGreeting(), 'Hello, TypeScript!');
  });

  it('uses a provided name', () => {
    assert.equal(createGreeting({ name: 'pdfmake' }), 'Hello, pdfmake!');
  });

  it('falls back when the provided name is blank', () => {
    assert.equal(createGreeting({ name: '   ' }), 'Hello, TypeScript!');
  });
});
