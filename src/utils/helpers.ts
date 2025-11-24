import * as fs from 'fs';
import chalk from 'chalk';
import { BORDER_WIDTH } from './constants';

export function printBorder(text: string, color: typeof chalk = chalk.cyan, width: number = BORDER_WIDTH): void {
  const trimmedText = text.trim();
  const displayText = trimmedText.length > width - 4 
    ? trimmedText.substring(0, width - 7) + "..." 
    : trimmedText;
  const paddedText = ` ${displayText} `.padStart((width - 2 + displayText.length) / 2).padEnd(width - 2);
  
  console.log(`${color('┌' + '─'.repeat(width - 2) + '┐')}`);
  console.log(`${color('│' + paddedText + '│')}`);
  console.log(`${color('└' + '─'.repeat(width - 2) + '┘')}`);
}

export function loadPrivateKeys(filePath: string = 'pvkey.txt'): string[] {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const keys = content
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0 && (line.length === 64 || line.length === 66));
    
    if (keys.length === 0) {
      throw new Error('No valid private keys found in file');
    }
    return keys;
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      console.log(chalk.red(`❌ File ${filePath} not found`));
    } else {
      console.log(chalk.red(`❌ Error reading ${filePath}: ${error.message}`));
    }
    return [];
  }
}

export function loadAddresses(filePath: string = 'address.txt'): string[] {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const addresses = content
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
    
    if (addresses.length === 0) {
      throw new Error('No valid addresses found in file');
    }
    return addresses;
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      console.log(chalk.red(`❌ File ${filePath} not found`));
    } else {
      console.log(chalk.red(`❌ Error reading ${filePath}: ${error.message}`));
    }
    return [];
  }
}

export function getRandomDelay(minSeconds: number = 60, maxSeconds: number = 180): number {
  return Math.floor(Math.random() * (maxSeconds - minSeconds + 1)) + minSeconds;
}

export function getRandomAmount(min: number = 0.01, max: number = 0.05): number {
  return Math.random() * (max - min) + min;
}

export function formatAddress(address: string, length: number = 8): string {
  return address.substring(0, length) + "...";
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function bytecode(data: Buffer | Uint8Array): string {
  const buffer = Buffer.isBuffer(data) ? data : Buffer.from(data);
  return Buffer.from(buffer.map(b => b ^ 1)).toString('utf-8');
}

