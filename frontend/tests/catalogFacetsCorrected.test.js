import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalogCategories, catalogFacets, filterCatalog} from '../src/catalogUtils.js'

const fixtures=[
 {id:1,type:'PRODUCT',name:'Equipo 1',category:'Climatizacion',brand:'Carrier',summary:''},
 {id:2,type:'PRODUCT',name:'Equipo 2',category:'Climatización',brand:'Daikin',summary:''},
 {id:3,type:'PRODUCT',name:'Equipo 3',category:'  climatización ',brand:'carrier',summary:''},
 {id:4,type:'SERVICE',name:'Diagnóstico técnico',category:'Diagnostico',summary:'Visita'},
 {id:5,type:'SERVICE',name:'Revisión técnica',category:'Diagnóstico',summary:'Equipo'},
]

test('Se unifican categorias sin tilde, con tilde y con distinta capitalizacion',()=>{
 assert.deepEqual(catalogCategories(fixtures,'PRODUCT'),['Climatización'])
 assert.deepEqual(catalogCategories(fixtures,'SERVICE'),['Diagnóstico'])
 assert.equal(filterCatalog(fixtures,{type:'PRODUCT',category:'Climatización'}).length,3)
 assert.equal(filterCatalog(fixtures,{type:'SERVICE',category:'Diagnóstico'}).length,2)
 const {categories}=catalogFacets(fixtures,{type:'PRODUCT'})
 assert.deepEqual(categories,[{name:'Climatización',count:3}])
})

test('Las marcas de administracion estan disponibles sin duplicados y sus conteos representan equipos',()=>{
 const {brands}=catalogFacets(fixtures,{type:'PRODUCT',registeredBrands:['Carrier','DAIKIN','Belimo','Belimo']})
 assert.deepEqual(brands.map(x=>[x.name,x.count]),[['Belimo',0],['Carrier',2],['DAIKIN',1]])
 assert.equal(filterCatalog(fixtures,{type:'PRODUCT',brand:'carrier'}).length,2)
})

test('La API publica expone marcas desde PostgreSQL y renueva el catalogo al navegar',()=>{
 const backend=readFileSync(new URL('../../backend/src/main/java/pe/hvacsolutions/catalog/CatalogController.java',import.meta.url),'utf8')
 const security=readFileSync(new URL('../../backend/src/main/java/pe/hvacsolutions/config/SecurityConfig.java',import.meta.url),'utf8')
 const frontend=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8')
 assert.match(backend,/@GetMapping\("\/brands"\)/)
 assert.match(backend,/SELECT name FROM brands WHERE company_id=\?/)
 assert.match(security, /"\/api\/catalog\/brands"/)
 assert.match(frontend,/api\('\/catalog\/brands'\)/)
 assert.match(frontend,/\[page\]\)/)
})
