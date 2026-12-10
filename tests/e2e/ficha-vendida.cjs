// Start the standalone on loopback and run with Node and Playwright 1.65.2.
const assert = require('node:assert/strict')
const { test } = require('node:test')
const { chromium } = require('playwright')

test('el hash de una Vendida deja el catálogo utilizable y la ficha oculta', async () => {
  const origin = 'http://127.0.0.1:' + Number(process.env.PORT || 39671)
  const browser = await chromium.launch()
  try {
    const context = await browser.newContext()
    const agency = await context.newPage()
    await agency.goto(origin + '/agencia')
    await agency.waitForFunction(() => localStorage.getItem('inmocore-demo-v1'))
    await agency.getByRole('button', { name: 'Propiedades', exact: true }).click()
    const [sold, control] = await agency.evaluate(() =>
      JSON.parse(localStorage.getItem('inmocore-demo-v1')).properties
        .filter(property => property.status === 'Disponible')
        .slice(0, 2)
        .map(({ slug, reference, title }) => ({ slug, reference, title }))
    )
    const row = agency.getByRole('row').filter({ hasText: sold.reference })
    await row.getByRole('button', { name: 'Editar' }).click()
    const editor = agency.getByRole('dialog')
    await editor.getByLabel('Título').fill('Inmueble sintético E2E')
    await editor.getByLabel('Estado').selectOption('Vendida')
    await editor.getByRole('button', { name: 'Guardar cambios' }).click()
    await row.getByText('Vendida', { exact: true }).waitFor()
    await agency.waitForFunction(slug => JSON.parse(localStorage.getItem('inmocore-demo-v1'))
      .properties.some(p => p.slug === slug && p.status === 'Vendida'), sold.slug)

    async function openHash(slug) {
      const page = await context.newPage()
      await page.goto(origin + '/#ficha=' + encodeURIComponent(slug))
      // This tab writes its own sessionStorage context after React hydration.
      await page.waitForFunction(() => sessionStorage.getItem('inmocore-portal-context'))
      return page
    }

    const available = await openHash(control.slug)
    const detail = page => page.getByRole('dialog', { name: 'Ficha de propiedad' })
    await detail(available).getByText(control.title, { exact: true }).first().waitFor()
    await detail(available).getByRole('button', { name: 'Cerrar' }).click()
    await available.getByRole('button', { name: 'Buscar propiedades' }).click()
    console.log('CONTROL Disponible: ficha correcta, cierre y búsqueda operativos.')

    const portal = await openHash(sold.slug)
    // A visible renamed title proves this is the saved agency record, not the initial seed.
    if (await detail(portal).isVisible()) {
      await detail(portal).getByText('Inmueble sintético E2E', { exact: true }).first().waitFor()
    }
    assert.equal(await detail(portal).isVisible(), false,
      'P0: el hash abrió la ficha de la propiedad Vendida tras la hidratación')
    await portal.getByRole('button', { name: 'Favoritos', exact: true }).click()
    await portal.getByRole('dialog', { name: 'Tus favoritos' }).waitFor()
  } finally {
    await browser.close()
  }
})
