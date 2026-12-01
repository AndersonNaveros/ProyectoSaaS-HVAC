import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')

test('Contáctanos mantiene navegación, contacto, coordinación, cobertura y CTA', () => {
  const contact = read('../src/components/ContactPage.jsx')
  assert.match(contact, /Contáctanos/)
  assert.match(contact, /Estamos para escucharte/)
  assert.match(contact, /INFORMACIÓN COMERCIAL/)
  assert.match(contact, /ASÍ TE ACOMPAÑAMOS/)
  assert.match(contact, /proyectos en provincias/)
  assert.match(contact, /Preparar mi solicitud/)
})

test('El footer se mantiene en una sola posición compartida', () => {
  const app = read('../src/App.jsx')
  assert.equal((app.match(/<footer className="site-footer">/g) || []).length, 1)
  assert.match(app, /<ContactPage/)
  assert.match(app, /<CatalogPage/)
  assert.match(app, /<AboutPage/)
})

test('Nosotros usa iconos vectoriales, no números, en la forma de trabajar', () => {
  const about = read('../src/components/AboutPage.jsx')
  const icons = read('../src/components/UiIcon.jsx')
  assert.match(about, /<UiIcon name=\{step.icon\}/)
  assert.doesNotMatch(about, /about-step-number/)
  assert.match(icons, /<svg/)
})

test('El catálogo V1.5 separa equipos y servicios, aplica filtros y mantiene el modal navegable', () => {
  const catalog = read('../src/components/CatalogPage.jsx')
  const app = read('../src/App.jsx')
  assert.match(catalog, /Equipos para cada proyecto/)
  assert.match(catalog, /Servicios técnicos a tu medida/)
  assert.match(catalog, /catalog-v15-category-tile/)
  assert.doesNotMatch(catalog, /catalog-v15-specialties/) // Evitar filtros repetidos
  assert.match(catalog, /catalog-v15-brands/)
  assert.match(catalog, /onSectionChange/)
  assert.match(catalog, /catalog-v15-modal-pager/)
  assert.match(catalog, /Mostrar más resultados/)
  assert.match(app, /'\/equipos'/)
  assert.match(app, /'\/servicios'/)
})
