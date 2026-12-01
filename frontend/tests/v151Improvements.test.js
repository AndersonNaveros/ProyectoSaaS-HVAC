import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalogFacets,filterCatalog} from '../src/catalogUtils.js'

const items=[
  {id:1,type:'PRODUCT',name:'Split A',category:'Climatización',brand:'Daikin',summary:''},
  {id:2,type:'PRODUCT',name:'Split B',category:'Climatización',brand:'Carrier',summary:''},
  {id:3,type:'PRODUCT',name:'Extractor',category:'Ventilación',brand:'Carrier',summary:''},
  {id:4,type:'SERVICE',name:'Mantenimiento preventivo',category:'Mantenimiento',summary:''},
]
const source=f=>readFileSync(new URL(f,import.meta.url),'utf8')
test('facetas de categorías se adaptan a las marcas activas',()=>{
 const f=catalogFacets(items,{type:'PRODUCT',brand:'Carrier'})
 assert.deepEqual(f.categories.map(x=>[x.name,x.count]),[['Climatización',1],['Ventilación',1]])
 assert.deepEqual(filterCatalog(items,{type:'PRODUCT',brand:'Carrier'}).map(x=>x.id),[3,2])
})
test('las marcas disponibles cambian al escoger una categoría',()=>{
 const f=catalogFacets(items,{type:'PRODUCT',category:'Climatización'})
 assert.deepEqual(f.brands.map(x=>[x.name,x.count]),[['Carrier',1],['Daikin',1]])
})
test('los servicios no muestran marcas, y las opciones no inventan registros',()=>{
 const f=catalogFacets(items,{type:'SERVICE'})
 assert.equal(f.brands.length,0)
 assert.deepEqual(f.categories.map(x=>x.name),['Mantenimiento'])
 assert.ok(f.specialties.some(x=>x.label==='Mantenimiento'))
})
test('el resumen empresarial consume un endpoint real y no genera gráficos ficticios',()=>{
 const backend=source('../../backend/src/main/java/pe/hvacsolutions/portal/PortalController.java')
 const dash=source('../src/components/ExecutiveOverview.jsx')
 assert.match(backend,/@GetMapping\("\/insights"\)/)
 assert.match(backend,/WHERE company_id=\? AND type='PRODUCT'/)
 assert.match(dash,/api\('\/portal\/insights'\)/)
 assert.match(dash,/Solicitudes y pedidos/)
})
test('el directorio de proveedores muestra contactos y permite editarlos',()=>{
 const portal=source('../src/components/PortalWorkspace.jsx')
 assert.match(portal,/portal-supplier-grid/)
 assert.match(portal,/onClick=\{\(\)=>openEdit\(provider\)\}/)
 assert.match(portal,/mailto:/)
})
