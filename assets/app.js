const STORE='regional_buyers_operational_v2';
const seed={
 interviews:[{id:uid(),school:'市川工業高校',team:'地域食品班',producer:'山田農園',region:'千葉県市川市',date:'2026-05-01',category:'常温加工食品',story:'祖父母の代から続く果樹園。規格外果実を活かし、地域の食品ロス削減にも取り組む。',appeal:'完熟果実の香り、贈答にも使える小瓶。東京のお客様に地域の物語を届けられる。',constraints:'常温保存。賞味期限180日。発送は週2回。アレルゲンなし。'}],
 products:[{id:uid(),sellerName:'山田農園',producer:'山田農園',school:'市川工業高校',team:'地域食品班',region:'千葉県市川市',productName:'完熟梨ジャム',category:'常温加工食品',price:1280,orderUrl:'https://example.com/order',temperature:'常温',shippingLead:'注文後5営業日以内',labelInfo:'原材料：梨、砂糖、レモン果汁。内容量140g。賞味期限：製造から180日。保存方法：直射日光を避け常温保存。',description:'市川の梨を使った香り豊かなジャム。パン、ヨーグルト、紅茶にも合わせやすい商品です。',returnPolicy:'食品のためお客様都合返品不可。不良品は到着後7日以内に販売者へ連絡。',approved:true,createdAt:new Date().toLocaleString('ja-JP')}],
 orders:[{id:uid(),productId:'demo',productName:'完熟梨ジャム',orderNo:'DEMO-001',qty:3,status:'発送準備中',memo:'学校共有用のサンプル受注ログ',at:new Date().toLocaleString('ja-JP')}]
};
let data=load();
let role='student';
function uid(){return (crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()))}
function load(){try{return JSON.parse(localStorage.getItem(STORE))||structuredClone(seed)}catch(e){return structuredClone(seed)}}
function save(){localStorage.setItem(STORE,JSON.stringify(data));render()}
const $=id=>document.getElementById(id);
function esc(s){return String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function yen(n){return Number(n||0).toLocaleString('ja-JP')+'円'}
function riskWords(t){const words=['三越伊勢丹が保証','三越伊勢丹販売','銀座三越で販売中','JTBが販売','Edutexが販売','必ず治る','効く','絶対安全','日本一','最高品質','医師推奨','返品は三越伊勢丹'];return words.filter(w=>String(t).includes(w))}
function categoryRisk(c,temp){let r=[]; if(['酒類','生鮮品'].includes(c))r.push('初年度は避ける推奨カテゴリ'); if(['冷蔵','冷凍'].includes(temp))r.push('温度管理・配送事故リスクあり'); return r}

document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
document.querySelectorAll('.role').forEach(b=>b.onclick=()=>{role=b.dataset.role;document.querySelectorAll('.role').forEach(x=>x.classList.remove('active'));b.classList.add('active');render()});
function switchView(v){document.querySelectorAll('.view,.tab').forEach(e=>e.classList.remove('active'));$(v).classList.add('active');document.querySelector(`[data-view="${v}"]`).classList.add('active');}

$('wizardForm').addEventListener('submit',e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target).entries());const text=[f.productName,f.story,f.appeal,f.labelInfo,f.returnPolicy].join(' ');const risks=riskWords(text);if(risks.length){$('wizardMsg').innerHTML=`<div class="warn">保存前に修正してください。危険表現：${risks.map(esc).join('、')}</div>`;return}const interview={id:uid(),school:f.school,team:f.team,producer:f.producer,region:f.region,date:new Date().toISOString().slice(0,10),category:f.category,story:f.story,appeal:f.appeal,constraints:`${f.temperature} / ${f.shippingLead} / ${f.returnPolicy}`};const product={id:uid(),sellerName:f.producer,producer:f.producer,school:f.school,team:f.team,region:f.region,productName:f.productName,category:f.category,price:f.price,orderUrl:f.orderUrl,temperature:f.temperature,shippingLead:f.shippingLead,labelInfo:f.labelInfo,description:`${f.appeal}\n${f.story}`,returnPolicy:f.returnPolicy,approved:false,createdAt:new Date().toLocaleString('ja-JP')};data.interviews.unshift(interview);data.products.unshift(product);localStorage.setItem(STORE,JSON.stringify(data));e.target.reset();$('wizardMsg').innerHTML='<div class="ok">保存しました。事務局確認後、QR販売カードに反映できます。</div>';render();switchView('products')});

