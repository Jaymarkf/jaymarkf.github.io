// Standalone portfolio examples • fictional inventory and orders • no remote requests.
const usd = cents => (cents / 100).toLocaleString('en-US', { style:'currency', currency:'USD' });
function reconcile(stock, reserved, listed) {
  const available = Math.max(0, stock - reserved);
  return { available, delta: available - listed, shortage: Math.max(0,reserved - stock) };
}
function report(orders) {
  const paid = orders.filter(o => o.status === 'paid');
  const gross = paid.reduce((v,o) => v + o.cents, 0);
  const refunds = paid.reduce((v,o) => v + o.refund, 0);
  return { count: paid.length, gross, refunds, net: gross - refunds };
}
const sample = [
  {status:'paid',cents:4200,refund:0},
  {status:'paid',cents:1800,refund:0},
  {status:'cancelled',cents:3100,refund:0}
];
function workflowPanel(root, choices) {
  const show = index => {
    choices.forEach((b,i) => b.setAttribute('aria-pressed',String(i===index)));
    const field = (label,value,max=99999) => '<label>'+label+'<input required type="number" min="0" max="'+max+'" value="'+value+'"></label>';
    const content = [
      '<h3>Stock sync preview</h3><p>SKU ART-042 · Subtract reserved units before publishing a quantity to the store.</p>'+field('Warehouse units',32)+field('Reserved for orders',7)+field('Currently listed online',21),
      '<h3>Daily order report</h3><p>Two paid orders total $60.00 ($42.00 and $18.00). A cancelled $31.00 order is excluded. Adjust the refund on the first order.</p>'+field('Refund in whole dollars',8,42),
      '<h3>Product description draft</h3><p>Uses a local AI model if one is already available in your browser. Otherwise, a labeled template formats the same facts.</p><label>Product name<input required maxlength="70" value="Studio marker set"></label><label>Product facts<input required maxlength="155" value="12 colors, fine tips, reusable case"></label>'
    ];
    root.innerHTML='<form>'+content[index]+'<div class="actions"><button class="primary">'+['Calculate update','Run report','Draft description'][index]+'</button><button type="reset">Reset</button></div><output aria-live="polite"></output></form>';
    const form=root.querySelector('form'), output=form.querySelector('output');
    let run=0;
    form.oninput=()=>{run++;output.textContent='Run again to update the result.'};
    form.onreset=()=>{run++;output.textContent='Sample inputs restored.'};
    form.onsubmit=async event=>{
      event.preventDefault();
      const current=++run;
      const values=Array.from(form.querySelectorAll('input'),input=>input.value.trim());
      if(index===0){
        const [stock,reserved,listed]=values.map(Number);
        const {available,delta,shortage}=reconcile(stock,reserved,listed);
        output.textContent='ART-042 · '+listed+' → '+available+' units online. '+(delta===0?'No change needed.':delta>0?'Increase by '+delta+'.':'Decrease by '+(-delta)+'.')+(shortage?' Short by '+shortage+' reserved units.':'');
      } else if(index===1){
        const rows=sample.map((o,i)=>i===0?{...o,refund:Number(values[0])*100}:o);
        const r=report(rows);
        output.textContent=r.count+' paid orders · '+usd(r.gross)+' gross − '+usd(r.refunds)+' refunded = '+usd(r.net)+' net sales.';
      } else {
        const [name,facts]=values;
        if(!name||!facts){output.textContent='Enter a product name and facts.';return}
        let session, draft='Template draft · '+name+' — '+facts+'.';
        try{
          if(window.LanguageModel && await window.LanguageModel.availability()==='available' && current===run){
            output.textContent='Drafting locally…';
            session=await window.LanguageModel.create();
            const text=await session.prompt('Write one short English product description. Use only these facts. Return just plain copy. '+JSON.stringify({name,facts}));
            if(text.trim())draft='On-device AI draft · '+text.trim();
          }
        } catch { /* Keep the factual template when local inference is unavailable. */ }
        finally { session?.destroy(); }
        if(current===run)output.textContent=draft;
      }
    };
    if(index<2)form.requestSubmit();else output.textContent='Review every draft before publishing.';
  };
  choices.forEach((b,i)=>b.onclick=()=>show(i));
  show(0);
}
if(typeof document!=='undefined')workflowPanel(document.querySelector('#labBody'),document.querySelectorAll('.picker button'));
if(typeof module!=='undefined')module.exports={reconcile,report,sample};
