import { spawn } from 'child_process';
import { JsonRpcProvider, Wallet, ContractFactory } from 'ethers';
import * as fs from 'fs';
import * as path from 'path';

const ANVIL_PRIV_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const RPC_URL = "http://localhost:8545";

function getArtifact(contractName: string) {
    const artifactPath = path.join(__dirname, `contracts/out/${contractName}.sol/${contractName}.json`);
    const file = fs.readFileSync(artifactPath, 'utf8');
    return JSON.parse(file);
}

async function bootEnvironment() {
    console.log("\n> foc-devkit start\n");
    console.log("> Booting local Filecoin Onchain Cloud environment...\n>");

    // Spawn Anvil and ensure it dies when the script ends
    const anvilProcess = spawn('anvil', [], { stdio: 'ignore' });
    
    
    const cleanup = () => anvilProcess.kill();
    process.on('SIGINT', cleanup);
    process.on('SIGTERM', cleanup);
    process.on('exit', cleanup);

    // Wait 1.5 seconds for Anvil to boot
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
        const provider = new JsonRpcProvider(RPC_URL);
        const wallet = new Wallet(ANVIL_PRIV_KEY, provider);

        // Explicitly track the nonce to prevent high-speed collisions
        let currentNonce = await provider.getTransactionCount(wallet.address);

        // Deploy the Mocks
        const fwssArtifact = getArtifact('MockFWSS');
        const fwssFactory = new ContractFactory(fwssArtifact.abi, fwssArtifact.bytecode.object, wallet);
        const fwss = await fwssFactory.deploy({ nonce: currentNonce++ });
        await fwss.waitForDeployment();
        console.log(`> MockFWSS (Warm Storage):   ${await fwss.getAddress()}  [OK]`);

        const payArtifact = getArtifact('MockFilecoinPay');
        const payFactory = new ContractFactory(payArtifact.abi, payArtifact.bytecode.object, wallet);
        const pay = await payFactory.deploy({ nonce: currentNonce++ });
        await pay.waitForDeployment();
        console.log(`> MockFilecoinPay (Payment): ${await pay.getAddress()}  [OK]`);

        const beamArtifact = getArtifact('MockFilecoinBeam');
        const beamFactory = new ContractFactory(beamArtifact.abi, beamArtifact.bytecode.object, wallet);
        const beam = await beamFactory.deploy({ nonce: currentNonce++ });
        await beam.waitForDeployment();
        console.log(`> MockFilecoinBeam (Beam):   ${await beam.getAddress()}  [OK]`);

        const pdpArtifact = getArtifact('MockPDPVerifier');
        const pdpFactory = new ContractFactory(pdpArtifact.abi, pdpArtifact.bytecode.object, wallet);
        const pdp = await pdpFactory.deploy({ nonce: currentNonce++ });
        await pdp.waitForDeployment();
        console.log(`> MockPDPVerifier (Proofs):  ${await pdp.getAddress()}  [OK]`);

        console.log(">\n> Local FOC environment ready at http://localhost:8545");
        console.log("> Change RPC_URL=http://localhost:8545 in your .env to start testing locally.\n");

        // Keep the Node process alive so Anvil stays up for the developer
        setInterval(() => {}, 1000); 

    } catch (error) {
        console.error("Failed to boot environment:", error);
        anvilProcess.kill();
        process.exit(1);
    }
}

bootEnvironment();