const E=require('ethers'),fs=require('fs'),assert=require('assert/strict')
const base='Coursework Evidence/V2/02_Sepolia/',read=f=>JSON.parse(fs.readFileSync(base+f))
const p=read('05_Agent/proposal.json'),a=read('02_Etherscan_Check.json'),hash='0x452b4219dd2d652ad9817f68d31ac30a2c993a5e8b24fd43fd2c7fb4a274a594',trace=[]
function rpc(method,params=[]){
 const q={jsonrpc:'2.0',method,params,id:trace.length+1}
 const o=JSON.parse(require('child_process').execFileSync('curl.exe',['-fsS','--max-time','12','-H','Content-Type: application/json','--data-binary','@-','https://ethereum-sepolia-rpc.publicnode.com'],{input:JSON.stringify(q),encoding:'utf8'}))
 trace.push({q,o});if(o.error)throw Error(JSON.stringify(o.error));return o.result
}
assert.equal(Number(rpc('eth_chainId')),11155111)
const t=rpc('eth_getTransactionByHash',[hash]),r=rpc('eth_getTransactionReceipt',[hash])
assert.equal(r.transactionHash,hash);assert.equal(r.status,'0x1');assert.equal(E.getAddress(t.from),a.reviewer);assert.equal(E.getAddress(t.to),a.contract);assert.equal(BigInt(t.value),0n)
const abi=new E.Interface(['function approveIssue(bytes32,address,uint256,uint256,bytes32)','function pending(bytes32)','function used(bytes32)','function totalSupply()','function consumed()','function capacity()','function decimals()','function balanceOf(address)','event Issued(bytes32 indexed id,address indexed to,uint256 units)','event Transfer(address indexed from,address indexed to,uint256 value)'])
assert.equal(t.input,abi.encodeFunctionData('approveIssue',Object.values(p.fields)))
const f=p.fields,peer=read('05_Agent/participants.json').peer
const events=r.logs.map(l=>{assert.equal(E.getAddress(l.address),a.contract);return abi.parseLog(l)})
assert.deepEqual(events.map(e=>e.name),['Transfer','Issued'])
assert.deepEqual([...events[0].args],[E.ZeroAddress,f.to,1000n])
assert.deepEqual([...events[1].args],[f.id,f.to,1000n])
function call(name,args=[]){return Number(rpc('eth_call',[{to:a.contract,data:abi.encodeFunctionData(name,args)},r.blockNumber]))}
const state={supply:call('totalSupply'),buyer:call('balanceOf',[f.to]),peer:call('balanceOf',[peer]),pending:call('pending',[p.intent]),used:call('used',[f.id]),capacity:call('capacity'),consumed:call('consumed'),decimals:call('decimals')}
const report={hash,block:Number(r.blockNumber),reviewer:a.reviewer,fields:f,state,events:events.map(e=>e.name)}
console.log(report)
fs.writeFileSync(base+'07_Authorised_Issuance/receipt-and-checks.json',JSON.stringify({report,trace},null,2))
assert.deepEqual(Object.values(state),[1000,1000,0,0,1,1200,0,2])
