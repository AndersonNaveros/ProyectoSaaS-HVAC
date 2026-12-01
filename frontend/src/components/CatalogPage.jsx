import { useEffect, useMemo, useRef, useState } from 'react'
import equipmentImage from '../assets/hvacEquipment.webp'
import ductsImage from '../assets/ventilationDucts.webp'
import blueprintImage from '../assets/technicalPlanning.webp'
import maintenanceImage from '../assets/hvacMaintenance.webp'
import { filterCatalog, catalogFacets, displayCategory } from '../catalogUtils.js'
import ArrowIcon from './ArrowIcon.jsx'
import { inferMediaKey } from '../catalogMedia.js'

const mosaicPositions = {
  split: '0% 0%', cassette: '50% 0%', diffuser: '100% 0%',
  extractor: '0% 100%', condenser: '50% 100%', handler: '100% 100%',
}
const serviceImages = { maintenance: maintenanceImage, technical: blueprintImage, ducts: ductsImage }
const labelType = type => type === 'PRODUCT' ? 'Equipo' : 'Servicio'
const brandOf = item => String(item.brand || item.brand_name || '').trim()

function CatalogMedia({ item, large = false }) {
  const key = inferMediaKey(item)
  const name = item.name || 'Elemento del catálogo'
  const classes = `catalog-visual ${large ? 'catalog-visual-large' : ''}`
  if (item.imageUrl) return <div className={classes}><img src={item.imageUrl} alt={name} loading="lazy" /></div>
  if (mosaicPositions[key]) return (
    <div className={`${classes} catalog-visual-mosaic`} style={{ backgroundImage: `url(${equipmentImage})`, backgroundPosition: mosaicPositions[key] }} role="img" aria-label={`Imagen referencial de ${name}`} />
  )
  if (serviceImages[key]) return <div className={classes}><img src={serviceImages[key]} alt={`Imagen referencial de ${name}`} loading="lazy" /></div>
  return <div className={`${classes} catalog-visual-placeholder`} role="img" aria-label={`Sin imagen disponible para ${name}`}>
    <span aria-hidden="true">{item.type === 'SERVICE' ? '⌁' : '▤'}</span>
  </div>
}

function CatalogDetailDialog({ item, position, total, onClose, onStep, onAdd, onCart, cartQuantity }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => { if (dialog?.open) dialog.close() }
  }, [])
  useEffect(() => {
    const handleKey = event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); onStep(-1) }
      if (event.key === 'ArrowRight') { event.preventDefault(); onStep(1) }
    }
    const dialog = ref.current
    dialog?.addEventListener('keydown', handleKey)
    return () => dialog?.removeEventListener('keydown', handleKey)
  }, [onStep])

  return <dialog ref={ref} className="catalog-dialog catalog-v15-dialog" onCancel={onClose}
    onClick={event => { if (event.target === event.currentTarget) onClose() }} aria-labelledby="catalog-detail-title">
    <div className="catalog-v15-modal-body" key={item.id}>
      <div className="catalog-v15-modal-visual">
        <CatalogMedia item={item} large />
        <span className="catalog-v15-image-label">{labelType(item.type)} - {displayCategory(item.category)}</span>
      </div>
      <div className="catalog-v15-modal-info">
        <div className="catalog-v15-modal-top">
          <span className="eyebrow">{position} de {total} - Vista detallada</span>
          <button type="button" className="catalog-close" onClick={onClose} aria-label="Cerrar detalles">×</button>
        </div>
        <h2 id="catalog-detail-title">{item.name}</h2>
        <p className="catalog-v15-description">{item.summary}</p>
        {brandOf(item) && <p className="catalog-v15-meta"><strong>Marca:</strong> {brandOf(item)}</p>}
        {item.sku && <p className="catalog-v15-meta"><strong>Referencia:</strong> {item.sku}</p>}
        <p className="catalog-dialog-footnote">{item.type === 'SERVICE'
          ? 'El alcance, las fechas y las condiciones se acuerdan con HVAC Controls antes de programar el servicio.'
          : 'La compatibilidad, disponibilidad y condiciones comerciales se confirman mediante cotización privada.'}</p>
        <div className="catalog-v15-modal-actions">
          <button type="button" className="primary" onClick={() => onAdd(item)}>
            {cartQuantity ? `Agregar otra unidad (${cartQuantity} en solicitud)` : 'Agregar a mi solicitud'} <ArrowIcon size={17} />
          </button>
          <button type="button" className="outline" onClick={onCart}>Revisar mi solicitud</button>
        </div>
        <div className="catalog-v15-modal-pager" aria-label="Navegar entre los resultados">
          <button type="button" onClick={() => onStep(-1)} disabled={total < 2} aria-label="Ver elemento anterior">← Anterior</button>
          <span>{position} / {total}</span>
          <button type="button" onClick={() => onStep(1)} disabled={total < 2} aria-label="Ver elemento siguiente">Siguiente →</button>
        </div>
      </div>
    </div>
  </dialog>
}

