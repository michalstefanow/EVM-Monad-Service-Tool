import { ethers } from 'ethers';
import chalk from 'chalk';
import { RPC_URL, EXPLORER_URL, CHAIN_ID } from '../utils/constants';
import { printBorder, loadPrivateKeys, loadAddresses, sleep, formatAddress } from '../utils/helpers';
import { printStep } from '../utils/logger';

function getRandomAddress(): string {
  const randomHex = '0x' + Array.from({ length: 40 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
  return ethers.getAddress(randomHex);
}

async function sendTransaction(
  provider: ethers.Provider,
  wallet: ethers.Wallet,
  toAddress: string,
  amount: string
): Promise<boolean> {
  try {
    printStep('send', 'Sending transaction...');
    
    const tx = await wallet.sendTransaction({
      to: toAddress,
      value: ethers.parseEther(amount),
      gasLimit: 21000,
    });

    const txLink = `${EXPLORER_URL}${tx.hash}`;
    printStep('send', `Tx Hash: ${chalk.yellow(txLink)}`);
    
    await sleep(2000);
    const receipt = await tx.wait();
    
    if (receipt && receipt.status === 1) {
      printStep('send', `${chalk.green('✔')} Transaction successful! Tx: ${txLink}`);
      console.log(chalk.yellow(`Sender: ${wallet.address}`));
      console.log(chalk.yellow(`Receiver: ${toAddress}`));
      console.log(chalk.yellow(`Amount: ${amount} MONAD`));
      console.log(chalk.yellow(`Gas: ${receipt.gasUsed.toString()}`));
      console.log(chalk.yellow(`Block: ${receipt.blockNumber}`));
      const balance = await provider.getBalance(wallet.address);
      console.log(chalk.yellow(`Balance: ${ethers.formatEther(balance)} MONAD`));
      return true;
    } else {
      printStep('send', `${chalk.red('✘')} Transaction failed! Tx: ${txLink}`);
      return false;
    }
  } catch (error: any) {
    printStep('send', `${chalk.red('✘')} Failed: ${error.message}`);
    return false;
  }
}

async function sendToRandomAddresses(
  amount: string,
  txCount: number,
  privateKeys: string[]
): Promise<number> {
  printBorder(`Starting ${txCount} random transactions`, chalk.cyan);
  
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  let count = 0;
  
  for (let i = 0; i < txCount; i++) {
    for (const privateKey of privateKeys) {
      const wallet = new ethers.Wallet(privateKey, provider);
      const toAddress = getRandomAddress();
      
      if (await sendTransaction(provider, wallet, toAddress, amount)) {
        count++;
      }
      await sleep(Math.floor(Math.random() * 2000) + 1000); // 1-3 seconds
    }
  }
  
  console.log(chalk.yellow(`Total successful transactions: ${count}`));
  return count;
}

async function sendToFileAddresses(
  amount: string,
  addresses: string[],
  privateKeys: string[]
): Promise<number> {
  printBorder(`Starting transactions to ${addresses.length} addresses from file`, chalk.cyan);
  
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  let count = 0;
  
  for (const privateKey of privateKeys) {
    const wallet = new ethers.Wallet(privateKey, provider);
    for (const toAddress of addresses) {
      if (await sendTransaction(provider, wallet, toAddress, amount)) {
        count++;
      }
      await sleep(Math.floor(Math.random() * 2000) + 1000); // 1-3 seconds
    }
  }
  
  console.log(chalk.yellow(`Total successful transactions: ${count}`));
  return count;
}

export async function run(): Promise<void> {
  console.log(chalk.green('═'.repeat(60)));
  console.log(chalk.green(`│ ${'SEND TX - MONAD TESTNET'.padStart(38).padEnd(56)} │`));
  console.log(chalk.green('═'.repeat(60)));

  const privateKeys = loadPrivateKeys('pvkey.txt');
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

  let txCount = 5;
  while (true) {
    try {
      printBorder("🔢 NUMBER OF TRANSACTIONS", chalk.yellow);
      const txCountInput = await question(`${chalk.green('➤')} Enter number (default 5): `);
      txCount = txCountInput.trim() ? parseInt(txCountInput) : 5;
      if (txCount > 0) break;
      throw new Error();
    } catch {
      console.log(chalk.red('❌ Please enter a valid number!'));
    }
  }

  let amount = '0.000001';
  while (true) {
    try {
      printBorder("💰 AMOUNT OF MONAD", chalk.yellow);
      const amountInput = await question(`${chalk.green('➤')} Enter amount (default 0.000001, max 999): `);
      amount = amountInput.trim() ? amountInput : '0.000001';
      const amountNum = parseFloat(amount);
      if (amountNum > 0 && amountNum <= 999) break;
      throw new Error();
    } catch {
      console.log(chalk.red('❌ Amount must be greater than 0 and not exceed 999!'));
    }
  }

  while (true) {
    printBorder("🔧 TRANSACTION TYPE", chalk.yellow);
    console.log(chalk.cyan('1. Send to random address'));
    console.log(chalk.cyan('2. Send to addresses from file (address.txt)'));
    const choice = await question(`${chalk.green('➤')} Enter choice (1/2): `);

    if (choice === '1') {
      await sendToRandomAddresses(amount, txCount, privateKeys);
      break;
    } else if (choice === '2') {
      const addresses = loadAddresses('address.txt');
      if (addresses.length > 0) {
        await sendToFileAddresses(amount, addresses, privateKeys);
      }
      break;
    } else {
      console.log(chalk.red('❌ Invalid choice!'));
    }
  }

  rl.close();

  console.log(chalk.green('═'.repeat(60)));
  console.log(chalk.green(`│ ALL DONE: ${txCount} TRANSACTIONS FOR ${privateKeys.length} ACCOUNTS${' '.repeat(32 - txCount.toString().length - privateKeys.length.toString().length)}│`));
  console.log(chalk.green('═'.repeat(60)));
}

