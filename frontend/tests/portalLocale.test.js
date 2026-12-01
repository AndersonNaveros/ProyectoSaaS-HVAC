import test from 'node:test'
import assert from 'node:assert/strict'
import {formatOption,formatPermission,formatPermissions,formatPortalValue,readablePortalError} from '../src/PortalLocale.js'

test('los tipos, roles y estados se muestran en espanol sin alterar sus codigos',()=>{
  assert.equal(formatOption('PRODUCT'),'Producto')
  assert.equal(formatOption('SERVICE'),'Servicio técnico')
  assert.equal(formatOption('WORKER'),'Trabajador')
  assert.equal(formatOption('IN_PROGRESS'),'En curso')
  assert.equal(formatOption('SALE'),'Salida por venta')
})
test('los permisos se presentan legibles y no como nombres tecnicos',()=>{
  assert.equal(formatPermission('PRODUCTS_WRITE'),'Registrar y modificar productos')
  assert.equal(formatPermissions('JOBS_READ, JOBS_WRITE'),'Consultar trabajos · Registrar y actualizar trabajos')
  assert.equal(formatPermissions([]),'Sin permisos asignados')
})
test('las tablas convierten correctamente los registros para mostrar',()=>{
  assert.equal(formatPortalValue(true,'active','products'),'Publicado')
  assert.equal(formatPortalValue(false,'active','users'),'Inactivo')
  assert.equal(formatPortalValue(-2,'delta'),' -2 unidades'.trim())
  assert.equal(formatPortalValue('SERVICE','type'),'Servicio técnico')
  assert.equal(formatPortalValue('REGISTERED','status','orders'),'Registrado')
  assert.equal(formatPortalValue('JOBS_UPDATED','action'),'Trabajo actualizado')
  assert.equal(formatPortalValue('correo@ejemplo.com / ADMIN','detail'),'correo@ejemplo.com · Administrador')
  assert.equal(formatPortalValue('2026-11-23T20:18:00Z','starts_at').includes('2026'),true)
})
test('se evitan errores de conexion y campos expresados como codigo',()=>{
  assert.match(readablePortalError('No hay conexion con la API. Comprueba que Spring Boot este encendido.'),/No hay conexión con el sistema/)
  assert.match(readablePortalError('Campo invalido: itemId'),/producto/)
  assert.match(readablePortalError('La API respondio con error 403'),/permiso/)
})
