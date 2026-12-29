# ComputeReserve V2 reproduction

Run the root README replay first. Keep the archived evidence unchanged. In a disposable clone with dependencies installed, run from the root:

~~~sh
node V2/test.cjs
node V2/review.cjs read
node V2/review.cjs propose 10.00
node V2/review.cjs propose 10.01
node V2/review.cjs verify
~~~

The test deploys on Ganache chain 1337 and replaces the local-results.json fixture. The arrays show supply, consumed, buyer and peer in hundredths. Expect five successful actions and seven simulated rejections. The minimum is 25 units. Local exercises of 25 and 175 test the same aggregate as one Sepolia exercise of 200. Dates, wallets and transaction hashes vary. Ganache may use its JavaScript fallback.

For the archived public order use only node V2/sepolia.cjs replay. The live scripts are specific to the original deployment and can write evidence. Never reuse the recorded order. Preserve file bytes because the replay checks the source and raw payment record.

## Separate test deployment

Compile the flattened ComputeReserveV2.sol using Solidity 0.8.30, Shanghai, optimiser off, Via IR off. The source includes OpenZeppelin Contracts 5.3.0 under MIT. Select ComputeReserveV2 in Remix, connect a test wallet to Sepolia, and deploy from a registrar with a different nonzero reviewer address and capacityUnits 1200. Use zero ETH value. Check registrar, approver, decimals 2, capacity 1200, consumed 0 and totalSupply 0. This produces a different address. A new live review would need new deployment settings, dated evidence, order ID and human authorisations. No new deployment is needed for grading the replay.
