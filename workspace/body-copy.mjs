const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const period=/^\d{4}(?:\s*[–—-]\s*(?:\d{4}|present))?$/i;
// Keep role metadata together without rewriting the stored source text.
export function bodyGroups(text){
 const parts=text.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean),groups=[];
 for(let i=0;i<parts.length;i++){
  const lines=parts[i].split('\n').map(s=>s.trim()).filter(Boolean),inline=/^(.{1,100}?)\s*·\s*(\d{4}(?:\s*[–—-]\s*(?:\d{4}|present))?)$/i.exec(parts[i]);
  if(inline){groups.push({kind:'metadata',company:inline[1],period:inline[2]});continue;}
  if(lines.length===2&&period.test(lines[1])&&lines[0].length<=100){groups.push({kind:'metadata',company:lines[0],period:lines[1]});continue;}
  if(lines.length===1&&parts[i].length<=100&&!/[.!?]$/.test(parts[i])&&parts[i+1]&&period.test(parts[i+1])){groups.push({kind:'metadata',company:parts[i],period:parts[++i]});continue;}
  if(period.test(parts[i])){groups.push({kind:'metadata',company:'',period:parts[i]});continue;}
  groups.push({kind:'paragraph',text:parts[i]});
 }return groups;
}
export function renderBody(text){return bodyGroups(text).map(group=>group.kind==='metadata'?`<p class="copy-metadata">${group.company?`<strong>${escape(group.company)}</strong>`:''}<span>${escape(group.period)}</span></p>`:`<p>${escape(group.text)}</p>`).join('');}
export function readBody(element){return element.innerText.replace(/\r\n/g,'\n').replace(/\u00a0/g,' ').trimEnd();}
