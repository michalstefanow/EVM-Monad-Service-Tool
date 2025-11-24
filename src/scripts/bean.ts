import { ethers } from 'ethers';
import chalk from 'chalk';
import { RPC_URLS, EXPLORER_URL, BEAN_ROUTER_ADDRESS, BEAN_WMON_ADDRESS, BEAN_TOKENS } from '../utils/constants';
import { printBorder, loadPrivateKeys, getRandomAmount, getRandomDelay, sleep, formatAddress } from '../utils/helpers';
import { printStep } from '../utils/logger';

const ERC20_ABI = [
  { constant: false, inputs: [{ name: "spender", type: "address" }, { name: "amount", type: "uint256" }], name: "approve", outputs: [{ name: "", type: "bool" }], type: "function" },
  { constant: true, inputs: [{ name: "account", type: "address" }], name: "balanceOf", outputs: [{ name: "", type: "uint256" }], type: "function" },
  { constant: true, inputs: [], name: "symbol", outputs: [{ name: "", type: "string" }], type: "function" }
];

const ROUTER_ABI = [
  {
    inputs: [
      { internalType: "uint256", name: "amountOutMin", type: "uint256" },
      { internalType: "address[]", name: "path", type: "address[]" },
      { internalType: "address", name: "to", type: "address" },
      { internalType: "uint256", name: "deadline", type: "uint256" }
    ],
    name: "swapExactETHForTokens",
    outputs: [{ internalType: "uint256[]", name: "amounts", type: "uint256[]" }],
    stateMutability: "payable",
    type: "function"
  },
  {
    inputs: [
      { internalType: "uint256", name: "amountIn", type: "uint256" },
      { internalType: "uint256", name: "amountOutMin", type: "uint256" },
      { internalType: "address[]", name: "path", type: "address[]" },
      { internalType: "address", name: "to", type: "address" },
      { internalType: "uint256", name: "deadline", type: "uint256" }
    ],
    name: "swapExactTokensForETH",
    outputs: [{ internalType: "uint256[]", name: "amounts", type: "uint256[]" }],
    stateMutability: "nonpayable",
    type: "function"
  }
];

function connectToRpc(): ethers.JsonRpcProvider {
  for (const url of RPC_URLS) {
    try {
      const provider = new ethers.JsonRpcProvider(url);
      // Test connection
      provider.getBlockNumber().then(() => {
        console.log(chalk.blue(`🪫 Connected to RPC: ${url}`));
      }).catch(() => {});
      return provider;
    } catch {
      continue;
    }
  }
  throw new Error(chalk.red('❌ Could not connect to any RPC'));
}

async function approveToken(
  provider: ethers.Provider,
  wallet: ethers.Wallet,
  tokenAddress: string,
  amount: bigint,
  maxRetries: number = 3
): Promise<bigint> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, wallet);
      const symbol = await tokenContract.symbol();
      
      printStep('approve', `Checking approval for ${symbol}`);
      
      const tx = await tokenContract.approve(BEAN_ROUTER_ADDRESS, amount, { gasLimit: 100000 });
      await tx.wait();
      
      printStep('approve', `${chalk.green('✔')} ${symbol} approved`);
      return amount;
    } catch (error: any) {
      if (error.message.includes('429') && attempt < maxRetries - 1) {
        const delay = Math.pow(2, attempt);
        printStep('approve', `${chalk.yellow('Rate limited, retrying in')} ${delay} seconds...`);
        await sleep(delay * 1000);
      } else {
        printStep('approve', `${chalk.red('✘')} Failed: ${error.message}`);
        throw error;
      }
    }
  }
  throw new Error('Approval failed after retries');
}

async function swapTokenToMon(
  provider: ethers.Provider,
  wallet: ethers.Wallet,
  tokenSymbol: string,
  amount: number
): Promise<boolean> {
  const token = BEAN_TOKENS[tokenSymbol as keyof typeof BEAN_TOKENS];
  try {
    const walletShort = formatAddress(wallet.address);
    printBorder(`Swap ${amount} ${tokenSymbol} to MON | ${walletShort}`, chalk.magenta);
    
    const amountInDecimals = token.decimals === 18 
      ? ethers.parseEther(amount.toString())
      : BigInt(Math.floor(amount * Math.pow(10, token.decimals)));
    
    await approveToken(provider, wallet, token.address, amountInDecimals);
    
    const router = new ethers.Contract(BEAN_ROUTER_ADDRESS, ROUTER_ABI, wallet);
    const deadline = Math.floor(Date.now() / 1000) + 600;
    
    const tx = await router.swapExactTokensForETH(
      amountInDecimals,
      0,
      [token.address, BEAN_WMON_ADDRESS],
      wallet.address,
      deadline,
      { gasLimit: 300000 }
    );

    printStep('swap', 'Sending swap transaction...');
    printStep('swap', `Tx Hash: ${chalk.yellow(EXPLORER_URL + tx.hash)}`);
    await sleep(2000);
    const receipt = await tx.wait();
    
    if (receipt && receipt.status === 1) {
      printStep('swap', `${chalk.green('✔')} Swap successful!`);
      return true;
    } else {
      throw new Error(`Transaction failed: Status ${receipt?.status}`);
    }
  } catch (error: any) {
    printStep('swap', `${chalk.red('✘')} Failed: ${error.message}`);
    return false;
  }
}

