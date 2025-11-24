import * as readline from 'readline';
import * as os from 'os';
import chalk from 'chalk';
import inquirer from 'inquirer';
import { printBorder, loadPrivateKeys } from './utils/helpers';
import { BORDER_WIDTH } from './utils/constants';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function clearScreen(): void {
  console.clear();
}

function banner(): void {
  console.log(chalk.green('═'.repeat(BORDER_WIDTH)));
  printBorder("MONAD TESTNET", chalk.green);
  console.log(chalk.green('═'.repeat(BORDER_WIDTH)));
}

interface ScriptOption {
  name: string;
  value: string;
}

function getAvailableScripts(): ScriptOption[] {
  return [
    { name: "1. Rubic Swap", value: "rubic" },
    { name: "2. Magma Staking", value: "magma" },
    { name: "3. Izumi Swap", value: "izumi" },
    { name: "4. aPriori Staking", value: "apriori" },
    { name: "5. Kintsu Staking", value: "kintsu" },
    { name: "6. Bean Swap", value: "bean" },
    { name: "7. Monorail Swap", value: "mono" },
    { name: "8. Bebop Swap", value: "bebop" },
    { name: "9. Ambient Finance Swap", value: "ambient" },
    { name: "10. Uniswap Swap", value: "uniswap" },
    { name: "11. Deploy Contract", value: "deploy" },
    { name: "12. Send Random TX or File (address.txt)", value: "sendtx" },
    { name: "13. Bima Deposit bmBTC", value: "bima" },
    { name: "14. Mint NFT Lil Chogstars", value: "lilchogstars" },
    { name: "17. Exit", value: "exit" }
  ];
}

async function runScript(scriptValue: string): Promise<void> {
  try {
    const scriptModule = await import(`./scripts/${scriptValue}`);
    if (scriptModule.run) {
      await scriptModule.run();
    } else {
      throw new Error(`Script ${scriptValue} does not export a run function`);
    }
  } catch (error: any) {
    if (error.code === 'MODULE_NOT_FOUND') {
      console.log(chalk.red('═'.repeat(BORDER_WIDTH)));
      printBorder(`Script not found: ${scriptValue}`, chalk.red);
      await waitForEnter();
    } else {
      console.log(chalk.red('═'.repeat(BORDER_WIDTH)));
      printBorder(`Error: ${error.message}`, chalk.red);
      await waitForEnter();
    }
  }
}

function waitForEnter(): Promise<void> {
  return new Promise((resolve) => {
    rl.question(chalk.yellow('⏎ Press Enter to continue...'), () => {
      resolve();
    });
  });
}

async function main(): Promise<void> {
  clearScreen();
  banner();

  while (true) {
    clearScreen();
    banner();
    // getQuote(); // Uncomment if needed
    printBorder("MAIN MENU", chalk.yellow);

    const availableScripts = getAvailableScripts();
    const questions = [
      {
        type: 'list',
        name: 'script',
        message: `${chalk.cyan('Select script to run')}`,
        choices: availableScripts.map(s => s.name),
        loop: true
      }
    ];

    const answers = await inquirer.prompt(questions);
    const selectedScriptName = answers.script;
    const selectedScript = availableScripts.find(s => s.name === selectedScriptName);

    if (!selectedScript) {
      continue;
    }

    if (selectedScript.value === "exit") {
      console.log(chalk.green('═'.repeat(BORDER_WIDTH)));
      printBorder("EXITING", chalk.green);
      console.log(chalk.yellow('👋 ' + 'Goodbye!'.padStart(38)));
      console.log(chalk.green('═'.repeat(BORDER_WIDTH)));
      rl.close();
      process.exit(0);
    }

    try {
      console.log(chalk.cyan('═'.repeat(BORDER_WIDTH)));
      printBorder(`RUNNING: ${selectedScriptName}`, chalk.cyan);
      await runScript(selectedScript.value);
      console.log(chalk.green('═'.repeat(BORDER_WIDTH)));
      printBorder(`Completed ${selectedScriptName}`, chalk.green);
      await waitForEnter();
    } catch (error: any) {
      console.log(chalk.red('═'.repeat(BORDER_WIDTH)));
      printBorder(`Error: ${error.message}`, chalk.red);
      await waitForEnter();
    }
  }
}

if (require.main === module) {
  main().catch(console.error);
}

