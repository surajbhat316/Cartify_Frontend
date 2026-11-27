import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getCategoryIconKey,
  getProductMonogram,
  getProductTheme,
} from './productVisuals.js';

describe('getProductTheme', () => {
  it('returns deterministic gradient and accent for a category', () => {
    const first = getProductTheme('Electronics', 'Keyboard');
    const second = getProductTheme('Electronics', 'Mouse');
    assert.deepEqual(first, second);
    assert.ok(first.gradient.includes('linear-gradient'));
    assert.ok(first.accent.startsWith('#'));
  });
});

describe('getCategoryIconKey', () => {
  it('detects specific category keywords', () => {
    assert.equal(getCategoryIconKey('Audio', 'Studio Headphones'), 'audio');
    assert.equal(getCategoryIconKey('General', 'Mechanical Keyboard'), 'tech');
    assert.equal(getCategoryIconKey('General', 'iPhone'), 'tech');
    assert.equal(getCategoryIconKey('Footwear', 'Aero Runner'), 'footwear');
    assert.equal(getCategoryIconKey('Home', 'Ceramic Mug'), 'home');
  });

  it('falls back to tag for unknown categories', () => {
    assert.equal(getCategoryIconKey('Misc', 'Gift Card'), 'tag');
  });
});

describe('getProductMonogram', () => {
  it('returns first uppercase alphanumeric character', () => {
    assert.equal(getProductMonogram('  wireless mouse'), 'W');
    assert.equal(getProductMonogram(''), 'C');
  });
});
