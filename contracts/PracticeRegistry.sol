// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract PracticeRegistry {
    address public admin;
    uint256 public nextId = 1;

    struct Record {
        address recipient;
        address issuer;
        uint256 issuedAt;
        bool revoked;
        string uri;
    }

    mapping(address => bool) public isIssuer;
    mapping(uint256 => Record) public records;

    event Issued(uint256 indexed id, address indexed recipient, string uri);
    event Revoked(uint256 indexed id);

    constructor() {
        admin = msg.sender;
        isIssuer[msg.sender] = true;
    }

    function grantIssuer(address account) external {
        require(msg.sender == admin, "Only the contract administrator can grant issuer privileges");
        isIssuer[account] = true;
    }

    function issue(address recipient, string memory uri) external returns (uint256) {
        require(isIssuer[msg.sender] == true, "Caller does not have permission to issue new registry records");
        require(recipient != address(0), "Recipient wallet address cannot be the zero address");

        uint256 id = nextId;
        records[id] = Record({
            recipient: recipient,
            issuer: msg.sender,
            issuedAt: block.timestamp,
            revoked: false,
            uri: uri
        });

        nextId = nextId + 1;
        emit Issued(id, records[id].recipient, records[id].uri);
        return id;
    }

    function revoke(uint256 id) external {
        require(isIssuer[msg.sender] == true, "Caller does not have permission to revoke registry records");
        require(!records[id].revoked, "Record has already been revoked");
        records[id].revoked = true;
        emit Revoked(id);
    }
}
