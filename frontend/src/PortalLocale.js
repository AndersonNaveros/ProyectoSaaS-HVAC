// Textos de presentacion del portal. No alteran los valores que recibe la API.
import {roleLabels,statusLabel} from './PortalConfig.js'

export const productTypeLabels = Object.freeze({PRODUCT:'Producto', SERVICE:'Servicio técnico'})
export const permissionLabels = Object.freeze({
  PRODUCTS_READ:'Consultar productos y existencias', PRODUCTS_WRITE:'Registrar y modificar productos',
  BRANDS_READ:'Consultar marcas', BRANDS_WRITE:'Registrar y modificar marcas',
  SUPPLIERS_READ:'Consultar proveedores', SUPPLIERS_WRITE:'Registrar y modificar proveedores',
  CLIENTS_READ:'Consultar clientes',
  APPOINTMENTS_READ:'Consultar agenda y visitas', APPOINTMENTS_WRITE:'Programar y modificar visitas',
  JOBS_READ:'Consultar trabajos', JOBS_WRITE:'Registrar y actualizar trabajos',
  ORDERS_READ:'Consultar pedidos', ORDERS_WRITE:'Registrar pedidos y ventas',
  REQUESTS_READ:'Consultar solicitudes', REQUESTS_WRITE:'Gestionar cotizaciones',
})
export const movementLabels = Object.freeze({INITIAL:'Existencias iniciales', SALE:'Salida por venta', ADJUSTMENT:'Ajuste de inventario', RETURN:'Devolución', PURCHASE:'Ingreso por compra'})
const auditActions = Object.freeze({
  ACCOUNT_CREATED:'Cuenta de usuario creada', COMPANY_CREATED:'Empresa registrada',
  CLIENTS_CREATED:'Cliente registrado', CLIENTS_UPDATED:'Cliente actualizado',
  PRODUCTS_CREATED:'Producto o servicio registrado', PRODUCTS_UPDATED:'Producto o servicio actualizado',
  BRANDS_CREATED:'Marca registrada', BRANDS_UPDATED:'Marca actualizada',
  SUPPLIERS_CREATED:'Proveedor registrado', SUPPLIERS_UPDATED:'Proveedor actualizado',
  APPOINTMENTS_CREATED:'Visita programada', APPOINTMENTS_UPDATED:'Visita actualizada',
  JOBS_CREATED:'Trabajo registrado', JOBS_UPDATED:'Trabajo actualizado',
  ORDERS_CREATED:'Pedido registrado', REQUESTS_UPDATED:'Cotización actualizada',
  USERS_CREATED:'Usuario creado', USERS_UPDATED:'Usuario actualizado',
  SUBROLES_CREATED:'Perfil de trabajador creado', SUBROLES_UPDATED:'Perfil de trabajador actualizado',
  COMPANIES_UPDATED:'Empresa actualizada', COMPANY_UPDATED:'Datos empresariales actualizados',
  PASSWORD_CHANGED:'Contraseña actualizada', PROFILE_UPDATED:'Perfil actualizado',
})
const enumLabels={...roleLabels,...productTypeLabels,...statusLabel,...movementLabels,...auditActions}

function naturalCode(value){
  const raw=String(value)
  if(!/^[A-Z][A-Z0-9_]*$/.test(raw))return raw
  const spaced=raw.replaceAll('_',' ').toLocaleLowerCase('es-PE')
  return spaced.charAt(0).toLocaleUpperCase('es-PE') + spaced.slice(1)
}

export function formatPermission(value){return permissionLabels[value] || naturalCode(value)}
export function formatPermissions(value){
  const data=Array.isArray(value)?value:typeof value==='string'?value.split(','):[]
  const codes=data.map(x=>String(x).trim()).filter(Boolean)
  return codes.length ? codes.map(formatPermission).join(' · ') : 'Sin permisos asignados'
}
export function formatOption(value){return enumLabels[value] || naturalCode(value)}

