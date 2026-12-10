import assert from 'node:assert/strict'
import test from 'node:test'
import { admiteVisita, alternarComparacion, esPublica, seleccionPublica } from '../../src/features/catalogo/visibilidad.ts'

test('la política pública admite solo los estados expresos', () => {
  for (const [status, visible, visits] of [
    ['Disponible', true, true], ['Reservada', true, false],
    ['Vendida', false, false], ['En Revisión', false, false], ['Desconocido', false, false],
  ]) {
    assert.equal(esPublica({ status }), visible, status)
    assert.equal(admiteVisita({ status }), visits, status)
  }
})

test('las selecciones antiguas liberan el cupo de una propiedad que sale del catálogo', () => {
  const inventory = ['a', 'b', 'c', 'd'].map(slug => ({ slug, status: 'Disponible' }))
  const saved = ['a', 'b', 'c', 'a', 'eliminada']
  inventory[0].status = 'Vendida'
  assert.deepEqual(seleccionPublica(inventory, saved), ['b', 'c'])
  assert.deepEqual(alternarComparacion(inventory, saved, 'd'), ['b', 'c', 'd'])
  assert.deepEqual(alternarComparacion(inventory, saved, 'a'), ['b', 'c'])
  inventory[0].status = 'Reservada'
  assert.deepEqual(alternarComparacion(inventory, saved, 'd'), ['a', 'b', 'c'])
})
