(()=>{const p=new URLSearchParams(location.search),embedded=p.get("embedded")==="1"&&window.parent!==window;document.body.classList.toggle("study-embedded",embedded);if(!embedded){const bar=document.createElement("div");bar.className="study-return";const a=document.createElement("a");a.href="../#home";a.textContent="← 知行自习室";const small=document.createElement("small");small.textContent="统一学习空间";bar.append(a,small);document.body.prepend(bar)}else{document.addEventListener("click",e=>{const a=e.target.closest("a[href]");if(!a||a.target==="_blank"||e.ctrlKey||e.metaKey)return;let url=new URL(a.href);if(url.origin!==location.origin)return;let id=null;if(url.pathname.includes("/xingce-verbal/"))id="verbal";else if(url.pathname.includes("/xingce/"))id=url.searchParams.get("module")==="判断推理"?"logic":"data";else if(url.pathname.includes("/cet6/"))id="vocab";else if(url.pathname.includes("/sprint/"))id=url.searchParams.get("room")==="essay"?"essay":"politics";if(id){e.preventDefault();parent.postMessage({type:"study-room:navigate",id},location.origin)}})}})();

/* Shared interior adapter. It never rewrites questions or storage keys. */
(()=>{
  const params=new URLSearchParams(location.search);
  const parts=location.pathname.split('/').filter(Boolean);
  const page=parts.includes('xingce-verbal')?'verbal':parts.includes('xingce')?(params.get('module')==='判断推理'?'logic':'data'):parts.includes('sprint')?(params.get('room')==='essay'?'essay':'politics'):parts.includes('cet6')?'vocab':'';
  if(!page)return;
  document.body.classList.add('study-learning');
  document.body.dataset.studyRoom=page;
  const embedded=document.body.classList.contains('study-embedded');
  if(!embedded||!['politics','vocab'].includes(page))return;
  const options=document.getElementById(page==='politics'?'options':'opts');
  if(!options)return;
  const original=page==='politics'?window.grade:window.answer;
  if(typeof original!=='function')return;
  const actions=document.createElement('div');
  actions.className='study-choice-actions';actions.hidden=true;
  const hint=document.createElement('span');
  hint.className='study-choice-hint';hint.textContent='选择后提交，提交前可以修改。';
  const submit=document.createElement('button');
  submit.type='button';submit.id='studyChoiceSubmit';submit.className='primary study-submit';submit.textContent='提交本题';submit.disabled=true;
  actions.append(hint,submit);options.after(actions);
  let first=null,selection=null,committed=false;
  function getChoices(){return Array.from(options.children).filter(b=>b.tagName==='BUTTON')}
  function activeChoices(){
    const bs=getChoices();
    return page==='politics'?!options.classList.contains('hide')&&bs.length===2:bs.length===4&&bs.every(b=>b.classList.contains('option')&&b.dataset.idx!==undefined);
  }
  function refresh(){
    const bs=getChoices();
    if(first!==bs[0]){first=bs[0];selection=null;committed=false;submit.disabled=true}
    actions.hidden=!activeChoices()||committed||bs.every(b=>b.disabled);
    if(!actions.hidden)for(const b of bs)if(!b.hasAttribute('aria-pressed'))b.setAttribute('aria-pressed','false');
    return bs;
  }
  function select(value){
    const bs=refresh();
    if(!activeChoices()||committed||bs.every(b=>b.disabled))return;
    const index=page==='politics'?['A','B'].indexOf(value):bs.findIndex(b=>Number(b.dataset.idx)===value);
    if(index<0)return;
    selection=value;
    bs.forEach((b,i)=>{b.classList.toggle(page==='politics'?'chosen':'selected',i===index);b.setAttribute('aria-pressed',String(i===index))});
    submit.disabled=false;
  }
  function direct(value){
    committed=true;actions.hidden=true;submit.disabled=true;
    return original(value);
  }
  if(page==='politics'){
    window.grade=function(value){
      if(activeChoices()&&['A','B'].includes(value))return select(value);
      return original(value);
    };
  }else{
    window.answer=function(value){
      if(activeChoices()&&Number.isInteger(value)&&value>=0)return select(value);
      return direct(value);
    };
  }
  submit.onclick=()=>{
    const bs=refresh();if(selection===null||submit.disabled||committed)return;
    const value=selection;
    direct(value);
    if(page==='politics'){
      const result=document.getElementById('reference')?.textContent||'';
      const correct=result.includes('A 正确')?'A':result.includes('B 错误')?'B':null;
      bs.forEach((b,i)=>{const key=['A','B'][i];b.classList.remove('chosen');b.classList.toggle('correct',key===correct);b.classList.toggle('wrong',key===value&&key!==correct)});
    }
  };
  document.addEventListener('keydown',e=>{
    if(e.key!=='Enter'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||actions.hidden||submit.disabled)return;
    if(['INPUT','TEXTAREA','SELECT','BUTTON'].includes(document.activeElement?.tagName))return;
    e.preventDefault();e.stopImmediatePropagation();submit.click();
  },true);
  new MutationObserver(refresh).observe(options,{childList:true,attributes:true,attributeFilter:['class']});
  refresh();
})();
