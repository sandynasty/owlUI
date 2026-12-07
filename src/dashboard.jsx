import React, {useState} from 'react';
import {Activity, ArrowDownToLine, ArrowUpRight, BadgeCheck, CreditCard, Wallet} from 'lucide-react';
import {MotionConfig} from 'motion/react';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {DateRangeInput} from '@astryxdesign/core/DateRangeInput';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Table, proportional, useTableSortable} from '@astryxdesign/core/Table';
import {LineChart, LineChartLegend, LineChartPlot, LineChartTooltip} from './beui/components/charts/line-chart';
import {BarChart} from './beui/components/charts/bar-chart';
import {DonutChart, DonutChartPlot, DonutChartCenter, DonutChartLegend} from './beui/components/charts/donut-chart';
import {Field} from './system';

const fullPeriod = {start:'2026-11-01', end:'2026-11-28'};
const presets = [
  {label:'7 days', getRange:()=>({start:'2026-11-22', end:fullPeriod.end})},
  {label:'14 days', getRange:()=>({start:'2026-11-15', end:fullPeriod.end})},
  {label:'28 days', getRange:()=>fullPeriod},
];
const channels = [
  {id:'online', name:'Online store', color:'var(--chart-online)'},
  {id:'partner', name:'Partners', color:'var(--chart-partners)'},
  {id:'direct', name:'Direct sales', color:'var(--chart-direct)'},
];
const accounts = ['Tiong Bahru Studio', 'Katong Goods', 'Paya Lebar Supply', 'Joo Chiat Workshop', 'Queenstown Market', 'Bedok Trading'];
const statuses = ['Paid','Pending','Refunded'];
const transactions = Array.from({length:28}, (_, i) => channels.map((channel, j) => ({
  id:'TR-' + (3100 + i * 3 + j),
  date:'2026-11-' + String(i + 1).padStart(2,'0'),
  account:accounts[(i * 5 + j * 3) % accounts.length],
  channel:channel.id,
  orders:Math.round(11 + i * .48 - j * 2 + (i * (j + 3) % 11)),
  amount:Math.round(520 + i * 22 + (i * 137 + j * 83) % 635 - j * 147),
  status:(i + j * 3) % 13 === 0 ? 'Refunded' : (i + j * 2) % 7 === 0 ? 'Pending' : 'Paid',
}))).flat();
const currency = new Intl.NumberFormat('en-SG', {style:'currency', currency:'SGD', maximumFractionDigits:0});
const money = amount => currency.formatToParts(amount)
  .map(part => part.type === 'currency' ? 'S$' : part.value).join('');
const integer = new Intl.NumberFormat('en-SG').format;
const dateLabel = new Intl.DateTimeFormat('en-SG', {day:'numeric', month:'short', timeZone:'Asia/Singapore'});
const shortDate = iso => dateLabel.format(new Date(iso));
const sum = (rows,key) => rows.reduce((total,row) => total + row[key], 0);
const options = (values, empty) => [{value:'all',label:empty}, ...values.map(value => ({value,label:value}))];

