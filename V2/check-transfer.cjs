const E=require('ethers'),fs=require('fs'),assert=require('assert/strict')
const base='Coursework Evidence/V2/02_Sepolia/',read=f=>JSON.parse(fs.readFileSync(base+f))
const p=read('05_Agent/proposal.json'),a=read('02_Etherscan_Check.json'),hash='0xfc3055d4535853cc626aac83c6a3af2dd1d5bc4000bc147b301599424a0e28da',trace=[]
function rpc(method,params=[]){
 const q={jsonrpc:'2.0',method,params,id:trace.length+1}
 const o=JSON.parse(require('child_process').execFileSync('curl.exe',['-fsS','--max-time','12','-H','Content-Type: application/json','--data-binary','@-','https://ethereum-sepolia-rpc.publicnode.com'],{input:JSON.stringify(q),encoding:'utf8'}))
 trace.push({q,o});if(o.error)throw Error(JSON.stringify(o.error));return o.result
}
assert.equal(Number(rpc('eth_chainId')),11155111)
const {buyer,peer}=read('05_Agent/participants.json'),r=rpc('eth_getTransactionReceipt',[hash])
assert.equal(r.transactionHash,hash);assert.equal(r.status,'0x1');assert.equal(E.getAddress(r.from),buyer);assert.equal(E.getAddress(r.to),a.contract)
const abi=new E.Interface(['function balanceOf(address)','function totalSupply()','event Transfer(address indexed from,address indexed to,uint256 value)'])
assert.equal(E.getAddress(r.logs[0].address),a.contract)
assert.deepEqual([...abi.parseLog(r.logs[0]).args],[buyer,peer,350n])
function state(block){const call=(name,args=[])=>Number(rpc('eth_call',[{to:a.contract,data:abi.encodeFunctionData(name,args)},block]))
return {studentA:call('balanceOf',[buyer]),studentB:call('balanceOf',[peer]),supply:call('totalSupply')}}
const report={hash,block:Number(r.blockNumber),buyer,peer,units:350,before:state(E.toQuantity(Number(r.blockNumber)-1)),after:state(r.blockNumber)}
console.log(report)
fs.writeFileSync(base+'09_Fractional_Transfer/receipt-and-checks.json',JSON.stringify({report,trace},null,2))
assert.deepEqual(Object.values(report.before),[1000,0,1000]);assert.deepEqual(Object.values(report.after),[650,350,1000])
