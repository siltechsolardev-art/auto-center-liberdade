const $=id=>document.getElementById(id), esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'), money=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),today=()=>new Date().toLocaleDateString('pt-BR'),icons=()=>lucide.createIcons()
let db=JSON.parse(localStorage.liberdadeDemo||'{}'),list=db.list||[],shop=db.shop||{name:'Auto Center Liberdade',phone:'4747-3758'},q=db.q||{id:1,date:today(),client:'Carlos Eduardo Silva',phone:'(11) 90000-0000',car:'Honda Civic EXL',plate:'ABC1D23',year:'2020',km:'85.000',items:[['Peça','Óleo 5W30',4,45],['Peça','Filtro de óleo',1,45],['Serviço','Troca de óleo',1,80]],discount:15,days:7,payment:'Pix ou cartão'},total
const num=()=>String(q.id).padStart(4,'0'),icon=n=>'<i data-lucide="'+n+'"></i>',field=(k,l,t='text',v=q[k])=>'<label>'+l+'<input data-key="'+k+'" type="'+t+'" value="'+esc(v)+'" '+(t==='number'?'min="0" step="any"':'')+'></label>',block=(i,title,body)=>'<details open><summary>'+icon(i)+title+icon('chevron-up')+'</summary>'+body+'</details>'
function render(){
$('heading').textContent=(list.some(x=>x.id===q.id)?'Orçamento':'Novo orçamento')
$('editor').innerHTML=block('user-round','Dados do cliente','<div class="fields">'+field('client','Nome do cliente')+field('phone','WhatsApp','tel')+'</div>')+block('car-front','Dados do veículo','<div class="fields" id="vehicle">'+field('plate','Placa')+field('car','Marca e modelo')+field('year','Ano','number')+field('km','Quilometragem')+'</div>')+block('wrench','Peças e serviços','<div id="items"></div><div class="row"><button onclick="add(0)">+ Peça</button><button onclick="add(1)">+ Serviço</button></div>')+block('clipboard-list','Condições e observações','<div class="fields">'+field('discount','Desconto (R$)','number')+field('days','Validade (dias)','number')+field('payment','Pagamento')+field('note','Observações')+'</div>')
rows();update()
}
function rows(){
$('items').innerHTML=q.items.map((a,i)=>'<div class="item">'+field(i+'-1',a[0],'text',a[1])+field(i+'-2','Qtd.','number',a[2])+field(i+'-3','Valor (R$)','number',a[3])+'<button class="bare" title="Remover" onclick="q.items.splice('+i+',1);rows();update()">'+icon('trash-2')+'</button></div>').join('');icons()
}
function add(s){q.items.push([s?'Serviço':'Peça','',1,0]);rows();update();document.querySelector('.item:last-child input').focus()}
$('editor').oninput=e=>{
let el=e.target,k=el.dataset.key,v=el.type==='number'?Math.max(0,+el.value):el.value
if(k==='plate')v=el.value=v.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,7)
if(k==='phone'){let d=v.replace(/\D/g,'').slice(0,11);v=el.value=d.replace(/^(\d\d)(\d)/,'($1) $2').replace(/(\d{4,5})(\d{4})$/,'$1-$2')}
if(k.includes('-')){let [i,j]=k.split('-');q.items[i][j]=v}else q[k]=v
update()
}
function persist(){localStorage.liberdadeDemo=JSON.stringify({list,q,shop})}
function update(){
let sub=0,rowsHtml=q.items.map(([type,n,count,p])=>{let unit=Math.round(p*100),line=Math.round(unit*count);sub+=line;return '<tr><td>'+esc(n||type)+'</td><td>'+count+'</td><td>'+money(unit)+'</td><td>'+money(line)+'</td></tr>'}).join('')
let off=Math.min(sub,Math.round(q.discount*100));total=money(sub-off)
$('status').textContent='Nº '+num()+'  •  '+q.date
$('amount').textContent=total
$('paper').innerHTML='<div class="row"><div class="half"><div class="brand"><i class="mark"></i>'+(shop.name==='Auto Center Liberdade'?'<span class="logo">AUTO CENTER<strong>LIBERDADE</strong></span>':esc(shop.name))+'</div><small>'+esc(shop.phone)+'</small></div><div class="right"><div class="caps">Orçamento</div><b>Nº '+num()+'</b><small>'+q.date+'</small></div></div><hr class="orange"><div class="row"><div class="half"><div class="caps">Cliente</div><b>'+esc(q.client||'—')+'</b>'+esc(q.phone)+'</div><div class="half"><div class="caps">Veículo</div><b>'+esc([q.car,q.year].filter(Boolean).join(' • ')||'—')+'</b>'+esc([q.plate,q.km&&q.km+' km'].filter(Boolean).join(' • '))+'</div></div><table><thead><tr><th>Descrição</th><th>Qtd.</th><th>Unitário</th><th>Total</th></tr></thead>'+rowsHtml+'</table><div class="sum">Subtotal<span>'+money(sub)+'</span></div><div class="sum">Desconto<span>− '+money(off)+'</span></div><div class="sum total">Total<strong>'+total+'</strong></div><hr><small>Validade de '+q.days+' dias • '+esc(q.payment)+'</small><p>'+esc(q.note)+'</p>'
persist()
}
function save(){if(!q.client.trim())return alert('Informe o nome do cliente.');list=[structuredClone(q),...list.filter(x=>x.id!==q.id)];persist();$('heading').textContent='Orçamento';$('status').textContent='Nº '+num()+' • Salvo no histórico'}
function toggleView(on){document.body.classList.toggle('preview',on);$('switcher').textContent=on?'← Editar':'Ver orçamento →';scrollTo(0,0)}
function next(){return Math.max(q.id,...list.map(x=>x.id))+1}
function fresh(){if(confirm('Abrir novo orçamento? Salve o atual para mantê-lo no histórico.')){q={id:next(),date:today(),items:[],discount:0,days:7};render();toggleView(false)}}
function show(html){$('modal').innerHTML='<button class="bare end" onclick="modal.close()">Fechar ×</button>'+html;$('modal').showModal()}
function historyList(){show('<h2>Meus orçamentos</h2>'+(list.map((x,i)=>'<p>'+x.id+' • '+esc(x.client)+' • '+x.date+'</p><div class="row"><button onclick="loadItem('+i+',false)">Editar</button><button onclick="loadItem('+i+',true)">Duplicar</button><button onclick="if(confirm(\'Excluir do histórico?\')){list.splice('+i+',1);persist();historyList()}">Excluir</button></div>').join('')||'Nenhum orçamento salvo.'))}
function loadItem(i,copy){let id=next();q=structuredClone(list[i]);if(copy){q.id=id;q.date=today()}modal.close();render();toggleView(false)}
function settings(){show('<h2>Minha oficina</h2>'+field('name','Nome','text',shop.name)+field('phone','Telefone','tel',shop.phone)+'<button class="primary" onclick="setShop()">Salvar</button>')}
function setShop(){let [name,phone]=Array.from(modal.querySelectorAll('input'),x=>x.value);shop={name,phone};modal.close();update()}
function share(){let d=(q.phone||'').replace(/\D/g,'');if(![10,11].includes(d.length))return alert('Informe o WhatsApp com DDD.');window.open('https://wa.me/55'+d+'?text='+encodeURIComponent(shop.name+' • Orçamento '+num()+'\n'+(q.car||'')+'\n'+q.items.map(a=>a[2]+' × '+a[1]).join('\n')+'\nTotal '+total+' • Validade de '+q.days+' dias'),'_blank','noopener')}
function logout(){localStorage.signedOut='1';document.querySelector('main').hidden=true;document.querySelector('header').hidden=true;modal.innerHTML='<h1>Auto Center Liberdade</h1><p>Demonstração • admin / 1234</p><form><label>Usuário<input required pattern="admin" value="admin"></label><label>Senha<input type="password" required pattern="1234" value="1234"></label><button class="primary">Entrar</button></form>';modal.oncancel=e=>e.preventDefault();modal.querySelector('form').onsubmit=e=>{e.preventDefault();localStorage.removeItem('signedOut');location.reload()};modal.showModal()}
render();if(localStorage.signedOut)logout()

