import { ethers } from 'ethers';
import chalk from 'chalk';
import { RPC_URL, EXPLORER_URL, WMON_CONTRACT, ROUTER_ADDRESS, USDT_ADDRESS, POOL_FEE, CHAIN_ID } from '../utils/constants';
import { printBorder, loadPrivateKeys, getRandomDelay, sleep, formatAddress } from '../utils/helpers';
import { printStep } from '../utils/logger';
import { AbiCoder } from 'ethers';

const WMON_ABI = [
  { constant: false, inputs: [], name: "deposit", outputs: [], payable: true, stateMutability: "payable", type: "function" },
  { constant: false, inputs: [{ name: "amount", type: "uint256" }], name: "withdraw", outputs: [], payable: false, stateMutability: "nonpayable", type: "function" },
  { constant: false, inputs: [{ name: "spender", type: "address" }, { name: "value", type: "uint256" }], name: "approve", outputs: [{ name: "", type: "bool" }], payable: false, stateMutability: "nonpayable", type: "function" },
  { constant: true, inputs: [{ name: "account", type: "address" }], name: "balanceOf", outputs: [{ name: "", type: "uint256" }], payable: false, stateMutability: "view", type: "function" }
];

const ROUTER_ABI = [
  { constant: false, inputs: [{ name: "data", type: "bytes[]" }], name: "multicall", outputs: [], payable: true, stateMutability: "payable", type: "function" }
];

async function getMonAmountFromUser(): Promise<bigint> {
  const rl = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const question = (query: string): Promise<string> => {
    return new Promise((resolve) => {
      rl.question(query, resolve);
    });
  };

  while (true) {
    try {
      printBorder("Enter MON amount (0.01 - 999): ", chalk.yellow);
      const amountInput = await question(`${chalk.green('➤')} `);
      const amount = parseFloat(amountInput);
      if (amount >= 0.01 && amount <= 999) {
        rl.close();
        return ethers.parseEther(amount.toString());
      }
      console.log(chalk.red('❌ Amount must be 0.01-999 / Enter a valid number!'));
    } catch {
      console.log(chalk.red('❌ Amount must be 0.01-999 / Enter a valid number!'));
    }
  }
}

async function wrapMon(provider: ethers.Provider, wallet: ethers.Wallet, amount: bigint): Promise<void> {
  try {
    const walletShort = formatAddress(wallet.address);
    const startMsg = `Wrap ${ethers.formatEther(amount)} MON → WMON | ${walletShort}`;
    printBorder(startMsg);

    const wmonContract = new ethers.Contract(WMON_CONTRACT, WMON_ABI, wallet);
    
    printStep('wrap', 'Sending transaction...');
    const tx = await wmonContract.deposit({ value: amount, gasLimit: 500000 });
    
    printStep('wrap', `Tx: ${chalk.yellow(EXPLORER_URL + tx.hash)}`);
    const receipt = await tx.wait();
    
    if (receipt && receipt.status === 1) {
      printStep('wrap', chalk.green('Wrap successful!'));
    } else {
      throw new Error('Transaction failed');
    }
  } catch (error: any) {
    printStep('wrap', `${chalk.red('Failed:')} ${error.message}`);
    throw error;
  }
}

async function unwrapMon(provider: ethers.Provider, wallet: ethers.Wallet, amount: bigint): Promise<void> {
  try {
    const walletShort = formatAddress(wallet.address);
    const startMsg = `Unwrap ${ethers.formatEther(amount)} WMON → MON | ${walletShort}`;
    printBorder(startMsg);

    const wmonContract = new ethers.Contract(WMON_CONTRACT, WMON_ABI, wallet);
    
    printStep('unwrap', 'Sending transaction...');
    const tx = await wmonContract.withdraw(amount, { gasLimit: 500000 });
    
    printStep('unwrap', `Tx: ${chalk.yellow(EXPLORER_URL + tx.hash)}`);
    const receipt = await tx.wait();
    
    if (receipt && receipt.status === 1) {
      printStep('unwrap', chalk.green('Unwrap successful!'));
    } else {
      throw new Error('Transaction failed');
    }
  } catch (error: any) {
    printStep('unwrap', `${chalk.red('Failed:')} ${error.message}`);
    throw error;
  }
}

