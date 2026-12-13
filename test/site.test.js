import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { invalidFields } from '../src/lib/validate.js'
import { text } from '../src/content/text.js'
import { artists, labelListen, latest, top } from '../src/content/site.js'

const good = { fullName: 'A B', artName: 'AB', email: 'a@b.co', link: 'https://youtu.be/x' }

test('form checks', () => {
  assert.deepEqual(invalidFields(good), [])
  assert.deepEqual(invalidFields({}), ['fullName', 'artName', 'email', 'link'])
  assert.deepEqual(invalidFields({ ...good, fullName: '   ' }), ['fullName'])
  assert.deepEqual(invalidFields({ ...good, email: 'a@b' }), ['email'])
  for (const link of ['javascript:alert(1)', 'ftp://a.co', 'https://nodot', 'my song'])
    assert.deepEqual(invalidFields({ ...good, link }), ['link'], link)
})

test('both languages have the same entries', () => {
  const shape = (v) => (typeof v === 'string' ? (assert.ok(v), 1) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])))
  assert.deepEqual(shape(text.ar), shape(text.en))
})

test('Nilos and every artist link to all three music apps', () => {
  for (const listen of [labelListen, ...artists.map((a) => a.listen)]) {
    assert.match(listen.spotify, /^https:\/\/open\.spotify\.com\/artist\/\w{22}$/)
    assert.match(listen.apple, /^https:\/\/music\.apple\.com\/artist\/[\w-]+\/\d+$/)
    assert.match(listen.anghami, /^https:\/\/play\.anghami\.com\/artist\/\d+$/)
  }
})

test('every release has its own YouTube video', () => {
  const links = [...latest, ...top].map((r) => r.youtube)
  for (const link of links) assert.match(link, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/)
  assert.equal(new Set(links).size, links.length)
})

test('every picture exists and the river has six stops', () => {
  for (const a of artists) assert.ok(existsSync(`public/images/artists/${a.id}.webp`), a.id)
  for (const r of [...latest, ...top]) assert.ok(existsSync(`public/images/releases/${r.id}.webp`), r.id)
  assert.equal(top.length, 6)
})
