// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract PasswordVault {
    struct PasswordRecord {
        uint id;
        address owner;
        bytes32 dataHash;
        uint timestamp;
    }

    PasswordRecord[] public records;
    uint public recordCount;
    mapping(address => uint[]) public userRecords;

    function addRecord(bytes32 dataHash) public {
        recordCount++;
        records.push(PasswordRecord(recordCount, msg.sender, dataHash, block.timestamp));
        userRecords[msg.sender].push(recordCount);
    }

    function getRecordsByUser(address user) public view returns (uint[] memory) {
        return userRecords[user];
    }

    function verifyRecord(uint id, bytes32 hash) public view returns (bool) {
        require(id > 0 && id <= recordCount, "Invalid record ID");
        return records[id-1].dataHash == hash;
    }
}