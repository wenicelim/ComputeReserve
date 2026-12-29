const fs=require("node:fs"), assert=require("node:assert/strict"), E=require("ethers")
const read=f=>JSON.parse(fs.readFileSync(__dirname+"/../"+f+".json"))
const sep=f=>read("02_Sepolia/"+f)
const p=sep("05_Agent/proposal"), payment=sep("05_Agent/payment")
const a=sep("02_Etherscan_Check")
const sig="(bytes32,address,uint256,uint256,bytes32)"
const abi=new E.Interface(["function propose"+sig,"function approveIssue"+sig,"event Proposed(bytes32 indexed id,bytes32 intent)","event Issued(bytes32 indexed id,address indexed to,uint256 units)","event Transfer(address indexed from,address indexed to,uint256 value)"])
assert.equal(p.chain,11155111)
assert.equal(p.target,a.contract)
assert.equal(p.fields.to,payment.buyer)
assert.equal(p.fields.units*payment.pencePerHour,payment.paidPence*100)
assert.notEqual(p.from,a.reviewer)
console.log("HISTORICAL SEPOLIA | simulated payment | no signing")
console.log(payment.order,new Date(payment.dated*1000).toISOString(),payment.paidPence,"pence at",payment.pencePerHour,"pence per GPUH")
console.log("Target",p.target,"Buyer",p.fields.to)
for(const [path,method,role] of [["06_Proposal","propose",p.from],["07_Authorised_Issuance","approveIssue",a.reviewer]]){
 const {report:r,trace}=sep(path+"/receipt-and-checks")
 const get=m=>trace.find(x=>x.q.method===m).o.result
 const t=get("eth_getTransactionByHash"),receipt=get("eth_getTransactionReceipt")
 assert.equal(Number(get("eth_chainId")),11155111)
 assert.equal(t.hash,r.hash); assert.equal(receipt.transactionHash,r.hash)
 assert.equal(receipt.status,"0x1");assert.equal(Number(receipt.blockNumber),r.block)
 assert.equal(E.getAddress(t.from),role);assert.equal(E.getAddress(t.to),p.target)
 assert.equal(t.input,abi.encodeFunctionData(method,Object.values(p.fields)))
 const ev=receipt.logs.map(l=>{assert.equal(E.getAddress(l.address),p.target);return abi.parseLog(l)})
 if(method==="propose"){
 assert.deepEqual([...ev[0].args],[p.fields.id,p.intent])
 assert.deepEqual([r.pending,r.used,r.supply,r.buyerBalance],[1,0,0,0])
 }else{
 assert.deepEqual([...ev[0].args],[E.ZeroAddress,p.fields.to,1000n])
 assert.deepEqual([...ev[1].args],[p.fields.id,p.fields.to,1000n])
 assert.deepEqual([r.state.pending,r.state.used,r.state.supply,r.state.buyer,r.state.decimals],[0,1,1000,1000,2])
 }
 console.log("PASS",method,role,"block",r.block,r.hash)
}
console.log("All five inputs match. Pending 1 -> 0, used 0 -> 1, supply and buyer 0 -> 1000 (10.00 GPUH).")
const orig=read("01_Local_Tests/local-results"),fresh=read("03_Agent_Demonstration/07_fresh_local_results")
for(const run of [orig,fresh]){
 assert.equal(run.settings.sourceHash,E.id(fs.readFileSync(__dirname+"/../../../V2/ComputeReserveV2.sol","utf8")))
 assert.equal(run.settings.decimals,2);assert.equal(run.steps.length,12)
 for(const s of run.steps)if(s.method==="eth_call"){assert.equal(s.observedRevert,s.expected);assert.deepEqual(s.before,s.after)}else{assert.deepEqual(s.actual,s.expected);assert.equal(s.receipt.status,1)}
}
const results=r=>r.steps.map(s=>[s.name,s.observedRevert||s.actual])
assert.deepEqual(results(orig),results(fresh))
console.log("PASS | original and fresh local V2 results match across 12 tests, including 7 rejections.")