function playEdgeBurst(event) {
  if (event.button !== 0 || document.documentElement.dataset.transparency === 'reduced' ||
      matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (forced-colors: active)').matches) return;
  const burst = event.currentTarget.querySelector('.edge-lit-burst');
  const frame = event.currentTarget.getBoundingClientRect();
  burst.getAnimations().forEach(animation => animation.cancel());
  burst.style.left = (event.clientX - frame.left) + 'px';
  burst.style.top = (event.clientY - frame.top) + 'px';
  burst.animate([{scale: .2, opacity: .85}, {scale: 5, opacity: 0}], {
    duration: 850, easing: 'cubic-bezier(.2,.7,.2,1)',
  });
}

function Metric({label,value,detail,icon:Icon,tone,appearance}) {
  return <Card className={['dash-metric', 'dash-panel', tone, appearance && 'dash-metric--' + appearance].filter(Boolean).join(' ')} onPointerDown={appearance === 'lit' ? playEdgeBurst : undefined}>
    {appearance === 'lit' && <span className="edge-lit-glass" aria-hidden="true">
      <span className="edge-lit-light" />
      <span className="edge-lit-light edge-lit-light--secondary" />
      <span className="edge-lit-burst" />
      <span className="edge-lit-frost" />
      <span className="edge-lit-grain" />
    </span>}
    <span className="dash-icon"><Icon size={20} aria-hidden="true" /></span>
    <p>{label}</p>
    <strong>{value}</strong>
    <span className="dash-metric-detail">{detail}</span>
  </Card>;
}

function exportRows(rows) {
  const contents = [
    'Reference,Date,Account,Channel,Orders,Amount (SGD),Status',
    ...rows.map(row => [row.id,row.date,row.account,channels.find(item=>item.id===row.channel).name,row.orders,row.amount,row.status].join(',')),
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([contents],{type:'text/csv;charset=utf-8;'}));
  const anchor = document.createElement('a');
  anchor.href=url;
  anchor.download='commerce-activity.csv';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Dashboard({announce}) {
  const [range,setRange] = useState(fullPeriod);
  const [channelId,setChannelId] = useState(null);
  const [metric,setMetric] = useState('amount');
  const [query,setQuery] = useState('');
  const [status,setStatus] = useState('all');
  const [page,setPage] = useState(0);
  const [details,setDetails] = useState(null);
  const [sort,setSort] = useState([]);
  const sorting = useTableSortable({sort,onSortChange:value=>{setSort(value);setPage(0);}});
  const current = range ?? fullPeriod;
  const inRange = transactions.filter(row => row.date >= current.start && row.date <= current.end);
  const scoped = inRange.filter(row => !channelId || row.channel === channelId);
  const paid = scoped.filter(row => row.status === 'Paid');
  const pending = scoped.filter(row => row.status === 'Pending');
  const revenue = sum(paid,'amount');
  const orders = sum(paid,'orders');
  const chartRows = metric === 'orders' ? scoped : paid;
  const format = metric === 'orders' ? integer : money;
  const days = [...new Set(inRange.map(row=>row.date))];
  const series = channels.filter(item=>!channelId || item.id===channelId).map(channel=>({
    ...channel, values:days.map(day => sum(chartRows.filter(row=>row.date===day && row.channel===channel.id),metric)),
  }));
  const segments = channels.map(channel=>({
    ...channel, value:sum(inRange.filter(row=>row.status==='Paid' && row.channel===channel.id),'amount'),
  }));
  const term = query.trim().toLowerCase();
  const shown = scoped.filter(row=>(status==='all' || row.status===status) &&
    [row.id,row.account,channels.find(item=>item.id===row.channel).name].some(value=>value.toLowerCase().includes(term))).reverse();
  const [sortColumn] = sort;
  if (sortColumn) {
    const {sortKey,direction} = sortColumn;
    shown.sort((a,b)=>{
      const order = sortKey==='amount' ? a.amount-b.amount : a[sortKey].localeCompare(b[sortKey]);
      return direction==='ascending' ? order : -order;
    });
  }
  const size=7;
  const lastPage=Math.max(0,Math.ceil(shown.length/size)-1);
  const activePage=Math.min(page,lastPage);
  const columns = [
    {key:'account',header:'Account',sortable:true,width:proportional(2),renderCell:row=><button type="button" className="dash-row-link" onClick={()=>setDetails(row)}>{row.account}<small>{row.id}</small></button>},
    {key:'date',header:'Date',sortable:true,renderCell:row=>shortDate(row.date)},
    {key:'channel',header:'Channel',renderCell:row=>channels.find(item=>item.id===row.channel).name},
    {key:'amount',header:'Amount',sortable:true,renderCell:row=>money(row.amount)},
    {key:'status',header:'Status',renderCell:row=><span className="dash-status" data-status={row.status}>{row.status}</span>},
  ];

  return <section id="dashboard" className="dashboard" aria-labelledby="page-title">
    <MotionConfig reducedMotion="user">
      <header className="dash-header">
        <div><p className="dash-context"><Activity size={16} aria-hidden="true" /> Singapore sample workspace</p>
        <h1 id="page-title">Commerce overview</h1>
        <p className="dash-subtitle">Track revenue, channel performance and payment activity.</p></div>
        <div className="dash-controls">
          <DateRangeInput label="Reporting period" value={range} onChange={value=>{setRange(value);setPage(0);}} presets={presets}
            min={fullPeriod.start} max={fullPeriod.end} hasClear={false} containerClassName="field dash-date" controlClassName="field-control"/>
          <button type="button" className="control dash-export" disabled={!shown.length}
            onClick={()=>{exportRows(shown);announce('Activity exported.');}}><ArrowDownToLine size={17} aria-hidden="true" />Export CSV</button>
        </div>
      </header>
      <div className="dash-metrics">
        <Metric appearance="lit" tone="violet" icon={Wallet} label="Collected revenue" value={money(revenue)} detail="Paid transactions"/>
        <Metric tone="teal" icon={BadgeCheck} label="Paid orders" value={integer(orders)} detail={paid.length + ' settled batches'}/>
        <Metric tone="amber" icon={CreditCard} label="Pending payments" value={money(sum(pending,'amount'))} detail={pending.length + ' unsettled batches'}/>
        <Metric appearance="anchor" tone="violet" icon={ArrowUpRight} label="Average paid order" value={money(orders ? revenue/orders : 0)} detail="Revenue per paid order"/>
      </div>
      <div className="dash-charts">
        <Card className="dash-panel dash-chart">
          <div className="dash-card-head"><div><h2>Performance over time</h2><p>{channelId ? channels.find(item=>item.id===channelId).name : 'All channels'}</p></div>
          <SegmentedControl label="Chart metric" className="dash-segments" value={metric} onChange={setMetric}>
            <SegmentedControlItem value="amount" label="Revenue" />
            <SegmentedControlItem value="orders" label="Orders" />
          </SegmentedControl></div>
          <div className="beui-surface">
            <LineChart key={channelId ?? 'all'} series={series} categories={days.map(shortDate)} variant="area"
              label={metric==='orders'?'Daily orders':'Daily collected revenue'} formatValue={format}>
              <LineChartPlot areaOpacity={channelId ? 0.12 : 0.05} />
              <LineChartTooltip />
              {series.length > 1 && <LineChartLegend />}
            </LineChart>
          </div>
        </Card>
        <Card className="dash-panel dash-chart dash-mix">
          <div className="dash-card-head"><div><h2>Revenue mix</h2><p>Select a channel to filter the report.</p></div></div>
          <div className="beui-surface">
            <DonutChart thickness={17} segments={segments} label="Revenue by channel" formatValue={money} selectedId={channelId}
              onSelect={id=>{setChannelId(id===channelId ? null : id);setPage(0);}}>
              <DonutChartPlot><DonutChartCenter className="dash-donut-total" totalLabel="Collected" /></DonutChartPlot>
              <DonutChartLegend />
            </DonutChart>
          </div>
        </Card>
      </div>
      <div className="dash-bottom">
        <Card className="dash-panel dash-chart">
          <div className="dash-card-head"><div><h2>Payment volume</h2><p>Order counts by payment status.</p></div></div>
          <div className="beui-surface">
            <BarChart label="Order counts by payment status" orientation="horizontal" categories={statuses}
              series={[{id:'payments',name:'Orders',color:'var(--chart-online)',values:statuses.map(value=>sum(scoped.filter(row=>row.status===value),'orders'))}]} />
          </div>
        </Card>
        <Card className="dash-panel dash-activity">
          <div className="dash-card-head"><div><h2>Payment activity</h2><p>{shown.length} matching batches</p></div></div>
          <div className="dash-filters">
            <Field type="search" label="Search payments" placeholder="Account, reference or channel" value={query}
              onChange={value=>{setQuery(value);setPage(0);}} hasClear />
            <Field kind="select" label="Payment status" value={status} options={options(statuses,'All statuses')}
              onChange={value=>{setStatus(value);setPage(0);}} />
          </div>
          {shown.length ? <>
            <div className="dash-table-wrap" role="region" aria-label="Scrollable payment activity" tabIndex={0}>
              <Table aria-label="Payment activity" idKey="id" data={shown.slice(activePage*size,(activePage+1)*size)} columns={columns} plugins={[sorting]} density="spacious" dividers="rows" hasHover />
            </div>
            <div className="dash-pagination">
              <span>Page {activePage+1} of {lastPage+1}</span>
              <Button label="Previous" className="control" isDisabled={activePage===0} onClick={()=>setPage(activePage-1)}/>
              <Button label="Next" className="control" isDisabled={activePage===lastPage} onClick={()=>setPage(activePage+1)}/>
            </div>
          </> : <div className="dash-empty"><p>No payments match these filters.</p>
            <Button label="Clear filters" className="control" onClick={()=>{setStatus('all');setQuery('');setChannelId(null);setPage(0);}}/>
          </div>}
        </Card>
      </div>
      <Dialog isOpen={details!==null} onOpenChange={open=>{if(!open)setDetails(null);}} className="work-dialog glass-panel" width={480}>
        <DialogHeader title={details?.account ?? 'Payment details'} onOpenChange={open=>{if(!open)setDetails(null);}} />
        {details && <dl className="dash-details">
          <div><dt>Reference</dt><dd>{details.id}</dd></div><div><dt>Date</dt><dd>{shortDate(details.date)}</dd></div>
          <div><dt>Amount</dt><dd>{money(details.amount)}</dd></div><div><dt>Status</dt><dd>{details.status}</dd></div>
        </dl>}
      </Dialog>
    </MotionConfig>
  </section>;
}
