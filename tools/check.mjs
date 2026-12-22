// Checks every journey in archive.json (old ones) and days.json (the last two weeks and what's coming). Exits with an error if anything is wrong.
import fs from 'fs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../'+f,import.meta.url)));
const days=[...read('archive.json'),...read('days.json')];let bad=0;const err=(...a)=>{bad++;console.error(...a)};
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/['’.]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/^(the|a|an) /,'').replace(/^saint /,'st ');
const asked=new Map;
days.forEach((d,k)=>{if(d.n!==k+1)err('journey out of order at',k+1);if(d.date!==new Date(Date.UTC(2026,11,21+d.n)).toISOString().slice(0,10))err(d.n,'wrong date');if(d.q?.length!==7)return err(d.n,'needs 7 questions');
 d.q.forEach((q,i)=>{const id=d.n+'.'+i,seen=new Map;if(q.s!==i||!q.q||!q.r)err(id,'subject or text');if(asked.has(norm(q.q)))err(id,'repeats',asked.get(norm(q.q)));asked.set(norm(q.q),id);
  if(q.b?.length!==6||q.b.some(b=>!b.trim()))return err(id,'needs 6 bands');
  q.b.forEach(b=>b.split(';').forEach(a=>{const v=a.trim().split('|');if(v[0].length>80||!norm(v[0]))err(id,'bad answer',a);for(const x of new Set(v.map(norm))){if(seen.has(x))err(id,'duplicate',x);seen.set(x,1)}}));
  for(const x in q.n||{})if(seen.has(norm(x)))err(id,'near miss is an answer:',x)})});
console.log(days.length,'journeys, last',days.at(-1).date,bad?bad+' problems':'all good');process.exit(bad?1:0);
