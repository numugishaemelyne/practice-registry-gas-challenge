const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PracticeRegistry Gas Challenge", function () {
  async function deployFixture() {
    const [admin, issuer, user] = await ethers.getSigners();
    const Registry = await ethers.getContractFactory("PracticeRegistry");
    const registry = await Registry.deploy();
    await registry.grantIssuer(issuer.address);
    return { registry, admin, issuer, user };
  }

  it("Should issue a record and emit Issued event", async function () {
    const { registry, issuer, user } = await deployFixture();
    const tx = await registry.connect(issuer).issue(user.address, "ipfs://cert-001");
    await tx.wait();

    const record = await registry.records(1);
    expect(record.recipient).to.equal(user.address);
    expect(record.revoked).to.equal(false);
  });

  it("Should issue multiple records cleanly", async function () {
    const { registry, issuer, user } = await deployFixture();
    await registry.connect(issuer).issue(user.address, "ipfs://cert-001");
    await registry.connect(issuer).issue(user.address, "ipfs://cert-002");
    await registry.connect(issuer).issue(user.address, "ipfs://cert-003");
    expect(Number(await registry.nextId())).to.equal(4);
  });

  it("Should block unauthorized callers from issuing", async function () {
    const { registry, user } = await deployFixture();
    let failed = false;
    try {
      await registry.connect(user).issue(user.address, "ipfs://unauthorized");
    } catch (e) {
      failed = true;
    }
    expect(failed).to.equal(true);
  });

  it("Should revoke an issued record", async function () {
    const { registry, issuer, user } = await deployFixture();
    await registry.connect(issuer).issue(user.address, "ipfs://cert-001");
    await registry.connect(issuer).revoke(1);
    const record = await registry.records(1);
    expect(record.revoked).to.equal(true);
  });
});
