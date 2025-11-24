import chalk from 'chalk';

export function printStep(step: string, message: string): void {
  const stepMessages: Record<string, string> = {
    'wrap': 'Wrap MON',
    'unwrap': 'Unwrap WMON',
    'swap': 'Swap',
    'stake': 'Stake MON',
    'unstake': 'Request Unstake',
    'claim': 'Claim MON',
    'approve': 'Approve Token',
    'send': 'Send Transaction',
    'deploy': 'Deploying',
    'compile': 'Compiling',
  };
  
  const stepText = stepMessages[step] || step;
  console.log(`${chalk.yellow('➤')} ${chalk.cyan(stepText.padEnd(15))} | ${message}`);
}