$('orderForm').addEventListener('submit',e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target).entries());const p=data.products.find(x=>x.id===f.productId);data.orders.unshift({id:uid(),productId:f.productId,productName:p?p.productName:'未選択',orderNo:f.orderNo,qty:f.qty,status:f.status,memo:f.memo,at:new Date().toLocaleString('ja-JP')});e.target.reset();save()});
$('searchInterview').oninput=render; $('searchProduct').oninput=render;
$('addDemoProduct').onclick=()=>{data.products.unshift({...seed.products[0],id:uid(),productName:'サンプル商品 '+(data.products.length+1),approved:false});save()};
$('riskBtn').onclick=()=>{const hits=riskWords($('riskText').value);$('riskResult').innerHTML=hits.length?`<div class="warn"><b>要修正</b><br>検出語：${hits.map(esc).join('、')}<br>「販売者は生産者」「三越伊勢丹は監修・接客指導・講評」の表現に修正してください。</div>`:'<div class="ok">重大な危険語は未検出です。ただし食品表示・特商法・返品条件は人手で確認してください。</div>'};
$('exportJson').onclick=()=>download('regional_buyers_operational_data.json',JSON.stringify(data,null,2),'application/json');
$('exportCsv').onclick=()=>{const rows=[['type','school','team','producer/seller','region/product','category/status','price/qty','url/note']];data.interviews.forEach(i=>rows.push(['interview',i.school,i.team,i.producer,i.region,i.category,'',`${i.story} ${i.appeal} ${i.constraints}`]));data.products.forEach(p=>rows.push(['product',p.school,p.team,p.sellerName,p.productName,p.category,p.price,p.orderUrl]));data.orders.forEach(o=>rows.push(['order','','','',o.productName,o.status,o.qty,o.memo]));download('regional_buyers_operational_data.csv',rows.map(r=>r.map(c=>`"${String(c||'').replace(/"/g,'""')}"`).join(',')).join('\n'),'text/csv')};
$('importJson').onchange=e=>{const file=e.target.files[0];if(!file)return;const r=new FileReader();r.onload=()=>{try{data=JSON.parse(r.result);save()}catch(err){alert('JSONを読み込めませんでした')}};r.readAsText(file)};
$('resetData').onclick=()=>{if(confirm('デモデータに戻しますか？')){data=structuredClone(seed);save()}};

