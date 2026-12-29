const CUR='₹', TAX=0.05;
const MENU=[
['Ceremonial Matcha Latte','Matcha',260],['Iced Oat Matcha','Matcha',280],['Classic Espresso','Coffee',140],['Cappuccino','Coffee',190],['Caramel Latte','Coffee',230],
['Vanilla Cold Brew','Cold coffee',240],['Mocha Cortado','Coffee',210],['Honey Cinnamon Chai','Tea',180],['Strawberry Matcha Cloud','Matcha',320],['Sourdough Avocado Sandwich','Savoury',340],
['Pesto Mozzarella Panini','Savoury',320],['Smoked Turkey Croissant','Savoury',360],['Butter Croissant','Bakery',160],['Blueberry Lemon Loaf','Bakery',190],['Basque Burnt Cheesecake Slice','Dessert',290]];
const $=s=>document.querySelector(s);
const money=n=>CUR+n.toFixed(2);
const mem={};
function load(k,d){try{const v=localStorage.getItem(k);if(v)return JSON.parse(v)}catch(e){}return mem[k]??d}
function save(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
let cart=load('cc_cart',{}), order=load('cc_order',null);
const clamp=n=>Math.min(20,Math.max(0,parseInt(n)||0));
const entries=o=>Object.entries(o).filter(([i,q])=>MENU[i]&&q>0);
const subtotal=o=>entries(o).reduce((s,[i,q])=>s+MENU[i][2]*q,0);
const stepper=(i,q,kind)=>`<div class="step" data-i="${i}" data-kind="${kind}">
<button data-d="-1" aria-label="Fewer ${MENU[i][0]}">−</button>
<input type="number" min="${kind==='pick'?1:0}" max="20" value="${q}" aria-label="Quantity of ${MENU[i][0]}">
<button data-d="1" aria-label="More ${MENU[i][0]}">+</button></div>`;

$('#items').innerHTML=MENU.map(([n,t,p],i)=>`<article class="item"><span class="tag">${t}</span><h3>${n}</h3>
<div class="row"><strong>${money(p)}</strong>${stepper(i,1,'pick')}</div>
<button class="btn" data-add="${i}" aria-label="Add ${n} to basket">Add to Basket</button></article>`).join('');

function draw(){
 const list=entries(cart), count=list.reduce((s,[,q])=>s+q,0);
 $('#badge').textContent=`Basket: ${count} item${count===1?'':'s'}, ${money(subtotal(cart))}`;
 $('#sub').textContent=money(subtotal(cart));
 $('#lines').innerHTML=list.map(([i,q])=>`<li><div class="row"><b>${MENU[i][0]}</b><span>${money(MENU[i][2]*q)}</span></div>
 <div class="row">${stepper(i,q,'cart')}<button class="link" data-rm="${i}" aria-label="Remove ${MENU[i][0]}">Remove</button></div></li>`).join('')||'<li>Your basket is empty. Add something warm.</li>';
}
function setQty(i,q){q=clamp(q);if(q)cart[i]=q;else delete cart[i];save('cc_cart',cart);draw()}

$('#menu').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const s=b.closest('.step');
 if(s){
  const input=s.querySelector('input'), q=clamp(+input.value+ +b.dataset.d), i=s.dataset.i;
  if(s.dataset.kind==='pick')input.value=Math.max(1,q);
  else{setQty(i,q);($(`[data-kind=cart][data-i="${i}"] [data-d="${b.dataset.d}"]`)||$('#basket')).focus()}
 }else if(b.dataset.add){
  const i=b.dataset.add, q=Math.max(1,clamp($(`[data-kind=pick][data-i="${i}"] input`).value));
  setQty(i,(cart[i]||0)+q);$('#notice').textContent=`Added ${q} × ${MENU[i][0]}`;
 }else if(b.dataset.rm){setQty(b.dataset.rm,0);$('#basket').focus()}
});
$('#menu').addEventListener('change',e=>{
 const s=e.target.closest('.step');if(!s)return;
 if(s.dataset.kind==='cart')setQty(s.dataset.i,e.target.value);
 else e.target.value=Math.max(1,clamp(e.target.value));
});
$('#badge').onclick=e=>{e.preventDefault();$('#basket').scrollIntoView();$('#basket').focus()};
$('#buy').onclick=()=>{
 if(!entries(cart).length){$('#notice').textContent='Your basket is empty. Add an item before buying.';return}
 order={id:'CC-'+Date.now().toString(36).toUpperCase(),time:new Date().toISOString(),items:{...cart}};
 save('cc_order',order);cart={};save('cc_cart',cart);draw();$('#notice').textContent='';location.hash='receipt';
};

function bill(){
 if(!order){$('#bill').innerHTML='<h2 tabindex="-1">No order yet</h2><p>Add items and press Buy Cart to see your bill.</p><a class="btn" href="#menu">Browse the menu</a>';return}
 const sub=subtotal(order.items), tax=Math.round(sub*TAX*100)/100;
 $('#bill').innerHTML=`<h2 tabindex="-1">Cosy Corner receipt</h2><p>Order ${order.id}<br>${new Date(order.time).toLocaleString()}</p>
 <table><thead><tr><th scope="col">Item</th><th scope="col">Price</th><th scope="col">Qty</th><th scope="col">Total</th></tr></thead>
 <tbody>${entries(order.items).map(([i,q])=>`<tr><td>${MENU[i][0]}</td><td>${money(MENU[i][2])}</td><td>${q}</td><td>${money(MENU[i][2]*q)}</td></tr>`).join('')}</tbody>
 <tfoot><tr><th colspan="3" scope="row">Subtotal</th><td>${money(sub)}</td></tr><tr><th colspan="3" scope="row">Tax (${TAX*100}%)</th><td>${money(tax)}</td></tr>
 <tr class="total"><th colspan="3" scope="row">Grand total</th><td>${money(sub+tax)}</td></tr></tfoot></table>
 <p>Thank you for stopping by.</p>
 <div class="noprint"><button class="btn" onclick="window.print()">Print / Download PDF</button> <button class="btn" id="again">Start a new order</button>
 <p><small>To keep a copy, choose “Save as PDF” in the print dialog.</small></p></div>`;
 $('#again').onclick=()=>{order=null;save('cc_order',null);location.hash='menu'};
}

['#f2a7b8','#fff','#c9b6e4','#f6d860','#f4b393','#f2a7b8','#fff'].forEach((c,n)=>$('#ambient').insertAdjacentHTML('beforeend',
`<svg class="flower" viewBox="0 0 40 40" style="animation-delay:-${n*3.9}s;animation-duration:${24+n*2}s;width:${22+n%3*7}px">
<g fill="${c}" stroke="#b98a95">${[0,72,144,216,288].map(a=>`<ellipse cx="20" cy="10" rx="7" ry="10" transform="rotate(${a} 20 20)"/>`).join('')}<circle cx="20" cy="20" r="5" fill="#ECC639"/></g></svg>`));

document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a&&!e.defaultPrevented){e.preventDefault();location.hash=a.getAttribute('href')}
});
function route(first){
 let v=location.hash.slice(1);
 if(!['menu','receipt'].includes(v))v='home';
 ['home','menu','receipt'].forEach(id=>$('#'+id).hidden=id!==v);
 $('#ambient').hidden=v==='home';
 if(v==='receipt')bill();
 scrollTo(0,0);
 if(first!==true)$('#'+v+' [tabindex="-1"]')?.focus({preventScroll:true});
}
addEventListener('hashchange',route);
draw();route(true);
