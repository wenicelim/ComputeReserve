const fs = require('node:fs'), assert = require('node:assert/strict')
const solc = require('solc'), ganache = require('ganache'), E = require('ethers')
process.chdir(__dirname)
const read = path => fs.readFileSync(path,'utf8')
const input = {language:'Solidity', sources:{'ComputeReserveV2.sol':{content:read('ComputeReserveV2.sol')}},
 settings:{evmVersion:'shanghai',outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}}
const output = JSON.parse(solc.compile(JSON.stringify(input),{import:path=>({contents:read('node_modules/'+path)})}))
if(!output.contracts) throw Error(JSON.stringify(output.errors))
const artifact = output.contracts['ComputeReserveV2.sol'].ComputeReserveV2
async function run(){
 const chain = ganache.provider({logging:{quiet:true},chain:{chainId:1337}})
 const p = new E.BrowserProvider(chain)
 p.pollingInterval=50
 const [issuer,reviewer,buyer,peer] = await Promise.all([0,1,2,3].map(i=>p.getSigner(i)))
 const c = await new E.ContractFactory(artifact.abi,artifact.evm.bytecode.object,issuer).deploy(reviewer.address,1200)
 await c.waitForDeployment()
 const log={simulation:true,chainId:1337,contract:c.target,compiler:solc.version(),deployment:await c.deploymentTransaction().wait(),steps:[]}
 const state=async()=>Promise.all([c.totalSupply(),c.consumed(),c.balanceOf(buyer.address),c.balanceOf(peer.address)]).then(a=>a.map(Number))
 async function step(name,tx,expected){
   const before=await state(), receipt=await (await tx()).wait(), actual=await state()
   assert.deepEqual(actual,expected)
   log.steps.push({name,before,expected,actual,receipt})
   console.log(name,actual)
 }
 async function reject(name,fn,reason){
   const before=await state()
   await assert.rejects(fn,e=>e.reason===reason)
   assert.deepEqual(await state(),before)
   log.steps.push({name,before,after:await state(),expected:reason,observedRevert:reason,method:'eth_call'})
   console.log(name,reason)
 }
 const now=(await p.getBlock('latest')).timestamp
 assert.equal(await c.decimals(),2n)
 assert.equal(await c.capacity(),1200n)
 assert.equal(await c.approver(),reviewer.address)
 assert.equal(await c.registrar(),issuer.address)
 log.settings={capacity:1200,decimals:2,registrar:issuer.address,reviewer:reviewer.address,sourceHash:E.id(read("ComputeReserveV2.sol")),evm:"shanghai",optimizer:false}
 const record={simulated:true,dated:now,batchHours:12,paidPence:2000,pricePencePerHour:200,buyer:buyer.address,order:'V2-A1'}
 const a=[E.id(record.order),buyer.address,1000,now,E.id(JSON.stringify(record))]
 log.record=record
 log.proposal=a
 const r=c.connect(reviewer)
 await reject('old record',()=>c.propose.staticCall(a[0],a[1],1000,now-90000,a[4]),'date')
 await step('registrar proposal',()=>c.propose(...a),[0,0,0,0])
 const key=await c.intent(...a)
 assert.equal(await c.pending(key),true)
 await reject('self approval',()=>c.approveIssue.staticCall(...a),'reviewer only')
 await reject('changed buyer',()=>r.approveIssue.staticCall(a[0],peer.address,...a.slice(2)),'unmatched')
 await step('simulated reviewer approval',()=>r.approveIssue(...a),[1000,0,1000,0])
 assert.equal(await c.used(a[0]),true)
 assert.equal(await c.pending(key),false)
 await reject('duplicate',()=>r.approveIssue.staticCall(...a),'invalid or used id')

 await step('transfer 3.50 GPUH',()=>c.connect(buyer).transfer(peer.address,350),[1000,0,650,350])
 await reject('exercise 0.24',()=>c.connect(peer).exercise.staticCall(24),'minimum 0.25 GPUH')
 await step('exercise minimum 0.25',()=>c.connect(peer).exercise(25),[975,25,650,325])
 await step('exercise 1.75',()=>c.connect(peer).exercise(175),[800,200,650,150])
 await reject('oversell by 0.01',()=>c.propose.staticCall(E.id('A2'),a[1],201,now,a[4]),'capacity')
 await reject('above mandate',()=>c.propose.staticCall(E.id('A3'),a[1],2001,now,a[4]),'mandate')
 const folder='../Coursework Evidence/V2/01_Local_Tests/'
 fs.mkdirSync(folder,{recursive:true})
 fs.writeFileSync(folder+'local-results.json',JSON.stringify(log,(_,v)=>typeof v==='bigint'?String(v):v,2))
 await chain.disconnect()
}
run().catch(e=>{console.error(e);process.exitCode=1})
