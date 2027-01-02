
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const escapeHTML = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const paths = {
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  bug:'M6 13a6 6 0 1 0 12 0v-2a6 6 0 0 0-12 0zM9 6 6 3m9 3 3-3M3 8l3 2m12 0 3-2M3 13h3m12 0h3M3 19l4-3m10 0 4 3M6 11h12m-6 0v8',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  code:'m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  out:'M6 18 18 6M6 6h12v12',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  play:'M6 4v16l14-8z',
  search:'M17 10A7 7 0 1 1 3 10a7 7 0 0 1 14 0zm-2 5 6 6',
  filter:'M3 6h4m4 0h10M3 17h10m4 0h4M7 4h4v4H7zM13 15h4v4h-4z',
  sort:'M7 20V4L3 8m4-4 4 4m6-4v16l-4-4m4 4 4-4',
  up:'M12 20V4l-6 6m6-6 6 6',
  reverse:'M12 4v16l-6-6m6 6 6-6',
  down:'m6 9 6 6 6-6', right:'m9 6 6 6-6 6', left:'m15 6-6 6 6 6',
  minus:'M5 12h14', plus:'M5 12h14M12 5v14',
  pass:'m5 12 5 5 9-10', fail:'M6 6l12 12M6 18 18 6',
  reset:'M4 10a8 8 0 1 1 2 8M4 4v6h6',
  calc:'M5 2h14v20H5zM9 6h6M9 11h.5m5 0h.5M9 15h.5m5 0h.5M9 18h.5m5 0h.5'
};
function icon(name,size=17) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${size<15?2.5:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
all('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));

const rules = {
  R1:['Quantity','Enter 1 to 5 whole units at ₹250 each. Blank and fractional quantities are invalid.'],
  R2:['Delivery','Delivery costs ₹49 below ₹500 and is free from ₹500, before discounts.'],
  R3:['Coupons','SAVE10 takes 10% off items. Ignore case and outer spaces. Reject unknown codes.']
};
const issues = [
  { id:'QA-01', level:'High', title:'Delivery charged at ₹500', cases:['C08','C14'],
    reason:'The original build adds ₹49 at the free delivery threshold.',
    steps:'Use two items, first without a coupon and then with SAVE10. Delivery should be free in both cases. The fix includes the exact ₹500 boundary.' },
  { id:'QA-02', level:'Medium', title:'Valid coupon rejected', cases:['C11','C15'],
    reason:'The original build rejects a valid coupon because of its letter case.',
    steps:'Use three items with save10 or four with Save10. Expect 10% off. The fix converts the trimmed code to uppercase before comparison.' }
];
const money = value => value === undefined ? '—' : /^\d+$/.test(value) ? `₹${value}` : escapeHTML(value);
function badge(pass) {
  return `<span class="pill ${pass?'pass':'fail'}">${icon(pass?'pass':'fail',13)}${pass?'Passed':'Failed'}</span>`;
}

// The cards are drawn in vectors so they stay crisp at every density.
function artwork(kind,percent) {
  const [light,dark] = {
    stack:['#b6acff','#7660e9'], pass:['#87ead3','#23b499'],
    fail:['#ffb2bb','#ed697f'], ring:['#aaa5ff','#6559e9']
  }[kind];
  const fill = `url(#paint-${kind})`;
  let shape;
  if (kind==='stack') {
    shape = [0,1,2].map(i => `<g transform="translate(0,${13*(2-i)})">
      <path d="M13 25v5q0 3 5 5l25 13q5 2 10 0l25-13q5-2 5-5v-5" fill="${dark}" opacity=".76"/>
      <path d="M16 22 43 8q5-2 10 0l27 14q6 3 0 6L53 42q-5 2-10 0L16 28q-6-3 0-6Z" fill="${fill}" stroke="white" stroke-opacity=".76"/>
      <path d="M16 23 43 9q5-2 10 0l24 12" stroke="white" stroke-width="2" stroke-opacity=".42" fill="none"/>
    </g>`).join('');
  } else if (kind==='ring') {
    shape = `<g fill="none" stroke-width="12">
      <circle cx="48" cy="42" r="27" stroke="#d9daf7"/>
      <circle cx="48" cy="41" r="27" stroke="#e8e9fc"/>
      <circle cx="48" cy="41" r="27" stroke="${fill}" pathLength="100" stroke-dasharray="${percent} 100" transform="rotate(-90 48 41)" stroke-linecap="${percent?'round':'butt'}"/>
      <circle cx="48" cy="41" r="32" stroke="white" stroke-opacity=".45" stroke-width="1.4"/>
    </g>`;
  } else {
    shape = `<g transform="rotate(12 48 41)">
      <ellipse cx="52" cy="42" rx="30" ry="33" fill="${dark}"/>
      <ellipse cx="47" cy="40" rx="30" ry="33" fill="${fill}" stroke="#ffffffac" stroke-width="1.5"/>
      <path d="M22 29Q33 2 59 13" stroke="#ffffff75" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="${kind==='pass'?'m33 41 10 10 17-22':'M37 30l20 21M57 30 37 51'}" stroke="white" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </g>`;
  }
  return `<svg aria-hidden="true" viewBox="0 0 96 84">
    <defs><linearGradient id="paint-${kind}" x1=".2" y1="0" x2=".72" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
    <radialGradient id="shadow-${kind}"><stop stop-color="${dark}" stop-opacity=".34"/><stop offset="1" stop-color="${dark}" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="48" cy="75" rx="44" ry="9" fill="url(#shadow-${kind})"/>${shape}</svg>`;
}

let fixed=false, view='suite', selected='C08', order=0, results=[], visible=[], timer;
const perPage=8;
function notify(message) {
  clearTimeout(timer);
  $('#toast').textContent=message;
  timer=setTimeout(() => $('#toast').textContent='',3200);
}
function run() {
  results=cases.map(test => {
    const actual=quote(test.quantity,test.promo,fixed);
    return {...test, actual, pass:actual===test.expected};
  });
  const total=results.length, count=results.filter(test=>test.pass).length;
  const rate=total ? Math.round(count*100/total) : 0;
  const cards=[
    ['Total cases',total,'stack','#eae4ffcf'], ['Passed',count,'pass','#d6f7edc7'],
    ['Failed',total-count,'fail','#ffe2eacf'], ['Pass rate',`${rate}%`,'ring','#e0e6ffcf']
  ];
  $('#stats').innerHTML=cards.map(([label,value,kind,tint])=>
    `<article class="metric" style="--tint:${tint}"><div><span>${label}</span><strong>${value}</strong></div>${artwork(kind,rate)}</article>`
  ).join('');
  $('#footnote').textContent=`${fixed?'Fixed':'Original'} build · Last run ${new Date().toLocaleTimeString()}`;
  return `${count} of ${total} tests passed`;
}

function download(file,body,type) {
  const url=URL.createObjectURL(new Blob([body],{type}));
  const link=document.createElement('a');
  link.href=url;
  link.download=file;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}

function exportSuite() {
  const columns=['id','requirement','scenario','quantity','promo','expected','actual','pass'];
  const csv=value=>`"${String(value).replaceAll('"','""')}"`;
  const lines=results.map(test=>columns.map(col=>csv(test[col])).join(','));
  download(`checkout-${fixed?'fixed':'original'}.csv`,[columns.join(','),...lines].join('\r\n'),'text/csv;charset=utf-8');
}

function clearFilters() {
  $('#filter').value='all';
  $('#search').value='';
}

function arrow(direction,label,disabled=false) {
  return `<button class="square" type="button" data-move="${direction}" aria-label="${label}" ${disabled?'disabled':''}>${icon(direction<0?'left':'right')}</button>`;
}

function renderSuite(inputs) {
  const query=$('#search').value.trim().toLowerCase(), status=$('#filter').value;
  visible=results.filter(test=>{
    const text=[test.id,test.requirement,test.scenario,rules[test.requirement][0],test.promo].join(' ');
    return (status==='all'||test.pass===(status==='pass')) && text.toLowerCase().includes(query);
  });
  visible.sort((a,b)=>order ? order*a.id.localeCompare(b.id) : Number(a.pass)-Number(b.pass));
  const index=Math.max(0,visible.findIndex(test=>test.id===selected));
  const page=Math.floor(index/perPage), pages=Math.ceil(visible.length/perPage);
  const start=page*perPage, slice=visible.slice(start,start+perPage);
  const current=visible[index];
  $('#range').textContent=visible.length?`${start+1}–${start+slice.length} of ${visible.length} cases`:'0 cases';
  $('#paging').innerHTML=pages<2?'':arrow(-1,'Previous page',!page)+
    Array.from({length:pages},(_,i)=>`<button data-page="${i}" ${page===i?'aria-current="page"':''}>${i+1}</button>`).join('')+
    arrow(1,'Next page',page===pages-1);
  if (!current) {
    $('#list').innerHTML='<div class="empty">No matching cases<button id="clear" class="btn">Clear filters</button></div>';
    $('#clear').onclick=()=>{clearFilters();renderSuite();$('#search').focus()};
    $('#details').innerHTML='<p class="empty">Choose a case to inspect its checkout result.</p>';
    return;
  }
  selected=current.id;
  $('#list').innerHTML=slice.map(test=>`<button class="cols item" data-id="${test.id}" aria-pressed="${selected===test.id}">
    <span class="code">${test.id}</span><span>${escapeHTML(test.scenario)}</span>
    <span class="category">${rules[test.requirement][0]}</span>${badge(test.pass)}
    <span class="arrow">${icon('right',16)}</span></button>`).join('');
  all('.item').forEach(button=>button.onclick=()=>{
    selected=button.dataset.id;
    renderSuite();
    focusCase();
  });
  all('#paging button').forEach(button=>button.onclick=()=>{
    const target=button.hasAttribute('data-page')?Number(button.dataset.page):page+Number(button.dataset.move);
    selected=visible[target*perPage].id;
    renderSuite();
    $('.item').focus();
  });
  details(current,index,inputs);
}

function focusCase() {
  if (matchMedia('(max-width:900px)').matches) {
    $('#details').focus({preventScroll:true});
    $('#details').scrollIntoView({block:'start'});
  } else {
    $('.item[aria-pressed=true]').focus({preventScroll:true});
  }
}

function details(test,index,inputs) {
  const [category,description]=rules[test.requirement];
  $('#details').innerHTML=`
    <div class="line">
      <span class="eyebrow"><span class="code">${test.id}</span>${category} · ${test.requirement}</span>
      <div class="row">${arrow(-1,'Previous case',!index)}${arrow(1,'Next case',index===visible.length-1)}</div>
    </div>
    <h2>${escapeHTML(test.scenario)}</h2><p class="intro">${description}</p>
    <div class="mobile switch" role="group" aria-label="Compare case on another build">
      <button id="case-old" aria-pressed="${!fixed}">Original build</button>
      <button id="case-new" aria-pressed="${fixed}">Fixed build</button>
    </div>
    <form autocomplete="off">
      <div class="fields">
        <div class="field"><label for="qty">Quantity</label>
          <div class="step">
            <button type="button" data-step="-1" aria-label="Decrease quantity">${icon('minus',16)}</button>
            <input id="qty" type="number" step="any" inputmode="decimal" placeholder="0">
            <button type="button" data-step="1" aria-label="Increase quantity">${icon('plus',16)}</button>
          </div>
        </div>
        <label class="field">Coupon code<input class="textinput" type="text" id="promo" autocapitalize="off" spellcheck="false" placeholder="Optional"></label>
      </div>
      <button type="submit" class="btn primary">${icon('calc')}Calculate total</button>
    </form>
    <div id="comparison" aria-live="polite"></div>
    <div class="line evidence">
      <button class="link" id="report">${icon('download',15)}Download test evidence</button>
      <button class="link" id="reset">${icon('reset',15)}Reset inputs</button>
    </div>
    <button class="link mobile" id="back">${icon('up')}Back to cases</button>`;
  all('#details [data-move]').forEach(button=>button.onclick=()=>{
    const move=Number(button.dataset.move);
    selected=visible[index+move].id;
    renderSuite();
    const next=$('#details [data-move="'+move+'"]');
    (next.disabled?$('#details'):next).focus({preventScroll:true});
  });
  for (const id of ['#case-old','#case-new']) {
    $(id).onclick=()=>{
      refresh(id==='#case-new');
      $(id).focus({preventScroll:true});
    };
  }
  $('#back').onclick=()=>$('.item[aria-pressed=true]').focus();
  function loadInputs(values) {
    $('#qty').value=values.quantity;
    $('#promo').value=values.promo;
    compare(test);
  }
  $('#reset').onclick=()=>loadInputs(test);
  $('form').oninput=()=>{
    $('#comparison').innerHTML='<div class="note neutral">Calculate to compare these inputs.</div>';
    $('#report').disabled=true;
  };
  all('[data-step]').forEach(button=>button.onclick=()=>{
    $('#qty').value=Number($('#qty').value)+Number(button.dataset.step);
    compare(test);
  });
  $('form').onsubmit=event=>{
    event.preventDefault();
    compare(test);
    notify('Checkout calculated');
  };
  loadInputs(inputs||test);
}

function compare(test) {
  const quantity=$('#qty').value, coupon=$('#promo').value;
  const original=price(quantity,coupon,false), corrected=price(quantity,coupon,true);
  const actual=(fixed?corrected:original).result;
  const expected=quantity===test.quantity && coupon===test.promo ? test.expected : null;
  const custom=expected===null, pass=expected===actual;
  const issue=original.result===corrected.result ? null : issues[original.result==='Invalid coupon'?1:0];
  const hint=issue ? `<button id="issue">${issue.id}</button> · ${issue.reason}` :
    custom ? 'Both builds agree. Custom inputs have no saved expectation.' :
    pass ? 'Both builds match the expected result.' : 'Check this result against the requirement.';
  const output=(label,value,id='',wrong=false)=>`<div><span>${label}</span>
    <strong ${id?`id="${id}"`:''} class="${/^\d+$/.test(value)?'':'message'} ${wrong?'wrong':''}">${money(value)}</strong></div>`;
  const parts=[['Subtotal','subtotal'],['Discount','discount'],['Delivery','shipping'],['Total','result']];
  const amount=(quote,field)=>(field==='discount'&&quote.discount?'−':'')+money(quote[field]);
  const open=!$('#comparison details')||$('#comparison details').open;
  $('#comparison').innerHTML=`
    <div class="outcome">${output('Expected',expected??'Unspecified')}${output('Actual',actual,'actual',!custom&&!pass)}
      ${custom?'<span class="pill neutral">Custom</span>':badge(pass)}</div>
    <details ${open?'open':''}><summary>Price breakdown</summary>
      <table><thead><tr><th>Charge</th><th>Original</th><th>Fixed</th></tr></thead>
      <tbody>${parts.map(([title,field])=>`<tr><th>${title}</th><td>${amount(original,field)}</td><td>${amount(corrected,field)}</td></tr>`).join('')}</tbody></table>
    </details>
    <div class="note ${custom?'neutral':pass?'good':''}">${hint}</div>`;
  if (issue) $('#issue').onclick=()=>{
    changeView('defects');
    $('#'+issue.id).focus();
  };
  $('#report').disabled=false;
  $('#report').onclick=()=>{
    const evidence={scenario:custom?'Custom':test.id,quantity,coupon,expected,original,corrected,difference:issue?.id??null};
    download(`${evidence.scenario}-evidence.json`,JSON.stringify(evidence,null,2),'application/json');
  };
}

function reference() {
  const cards=view==='defects' ? issues : Object.entries(rules).map(([id,[title,steps]])=>({
    id,title,steps,cases:results.filter(test=>test.requirement===id || (id==='R2'&&test.id==='C14')).map(test=>test.id)
  }));
  $('#reference').innerHTML=cards.map(card=>{
    const linked=card.cases.map(id=>results.find(test=>test.id===id));
    const passed=linked.filter(test=>test.pass).length;
    return `<article class="glass ref" id="${card.id}" tabindex="-1">
      <div class="line"><span class="tag">${card.id}</span>
      <span class="pill ${passed===linked.length?'pass':'fail'}">${passed}/${linked.length} passed</span></div>
      <h2>${card.title}</h2>
      ${card.level?`<p>${card.level} severity</p><br>`:''}
      <p>${card.steps}</p>
      <div class="refactions">${linked.map(test=>`<button class="btn" data-case="${test.id}" title="${escapeHTML(test.scenario)}">${test.id}${icon('right',14)}</button>`).join('')}</div>
    </article>`;
  }).join('');
  all('[data-case]').forEach(button=>button.onclick=()=>{
    selected=button.dataset.case;
    clearFilters();
    changeView('suite');
    focusCase();
  });
}

function changeView(target) {
  const titles={
    suite:['Checkout regression','Compare checkout totals across two builds.'],
    defects:['Defect reports','Reproduce the two seeded defects using their linked cases.'],
    rules:['Requirements','Check each rule against the cases that cover it.']
  };
  view=target;
  all('nav button').forEach(button=>{
    if (view===button.dataset.view) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  $('h1').textContent=titles[view][0];
  $('#subtitle').textContent=titles[view][1];
  $('#work').hidden=view!=='suite';
  $('#reference').hidden=view==='suite';
  if (view==='suite') renderSuite();
  else reference();
}

function refresh(build) {
  const inputs=$('#qty') ? {quantity:$('#qty').value,promo:$('#promo').value} : null;
  if (fixed!==build) $('#filter').value='all';
  fixed=build;
  $('#old').setAttribute('aria-pressed',String(!fixed));
  $('#new').setAttribute('aria-pressed',String(fixed));
  const summary=run();
  if (view==='suite') renderSuite(inputs);
  else reference();
  return summary;
}

all('nav button').forEach(button=>button.onclick=()=>{if(view!==button.dataset.view) changeView(button.dataset.view)});
$('#old').onclick=()=>refresh(false);
$('#new').onclick=()=>refresh(true);
$('#export').onclick=exportSuite;
$('#run').onclick=()=>notify(refresh(fixed));
$('#search').oninput=()=>renderSuite();
$('#filter').onchange=()=>renderSuite();
$('#sort').onclick=()=>{
  order=order===0?1:order===1?-1:0;
  $('#sort').innerHTML='ID'+icon(order===1?'up':order===-1?'reverse':'sort',14);
  $('#sort').setAttribute('aria-label',order===1?'Sort descending':order===-1?'Show failures first':'Sort ascending');
  selected=null;
  renderSuite();
};
refresh(false);
