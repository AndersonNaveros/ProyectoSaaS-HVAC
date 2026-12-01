import {useEffect,useMemo,useState} from 'react'
import {createApiClient} from '../apiClient.js'
import {statusLabel} from '../PortalConfig.js'

const api = createApiClient({demo:false})
const moneylessNumber = n => Number(n || 0).toLocaleString('es-PE')
const shortDate = date => { try {return new Date(date).toLocaleDateString('es-PE',{day:'2-digit',month:'short'})}catch{return '—'} }
const monthTitle = code => {const d=new Date(`${code}-01T12:00:00`);return Number.isNaN(d.getTime())?code:d.toLocaleDateString('es-PE',{month:'short'})}

function CompareBars({monthly=[]}) {
  const max=Math.max(1,...monthly.flatMap(m=>[Number(m.quotes||0),Number(m.orders||0)]))
  return <section className="portal-insight-panel" aria-labelledby="chart-heading">
    <div className="portal-insight-heading"><div><span className="portal-kicker">EVOLUCIÓN COMERCIAL</span><h2 id="chart-heading">Solicitudes y pedidos</h2></div><span className="portal-insight-legend"><i/>Cotizaciones <i/>Pedidos</span></div>
    <div className="portal-bar-chart" role="img" aria-label="Comparación de cotizaciones recibidas y pedidos registrados en los últimos seis meses">
      {monthly.map(month=><div className="portal-bar-column" key={month.month} title={`${month.month}: ${month.quotes} solicitudes, ${month.orders} pedidos`}>
        <div className="portal-bar-pair"><span className="portal-bar-quote" style={{height:`${Math.max(2,Number(month.quotes)/max*100)}%`}}/><span className="portal-bar-order" style={{height:`${Math.max(2,Number(month.orders)/max*100)}%`}}/></div>
        <small>{monthTitle(month.month)}</small>
      </div>)}
    </div>
    <p className="portal-insight-note">Registros reales por mes; una solicitud no equivale a una venta confirmada.</p>
  </section>
}

function JobDonut({statuses=[]}) {
  const total=statuses.reduce((a,r)=>a+Number(r.total||0),0)
  const palette=['#284f68','#5d9e86','#d5a35d','#8c9bab','#ba6e63']
  let degree=0
  const stops=statuses.map((r,i)=>{const size=total?Number(r.total)/total*360:0;const start=degree;degree+=size;return `${palette[i%palette.length]} ${start}deg ${degree}deg`})
  return <section className="portal-insight-panel portal-status-panel"><div className="portal-insight-heading"><div><span className="portal-kicker">EJECUCIÓN</span><h2>Estado de trabajos</h2></div></div>
    <div className="portal-donut-row"><div className="portal-donut" role="img" aria-label={`${total} trabajos registrados`} style={{background:total?`conic-gradient(${stops.join(',')})`:'#e6ecf0'}}><div><strong>{total}</strong><small>trabajos</small></div></div>
      <div className="portal-donut-legend">{statuses.length?statuses.map((s,i)=><div key={s.status}><i style={{background:palette[i%palette.length]}}/>{statusLabel[s.status]||s.status}<strong>{s.total}</strong></div>):<p>Sin trabajos registrados.</p>}</div>
    </div>
  </section>
}

