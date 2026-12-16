'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
const contact = 'https://t.me/Graffov73';
const telegram = message => contact + '?text=' + encodeURIComponent(message);
const cars = [
  {name:'BMW 5 Series G30', tab:'BMW 5 G30', hero:'g30', photo:'bmw5', frames:[2,3,1,6,4,5], price:7500, hp:null, spec:'Седан · Чёрный кузов · Чёрный салон'},
  {name:'Cadillac Lyriq', tab:'Cadillac Lyriq', hero:'lyriq', photo:'lyriq', frames:[1,3,6,2,4,5], price:15000, hp:null, spec:'Электрический кроссовер · Серебристый кузов · Разгон до 100 км/ч около 4,6 с'},
  {name:'BMW i5 G60', tab:'BMW i5 G60', hero:'i5', photo:'i5g60', frames:[1,8,7,6], price:10000, hp:null, spec:'Электрический седан · Белый кузов · Коричневый салон'}
];
const src = (car, i=0, thumb=false) => 'assets/'+car.photo+'-'+car.frames[i]+(thumb?'-s':'')+'.webp';
const wrap = (i,n) => (i+n)%n;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const modal = $('#car');
let current=0, frame=0;
function describe(target, car) {
  $('h3',target).textContent=car.name;
  $('.cost',target).innerHTML='от '+car.price.toLocaleString('ru-RU').replace(/(\d)(?=\d{3}$)/,'$1 ')+' ₽ <small>/ сутки</small>';
  const power=$('.power',target);
  power.textContent='Мощность двигателя · ';
  if(car.hp) power.append(car.hp+' л. с.');
  else {
    const link=document.createElement('a');
    link.href=telegram('Здравствуйте! Подскажите, пожалуйста, мощность двигателя '+car.name+' в вашем автопарке.');
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.textContent='Уточнить';
    power.append(link);
  }
}
function controls(box, step) {
  $('.next',box).onclick=()=>step(1);
  $('.prev',box).onclick=()=>step(-1);
  let start, suppress=0;
  box.addEventListener('touchstart', e=>{
    start=e.touches.length===1 ? e.touches[0] : null;
  },{passive:true});
  box.addEventListener('touchend', e=>{
    if(!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>45 && Math.abs(dx)>1.5*Math.abs(dy)){
      step(dx<0?1:-1);
      suppress=Date.now()+320;
    }
    start=null;
  },{passive:true});
  box.addEventListener('click',e=>{
    if(Date.now()<suppress){e.preventDefault();e.stopPropagation()}
  },true);
  box.addEventListener('keydown',e=>{
    if(e.target.matches('input,select,textarea')) return;
    if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
  });
}
const shots=[$('.shot')];
function hero(i){
  if(!shots[i]){
    const picture=document.createElement('picture');
    picture.className='shot';
    const car=cars[i];
    picture.innerHTML='<source media="(max-aspect-ratio: 1/1)" srcset="assets/'+car.hero+'-m.webp"><img alt="'+car.name+' на набережной" src="assets/'+car.hero+'.webp">';
    $('.visual').append(picture);
    shots[i]=picture;
  }
  const show=()=>{
    if(i!==current) return;
    shots.forEach((s,j)=>{s.classList.toggle('current',i===j);s.setAttribute('aria-hidden',i!==j)});
    $('.model span').textContent=cars[i].name;
  };
  if(i===0 && shots.length===1) show();
  else $('img',shots[i]).decode().then(show).catch(show);
}
const tabs=[], slides=[];
cars.forEach((car,i)=>{
  const tab=document.createElement('button');
  tab.textContent=car.tab;
  tab.onclick=()=>choose(i);
  $('.models').append(tab);
  tabs.push(tab);
  const slide=document.createElement('button');
  slide.className='slide';
  slide.innerHTML='<img loading="lazy" decoding="async" alt="'+car.name+'" src="'+src(car)+'">';
  slide.onclick=()=>i===current?openCar():choose(i);
  $('.slides').append(slide);
  slides.push(slide);
});
function choose(i){
  current=wrap(i,cars.length);
  hero(current);
  tabs.forEach((tab,j)=>{
    const active=j===current;
    tab.setAttribute('aria-pressed',active);
    const slide=slides[j], offset=wrap(j-current+1,cars.length)-1;
    const jumps=Math.abs(Number(slide.style.getPropertyValue('--offset'))-offset)>1;
    if(jumps) slide.style.transition='none';
    slide.style.setProperty('--offset',offset);
    slide.classList.toggle('selected',active);
    slide.setAttribute('aria-label',(active?'Подробнее о модели ':'Показать ')+cars[j].name);
    if(jumps){slide.getBoundingClientRect();slide.style.removeProperty('transition')}
  });
  describe($('.caption'),cars[current]);
  for(const form of forms){
    form.elements.car.value=String(current);
    $('.fallback',form).hidden=true;
  }
}
controls($('.hero'),d=>choose(current+d));
controls($('.rail'),d=>choose(current+d));
function displayFrame(i){
  const car=cars[current];
  frame=wrap(i,car.frames.length);
  const img=$('.large-photo img');
  img.src=src(car,frame);
  img.alt=car.name+', фото '+(frame+1);
  if(!reduce.matches)img.animate([{opacity:.55,transform:'scale(1.03)'},{opacity:1,transform:'scale(1)'}],{duration:380,easing:'ease-out'});
  $$('.thumbs button').forEach((b,j)=>b.setAttribute('aria-pressed',frame===j));
}
function openCar(){
  const car=cars[current];
  describe($('.details'),car);
  $('.spec').textContent=car.spec;
  $('.thumbs').replaceChildren(...car.frames.map((_,i)=>{
    const b=document.createElement('button');
    b.setAttribute('aria-label','Фото '+(i+1));
    b.innerHTML='<img alt="" src="'+src(car,i,true)+'">';
    b.onclick=()=>displayFrame(i);
    return b;
  }));
  displayFrame(0);
  modal.showModal();
  modal.scrollTop=0;
}
controls(modal,d=>displayFrame(frame+d));
$('.model').onclick=$('.reserve').onclick=openCar;
$('.info').onclick=()=>$('#legal').showModal();
for(const d of $$('dialog')){
  $('.close',d).onclick=()=>d.close();
  d.addEventListener('click',e=>{
    if(e.target!==d) return;
    const rect=d.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)d.close();
  });
}

