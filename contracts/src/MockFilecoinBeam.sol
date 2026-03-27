// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract MockFilecoinBeam {
    // Allow tests to force a failure state to test error handling
    bool public forceFailureMode = false;

    // Map retrieval ID to status (0 = Pending, 1 = Delivered, 2 = Failed)
    mapping(uint256 => uint8) public retrievalStatus;
    uint256 private _currentRetrievalId;

    event RetrievalRequested(uint256 indexed retrievalId, uint256 indexed storageId);
    event DeliveryConfirmed(uint256 indexed retrievalId);
    event DeliveryFailed(uint256 indexed retrievalId);

    //test scripts to simulate network drops or SP failures
    function setFailureMode(bool _shouldFail) external {
        forceFailureMode = _shouldFail;
    }

    // The SDK calls this to pull a file back down
    function requestRetrieval(uint256 storageId) external returns (uint256) {
        _currentRetrievalId++;
        uint256 rId = _currentRetrievalId;

        emit RetrievalRequested(rId, storageId);

        // Instantly process the retrieval based on the failure mode toggle
        if (forceFailureMode) {
            retrievalStatus[rId] = 2; // Failed
            emit DeliveryFailed(rId);
        } else {
            retrievalStatus[rId] = 1; // Delivered
            emit DeliveryConfirmed(rId);
        }

        return rId;
    }

    function confirmDelivery(uint256 retrievalId) external {
        require(retrievalStatus[retrievalId] == 1, "Not delivered or already confirmed");
  
    }

    function getRetrievalStatus(uint256 retrievalId) external view returns (uint8) {
        return retrievalStatus[retrievalId];
    }
}