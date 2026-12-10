// Keep the original test unchanged while blocking remote demo image requests.
const { chromium } = require('playwright')
const launch = chromium.launch.bind(chromium)
chromium.launch = async (...args) => {
  const browser = await launch(...args)
  const create = browser.newContext.bind(browser)
  browser.newContext = async (...options) => {
    const context = await create(...options)
    await context.route(/^https?:\/\//, route => new URL(route.request().url()).hostname === '127.0.0.1'
      ? route.continue() : route.abort())
    return context
  }
  return browser
}
