import { describe, expect, it } from 'vitest';
import { parseHeaders } from '../../src/mail/parse.js';

const sender = async (from: string) =>
  (await parseHeaders(Buffer.from(`From: ${from}\r\nSubject: s\r\n\r\n`)))?.from;

describe('From header', () => {
  it.each([
    'boss@test.local',
    'Boss <boss@test.local>',
    '"Boss, The" <boss@test.local>',
    '=?UTF-8?Q?J=C3=B6rg?= <boss@test.local>',
    'boss@test.local (Boss)',
    'boss@test.local <boss@test.local>',
    '"other@evil.example" <boss@test.local>',
  ])('reads the address of %s', async (from) => {
    expect(await sender(from)).toBe('boss@test.local');
  });

  it.each([
    'other@evil.example <boss@test.local>',
    'Boss <boss@test.local> other@evil.example',
    'Boss <boss@test.local> <other@evil.example>',
    'boss@test.local, other@evil.example',
  ])('names no sender for the ambiguous %s', async (from) => {
    expect(await sender(from)).toBeNull();
  });
});
