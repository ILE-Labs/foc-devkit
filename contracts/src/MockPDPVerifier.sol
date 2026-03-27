// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract MockPDPVerifier {
    // Emulate synchronous proof submission
    event ProofSubmitted(uint256 indexed storageId, bytes proof);
    
    // The SDK/Network calls this to submit the mathematical proof
    function submitProof(uint256 storageId, bytes calldata proof) external {
        emit ProofSubmitted(storageId, proof);
    }

    // Always returns true for local testing, instantly bypassing complex zk-math
    function verifyProof(uint256 /* storageId */) external pure returns (bool) {
        return true;
    }
}