function menu(open){
  $('header').classList.toggle('expanded',open);
  $('.menu').setAttribute('aria-expanded',open);
  $('.menu').setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  $('.menu svg').innerHTML=open?'<use href="#cross"/>':'<path d="M1 8h22M1 16h22"/>';
  for(const el of $$('.intro,.hero-tools,.section,.about,footer'))el.inert=open;
}
$('.menu').onclick=()=>menu(!$('header').classList.contains('expanded'));
$('header').addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && $('.expanded')){menu(false);$('.menu').focus()}});
matchMedia('(min-width:1001px)').addEventListener('change',()=>menu(false));

const forms=$$('.form-slot').map(slot=>{
  slot.append($('#request').content.cloneNode(true));
  const form=$('form',slot);
  cars.forEach((car,i)=>form.elements.car.add(new Option(car.name,i)));
  return form;
});
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());
const humanDate=date=>date.split('-').reverse().join('.');
function validate(form){
  const {start,end,phone,client}=form.elements;
  start.min=today();
  end.min=start.value||start.min;
  end.setCustomValidity(end.value && start.value && end.value<start.value?'Укажите дату не раньше получения автомобиля.':'');
  const num=phone.value.replace(/\D/g,'');
  const validNumber=/^\+?[\d\s()\-]+$/.test(phone.value.trim()) && num.length>=10 && num.length<=15 && (!/^[78]/.test(num)||num.length===11);
  phone.setCustomValidity(phone.value && !validNumber?'Проверьте номер телефона, включая код страны.':'');
  client.setCustomValidity(client.value && !/\p{L}/u.test(client.value)?'Укажите имя.':'');
}
for(const form of forms){
  validate(form);
  const fallback=$('.fallback',form);
  form.oninput=e=>{
    if(e.target.name==='car')choose(Number(e.target.value));
    if(!e.target.name)return;
    for(const f of forms){
      if(f!==form)f.elements[e.target.name].value=e.target.value;
      $('.fallback',f).hidden=true;
      validate(f);
    }
  };
  form.elements.car.onchange=e=>choose(Number(e.target.value));
  form.onsubmit=e=>{
    e.preventDefault();
    validate(form);
    if(!form.reportValidity())return;
    const {start,end,client,phone,car}=form.elements;
    const msg=['Здравствуйте! Хочу арендовать '+cars[car.value].name+' в Санкт-Петербурге.',
      'Получение — '+humanDate(start.value),'Возврат — '+humanDate(end.value),
      client.value.trim()+', '+phone.value.trim(),'Подскажите, свободен ли автомобиль и сколько будет стоить аренда?'].join('\n');
    $('textarea',form).value=msg;
    $('.copy',form).textContent='Скопировать заявку';
    fallback.hidden=false;
    window.open(telegram(msg),'_blank','noopener,noreferrer');
  };
  $('.copy',form).onclick=async e=>{
    const button=e.currentTarget,area=$('textarea',form);
    try{
      await navigator.clipboard.writeText(area.value);
      button.textContent='Скопировано';
    }catch{
      area.focus();area.select();
      button.textContent=document.execCommand('copy')?'Скопировано':'Выделите и скопируйте текст';
    }
  };
}
choose(0);
if(!reduce.matches && 'IntersectionObserver' in window){
  document.documentElement.classList.add('motion');
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      entry.target.classList.add('shown');observer.unobserve(entry.target);
    }
  },{rootMargin:'0px 0px -3% 0px'});
  $$('.rise,.scene').forEach(el=>observer.observe(el));
  const about=$('.about'), visual=$('.visual'), scene=$('.scene img');
  let ticking=false;
  function paint(){
    ticking=false;
    if(reduce.matches)return;
    if(scrollY<=innerHeight+120)visual.style.transform='translate3d(0,'+Math.max(0,scrollY*(innerWidth<761?.045:.13))+'px,0)';
    const r=about.getBoundingClientRect();
    if(r.top<innerHeight && r.bottom>0){
      const progress=(innerHeight-r.top)/(innerHeight+r.height);
      scene.style.transform='scale('+(1.01+progress*.08)+')';
    }
  }
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(paint)}},{passive:true});
  paint();
}else $$('.scene').forEach(el=>el.classList.add('shown'));