async function swapMonToUsdt(provider: ethers.Provider, wallet: ethers.Wallet, amount: bigint): Promise<void> {
  try {
    const walletShort = formatAddress(wallet.address);
    const startMsg = `Swap ${ethers.formatEther(amount)} MON → USDT | ${walletShort}`;
    printBorder(startMsg);

    const wmonContract = new ethers.Contract(WMON_CONTRACT, WMON_ABI, provider);
    
    // Check WMON balance
    const wmonBalance = await wmonContract.balanceOf(wallet.address);
    if (wmonBalance < amount) {
      printStep('swap', `${chalk.red('Insufficient WMON balance:')} ${ethers.formatEther(wmonBalance)} < ${ethers.formatEther(amount)}`);
      return;
    }

    // Approve WMON for the router
    const wmonContractWithSigner = new ethers.Contract(WMON_CONTRACT, WMON_ABI, wallet);
    const approveTx = await wmonContractWithSigner.approve(ROUTER_ADDRESS, amount, { gasLimit: 100000 });
    printStep('swap', `Approval Tx: ${chalk.yellow(EXPLORER_URL + approveTx.hash)}`);
    await approveTx.wait();

    // Packed path: WMON → Fee → USDT
    const path = ethers.concat([
      ethers.getBytes(WMON_CONTRACT),
      ethers.zeroPadValue(ethers.toBeHex(POOL_FEE), 3),
      ethers.getBytes(USDT_ADDRESS)
    ]);
    
    const deadline = Math.floor(Date.now() / 1000) + 600;
    const abiCoder = AbiCoder.defaultAbiCoder();
    
    // Swap data for swapExactTokensForTokens
    const swapData = abiCoder.encode(
      ['uint256', 'uint256', 'bytes', 'address', 'uint256'],
      [amount, 0, path, wallet.address, deadline]
    );
    
    const finalData = ethers.concat(['0x38ed1739', swapData]);

    printStep('swap', `Encoded data: ${finalData.substring(0, 100)}...`);

    const tx = {
      to: ROUTER_ADDRESS,
      data: finalData,
      value: 0,
      gasLimit: 500000,
    };

    printStep('swap', 'Sending swap transaction...');
    const txResponse = await wallet.sendTransaction(tx);
    
    printStep('swap', `Tx: ${chalk.yellow(EXPLORER_URL + txResponse.hash)}`);
    const receipt = await txResponse.wait();
    
    if (receipt && receipt.status === 1) {
      printStep('swap', chalk.green('Swap successful!'));
    } else {
      throw new Error('Swap failed on-chain');
    }
  } catch (error: any) {
    printStep('swap', `${chalk.red('Failed:')} ${error.message}`);
    throw error;
  }
}

async function runSwapCycle(cycles: number, privateKeys: string[]): Promise<void> {
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  
  for (let cycle = 1; cycle <= cycles; cycle++) {
    for (const pk of privateKeys) {
      const wallet = new ethers.Wallet(pk, provider);
      const walletShort = formatAddress(wallet.address);
      const msg = `CYCLE ${cycle}/${cycles} | Account: ${walletShort}`;
      console.log(chalk.cyan('═'.repeat(60)));
      console.log(chalk.cyan(`│ ${msg.padStart(38).padEnd(56)} │`));
      console.log(chalk.cyan('═'.repeat(60)));

      const amount = await getMonAmountFromUser();
      await wrapMon(provider, wallet, amount);
      await swapMonToUsdt(provider, wallet, amount);

      if (cycle < cycles || pk !== privateKeys[privateKeys.length - 1]) {
        const delay = getRandomDelay();
        console.log(chalk.yellow(`\n⏳ Waiting ${delay} seconds...`));
        await sleep(delay * 1000);
      }
    }
  }
}

export async function run(): Promise<void> {
  console.log(chalk.green('═'.repeat(60)));
  console.log(chalk.green(`│ ${'RUBIC SWAP - MONAD TESTNET'.padStart(38).padEnd(56)} │`));
  console.log(chalk.green('═'.repeat(60)));

  const privateKeys = loadPrivateKeys();
  if (privateKeys.length === 0) {
    return;
  }

  console.log(chalk.cyan(`👥 Accounts: ${privateKeys.length}`));

  const rl = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const question = (query: string): Promise<string> => {
    return new Promise((resolve) => {
      rl.question(query, resolve);
    });
  };

  let cycles = 1;
  while (true) {
    try {
      printBorder("NUMBER OF CYCLES", chalk.yellow);
      const cyclesInput = await question(`${chalk.green('➤')} Enter number (default 1): `);
      cycles = cyclesInput.trim() ? parseInt(cyclesInput) : 1;
      if (cycles > 0) {
        rl.close();
        break;
      }
      throw new Error();
    } catch {
      console.log(chalk.red('❌ Number must be > 0'));
    }
  }

  console.log(chalk.yellow(`🚀 Running ${cycles} swap cycles...`));
  await runSwapCycle(cycles, privateKeys);

  console.log(chalk.green('═'.repeat(60)));
  console.log(chalk.green(`│ ${'ALL DONE'.padStart(38).padEnd(56)} │`));
  console.log(chalk.green('═'.repeat(60)));
}

