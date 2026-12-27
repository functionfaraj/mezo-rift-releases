const roster=document.querySelector('#roster')
const query=document.querySelector('#query'),results=document.querySelector('#results')
function line(parent,tag,text){
  const el=document.createElement(tag)
  el.textContent=text;parent.append(el);return el
}
async function files(){
  const heroes=await (await fetch('roster.json')).json()
  roster.replaceChildren()
  for(const h of heroes){
    const card=line(roster,'details','')
    card.open=h.name==='Warden'
    line(card,'summary',`${h.name} · ${h.role} / ${['Warden','Medic'].includes(h.name)?'Windows preview':h.status}`)
    line(card,'p',`${h.weapon} · ${h.stats.hp} HP · ${h.stats.stamina} stamina · ${h.stats.damage} damage · ${h.stats.range} m`)
    for(const key of ['passive','ability','spell','ultimate']){
      const skill=h[key]
      line(card,'div',`${key.toUpperCase()} / ${skill.name} — ${skill.effect}`)
    }
    line(card,'p',h.tactic)
  }
}
function search(){
  const term=query.value.trim().toLowerCase()
  results.replaceChildren();results.hidden=!term
  if(!term)return
  if('base deploy extraction exfil salt district outpost stash'.includes(term))line(results,'a','Base and deployments').href='#district'
  if('the last train first mission map minimap ammunition ammo weapons loot backpack inventory vendor vending machines noise hearing stealth aggressive patrols skills awareness upgrades progression'.includes(term)){
    line(results,'a','The Last Train · Interactive mission plan').href='first-run.html'
  }
  for(const node of document.querySelectorAll('section,details')){
    const title=node.querySelector('h2,summary').textContent
    const text=node.matches('#survivors,#help')?title:node.textContent
    if(!text.toLowerCase().includes(term))continue
    const link=line(results,'a',title)
    link.href='#'+node.id
    link.onclick=()=>{if(node.tagName==='DETAILS')node.open=true;results.hidden=true;query.value=''}
  }
  if(!results.childElementCount)results.textContent='No matches. Try a hero, control or location.'
}
query.oninput=search
query.onkeydown=e=>{if(e.key==='Escape'){query.value='';search()}if(e.key==='Enter')results.querySelector('a')?.click()}
files().catch(()=>{roster.textContent='Character files unavailable. Reload to try again.'}).finally(()=>{
  document.querySelectorAll('details').forEach(d=>{
    d.id=d.querySelector('summary').textContent.split(' · ')[0].toLowerCase().replace(/[^a-z0-9]+/g,'-')
    if(location.hash==='#'+d.id){d.open=true;d.scrollIntoView()}
  });search()
})
