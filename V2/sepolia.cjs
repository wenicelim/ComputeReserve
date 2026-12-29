const E=require('ethers'),fs=require('fs'),assert=require('assert/strict')
const dir='Coursework Evidence/V2/02_Sepolia/05_Agent/'
fs.mkdirSync(dir,{recursive:true})
const save=(n,x)=>fs.writeFileSync(dir+n+'.json',JSON.stringify(x,null,2),{flag:'wx'})
const buyer=E.getAddress('0xe008EEb4962936F05f17e436D030527F77326779')
const peer=E.getAddress('0xE7855A7090e5FBF03dFd7fFccfE8a3106e0eF101')
const target='0xC64d94787a768B33A40229732a417a42c3e52B6D',from='0xf0E004c82aaa906246ef79d3010e90ad4c9B0Dd1'
if(process.argv[2]==='sample'){
 save('payment',{simulated:true,order:'CR-SEP-001',dated:Math.floor(Date.now()/1000),buyer,paidPence:2000,pencePerHour:200})
 save('participants',{buyer,peer})
 process.exit()
}
const raw=fs.readFileSync(dir+'payment.json'),r=JSON.parse(raw)
const replay=process.argv[2]==='replay',trace=replay?JSON.parse(fs.readFileSync(dir+'trace.json')):[]
let index=0
function rpc(method,params){
 const q={jsonrpc:'2.0',id:++index,method,params}
 if(replay){const item=trace[index-1];assert.deepEqual(q,item.q);return item.result}
 const out=JSON.parse(require('child_process').execFileSync('curl.exe',['-fsS','--max-time','12','-H','Content-Type: application/json','--data-binary','@-','https://ethereum-sepolia-rpc.publicnode.com'],{input:JSON.stringify(q),encoding:'utf8'}))
 assert.equal(out.id,q.id);assert.ok(out.result,JSON.stringify(out.error))
 trace.push({q,result:out.result});return out.result
}
assert.equal(Number(rpc('eth_chainId',[])),11155111)
const block=rpc('eth_blockNumber',[])
const call=(sig,args=[],types=[])=>rpc('eth_call',[{from,to:target,data:E.id(sig).slice(0,10)+E.AbiCoder.defaultAbiCoder().encode(types,args).slice(2)},block])
const addr=s=>E.getAddress(call(s+'()').slice(-40))
assert.equal(addr('registrar'),from)
assert.equal(addr('approver'),'0xcB77Fe479279f0700820A0A2C842360EbD2d7a79')
for(const [key,value] of Object.entries({capacity:1200,decimals:2,totalSupply:0,consumed:0}))assert.equal(BigInt(call(key+'()')),BigInt(value))
assert.equal(r.buyer,buyer);assert.equal(r.order,'CR-SEP-001');assert.equal(r.pencePerHour,200);assert.equal(r.paidPence,2000)
const id=E.id(r.order)
assert.equal(BigInt(call('used(bytes32)',[id],['bytes32'])),0n)
assert.equal(BigInt(call('balanceOf(address)',[buyer],['address'])),0n)
const types=['bytes32','address','uint256','uint256','bytes32'],sig='('+types.join(',')+')'
function gate(units){
 assert.equal(units*r.pencePerHour,r.paidPence*100,'payment mismatch')
 assert.ok(units>0&&units<=1200)
 return {id,to:buyer,units,dated:r.dated,evidence:E.keccak256(raw)}
}
assert.throws(()=>gate(1001),/payment mismatch/)
const fields=gate(1000),args=Object.values(fields)
const intent=call('intent'+sig,args,types)
assert.equal(BigInt(call('pending(bytes32)',[intent],['bytes32'])),0n)
assert.equal(call('propose'+sig,args,types),'0x')
const report={chain:11155111,block:Number(block),target,from,method:'propose',fields,intent,expires:new Date((r.dated+86400)*1000).toISOString(),negativeTest:'1001 rejected by payment check',status:'eth_call simulation only, awaiting human review'}
if(!replay){save('trace',trace);save('proposal',report)}else assert.deepEqual(report,JSON.parse(fs.readFileSync(dir+'proposal.json')))
console.log(report)
