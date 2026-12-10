const assert = require('node:assert/strict')
const test = require('node:test')
const { chromium } = require('playwright')

test('una transición en agencia actualiza la ficha y rechaza incluso un formulario desactualizado', async () => {
  const origin = 'http://127.0.0.1:' + Number(process.env.PORT || 39671)
  const browser = await chromium.launch()
  try {
    const context = await browser.newContext()
    await context.route('**/*', route => new URL(route.request().url()).origin === origin
      ? route.continue() : route.abort())
    const agency = await context.newPage()
    await agency.goto(origin + '/agencia')
    await agency.getByRole('button', { name: 'Propiedades', exact: true }).click()
    const row = agency.getByRole('row').filter({ hasText: 'IC-1001' })
    async function setStatus(status) {
      await row.getByRole('button', { name: 'Editar' }).click()
      await agency.getByRole('dialog').getByLabel('Estado').selectOption(status)
      await agency.getByRole('button', { name: 'Guardar cambios' }).click()
      await row.getByText(status, { exact: true }).waitFor()
    }

    async function openDetail(stale = false) {
      const page = await context.newPage()
      if (stale) {
        // Simulate a background tab whose storage notification has not arrived.
        await page.addInitScript(() => window.addEventListener('storage', e => e.stopImmediatePropagation()))
      }
      await page.goto(origin + '/#ficha=propiedad-1')
      await page.getByRole('dialog', { name: 'Ficha de propiedad' }).waitFor()
      return page
    }

    const catalog = await context.newPage()
    await catalog.goto(origin)
    const cards = catalog.getByRole('article')
    const target = cards.first()
    await target.getByRole('button', { name: 'Guardar en favoritos' }).click()
    await catalog.getByRole('button', { name: 'Favoritos (1)', exact: true }).waitFor()
    const targetTitle = (await target.locator('button[aria-label^="Ver "]').getAttribute('aria-label')).slice(4)
    const initialCount = await cards.count()
    for (const index of [0, 1, 2]) {
      await cards.nth(index).getByRole('button', { name: '+ Comparar', exact: true }).click()
    }
    await catalog.getByText('3 de 3 propiedades seleccionadas').waitFor()

    const detailPage = await openDetail()
    const formPage = await openDetail()
    const stalePage = await openDetail(true)
    for (const page of [formPage, stalePage]) {
      await page.getByRole('dialog').getByRole('button', { name: 'Agendar visita' }).click()
    }
    const form = stalePage.getByRole('dialog')
    await form.getByLabel('Fecha').fill('2099-01-01')
    await form.getByLabel('Hora de Bolivia').selectOption('10:00')
    await form.getByLabel('Nombre completo').fill('Prueba E2E')
    await form.getByLabel('Correo electrónico').fill('qa@example.invalid')

    await setStatus('Reservada')
    await detailPage.getByRole('dialog').getByRole('button', { name: 'Agendar visita' }).waitFor({ state: 'hidden' })
    await detailPage.getByRole('dialog', { name: 'Ficha de propiedad' }).waitFor()
    await formPage.getByRole('alert').filter({ hasText: /ya no admite visitas/ }).waitFor()
    await setStatus('Vendida')
    await detailPage.getByRole('dialog').waitFor({ state: 'hidden' })
    await row.getByRole('button', { name: 'Copiar enlace' }).click()
    await agency.getByRole('status').filter({ hasText: /no está visible/ }).waitFor()

    await catalog.getByText('2 de 3 propiedades seleccionadas').waitFor()
    await catalog.getByRole('button', { name: 'Favoritos', exact: true }).waitFor()
    assert.equal(await cards.count(), initialCount - 1)
    assert.equal(await catalog.getByRole('button', { name: 'Ver ' + targetTitle, exact: true }).count(), 0)
    await cards.getByRole('button', { name: '+ Comparar', exact: true }).first().click()
    await catalog.getByText('3 de 3 propiedades seleccionadas').waitFor()
    await catalog.getByRole('button', { name: /Comparar ahora/ }).click()
    const comparison = catalog.getByRole('dialog', { name: 'Compara tus opciones' })
    assert.equal(await comparison.getByText(targetTitle, { exact: true }).count(), 0)
    await comparison.getByRole('button', { name: 'Cerrar' }).click()
    await catalog.getByRole('button', { name: 'Mapa', exact: true }).click()
    assert.equal(await catalog.locator('aside button[aria-label]').evaluateAll(
      (pins, title) => pins.some(pin => pin.ariaLabel.startsWith(title + ',')), targetTitle), false)

    const counts = () => agency.evaluate(() => {
      const { visits, leads, activity } = JSON.parse(localStorage.getItem('inmocore-demo-v1'))
      return [visits.length, leads.length, activity.length]
    })
    const before = await counts()
    await form.getByRole('button', { name: 'Enviar solicitud' }).click()
    await form.getByRole('alert').waitFor()
    assert.deepEqual(await counts(), before)
    const liveForm = formPage.getByRole('dialog')
    await liveForm.getByLabel('Propiedad').selectOption('propiedad-2')
    await liveForm.getByLabel('Fecha').fill('2099-01-01')
    await liveForm.getByLabel('Hora de Bolivia').selectOption('10:00')
    await liveForm.getByLabel('Nombre completo').fill('Prueba válida')
    await liveForm.getByLabel('Correo electrónico').fill('visita@example.invalid')
    await liveForm.getByRole('button', { name: 'Enviar solicitud' }).click()
    await liveForm.getByText('¡Solicitud registrada!').waitFor()
    assert.deepEqual(await counts(), before.map(count => count + 1))
    await detailPage.getByRole('button', { name: 'Favoritos', exact: true }).click()
    await detailPage.getByRole('dialog', { name: 'Tus favoritos' }).waitFor()
  } finally {
    await browser.close()
  }
})
