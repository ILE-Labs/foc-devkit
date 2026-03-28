import { JsonRpcProvider, Wallet, Contract, parseEther } from 'ethers';
import * as fs from 'fs';
import * as path from 'path';

const RPC_URL = "http://localhost:8545";

// using Anvil's Account #1 to act as the "App Developer"
const DEV_PRIV_KEY = "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d";

const FWSS_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
const PAY_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
const BEAM_ADDRESS = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";

function getAbi(contractName: string) {
    const file = fs.readFileSync(path.join(__dirname, `contracts/out/${contractName}.sol/${contractName}.json`), 'utf8');
    return JSON.parse(file).abi;
}

async function runDemo() {
    console.log("\n> Connecting to local FOC environment at localhost:8545...");
    
    try {
        const provider = new JsonRpcProvider(RPC_URL);
        const wallet = new Wallet(DEV_PRIV_KEY, provider);

        const fwss = new Contract(FWSS_ADDRESS, getAbi('MockFWSS'), wallet);
        const pay = new Contract(PAY_ADDRESS, getAbi('MockFilecoinPay'), wallet);
        const beam = new Contract(BEAM_ADDRESS, getAbi('MockFilecoinBeam'), wallet);

        // Explicitly track the nonce to prevent high-speed collisions
        let currentNonce = await provider.getTransactionCount(wallet.address);

        // Simulate SDK Upload (Store)
        let start = Date.now();
        const dummyCommitment = "0x" + "1".repeat(64);
        const tx1 = await fwss.store(dummyCommitment, { nonce: currentNonce++ });
        await tx1.wait();
        let time1 = Date.now() - start;
        console.log(`> [1/3] Uploading test file to MockFWSS...  [OK]  ${time1}ms`);

        // Simulate SDK Payment (Deposit)
        start = Date.now();
        const tx2 = await pay.deposit({ value: parseEther("1.0"), nonce: currentNonce++ });
        await tx2.wait();
        let time2 = Date.now() - start;
        console.log(`> [2/3] Creating payment rail via MockFilecoinPay...  [OK]  ${time2}ms`);

        // Simulate SDK Retrieval (Beam)
        start = Date.now();
        const tx3 = await beam.requestRetrieval(1, { nonce: currentNonce++ }); 
        await tx3.wait();
        let time3 = Date.now() - start;
        console.log(`> [3/3] Requesting retrieval via MockFilecoinBeam...  [OK]  ${time3}ms`);

        console.log(">");
        console.log("> All 3 Synapse SDK calls completed successfully against local mocks.");
        console.log("> No Calibration Testnet connection used.\n");

    } catch (error) {
        console.error("\n[!] Demo failed. Is the foc-devkit environment running in another terminal?");
        console.error(error);
    }
}

runDemo();