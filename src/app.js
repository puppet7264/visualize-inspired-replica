import {lessons, applyLruAccess} from './data.js';

const $ = id => document.getElementById(id);
const homeView=$('home-view'),studioView=$('studio-view');
let currentLesson=null, stepIndex=0, capacity=3, speed=60, playing=false, timer=null, tcpIndex=0, pumpIndex=0, variant='平稳';

function renderCards(){
  $('lesson-grid').innerHTML=lessons.map((lesson,index)=>`<article class="lesson-card" role="link" tabindex="0" data-lesson="${lesson.id}" aria-label="打开课程：${lesson.title}"><div class="card-art"><img src="${lesson.image}" alt="${lesson.imageAlt}" loading="lazy"><span class="card-index">0${index+1} / 03</span></div><div class="card-copy"><p class="card-category">${lesson.category}</p><h3>${lesson.title}</h3><p>${lesson.short}</p><div class="card-foot"><span>${lesson.duration} · 互动演示</span><b>↗</b></div></div></article>`).join('');
  document.querySelectorAll('[data-lesson]').forEach(card=>{
    const open=()=>location.hash=`studio/${card.dataset.lesson}`;
    card.addEventListener('click',open);card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();location.hash=`studio/${card.dataset.lesson}`;}});
  });
}
function route(){
  const match=location.hash.match(/^#studio\/([\w-]+)/);
  if(match){const lesson=lessons.find(x=>x.id===match[1]);if(lesson){if(currentLesson?.id!==lesson.id)startLesson(lesson);homeView.hidden=true;studioView.hidden=false;document.querySelectorAll('[data-nav]').forEach(x=>x.classList.toggle('active',x.dataset.nav==='studio'));window.scrollTo(0,0);return;}}
  stopPlayback();studioView.hidden=true;homeView.hidden=false;document.querySelectorAll('[data-nav]').forEach(x=>x.classList.toggle('active',x.dataset.nav==='home'));
}
function startLesson(lesson){currentLesson=lesson;stepIndex=0;capacity=3;speed=60;tcpIndex=0;pumpIndex=0;variant='平稳';$('studio-category').textContent=lesson.category;$('studio-title').textContent=lesson.title;$('studio-summary').textContent=lesson.summary;renderStep();}
function stateForLru(){let q=['C','B','A'];if(stepIndex>=1)q=applyLruAccess(q,'B',capacity).queue;if(stepIndex>=2)q=applyLruAccess(q,'D',capacity).queue;return q;}
function setStep(index){stepIndex=Math.max(0,Math.min(currentLesson.steps.length-1,index));renderStep();}
function renderStep(){
  if(!currentLesson)return;
  const step=currentLesson.steps[stepIndex];
  $('step-counter').textContent=`步骤 ${String(stepIndex+1).padStart(2,'0')} / ${String(currentLesson.steps.length).padStart(2,'0')}`;
  $('progress-label').textContent=`${stepIndex+1} / ${currentLesson.steps.length}`;$('progress-fill').style.width=`${(stepIndex+1)/currentLesson.steps.length*100}%`;
  $('step-kicker').textContent=step.kicker;$('step-title').textContent=step.title;$('step-body').textContent=step.body;
  $('step-dots').innerHTML=currentLesson.steps.map((_,i)=>`<button class="step-dot ${i===stepIndex?'active':''}" aria-label="跳到步骤 ${i+1}" data-step="${i}"></button>`).join('');
  $('step-dots').querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>setStep(Number(b.dataset.step))));
  const tune=$('tune-box');tune.hidden=!step.tune;
  if(step.tune==='capacity')renderSlider(tune,'缓存容量',capacity,1,5,'项',value=>{capacity=value;refreshLiveModel();});
  else if(step.tune==='speed')renderSlider(tune,'示意转速',speed,30,100,'%',value=>{speed=value;refreshLiveModel();});
  $('variant-box').hidden=currentLesson.kind!=='pump'||stepIndex!==3;
  if(!$('variant-box').hidden)renderVariants();
  const challenge=Boolean(step.challenge);$('challenge-card').hidden=!challenge;
  if(challenge)renderChallenge();
  if(step.action){if(step.action.type==='tcp')tcpIndex=step.action.index;if(step.action.type==='pump')pumpIndex=step.action.index;}
  if(currentLesson.kind==='tcp'&&stepIndex===4)tcpIndex=3;
  if(currentLesson.kind==='pump'&&stepIndex===4)pumpIndex=3;
  $('stage-label').textContent=currentLesson.kind==='lru'?'最近最少使用 / 队列模型':currentLesson.kind==='tcp'?'TCP / 消息时序':'离心泵 / 流动示意';
  renderVisual();
}
function renderSlider(container,label,value,min,max,unit,onChange){
  container.innerHTML=`<div class="tune-heading"><span>${label}</span><b>${value}${unit}</b></div><input type="range" min="${min}" max="${max}" value="${value}" aria-label="${label}"><div class="tune-scale"><span>${min}${unit}</span><span>拖动调整模型</span><span>${max}${unit}</span></div>`;
  container.querySelector('input').addEventListener('input',e=>{container.querySelector('.tune-heading b').textContent=`${e.target.value}${unit}`;onChange(Number(e.target.value));});
}
function refreshLiveModel(){renderVisual();if(!$('challenge-card').hidden)renderChallenge();}
function renderVariants(){const box=$('variant-box');box.innerHTML=`<label>流动工况（概念对比）</label><div class="variant-buttons">${['平稳','较快','较慢'].map(v=>`<button type="button" data-variant="${v}" class="variant-button ${v===variant?'active':''}">${v}</button>`).join('')}</div>`;box.querySelectorAll('[data-variant]').forEach(b=>b.addEventListener('click',()=>{variant=b.dataset.variant;speed=variant==='较快'?85:variant==='较慢'?40:60;renderStep();}));}
function renderChallenge(){const c=currentLesson.challenge;let answer=c.answer,question=c.question;
 if(currentLesson.kind==='lru'){const hit=stateForLru().includes('A');answer=hit?0:1;question=`按照右侧当前状态，下一次访问 A 会怎样？`;}
 if(currentLesson.kind==='pump')answer=speed>=60?0:1;
 $('challenge-question').textContent=question;$('challenge-feedback').textContent='';$('challenge-options').innerHTML=c.options.map((x,i)=>`<button class="challenge-option" type="button" data-answer="${i}">${x}</button>`).join('');
 $('challenge-options').querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{const selected=Number(b.dataset.answer);$('challenge-options').querySelectorAll('button').forEach(x=>{x.disabled=true;if(Number(x.dataset.answer)===answer)x.classList.add('correct');});if(selected!==answer)b.classList.add('wrong');let explanation=c.explain;if(currentLesson.kind==='lru')explanation=answer===0?'没错，A 仍在缓存里；命中后 A 会移到队首。':'正确，容量调小后 A 已被淘汰；再次访问会未命中。';if(currentLesson.kind==='pump')explanation=answer===0?'在本示意的简化范围内，转速提高对应更强的流动趋势；真实工作点还受系统工况影响。':'当前转速较低，示意强度也较弱。真实泵曲线并非由这一滑杆计算。';$('challenge-feedback').textContent=(selected===answer?'✓ ':'再看一下 · ')+explanation;}));
}
function metric(label,value){return `<div class="metric"><small>${label}</small><b>${value}</b></div>`;}
function renderVisual(){if(currentLesson.kind==='lru')renderLru();else if(currentLesson.kind==='tcp')renderTcp();else renderPump();}
function renderLru(){const queue=stateForLru(),colors=['#d05b35','#53665a','#839182','#b6b5a8','#d2cec2'];const slotW=78,gap=13,total=queue.length*slotW+Math.max(0,queue.length-1)*gap,start=260-total/2;
 let items=queue.map((key,i)=>{const x=start+i*(slotW+gap),y=76+i*5;return `<g class="pulse"><rect x="${x}" y="${y}" width="${slotW}" height="115" rx="3" fill="var(--panel)" stroke="${colors[i%colors.length]}" stroke-width="1.5"/><text x="${x+slotW/2}" y="${y+53}" text-anchor="middle" font-size="28" font-family="monospace" fill="${i===0?'#d05b35':'var(--ink)'}">${key}</text><text x="${x+slotW/2}" y="${y+82}" text-anchor="middle" font-size="8" font-family="monospace" fill="var(--muted)">${i===0?'最近使用':i===queue.length-1?'最久未用':`位置 0${i+1}`}</text></g>`}).join('');
 $('visual-stage').innerHTML=`<svg viewBox="0 0 520 270" role="img" aria-label="LRU 缓存队列，队首最近使用，队尾最久未用"><text x="38" y="39" font-family="monospace" font-size="9" fill="var(--muted)" letter-spacing="1">MRU / 最近使用</text><text x="390" y="39" font-family="monospace" font-size="9" fill="var(--muted)" letter-spacing="1">最久未用 / LRU</text><path d="M51 51H469" stroke="var(--line)" stroke-dasharray="3 5"/>${items}<path d="M${start} 212H${start+total}" stroke="#d05b35" stroke-width="1.4"/><text x="260" y="237" text-anchor="middle" font-family="monospace" font-size="9" fill="var(--muted)">双向链表顺序 / 容量 ${capacity}</text></svg>`;
 $('telemetry').innerHTML=metric('当前容量',`${capacity} 项`)+metric('最近使用',queue[0]||'—')+metric('当前缓存',queue.join(' · ')||'空');}