async function swapMonToToken(
  provider: ethers.Provider,
  wallet: ethers.Wallet,
  tokenSymbol: string,
  amount: number
): Promise<boolean> {
  const token = BEAN_TOKENS[tokenSymbol as keyof typeof BEAN_TOKENS];
  try {
    const walletShort = formatAddress(wallet.address);
    printBorder(`Swap ${amount} MON to ${tokenSymbol} | ${walletShort}`, chalk.magenta);
    
    const router = new ethers.Contract(BEAN_ROUTER_ADDRESS, ROUTER_ABI, wallet);
    const deadline = Math.floor(Date.now() / 1000) + 600;
    
    const tx = await router.swapExactETHForTokens(
      0,
      [BEAN_WMON_ADDRESS, token.address],
      wallet.address,
      deadline,
      { value: ethers.parseEther(amount.toString()), gasLimit: 300000 }
    );

    printStep('swap', 'Sending swap transaction...');
    printStep('swap', `Tx Hash: ${chalk.yellow(EXPLORER_URL + tx.hash)}`);
    await sleep(2000);
    const receipt = await tx.wait();
    
    if (receipt && receipt.status === 1) {
      printStep('swap', `${chalk.green('✔')} Swap successful!`);
      return true;
    } else {
      throw new Error(`Transaction failed: Status ${receipt?.status}`);
    }
  } catch (error: any) {
    printStep('swap', `${chalk.red('✘')} Failed: ${error.message}`);
    return false;
  }
}

async function checkBalance(provider: ethers.Provider, wallet: ethers.Wallet): Promise<void> {
  const walletShort = formatAddress(wallet.address);
  printBorder(`💰 Balance | ${walletShort}`, chalk.cyan);
  
  try {
    const monBalance = await provider.getBalance(wallet.address);
    printStep('swap', `MON: ${chalk.cyan(ethers.formatEther(monBalance))}`);
  } catch (error: any) {
    printStep('swap', `MON: ${chalk.red('Error reading balance -')} ${error.message}`);
  }
  
  for (const [symbol, token] of Object.entries(BEAN_TOKENS)) {
    try {
      const tokenContract = new ethers.Contract(token.address, ERC20_ABI, provider);
      const balance = await tokenContract.balanceOf(wallet.address);
      printStep('swap', `${symbol}: ${chalk.cyan((Number(balance) / Math.pow(10, token.decimals)).toString())}`);
    } catch (error: any) {
      printStep('swap', `${symbol}: ${chalk.red('Error reading balance -')} ${error.message}`);
    }
    await sleep(1000);
  }
}

async function performRandomSwap(provider: ethers.Provider, wallet: ethers.Wallet): Promise<boolean> {
  const walletShort = formatAddress(wallet.address);
  const isMonToToken = Math.random() < 0.5;
  const tokenSymbols = Object.keys(BEAN_TOKENS);
  const tokenSymbol = tokenSymbols[Math.floor(Math.random() * tokenSymbols.length)];
  const amount = getRandomAmount();

  if (isMonToToken) {
    printBorder(`🎲 Random Swap: ${amount} MON → ${tokenSymbol} | ${walletShort}`, chalk.yellow);
    return await swapMonToToken(provider, wallet, tokenSymbol, amount);
  } else {
    printBorder(`🎲 Random Swap: ${amount} ${tokenSymbol} → MON | ${walletShort}`, chalk.yellow);
    return await swapTokenToMon(provider, wallet, tokenSymbol, amount);
  }
}

async function runSwapCycle(cycles: number, privateKeys: string[]): Promise<void> {
  const provider = connectToRpc();
  
  for (let accountIdx = 0; accountIdx < privateKeys.length; accountIdx++) {
    const wallet = new ethers.Wallet(privateKeys[accountIdx], provider);
    const walletShort = formatAddress(wallet.address);
    printBorder(`🏦 ACCOUNT ${accountIdx + 1}/${privateKeys.length} | ${walletShort}`, chalk.blue);
    await checkBalance(provider, wallet);

    for (let i = 0; i < cycles; i++) {
      printBorder(`🔄 BEAN SWAP CYCLE ${i + 1}/${cycles} | ${walletShort}`, chalk.cyan);
      const success = await performRandomSwap(provider, wallet);
      if (success) {
        await checkBalance(provider, wallet);
      }
      
      if (i < cycles - 1) {
        const delay = getRandomDelay();
        console.log(chalk.yellow(`\n⏳ Waiting ${(delay / 60).toFixed(1)} minutes before next cycle...`));
        await sleep(delay * 1000);
      }
    }

    if (accountIdx < privateKeys.length - 1) {
      const delay = getRandomDelay();
      console.log(chalk.yellow(`\n⏳ Waiting ${(delay / 60).toFixed(1)} minutes before next account...`));
      await sleep(delay * 1000);
    }
  }

  console.log(chalk.green('═'.repeat(60)));
  console.log(chalk.green(`│ ALL DONE: ${cycles} CYCLES FOR ${privateKeys.length} ACCOUNTS${' '.repeat(32 - cycles.toString().length - privateKeys.length.toString().length)}│`));
  console.log(chalk.green('═'.repeat(60)));
}

export async function run(): Promise<void> {
  console.log(chalk.green('═'.repeat(60)));
  console.log(chalk.green(`│ ${'BEAN SWAP - MONAD TESTNET'.padStart(38).padEnd(56)} │`));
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

  let cycles = 5;
  while (true) {
    try {
      printBorder("🔢 NUMBER OF CYCLES", chalk.yellow);
      const cyclesInput = await question(`${chalk.green('➤')} Enter number (default 5): `);
      cycles = cyclesInput.trim() ? parseInt(cyclesInput) : 5;
      if (cycles > 0) {
        rl.close();
        break;
      }
      throw new Error();
    } catch {
      console.log(chalk.red('❌ Please enter a valid number!'));
    }
  }

  console.log(chalk.yellow(`🚀 Running ${cycles} Bean swaps with random 1-3 minute delay for ${privateKeys.length} accounts...`));
  await runSwapCycle(cycles, privateKeys);
}

