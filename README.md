# ComputeReserve V2

A prepaid GPU-hour prototype on Ethereum Sepolia. One GPUH represents one hour of computing time, divided into 100 units of 36 seconds. The provider, £20 payment and 12-hour allocation are simulated. An exercise records a claim and cannot prove delivery.

## Project Walkthrough

[Download the narrated ComputeReserve walkthrough (MP4, 4:53)](./ComputeReserve-Walkthrough.mp4?raw=true)

The walkthrough demonstrates the tokenisation of GPU computing
hours, supervised AI-assisted issuance, two-stage human approval,
fractional transfers, redemption and smart contract validation.

![Architecture](Coursework%20Evidence/V2/04_Architecture/ComputeReserveV2.png)

## Reproduce the recorded review

From the repository root with Node.js 24 and npm, run these commands. In Windows PowerShell use npm.cmd if script execution is restricted.

~~~sh
npm ci --ignore-scripts --no-audit --no-fund
node "Coursework Evidence/V2/03_Agent_Demonstration/demo.cjs"
~~~

Only installation needs registry access. The demonstration needs no wallet, credentials or gas. It reads the archived local order and replays the historical Sepolia preflight. It checks the signed transactions against the saved proposal and compares two saved test runs. For a new local run, use a disposable clone and follow [testing instructions](V2/README.md).

## Evidence map

| Question | Evidence |
| --- | --- |
| How is issuance controlled? | [Solidity](V2/ComputeReserveV2.sol) and [agent mandate](V2/AGENT.md) |
| What did the agent read and propose? | [Simulated payment, proposed intent and RPC trace](Coursework%20Evidence/V2/02_Sepolia/05_Agent) |
| Who signed? | [Registrar](Coursework%20Evidence/V2/02_Sepolia/06_Proposal) and [reviewer](Coursework%20Evidence/V2/02_Sepolia/07_Authorised_Issuance) |
| Which checks failed as intended? | [Local cases](Coursework%20Evidence/V2/01_Local_Tests) and [supervised replay](Coursework%20Evidence/V2/03_Agent_Demonstration) |
| Where are the eight public transactions? | [Sepolia evidence](Coursework%20Evidence/V2/02_Sepolia) includes creation, proposal, approval, four transfers and exercise. |

## Public deployment

Ethereum Sepolia, chain 11155111. [Contract 0xC64d94787a768B33A40229732a417a42c3e52B6D](https://sepolia.etherscan.io/address/0xC64d94787a768B33A40229732a417a42c3e52B6D) · [Creation transaction](https://sepolia.etherscan.io/tx/0xabee74de729ddbb8374ccd51cec6787800a6edc27c3efb81ffdfa58e51eb5207).

The registrar proposed 10.00 GPUH against £20 at £2 per hour. A second wallet approved the identical intent. One student operated both wallets. The agent has no signing key. The payment gate rejected 10.01 GPUH. The contract can enforce matching intent and the batch cap but cannot authenticate the underlying payment.

Student A sent 3.50 to B and 1.00 each to two friends. B exercised 2.00 before A sent a third friend 1.00. The recorded flows reconcile to 3.50 + 1.50 + 3.00 = 8.00 outstanding. Adding 2.00 consumed leaves 2.00 unissued. These are historical figures.
