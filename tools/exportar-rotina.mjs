// Executar no dispositivo de origem. Sem rede ou dependências externas.
import {readFileSync,writeFileSync} from 'node:fs'
import {createInterface} from 'node:readline/promises'
import {pathToFileURL} from 'node:url'
export function candidates(source){
 if(source?.version!==2||!Array.isArray(source.daily?.entries))throw Error('Esperado backup v2 com diário.')
 const rows=[]
 for(const item of source.daily.entries){
  if(!item||!['technical','knowledge','reputation','relationships','other'].includes(item.area))continue
  if(typeof item.date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(item.date)||typeof item.goal!=='string')continue
  const goal=item.goal.replace(/[\u0000-\u001f\u007f]/g,' ').trim()
  if(!goal||goal.length>90||/R\$|\$|€|sal[aá]rio|despesa|remunera|patrim[oô]nio|\breais\b/i.test(goal))continue
  rows.push({id:'daily-'+item.date,date:item.date,goal,subject:'Geral',done:item.status==='done'})
 }
 return rows
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [input,output]=process.argv.slice(2)
 if(!input||!output)throw Error('Uso: node tools/exportar-rotina.mjs origem.json rotina.json')
 const rows=candidates(JSON.parse(readFileSync(input,'utf8')))
 const cli=createInterface({input:process.stdin,output:process.stdout})
 const entries=[]
 try{
 console.log('Confira cada texto. Ignore tarefas com valores ou informações privadas.')
 for(const row of rows){
 const answer=await cli.question(row.date+' · '+row.goal+' — incluir? [s/N] ')
 if(answer.trim().toLowerCase()==='s')entries.push(row)
 }
 if(entries.length)writeFileSync(output,JSON.stringify({schema:'mimo.routine/1',entries},null,2),{flag:'wx',mode:0o600})
 console.log(entries.length+' tarefas selecionadas.')
 }finally{cli.close()}
}
