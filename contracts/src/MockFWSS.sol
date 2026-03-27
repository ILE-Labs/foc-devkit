// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract MockFWSS {
    uint256 private _currentStorageId = 0;
    
    // Maps storage ID to a fake status
    mapping(uint256 => string) private _statuses;

    // The exact events the Synapse SDK expects to see
    event StorageRequested(uint256 indexed storageId, bytes32 fileCommitment);
    event StorageConfirmed(uint256 indexed storageId);
    event ProofVerified(uint256 indexed storageId);

    // The SDK calls this to upload a file
    function store(bytes32 fileCommitment) external returns (uint256) {
        _currentStorageId++;
        uint256 newId = _currentStorageId;

        // Instantly set status to active/success
        _statuses[newId] = "Active";

        // Emit the events so the SDK thinks the network processed it
        emit StorageRequested(newId, fileCommitment);
        emit StorageConfirmed(newId);

        return newId;
    }

    // The SDK calls this to check if the file is stored
    function getStatus(uint256 storageId) external view returns (string memory) {
    
        if (bytes(_statuses[storageId]).length == 0) {
            return "NotFound";
        }
        return _statuses[storageId];
    }
    
    // A dummy function in case the SDK tries to manually trigger a proof
    function proveStorage(uint256 storageId) external {
        emit ProofVerified(storageId);
    }
}