import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogCategories, filterCatalog, serviceSpecialties} from '../src/catalogUtils.js'

const items = [
 {id:1,type:'PRODUCT',name:'Aire acondicionado Split',category:'Climatización',brand:'Daikin',sku:'SPL-01',summary:'Equipo'},
 {id:2,type:'PRODUCT',name:'Extractor de aire',category:'Ventilación',brand:'Soler',sku:'EXT-02',summary:'Equipo'},
 {id:3,type:'PRODUCT',name:'Ventilador',category:'Ventilación',brand:'Daikin',sku:'FAN-03',summary:'Equipo'},
 {id:4,type:'SERVICE',name:'Mantenimiento preventivo',category:'Mantenimiento',summary:'Servicio HVAC'},
 {id:5,type:'SERVICE',name:'Diagnóstico técnico',category:'Diagnóstico',summary:'Visita técnica para inspección'},
 {id:6,type:'SERVICE',name:'Instalación de equipos',category:'Instalación',summary:'Instalación y puesta en marcha'},
]

test('Equipos: categorías, marcas y búsqueda se combinan sin mezclar servicios',()=>{
 assert.deepEqual(filterCatalog(items,{type:'PRODUCT',category:'Ventilación',brand:'Daikin'}).map(x=>x.id),[3]);
 assert.deepEqual(filterCatalog(items,{type:'PRODUCT',brand:'daikin',query:'split'}).map(x=>x.id),[1]);
 assert.equal(filterCatalog(items,{type:'PRODUCT',query:'mantenimiento'}).length,0)
})
test('Servicios: filtros especializados identifican mantenimiento, diagnóstico e instalación',()=>{
 assert.deepEqual(filterCatalog(items,{type:'SERVICE',focus:'maintenance'}).map(x=>x.id),[4]);
 assert.deepEqual(filterCatalog(items,{type:'SERVICE',focus:'diagnostic'}).map(x=>x.id),[5]);
 assert.deepEqual(filterCatalog(items,{type:'SERVICE',focus:'installation'}).map(x=>x.id),[6]);
 const options=serviceSpecialties(items);
 assert.ok(options.some(o=>o.label==='Mantenimiento'&&o.count===1));
 assert.ok(options.some(o=>o.label==='Instalación'&&o.count===1));
})
test('Solo presenta especialidades que existen en catálogo; no inventa registros',()=>{
 const options=serviceSpecialties([{id:1,type:'SERVICE',name:'Mantenimiento preventivo',category:'Mantenimiento',summary:''}]);
 assert.ok(!options.some(o=>o.label==='Automatización'));
 assert.deepEqual(catalogCategories(items,'SERVICE'),['Diagnóstico','Instalación','Mantenimiento']);
})
test('No altera la colección original ni muestra marcas en servicios sin ellas',()=>{
 const original=[...items];
 filterCatalog(items,{type:'PRODUCT',sort:'name-desc'});
 assert.deepEqual(items,original);
 assert.equal(filterCatalog(items,{type:'SERVICE',brand:'Daikin'}).length,0);
})
