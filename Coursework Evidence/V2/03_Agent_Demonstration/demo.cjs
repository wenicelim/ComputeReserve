const {execFileSync}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict')
const cwd=path.resolve(__dirname,'../../..')
function run(file,...args){
 console.log('> node',file,...args)
 return execFileSync(process.execPath,[file,...args],{cwd,encoding:'utf8'})
}
console.log('SUPERVISED ISSUANCE | OFFLINE REPLAY | no transaction')
const tool='V2/review.cjs'
console.log(run(tool,'read').trim())
const ok=run(tool,'propose','10.00')
assert.match(ok,/replay: true/);assert.match(ok,/1000,/)
console.log('PROPOSAL ONLY | 10.00 GPUH = 1000 units')
const bad=run(tool,'propose','10.01')
assert.match(bad,/REJECT/);console.log(bad.trim())
console.log(run(tool,'verify').trim())
const recorded=run('V2/sepolia.cjs','replay')
assert.match(recorded,/1001 rejected by payment check/)
console.log('Recorded pre-approval simulation matched. 1001 rejected by payment check.')
console.log(run('Coursework Evidence/V2/03_Agent_Demonstration/verify.cjs'))
