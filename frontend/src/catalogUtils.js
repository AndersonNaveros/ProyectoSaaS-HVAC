// Filtros facetados compartidos por Equipos, Servicios y sus pruebas.
const normalize = value => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('es')
  .trim()
  .replace(/\s+/g, ' ')

export const normalizeCatalogTerm = normalize
export const brandOf = item => String(item.brand || item.brand_name || '').trim()

const categoryLabels = {
  'automatizacion':'Automatización', 'climatizacion':'Climatización',
  'ventilacion':'Ventilación', 'diagnostico':'Diagnóstico',
  'instalacion':'Instalación', 'reparacion':'Reparación',
  'mantenimiento':'Mantenimiento', 'visita tecnica':'Visita técnica',
}
export const displayCategory = value => categoryLabels[normalize(value)] || String(value || '').trim()

const SERVICE_TYPES = [
  {id:'maintenance',label:'Mantenimiento',test:/mantenim|preventiv|correctiv|limpieza/},
  {id:'diagnostic',label:'Diagnóstico',test:/diagnost|inspecci|evaluaci/},
  {id:'visit',label:'Visita técnica',test:/visita|revision tecnica/},
  {id:'installation',label:'Instalación',test:/instalac|puesta en marcha/},
  {id:'automation',label:'Automatización',test:/automatiz|control/},
  {id:'repair',label:'Reparación',test:/reparac|averia/},
]
const matchesFocus = (item,id) => {
  const spec=SERVICE_TYPES.find(x=>x.id===id)
  return !spec || spec.test.test(normalize([item.name,item.category].join(' ')))
}
export function serviceSpecialties(items) {
  const services=items.filter(item=>item.type==='SERVICE')
  return SERVICE_TYPES.map(({id,label})=>({id,label,count:services.filter(item=>matchesFocus(item,id)).length})).filter(x=>x.count>0)
}
export function filterCatalog(items,{type='ALL',category='ALL',brand='ALL',focus='ALL',query='',sort='name-asc'}={}) {
  const needle=normalize(query)
  const matches=items.filter(item=>{
    if(type!=='ALL' && item.type!==type)return false
    if(category!=='ALL' && normalize(item.category)!==normalize(category))return false
    if(brand!=='ALL' && normalize(brandOf(item))!==normalize(brand))return false
    if(focus!=='ALL' && !matchesFocus(item,focus))return false
    const searchable=normalize([item.name,item.summary,item.category,item.sku,brandOf(item)].join(' '))
    return !needle || searchable.includes(needle)
  })
  return [...matches].sort((a,b)=>{
    const result=String(a.name).localeCompare(String(b.name),'es',{sensitivity:'base'})
    return sort==='name-desc'?-result:result
  })
}
function groupedFacet(rows,getValue,labelValue=v=>v) {
  const byKey=new Map()
  for(const row of rows){
    const raw=getValue(row), key=normalize(raw)
    if(!key)continue
    const existing=byKey.get(key)
    if(existing)existing.count++
    else byKey.set(key,{name:labelValue(raw),count:1})
  }
  return [...byKey.values()].sort((a,b)=>a.name.localeCompare(b.name,'es',{sensitivity:'base'}))
}
export function catalogCategories(items,type='ALL') {
  return groupedFacet(items.filter(item=>type==='ALL'||item.type===type),i=>i.category,displayCategory).map(x=>x.name)
}
// Cada dimension se cuenta ignorando solo su propia seleccion.
// Las marcas registradas pueden existir aun sin tener equipos asociados.
export function catalogFacets(items,{type='PRODUCT',category='ALL',brand='ALL',focus='ALL',query='',registeredBrands=[]}={}) {
  const base={type,category,brand,focus,query}
  const categoryBase=filterCatalog(items,{...base,category:'ALL'})
  const brandBase=filterCatalog(items,{...base,brand:'ALL'})
  const focusBase=filterCatalog(items,{...base,focus:'ALL'})
  const categories=groupedFacet(categoryBase,i=>i.category,displayCategory)
  let brands=[]
  if(type==='PRODUCT') {
    const assigned=groupedFacet(brandBase,brandOf)
    const all=new Map(assigned.map(x=>[normalize(x.name),x]))
    for(const raw of registeredBrands){
      const name=typeof raw==='string'?raw:raw?.name
      const key=normalize(name)
      if(!key)continue
      if(all.has(key))all.get(key).name=String(name).trim() // Nombre oficial registrado.
      else all.set(key,{name:String(name).trim(),count:0})
    }
    brands=[...all.values()].sort((a,b)=>a.name.localeCompare(b.name,'es',{sensitivity:'base'}))
  }
  return {categories,brands,specialties:type==='SERVICE'?serviceSpecialties(focusBase):[]}
}
