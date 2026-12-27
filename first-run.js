const $=id=>document.getElementById(id)
// Name, equipment, perception, attack noise, specialty per rank.
const kits=[
 ['Warden','Shield + carbine · 20 loaded + 2 × 20',12,40,'Shield durability +10%'],
 ['Medic','Dart pistol · 12 loaded + 2 × 12',16,16,'Healing +10%'],
 ['Seer','Resonance rifle · 8 loaded + 2 × 8',24,45,'Mark duration +1 s'],
 ['Hunter','Harpoon · 1 loaded + 2 × 4',20,12,'Trap duration +1 s'],
 ['Blacksmith','Hammer · 6 charges + 2 × 6',10,24,'Stagger +10%'],
 ['Shade','Twin blades · 4 cells + 2 × 4',18,6,'Cloak duration +0.5 s'],
 ['Ember Keeper','Flame lance · 30 fuel + 2 × 30',12,32,'Burn duration +0.5 s'],
 ['Scribe','Glyph staff · 10 glyphs + 2 × 10',19,22,'Ward strength +10%'],
 ['Ranger','Bow · 1 arrow + 2 × 8',22,9,'Draw time −5%'],
 ['Weaver','Arc gauntlets · 16 cells + 2 × 16',15,26,'Chain radius +1 m']]
const rooms=[['Carriage',8,54,25,16,'Open your locker. Enter the clinic through the service stairs or cross the concourse to dispatch.'],['Clinic · V',6,29,21,18,'Quiet route. Find a kit and use the vent to bypass the ticket patrol.'],['Concourse',33,27,23,23,'Fast route. Two crossing patrols cover the ticket gates. Wait behind the kiosk or distract them.'],['Dispatch',32,6,25,16,'Read the shift log and enter the printed breaker sequence here. This unlocks the workshop.'],['Workshop · V',64,12,28,25,'Choose between the noisy loading gate and a maintenance crawlspace. Take the core and resupply.'],['Lift',65,51,26,18,'Fit the core. Hold the lift for 30 seconds or use the clinic fuse to start silently. Return to base.']]
const routes=[[0,1],[0,2],[1,3],[1,2],[2,3],[3,4],[4,5],[2,5]]
const guards=[[10,37,23,37],[37,33,52,33],[49,45,39,45],[37,12,52,12],[68,22,87,22],[72,56,85,56]]
const ctx=document.querySelector('canvas').getContext('2d')
let room=2,t=0
const center=([,x,y,w,h])=>[x+w/2,y+h/2]
function circle(x,y,r,color,fill=false){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=ctx.fillStyle=color;fill?ctx.fill():ctx.stroke()}
function draw(){
 const hero=$('hero').selectedIndex,[,gear,base,shot,skill]=kits[hero],action=$('action').selectedIndex,status=$('condition').selectedIndex
 const range=(base+3*$('rank').selectedIndex)*(status===1?.8:1),noise=action===3?shot:[3,8,18][action]*(status===2?1.25:1)
 const [x,y]=center(rooms[room]);let heard=0,alert=0
 ctx.setTransform(9,0,0,9,0,0);ctx.fillStyle='#0a151b';ctx.fillRect(0,0,100,80)
 ctx.strokeStyle='#21323a';ctx.lineWidth=.12
 for(let i=0;i<100;i+=10){ctx.strokeRect(i,0,10,80);ctx.strokeRect(0,i,100,10)}
 ctx.strokeStyle='#455863';ctx.lineWidth=3
 for(const [a,b] of routes){ctx.beginPath();ctx.moveTo(...center(rooms[a]));ctx.lineTo(...center(rooms[b]));ctx.stroke()}
 ctx.lineWidth=.35;ctx.font='bold 2.45px system-ui'
 rooms.forEach(([name,a,b,w,h],i)=>{ctx.fillStyle=i===room?'#214747':'#22313b';ctx.fillRect(a,b,w,h);ctx.strokeStyle='#83979a';ctx.strokeRect(a,b,w,h);ctx.fillStyle='#ffedcf';ctx.fillText(name,a+1,b+3.3,w-2)})
 circle(x,y,range,'#65e4d3');circle(x,y,noise,'#ffad52');ctx.fillStyle='#65e4d3';ctx.fillText('◆',x-1,y+1)
 guards.forEach(([a,b,c,d],i)=>{
  const f=Math.abs((t+i)%6-3)/3,u=a+(c-a)*f,v=b+(d-b)*f
  const distance=Math.hypot(u-x,v-y)*([1,2,2,3,4,5][i]===room?1:4)
  if(distance<=range){heard++;circle(u,v,1.55,'#fff')}
  if(distance<=noise)alert++
  circle(u,v,.93,distance<=noise?'#ff6159':'#8b9ca9',true)
 })
 document.querySelectorAll('#places button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===room)))
 $('notes').textContent=rooms[room][5]
 const out=document.querySelector('output');out.replaceChildren()
 for(const text of [gear,`Specialty: ${skill} per rank`,`${range.toFixed(1)} m awareness · ${noise.toFixed(1)} m noise`,`${t*5} s · You hear ${heard} of 6. ${alert} investigate your position.`]){const p=document.createElement('p');p.textContent=text;out.append(p)}
}
kits.forEach(([name],i)=>$('hero').add(new Option(name+(i>=4?' · locked preview':''))))
rooms.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>{room=i;draw()};$('places').append(b)})
document.querySelectorAll('select').forEach(s=>s.onchange=draw)
$('step').onclick=()=>{t++;draw()}
$('reset').onclick=()=>{room=2;t=0;document.querySelectorAll('select').forEach(s=>s.selectedIndex=s.id==='action'?1:0);draw()}
draw()