function render(){
 $('sInterviews').textContent=data.interviews.length; $('sProducts').textContent=data.products.length; $('sApproved').textContent=data.products.filter(p=>p.approved).length; $('sOrders').textContent=data.orders.length;
 renderTasks(); renderInterviews(); renderProducts(); renderSales(); renderOrders();
}
function renderTasks(){let tasks=[];if(role==='student')tasks=['生産者への質問を準備する','聞いた内容を「かんたん登録」に入力する','店頭で使う一言説明を確認する'];if(role==='producer')tasks=['価格・発送目安・返品条件を確認する','外部EC/注文URLを登録する','食品表示・アレルゲン情報を確認する'];if(role==='staff')tasks=['危険表現をチェックする','販売準備OKの商品だけ承認する','QR販売POPを印刷する'];$('todayTasks').innerHTML=tasks.map(t=>`<div class="task"><b>${esc(t)}</b><span>${roleLabel()}</span></div>`).join('')}
function roleLabel(){return {student:'生徒向け',producer:'生産者向け',staff:'事務局向け'}[role]}
function renderInterviews(){const q=($('searchInterview')?.value||'').toLowerCase();const arr=data.interviews.filter(i=>JSON.stringify(i).toLowerCase().includes(q));$('interviewList').innerHTML=arr.map(i=>`<article class="card"><h3>${esc(i.producer)}｜${esc(i.region)}</h3><span class="tag">${esc(i.school)}</span><span class="tag">${esc(i.team)}</span><span class="tag">${esc(i.category)}</span><p><b>作り手の想い</b><br>${esc(i.story)}</p><p><b>顧客への訴求</b><br>${esc(i.appeal)}</p><p><b>制約</b><br>${esc(i.constraints)}</p></article>`).join('')||'<p>未登録です。</p>'}
function renderProducts(){const q=($('searchProduct')?.value||'').toLowerCase();const arr=data.products.filter(p=>JSON.stringify(p).toLowerCase().includes(q));$('productList').innerHTML=arr.map(productCard).join('')||'<p>未登録です。</p>';document.querySelectorAll('[data-approve]').forEach(b=>b.onclick=()=>{const p=data.products.find(x=>x.id===b.dataset.approve);p.approved=!p.approved;save()});document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('削除しますか？')){data.products=data.products.filter(x=>x.id!==b.dataset.delete);save()}})}
function productCard(p){const risks=[...riskWords([p.description,p.labelInfo,p.returnPolicy].join(' ')),...categoryRisk(p.category,p.temperature)];return `<article class="card"><h3>${esc(p.productName)}</h3><span class="tag">販売者:${esc(p.sellerName)}</span><span class="tag">${esc(p.category)}</span><span class="tag">${p.approved?'販売準備OK':'確認待ち'}</span><p><b>価格</b> ${yen(p.price)} / <b>発送</b> ${esc(p.shippingLead)}</p><p>${esc(p.description).replace(/\n/g,'<br>')}</p><p class="small">外部EC: <a href="${esc(p.orderUrl)}" target="_blank" rel="noopener">注文ページを開く</a><br>責任: 決済・配送・返品・品質は販売者に帰属</p>${risks.length?`<div class="warn">確認事項：${risks.map(esc).join('、')}</div>`:'<div class="ok">重大な危険語は未検出</div>'}<div class="actions no-print"><button data-approve="${p.id}">${p.approved?'承認を外す':'販売準備OKにする'}</button><button data-delete="${p.id}" class="sub">削除</button></div></article>`}
function renderSales(){const arr=data.products.filter(p=>p.approved);$('salesCards').innerHTML=arr.map(p=>`<article class="card pop"><h3>${esc(p.productName)}</h3><p>${esc(p.description).slice(0,120)}</p><div class="qrbox"><div class="qr" id="qr-${p.id}"></div><div><b>${yen(p.price)}</b><br><span class="small">販売者：${esc(p.sellerName)}<br>注文・決済・配送は販売者ECで行います。</span></div></div><div class="actions no-print"><a href="${esc(p.orderUrl)}" target="_blank">注文ページ</a><button onclick="window.print()">POP印刷</button><button onclick="addInterest('${p.id}')">関心あり記録</button></div></article>`).join('')||'<p>販売準備OKの商品がありません。</p>';setTimeout(()=>arr.forEach(p=>makeQR(`qr-${p.id}`,p.orderUrl)),50)}
function makeQR(id,url){const el=$(id);if(!el)return;el.innerHTML='';if(window.QRCode&&url){new QRCode(el,{text:url,width:110,height:110})}else{el.textContent='QR';}}
window.addInterest=(id)=>{const p=data.products.find(x=>x.id===id);data.orders.unshift({id:uid(),productId:id,productName:p.productName,orderNo:'関心ログ',qty:1,status:'関心あり',memo:'店頭で関心あり',at:new Date().toLocaleString('ja-JP')});save();switchView('shipping')}
function renderOrders(){$('orderProduct').innerHTML=data.products.map(p=>`<option value="${p.id}">${esc(p.productName)}</option>`).join('');$('orderList').innerHTML=data.orders.map(o=>`<article class="card"><h3>${esc(o.productName)}</h3><span class="tag">${esc(o.status)}</span><p>番号：${esc(o.orderNo)} / 数量：${esc(o.qty)}</p><p>${esc(o.memo)}</p><p class="small">${esc(o.at)}</p></article>`).join('')||'<p>未登録です。</p>'}
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();URL.revokeObjectURL(a.href)}

// Manual page selector
function setupManualTabs(){
  document.querySelectorAll('.manual-tab[data-manual]').forEach(btn=>{
    btn.onclick=()=>{
      document.querySelectorAll('.manual-tab[data-manual]').forEach(x=>x.classList.remove('active'));
      document.querySelectorAll('.manual-page').forEach(x=>x.classList.remove('active'));
      btn.classList.add('active');
      const target=document.getElementById(btn.dataset.manual);
      if(target) target.classList.add('active');
    };
  });
}
setupManualTabs();

render();
