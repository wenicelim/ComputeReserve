# ComputeReserve V2 | Supervised issuance review

This is a historical replay using simulated payments. No wallet, signing, new mint or live network read is involved. Keep this directory with the original V2 evidence and project source.

## Run from the project root with dependencies installed

    node "Coursework Evidence/V2/03_Agent_Demonstration/demo.cjs"

The Windows screenshot shows a local shortcut that starts this same script. Use the command above on another machine. The combined output is in 00_walkthrough.txt. The individual outputs below retain the original details. The commands below describe the supervised Codex session. This note is a summary, not a verbatim chat transcript.

## Agent task and decisions

Following V2/AGENT.md, Codex read the dated evidence and chose the read-only review tool to assess the paid amount. The local fixture V2-A1 and public order CR-SEP-001 have different buyers and identifiers. Both model GBP 20 at GBP 2 per GPUH. A valid 10.00 GPUH proposal consumes 1000 base units. The smallest increase, 10.01, would cost GBP 20.02. Stop on that mismatch. The agent selects the check and explains the discrepancy. Deterministic code enforces the amount and checks the records.

1. node V2/review.cjs read — 01_read.txt, local dated input.
2. node V2/review.cjs propose 10.00 — 02_propose.txt, local unsigned proposal.
3. node V2/review.cjs propose 10.01 — 03_reject.txt, local payment rejection before signing.
4. node V2/review.cjs verify — 04_verify.txt, recorded local issuance.
5. node V2/sepolia.cjs replay — 05_sepolia_replay.txt, historical preflight using 02_Sepolia/05_Agent payment, trace and proposal. Its awaiting-review label describes the earlier simulation only. Never resubmit this order.
6. node "Coursework Evidence/V2/03_Agent_Demonstration/verify.cjs" — 06_reconciliation.txt. Checks the saved transactions, events and state reports in 06_Proposal and 07_Authorised_Issuance. The registrar proposed and a distinct reviewer address approved the same ID, recipient, units, timestamp and evidence digest. Both wallets were operated by one student. The original user-confirmed transactions are separate from this offline replay.
7. node V2/test.cjs ran in an isolated copy of V2/test.cjs and V2/ComputeReserveV2.sol to preserve the original fixture. 07_local_tests.txt and 07_fresh_local_results.json contain the new local run. Ganache used its Node fallback. The local diagnostic log contains machine paths and is excluded. Running the original test directly replaces the saved local fixture.

## Interpretation

State arrays show supply, consumed, buyer and peer in hundredths. Local tests exercise 0.25 then 1.75. Sepolia exercised 2.00 once. Different transfers mean individual balances differ. Both end with 8.00 outstanding and 2.00 consumed against 12.00 capacity. The 20.00 order ceiling exceeds this batch capacity and is not the binding business limit here. A burn records a claim, without proving GPU delivery. The payment check is off-chain and cannot prevent two colluding signers from misrepresenting payment. Recorded inputs establish historical checks only.

For the video show the supervised instruction, tool choice, output and matched receipts. Keep actual chat screenshots separate from generated summaries. No private keys or wallet confirmations are needed.

