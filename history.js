const isoToday=()=>today().split('/').reverse().join('-')
const brDate=d=>d.split('-').reverse().join('/')
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'')
function valueOfQuote(x){
 const sum=x.items.reduce((n,a)=>n+Math.round(a[2]*Math.round(a[3]*100)),0)
 return Math.max(0,sum-Math.round(x.discount*100))
}
function historyList(){
 document.body.classList.add('records')
 $('workspace').hidden=true
 $('ledger').hidden=false
 $('day').max=$('day').value=isoToday()
 $('search').value=''
 $('filter').value='all'
 drawHistory()
 scrollTo(0,0)
}
function backToEditor(){
 document.body.classList.remove('records')
 $('ledger').hidden=true
 $('workspace').hidden=false
 toggleView(false)
}
function drawHistory(){
 const previous={revenue:revenue.textContent,pending:pending.textContent,allCount:allCount.textContent}
 const day=$('day').value||isoToday()
 const paid=list.filter(x=>x.paidAt===day)
 const open=list.filter(x=>!x.paidAt)
 const sum=arr=>money(arr.reduce((s,x)=>s+valueOfQuote(x),0))
 $('revenue').textContent=sum(paid)
 $('countPaid').textContent=paid.length===1?'1 pagamento':paid.length+' pagamentos'
 $('pending').textContent=sum(open)
 $('openCount').textContent=open.length+' de '+list.length+' em aberto'
 $('allCount').textContent=list.length
 const term=normalize($('search').value),filter=$('filter').value
 const rows=list.map((x,i)=>{
  const id=String(x.id).padStart(4,'0')
  if(![id,x.client,x.car,x.plate,x.phone].some(s=>normalize(s||'').includes(term)))return ''
  if(filter==='paid'&&!x.paidAt||filter==='open'&&x.paidAt||filter==='day'&&x.paidAt!==day)return ''
  return '<tr><td><b>#'+id+'</b><small>'+esc(x.date)+'</small></td><td>'+esc(x.client)+'<small>'+esc(x.phone)+'</small></td><td>'+esc(x.car||'—')+'<small>'+esc(x.plate)+'</small></td><td>'+money(valueOfQuote(x))+'</td><td><button class="badge '+(x.paidAt?'paid':'')+'" onclick="payment('+i+')" title="Alterar pagamento">'+(x.paidAt?'Pago':'Não pago')+icon('chevron-down')+'</button><small>'+esc(x.paidAt?brDate(x.paidAt):'')+'</small></td><td><div class="row ops">'+action('Editar','pencil','loadItem('+i+',false)')+action('Duplicar','copy','loadItem('+i+',true)')+action('Excluir','trash-2','removeQuote('+i+')')+'</div></td></tr>'
 }).filter(Boolean)
 $('results').innerHTML=rows.join('')
 $('empty').hidden=!!rows.length
 $('empty').textContent=list.length?'Nenhum resultado. Ajuste a busca ou o filtro.':'Salve um orçamento para começar o histórico.'
 $('matches').textContent=rows.length+' de '+list.length
 icons()
 historyChange(previous)
}
function action(title,image,fn){
 return '<button class="bare" title="'+title+'" aria-label="'+title+'" onclick="'+fn+'">'+icon(image)+'</button>'
}
function payment(i){
 const x=list[i]
 show('<h2>Pagamento • #'+x.id+'</h2><p>'+esc(x.client)+' • <b>'+money(valueOfQuote(x))+'</b></p><form id="receipt"><label>Data do recebimento<input type="date" id="received" required max="'+isoToday()+'" value="'+(x.paidAt||isoToday())+'"></label><button class="primary">'+(x.paidAt?'Salvar data':'Marcar como pago')+'</button></form>'+(x.paidAt?'<button style="margin-top:12px" onclick="recordPayment('+i+',null)">Marcar como não pago</button>':''))
 $('receipt').onsubmit=e=>{e.preventDefault();recordPayment(i,$('received').value)}
}
function recordPayment(i,date){
 const x=list[i]
 x.paidAt=date
 if(q.id===x.id)q.paidAt=date
 persist()
 modal.close()
 drawHistory()
}
function removeQuote(i){
 const x=list[i]
 if(!confirm('Excluir orçamento #'+x.id+'?'+(x.paidAt?' O recebimento também será excluído.':'')))return
 list.splice(i,1)
 if(q.id===x.id){q.paidAt=null;render()}
 persist()
 drawHistory()
}
function loadItem(i,copy){
 const id=next()
 q=structuredClone(list[i])
 if(copy){q.id=id;q.date=today();q.paidAt=null}
 render()
 backToEditor()
}

