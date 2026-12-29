// Offline inspection of a local test fixture. No network or private key.
const E=require('ethers'), assert=require('node:assert/strict')
const log=require('../Coursework Evidence/V2/01_Local_Tests/local-results.json'), x=log.record
const [mode,n]=process.argv.slice(2)
const units=x.paidPence*100/x.pricePencePerHour
const args=[E.id(x.order),x.buyer,units,x.dated,E.id(JSON.stringify(x))]
assert.equal(log.chainId,1337)
assert.equal(log.settings.decimals,2)
assert.equal(log.settings.capacity,x.batchHours*100)
assert.equal(log.settings.sourceHash,E.id(require('fs').readFileSync(__dirname+'/ComputeReserveV2.sol','utf8')))
assert.equal(log.settings.reviewer,log.steps.find(s=>s.name==='simulated reviewer approval').receipt.from)
assert.equal(log.contract,log.deployment.contractAddress)
assert.deepEqual(args,log.proposal)
if(mode==='read') console.log(x,new Date(x.dated*1000).toISOString())
else if(mode==='propose'){
 if(x.pricePencePerHour!==200 || !Number.isSafeInteger(units) || units<1 || units>Math.min(2000,x.batchHours*100) || !/^\d+(\.\d{1,2})?$/.test(n) || E.parseUnits(n,2)!==BigInt(units))
   console.log('REJECT: quantity outside paid entitlement or limit')
 else console.log({replay:true,chain:log.chainId,target:log.contract,method:'propose',args})
}else if(mode==='verify'){
 const s=log.steps.find(s=>s.name==='simulated reviewer approval')
 assert.equal(s.receipt.status,1)
 assert.equal(s.receipt.to,log.contract)
 assert.equal(s.actual[2]-s.before[2],units)
 const iface=new E.Interface(['event Issued(bytes32 indexed id,address indexed to,uint256 units)'])
 const ev=s.receipt.logs.map(l=>iface.parseLog(l)).find(e=>e?.name==='Issued')
 assert.deepEqual([...ev.args],[args[0],x.buyer,BigInt(units)])
 console.log('Recorded local issuance matched',s.receipt.hash,s.before,s.actual)
}else throw Error('Choose read, propose <hours> or verify')