function renderTcp(){const idx=tcpIndex;const messages=[['SYN','客户端序列号 x'],['SYN + ACK','确认 x+1 · 服务端序列号 y'],['ACK','确认 y+1']];let arrows=messages.map((m,i)=>{const y=86+i*57,active=idx>i;return `<g opacity="${active?1:.23}"><path class="${active?'flow':''}" d="M${i===1?390:126} ${y}H${i===1?130:386}" stroke="${active?'#d05b35':'#81877d'}" stroke-width="2"/><path d="m${i===1?137:378} ${y-5} 10 5-10 5" fill="${active?'#d05b35':'#81877d'}"/><rect x="190" y="${y-12}" width="140" height="24" rx="2" fill="var(--panel)" stroke="var(--line)"/><text x="260" y="${y+4}" text-anchor="middle" font-family="monospace" font-size="10" fill="${active?'#d05b35':'var(--muted)'}">${m[0]}</text><text x="${i===1?395:122}" y="${y+17}" text-anchor="${i===1?'start':'end'}" font-family="monospace" font-size="8" fill="var(--muted)">${m[1]}</text></g>`}).join('');
 const status=idx>=3?'已建立':idx===0?'等待连接':'握手中';$('visual-stage').innerHTML=`<svg viewBox="0 0 520 270" role="img" aria-label="TCP 三次握手消息方向时序图"><text x="75" y="43" font-family="monospace" font-size="10" fill="var(--muted)">客户端</text><text x="392" y="43" font-family="monospace" font-size="10" fill="var(--muted)">服务器</text><path d="M126 52V247M390 52V247" stroke="var(--line)" stroke-dasharray="3 5"/>${arrows}<rect x="204" y="237" width="112" height="20" fill="var(--deep)"/><text x="260" y="251" text-anchor="middle" font-family="monospace" font-size="8" fill="#f4f1e9">${status}</text></svg>`;
 $('telemetry').innerHTML=metric('消息进度',`${Math.min(idx,3)} / 3`)+metric('客户端',idx>=3?'ESTABLISHED':idx?'SYN-SENT':'CLOSED')+metric('服务器',idx>=2?'ESTABLISHED':idx===1?'SYN-RECEIVED':'LISTEN');}