export function formatPortalValue(value,key='',area=''){
  if(value === null || value === undefined || value === '')return 'Sin registrar'
  if(key==='permissions')return formatPermissions(value)
  if(key==='status' && value==='REGISTERED' && ['orders','my/orders'].includes(area))return 'Registrado'
  if(key==='role'||key==='status'||key==='type'||key==='reason'||key==='action')return formatOption(value)
  if(typeof value==='boolean'){
    if(key==='active' && area==='products')return value?'Publicado':'No publicado'
    if(key==='active')return value?'Activo':'Inactivo'
    return value?'Sí':'No'
  }
  if(['created_at','starts_at'].includes(key)){
    const date=new Date(value)
    if(Number.isNaN(date.getTime()))return 'Fecha no disponible'
    return date.toLocaleString('es-PE',{dateStyle:'medium',timeStyle:key==='starts_at'?'short':undefined})
  }
  if(['total','quoted_amount','unit_price'].includes(key)){
    const amount=Number(value)
    return Number.isFinite(amount)?amount.toLocaleString('es-PE',{style:'currency',currency:'PEN'}):'Importe no disponible'
  }
  if(key==='delta'){
    const amount=Number(value)
    if(!Number.isFinite(amount))return 'Movimiento sin cantidad'
    return `${amount>0?'+':''}${amount} ${Math.abs(amount)===1?'unidad':'unidades'}`
  }
  if(key==='detail'){
    const detail=String(value)
    const emailRole=detail.match(/^(.+\S) \/ (CLIENT|WORKER|ADMIN|DEVELOPER)$/)
    if(emailRole)return `${emailRole[1]} · ${formatOption(emailRole[2])}`
    return detail.replace(/^Registro #?(\d+)$/i,'Registro n.° $1')
  }
  if(Array.isArray(value))return value.map(x=>formatOption(x)).join(' · ')
  if(typeof value==='object')return 'Información disponible en el detalle'
  return String(value)
}

// Mensajes orientados al usuario, sin mostrar rutas internas ni objetos de error.
export function readablePortalError(message){
  if(!message)return 'No pudimos completar la operación. Inténtalo nuevamente.'
  const s=String(message)
  if(/No hay conexi[oó]n con la API|Failed to fetch|NetworkError|ECONNREFUSED/i.test(s))
    return 'No hay conexión con el sistema. Comprueba que el servidor esté encendido.'
  if(/respuesta JSON|error 500|internal server error/i.test(s))
    return 'El sistema tuvo un problema al procesar la solicitud. Inténtalo nuevamente.'
  if(/error 401|unauthorized/i.test(s))return 'Tu sesión no está disponible. Vuelve a iniciar sesión.'
  if(/error 403|forbidden/i.test(s))return 'No tienes permiso para realizar esta acción.'
  if(/error 404|not found/i.test(s))return 'No encontramos el registro solicitado.'
  const fields={
    brandName:'marca', companyId:'empresa', customerId:'cliente', workerId:'trabajador',
    itemId:'producto', quotedAmount:'importe cotizado', unitPrice:'precio unitario',
    startsAt:'fecha y hora', subroleId:'perfil de trabajador', contactName:'nombre de contacto',
    name:'nombre', password:'contraseña', quantity:'cantidad', status:'estado', role:'rol',
  }
  return s.replace(/(Campo inv[aá]lido:|N[uú]mero inv[aá]lido:|Identificador inv[aá]lido:|Fecha inv[aá]lida:|Importe inv[aá]lido:)\s*([a-zA-Z]+)/g,(_,kind,field)=>{
    const prefix=/Campo/.test(kind)?'Revisa el campo':/Numero/.test(kind)?'Revisa el número de':/Identificador/.test(kind)?'Revisa el identificador de':/Fecha/.test(kind)?'Revisa la fecha de':'Revisa el importe de'
    return `${prefix} ${fields[field]||naturalCode(field)}`
  })
}
