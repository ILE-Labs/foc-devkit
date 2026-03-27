// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract MockFilecoinPay {
    mapping(address => uint256) public balances;
    
    // The exact events the Synapse SDK expects
    event PaymentDeposited(address indexed user, uint256 amount);
    event PaymentReleased(address indexed user, uint256 amount);

    // The SDK calls this to lock up funds for a retrieval
    function deposit() external payable {
        require(msg.value > 0, "Must deposit tFIL");
        balances[msg.sender] += msg.value;
        emit PaymentDeposited(msg.sender, msg.value);
    }

    // The SDK calls this to check funding status
    function getBalance(address user) external view returns (uint256) {
        return balances[user];
    }

    // Allow developers to easily pull their fake money back
    function withdraw(uint256 amount) external {
        require(balances[msg.sender] >= amount, "Insufficient balance");
        balances[msg.sender] -= amount;
        
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");
        
        emit PaymentReleased(msg.sender, amount);
    }
}