function renderPump(){const rotation=pumpIndex>=2?Math.min(1,Math.max(.3,speed/100)):0;const color=pumpIndex?'#d05b35':'#829084';
 $('visual-stage').innerHTML=`<svg viewBox="0 0 520 290" role="img" aria-label="离心泵剖面示意，显示叶轮和流体路径"><path d="M44 188H173c0-44 37-81 86-81s81 30 88 70l63-1v-61h57v111h-67v-30l-53 1c-13 35-45 51-86 51H44z" fill="var(--soft)" stroke="var(--muted)" stroke-width="2"/><circle cx="259" cy="156" r="56" fill="var(--panel)" stroke="var(--muted)" stroke-width="2"/><g transform="rotate(${pumpIndex>=2?Date.now()/38*rotation:0} 259 156)" stroke="${color}" stroke-width="4"><path d="M259 102v108M212 129l94 54M212 183l94-54"/></g><circle cx="259" cy="156" r="8" fill="#d05b35"/><path d="M73 185H181c0-37 30-70 78-70s78 30 84 61h65" fill="none" stroke="#d05b35" stroke-width="3" stroke-dasharray="7 8" class="${pumpIndex?'flow':''}"/><path d="m401 169 12 7-12 7" fill="#d05b35"/><text x="49" y="168" font-family="monospace" font-size="10" fill="var(--muted)">入口</text><text x="235" y="80" font-family="monospace" font-size="10" fill="var(--muted)">旋转叶轮</text><text x="415" y="139" font-family="monospace" font-size="10" fill="var(--muted)">出口</text><text x="361" y="225" font-family="monospace" font-size="9" fill="var(--muted)">蜗壳 / 扩压</text></svg>`;
 $('telemetry').innerHTML=metric('示意转速',`${speed}%`)+metric('过程阶段',pumpIndex===0?'吸入':pumpIndex===1?'进入叶轮':pumpIndex===2?'向外加速':'汇入出口')+metric('状态',pumpIndex?'流动中':'静态示意');}