export default function ExecutiveOverview({user,onNavigate}) {
  const [data,setData]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true)
  const load=async()=>{setLoading(true);setError('');try{setData(await api('/portal/insights'))}catch(e){setError(e.message)}finally{setLoading(false)}}
  useEffect(()=>{load()},[])
  const main=[['pendingQuotes','Cotizaciones por atender','requests'],['openOrders','Pedidos registrados','orders'],['activeJobs','Trabajos activos','jobs'],['lowStock','Alertas de inventario','stock']]
  const secondary=[['clients','Clientes','clients'],['suppliers','Proveedores','suppliers'],['equipment','Equipos publicados','products'],['services','Servicios publicados','products'],['visits','Visitas pendientes','appointments']]
  if(loading)return <div className="portal-loading">Cargando indicadores comerciales…</div>
  if(error)return <div className="portal-alert" role="alert">No se pudieron obtener los indicadores: {error} <button type="button" onClick={load}>Reintentar</button></div>
  if(!data)return null
  return <div className="portal-executive">
    <div className="portal-executive-heading"><div><span className="portal-kicker">CENTRO DE OPERACIONES</span><h1>Resumen de {user.companyName||'la empresa'}</h1><p>Indicadores actualizados desde los registros empresariales.</p></div><button type="button" className="portal-btn-light" onClick={load}>Actualizar datos</button></div>
    <div className="portal-executive-main-kpis">{main.map(([key,label,to])=><button className={`portal-kpi ${key==='lowStock'&&data[key]>0?'portal-kpi-warning':''}`} type="button" key={key} onClick={()=>onNavigate(to)}><span>{label}</span><strong>{moneylessNumber(data[key])}</strong><small>Ver {to==='stock'?'movimientos':to==='requests'?'solicitudes':to==='jobs'?'trabajos':'pedidos'} <span aria-hidden="true">→</span></small></button>)}</div>
    <div className="portal-executive-secondary">{secondary.map(([key,label,to])=><button key={key} onClick={()=>onNavigate(to)} type="button"><strong>{moneylessNumber(data[key])}</strong><span>{label}</span></button>)}</div>
    <div className="portal-insight-grid"><CompareBars monthly={data.monthly||[]}/><JobDonut statuses={data.jobStatuses||[]}/></div>
    <div className="portal-insight-bottom">
      <section className="portal-insight-panel"><div className="portal-insight-heading"><div><span className="portal-kicker">SEGUIMIENTO</span><h2>Solicitudes recientes</h2></div><button type="button" onClick={()=>onNavigate('requests')}>Ver todas →</button></div>
        {(data.latestRequests||[]).length?<div className="portal-insight-list">{data.latestRequests.map(r=><div key={r.code}><span><strong>{r.contact_name}</strong><small>{r.code} - {shortDate(r.created_at)}</small></span><span className="portal-insight-status">{statusLabel[r.status]||r.status}</span></div>)}</div>:<p className="portal-insight-empty">Aún no hay solicitudes registradas.</p>}
      </section>
      <section className="portal-insight-panel"><div className="portal-insight-heading"><div><span className="portal-kicker">AGENDA</span><h2>Próximas visitas</h2></div><button type="button" onClick={()=>onNavigate('appointments')}>Ir a agenda →</button></div>
        {(data.upcomingVisits||[]).length?<div className="portal-insight-list">{data.upcomingVisits.map((v,i)=><div key={`${v.starts_at}-${i}`}><span><strong>{v.title}</strong><small>{new Date(v.starts_at).toLocaleString('es-PE',{dateStyle:'medium',timeStyle:'short'})}</small></span><span className="portal-insight-status">{statusLabel[v.status]||v.status}</span></div>)}</div>:<p className="portal-insight-empty">No hay visitas próximas registradas.</p>}
      </section>
      <section className="portal-insight-panel"><div className="portal-insight-heading"><div><span className="portal-kicker">INVENTARIO</span><h2>Existencias bajas</h2></div><button type="button" onClick={()=>onNavigate('products')}>Ver equipos →</button></div>
        {(data.lowStockItems||[]).length?<div className="portal-insight-list">{data.lowStockItems.map(p=><div key={p.id}><span><strong>{p.name}</strong><small>Stock disponible</small></span><strong className="portal-stock-low">{p.stock}</strong></div>)}</div>:<p className="portal-insight-empty">No hay equipos activos por debajo de cinco unidades.</p>}
      </section>
    </div>
    <div className="portal-executive-actions"><span>Acciones rápidas</span>{[['Revisar cotizaciones','requests'],['Registrar un pedido','orders'],['Organizar trabajos','jobs'],['Contactar proveedores','suppliers']].map(([label,to])=><button type="button" key={to} onClick={()=>onNavigate(to)}>{label} →</button>)}</div>
  </div>
}
