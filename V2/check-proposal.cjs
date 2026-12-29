const E=require('ethers'),fs=require('fs'),assert=require('assert/strict')
const base='Coursework Evidence/V2/02_Sepolia/',read=f=>JSON.parse(fs.readFileSync(base+f))
const p=read('05_Agent/proposal.json'),a=read('02_Etherscan_Check.json'),hash='0xe1de6c0355ed035ece77ccacb17b8a7bceb98809931d65656e672acc897b7e8f',trace=[]
function rpc(method,params=[]){
 const q={jsonrpc:'2.0',method,params,id:trace.length+1}
 const o=JSON.parse(require('child_process').execFileSync('curl.exe',['-fsS','--max-time','12','-H','Content-Type: application/json','--data-binary','@-','https://ethereum-sepolia-rpc.publicnode.com'],{input:JSON.stringify(q),encoding:'utf8'}))
 trace.push({q,o});if(o.error)throw Error(JSON.stringify(o.error));return o.result
}
assert.equal(Number(rpc('eth_chainId')),11155111)
const t=rpc('eth_getTransactionByHash',[hash]),r=rpc('eth_getTransactionReceipt',[hash])
assert.equal(r.transactionHash,hash);assert.equal(r.status,'0x1');assert.equal(E.getAddress(t.from),p.from);assert.equal(E.getAddress(t.to),a.contract);assert.equal(BigInt(t.value),0n)
const sig='(bytes32,address,uint256,uint256,bytes32)',abi=new E.Interface(['function propose'+sig,'function approveIssue'+sig,'function pending(bytes32)','function used(bytes32)','function totalSupply()','function consumed()','function balanceOf(address)','event Proposed(bytes32 indexed id,bytes32 intent)'])
assert.equal(t.input,abi.encodeFunctionData('propose',Object.values(p.fields)))
assert.equal(E.getAddress(r.logs[0].address),a.contract)
assert.deepEqual([...abi.parseLog(r.logs[0]).args],[p.fields.id,p.intent])
const b=rpc('eth_blockNumber')
function call(f,args=[]){return rpc('eth_call',[{from:a.reviewer,to:a.contract,data:abi.encodeFunctionData(f,args)},b])}
const report={hash,block:Number(r.blockNumber),checkedAtBlock:Number(b),pending:Number(call('pending',[p.intent])),used:Number(call('used',[p.fields.id])),supply:Number(call('totalSupply')),consumed:Number(call('consumed')),buyerBalance:Number(call('balanceOf',[p.fields.to]))}
console.log(report)
if(report.pending===1&&report.used===0)report.approvalSimulation=call('approveIssue',Object.values(p.fields))
console.log(report.approvalSimulation)
fs.writeFileSync(base+'06_Proposal/receipt-and-checks.json',JSON.stringify({report,trace},null,2))