export default function CatalogPage({ items, cart, totalQuantity, loadingItems, catalogError, onHome, onCart, onAdd, section = 'PRODUCT', onSectionChange, registeredBrands = [] }) {
  const activeSection = section === 'SERVICE' ? 'SERVICE' : 'PRODUCT'
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('ALL')
  const [brand, setBrand] = useState('ALL')
  const [focus, setFocus] = useState('ALL')
  const [sort, setSort] = useState('name-asc')
  const [visibleCount, setVisibleCount] = useState(12)
  const [detailId, setDetailId] = useState(null)

  useEffect(() => { setQuery(''); setCategory('ALL'); setBrand('ALL'); setFocus('ALL'); setVisibleCount(12); setDetailId(null) }, [activeSection])

  const scoped = useMemo(() => items.filter(item => item.type === activeSection), [items, activeSection])
  const {categories,brands} = useMemo(() => catalogFacets(items, {type:activeSection,category,brand,focus,query,registeredBrands}), [items,activeSection,category,brand,focus,query,registeredBrands])
  const shown = useMemo(() => filterCatalog(items, { type: activeSection, category, brand, focus, query, sort }), [items, activeSection, category, brand, focus, query, sort])
  const visibleItems = shown.slice(0, visibleCount)
  const detailPosition = shown.findIndex(item => item.id === detailId)
  const detailItem = detailPosition >= 0 ? shown[detailPosition] : null
  const hasFilters = Boolean(query.trim()) || category !== 'ALL' || brand !== 'ALL' || focus !== 'ALL' || sort !== 'name-asc'
  const isProduct = activeSection === 'PRODUCT'

  const clearFilters = () => { setQuery(''); setCategory('ALL'); setBrand('ALL'); setFocus('ALL'); setSort('name-asc'); setVisibleCount(12); setDetailId(null) }
  const updateFilters = (update) => { update(); setVisibleCount(12); setDetailId(null) }
  const stepDetail = direction => {
    if (!shown.length || detailPosition < 0) return
    const next = (detailPosition + direction + shown.length) % shown.length
    setDetailId(shown[next].id)
  }

  return <>
    <section id="catalogo" className="catalog-section catalog-redesign catalog-v15">
      <div className="catalog-breadcrumb"><button type="button" onClick={onHome}>Inicio</button><span aria-hidden="true">/</span><span>{isProduct ? 'Equipos' : 'Servicios'}</span></div>
      <div className="catalog-v15-hero">
        <div className="catalog-v15-hero-copy">
          <span className="eyebrow">HVAC CONTROLS - {isProduct ? 'SUMINISTRO Y EQUIPOS' : 'ATENCIÓN Y SERVICIOS TÉCNICOS'}</span>
          <h1>{isProduct ? 'Equipos para cada proyecto.' : 'Servicios técnicos a tu medida.'}</h1>
          <p>{isProduct ? 'Explora equipos de climatización, ventilación y control. Busca por categoría, fabricante o referencia y solicita una cotización.'
            : 'Mantenimiento, diagnóstico, instalación, automatización y reparación. Encuentra el servicio adecuado y consúltanos.'}</p>
          <div className="catalog-v15-hero-actions">
            <button type="button" className="primary" onClick={onCart}>Mi solicitud <span className="catalog-v15-quantity">{totalQuantity}</span> <ArrowIcon size={18}/></button>
            <span>Sin precios publicados - Cotización personalizada</span>
          </div>
        </div>
        <img src={isProduct ? equipmentImage : maintenanceImage} alt={isProduct ? 'Equipos de climatización' : 'Mantenimiento técnico HVAC'} loading="eager" />
      </div>

      <div className="catalog-v151-process" aria-label="Cómo solicitar equipos o servicios">
        <span><strong>1</strong> Explora las opciones</span>
        <span><strong>2</strong> Prepara tu solicitud</span>
        <span><strong>3</strong> Recibe la cotización de HVAC</span>
      </div>

      <div className="catalog-v15-discovery catalog-v151-facets">
        <div className="catalog-v15-section-header"><div><span className="eyebrow">REFINA TU BÚSQUEDA</span><h2>{isProduct ? 'Explora por categoría y marca' : 'Elige el tipo de atención'}</h2></div><span>{scoped.length} referencias en esta sección</span></div>
        <div className="catalog-v151-facet-row" aria-label="Categorías disponibles">
          <span className="catalog-v151-facet-label">Categoría</span>
          <div className="catalog-v15-discovery-tiles">
            <button type="button" className={`catalog-v15-category-tile ${category==='ALL'?'active':''}`} aria-pressed={category==='ALL'} onClick={()=>updateFilters(()=>setCategory('ALL'))}>Todas <small>{filterCatalog(items,{type:activeSection,brand,focus,query}).length}</small></button>
            {categories.map(option=><button key={option.name} type="button" className={`catalog-v15-category-tile ${category===option.name?'active':''}`} aria-pressed={category===option.name} onClick={()=>updateFilters(()=>setCategory(option.name===category?'ALL':option.name))}>{option.name}<small>{option.count}</small></button>)}
          </div>
        </div>
        {isProduct && brands.length>0 && <div className="catalog-v151-facet-row catalog-v15-brands" aria-label="Marcas registradas">
          <label className="catalog-v151-facet-label" htmlFor="hvacBrandFilter">Marca</label>
          <div className="catalog-v152-brand-control">
            <select id="hvacBrandFilter" value={brand} onChange={event=>updateFilters(()=>setBrand(event.target.value))}>
              <option value="ALL">Todas las marcas</option>
              {brands.map(option=><option key={option.name} value={option.name} disabled={option.count===0}>{option.name} ({option.count} {option.count===1?'equipo':'equipos'})</option>)}
            </select>
            <span>{brands.length} marcas registradas o asociadas al catálogo</span>
          </div>
        </div>}
        {isProduct && brands.some(option=>option.count===0) && <p className="catalog-v152-brand-help">Las marcas sin equipos publicados aparecerán disponibles cuando el administrador las asocie a un equipo.</p>}
      </div>

      <div className="catalog-controls catalog-v15-controls">
        <label className="catalog-search"><span>Buscar {isProduct ? 'equipos y referencias' : 'servicios técnicos'}</span><div className="catalog-search-field">
          <span className="catalog-search-icon" aria-hidden="true">⌕</span>
          <input type="search" value={query} onChange={event => updateFilters(() => setQuery(event.target.value))} placeholder={isProduct ? 'Ej. split, extractor, SKU, marca' : 'Ej. mantenimiento, diagnóstico, instalación'} aria-label={isProduct ? 'Buscar equipos' : 'Buscar servicios'} />
          {query && <button type="button" onClick={() => updateFilters(() => setQuery(''))}>Limpiar</button>}
        </div></label>
        <div className="catalog-selects"><label><span>Ordenar resultados</span><select value={sort} onChange={event=>updateFilters(()=>setSort(event.target.value))}>
          <option value="name-asc">Nombre A-Z</option><option value="name-desc">Nombre Z-A</option>
        </select></label></div>
      </div>

      {hasFilters && <div className="catalog-v151-active-filters" aria-label="Filtros seleccionados">
        <strong>Filtros activos</strong>
        {query.trim() && <button type="button" onClick={()=>updateFilters(()=>setQuery(''))}>Buscar: {query} <span aria-hidden="true">×</span></button>}
        {category!=='ALL' && <button type="button" onClick={()=>updateFilters(()=>setCategory('ALL'))}>Categoría: {category} <span aria-hidden="true">×</span></button>}
        {brand!=='ALL' && <button type="button" onClick={()=>updateFilters(()=>setBrand('ALL'))}>Marca: {brand} <span aria-hidden="true">×</span></button>}
        {sort!=='name-asc' && <button type="button" onClick={()=>updateFilters(()=>setSort('name-asc'))}>Orden: Z-A <span aria-hidden="true">×</span></button>}
        <button type="button" className="catalog-v151-clear" onClick={clearFilters}>Limpiar todo</button>
      </div>}
      <div className="catalog-results-top" aria-live="polite">
        <p><strong>{loadingItems ? 'Cargando…' : shown.length}</strong> {loadingItems ? '' : shown.length === 1 ? 'resultado' : 'resultados'} en {isProduct ? 'Equipos' : 'Servicios'}</p>
        {hasFilters && <button className="catalog-reset" type="button" onClick={clearFilters}>Restablecer filtros</button>}
        {totalQuantity > 0 && <button className="catalog-inline-cart" type="button" onClick={onCart}>{totalQuantity} en mi solicitud <ArrowIcon size={16}/></button>}
      </div>
      {catalogError && <div className="error" role="alert">{catalogError}</div>}
      <div className="catalog-grid catalog-v15-grid" aria-label={`Resultados de ${isProduct?'equipos':'servicios'}`}>
        {visibleItems.map(item=><article className="catalog-card catalog-card-redesign catalog-v15-card" key={item.id}>
          <button className="catalog-v15-media-button" type="button" onClick={() => setDetailId(item.id)} aria-label={`Ver detalles de ${item.name}`}>
            <CatalogMedia item={item}/><span className="catalog-tag">{labelType(item.type)}</span>
          </button>
          <div className="catalog-body">
            <span className="catalog-card-category">{displayCategory(item.category)}{brandOf(item) && ` - ${brandOf(item)}`}</span>
            <h3>{item.name}</h3><p>{item.summary}</p>
            <div className="catalog-card-actions"><button className="catalog-detail-button" type="button" onClick={()=>setDetailId(item.id)}>Ver detalles</button>
              <button className="catalog-add-button" type="button" onClick={()=>onAdd(item)} aria-label={`Agregar ${item.name} a la solicitud`}>+ Agregar</button></div>
            {Number(cart[item.id]) > 0 && <span className="catalog-added">✓ {cart[item.id]} en tu solicitud</span>}
          </div>
        </article>)}
      </div>
      {!loadingItems && !catalogError && shown.length===0 && <div className="catalog-empty"><h2>No encontramos coincidencias.</h2>
        <p>Prueba otra búsqueda. Si tu equipo o servicio no aparece, también puedes consultarlo directamente con HVAC.</p>
        <button type="button" className="outline" onClick={clearFilters}>Ver todos los resultados <ArrowIcon size={16}/></button></div>}
      {visibleCount < shown.length && <div className="catalog-load-wrap"><span>Mostrando {visibleItems.length} de {shown.length}</span>
        <button type="button" className="outline" onClick={()=>setVisibleCount(n=>n+12)}>Mostrar más resultados <ArrowIcon direction="down" size={16}/></button></div>}
      <div className="catalog-v15-closing"><strong>¿No encuentras lo que necesitas?</strong><span>Cuéntanos tu requerimiento y evaluaremos una alternativa.</span><button className="outline" type="button" onClick={onCart}>Ir a mi solicitud <ArrowIcon size={16}/></button></div>
    </section>
    {detailItem && <CatalogDetailDialog item={detailItem} position={detailPosition+1} total={shown.length} onClose={()=>setDetailId(null)} onStep={stepDetail} onAdd={onAdd} onCart={onCart} cartQuantity={Number(cart[detailItem.id]||0)}/>}
  </>
}