function stopPlayback(){playing=false;clearInterval(timer);timer=null;$('play-label').textContent='播放过程';}
function togglePlayback(){if(playing){stopPlayback();$('play-toggle').querySelector('span').textContent='▶';return;}playing=true;$('play-label').textContent='暂停过程';$('play-toggle').querySelector('span').textContent='Ⅱ';timer=setInterval(()=>{if(stepIndex>=currentLesson.steps.length-1){stopPlayback();$('play-toggle').querySelector('span').textContent='▶';return;}setStep(stepIndex+1);},2300);}
function speak(){if(!('speechSynthesis'in window)){ $('voice-toggle').title='此浏览器没有本地语音合成功能';return;}window.speechSynthesis.cancel();const s=currentLesson.steps[stepIndex];const utterance=new SpeechSynthesisUtterance(`${s.title}。${s.body}`);utterance.lang='zh-CN';window.speechSynthesis.speak(utterance);}
renderCards();window.addEventListener('hashchange',route);route();
$('prev-step').addEventListener('click',()=>{stopPlayback();setStep(stepIndex-1)});$('next-step').addEventListener('click',()=>{stopPlayback();setStep(stepIndex+1)});$('play-toggle').addEventListener('click',togglePlayback);$('voice-toggle').addEventListener('click',speak);$('reset-button').addEventListener('click',()=>{stopPlayback();startLesson(currentLesson)});
$('theme-toggle').addEventListener('click',()=>{document.body.classList.toggle('dark');localStorage.setItem('fieldnotes-theme',document.body.classList.contains('dark')?'dark':'light');});
if(localStorage.getItem('fieldnotes-theme')==='dark')document.body.classList.add('dark');
