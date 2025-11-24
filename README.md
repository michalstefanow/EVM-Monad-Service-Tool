# Monad Testnet Bot (TypeScript)

A TypeScript-based automation bot for interacting with various DeFi protocols on the Monad Testnet. This project provides a collection of scripts for staking, swapping, deploying contracts, and sending transactions, all accessible through an intuitive CLI interface.

## 🚀 Features

- **Multiple DeFi Protocols**: Support for Rubic, Magma, Izumi, aPriori, Kintsu, Bean, Monorail, Bebop, Ambient Finance, and Uniswap
- **Multi-Account Support**: Process multiple private keys from a single file
- **Interactive CLI**: User-friendly menu system for easy navigation
- **Transaction Tracking**: Detailed logs with transaction hashes and explorer links
- **Error Handling**: Robust error handling with retry mechanisms
- **TypeScript**: Fully typed codebase for better maintainability

## 📋 Prerequisites

- **Node.js**: Version 18.0.0 or higher
- **npm** or **yarn**: Package manager
- **Private Keys**: Your Monad testnet private keys (one per line in `pvkey.txt`)

## 🛠️ Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/michalstefanow/EVM-Monad-Service-Tool.git
   cd EVM-Monad-Service-Tool
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Build the project:**
   ```bash
   npm run build
   ```

4. **Prepare input files:**
   - Create `pvkey.txt` in the root directory and add your private keys (one per line):
     ```
     0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
     0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890
     ```
   - (Optional) Create `address.txt` for the sendtx script with recipient addresses (one per line)

## 🎯 Usage

### Running the Bot

**Development mode (with TypeScript compilation on-the-fly):**
```bash
npm run dev
```

**Production mode (after building):**
```bash
npm start
```

### Main Menu

Upon running, you'll see an interactive menu with the following options:

1. **Rubic Swap** - Swap MON to USDT via Rubic router
2. **Magma Staking** - Stake MON and unstake gMON on Magma
3. **Izumi Swap** - Wrap/unwrap MON to WMON via Izumi
4. **aPriori Staking** - Stake, unstake, and claim MON on aPriori
5. **Kintsu Staking** - Stake and unstake MON on Kintsu
6. **Bean Swap** - Swap between MON and tokens (USDC, USDT, BEAN, JAI)
7. **Monorail Swap** - Send transactions to Monorail contract
8. **Bebop Swap** - Wrap/unwrap MON to WMON via Bebop
9. **Ambient Finance Swap** - Swap tokens on Ambient DEX
10. **Uniswap Swap** - Swap between MON and tokens on Uniswap V2
11. **Deploy Contract** - Deploy smart contracts to Monad Testnet
12. **Send Random TX** - Send transactions to random addresses or from file
13. **Bima Deposit** - Deposit bmBTC on Bima
14. **Mint NFT Lil Chogstars** - Mint NFTs from Lil Chogstars collection
17. **Exit** - Exit the application

## 📚 Script Documentation

### 1. Rubic Swap (`rubic.ts`)

Automates swapping MON to USDT via the Rubic router.

**Features:**
- Wraps MON to WMON
- Swaps WMON to USDT
- Supports multiple private keys
- Configurable swap cycles
- Random delays between operations

**Usage:**
1. Select "1. Rubic Swap" from the main menu
2. Enter the number of cycles
3. Enter MON amount for each swap (0.01 - 999)

### 2. aPriori Staking (`apriori.ts`)

Automates staking, unstaking, and claiming MON on the aPriori Staking contract.

**Features:**
- Stake MON with random amounts (0.01-0.05 MON)
- Request unstake for staked tokens
- Claim unstaked tokens (checks API for claimable status)
- Configurable cycles with random delays (1-3 minutes)
- Detailed transaction logging

**Usage:**
1. Select "4. aPriori Staking" from the main menu
2. Enter the number of cycles
3. The script will automatically stake → unstake → claim for each cycle

### 3. Bean Swap (`bean.ts`)

Automates swapping between MON and various tokens on Bean Swap.

**Features:**
- Random swaps (MON → Token or Token → MON)
- Supports USDC, USDT, BEAN, JAI tokens
- Balance checking before and after swaps
- Configurable cycles with random delays (1-3 minutes)
- Retry mechanism for rate-limited requests

**Usage:**
1. Select "6. Bean Swap" from the main menu
2. Enter the number of cycles
3. The script performs random swaps automatically

### 4. Send Transactions (`sendtx.ts`)

Sends MON transactions to random addresses or addresses from a file.

**Features:**
- Two modes: random addresses or file-based addresses
- Configurable MON amount (default 0.000001, max 999)
- Random delays (1-3 seconds) between transactions
- Detailed transaction logs

**Usage:**
1. Select "12. Send Random TX or File (address.txt)" from the main menu
2. Enter the number of transactions
3. Enter the MON amount
4. Choose between random addresses or file-based addresses

## 🔧 Configuration

### Network Configuration

The bot connects to the Monad Testnet by default. Network settings can be modified in `src/utils/constants.ts`:

```typescript
export const RPC_URL = "https://testnet-rpc.monad.xyz/";
export const EXPLORER_URL = "https://testnet.monadexplorer.com/tx/";
export const CHAIN_ID = 10143;
```

### Contract Addresses

All contract addresses are defined in `src/utils/constants.ts`. You can modify these if needed.

## 📁 Project Structure

```
monad-testnet-bot/
├── src/
│   ├── main.ts                 # Main entry point with CLI menu
│   ├── scripts/                # Individual script modules
│   │   ├── apriori.ts         # aPriori staking script
│   │   ├── bean.ts            # Bean swap script
│   │   ├── rubic.ts           # Rubic swap script
│   │   ├── sendtx.ts          # Send transaction script
│   │   └── ...                # Other scripts
│   └── utils/                  # Utility functions
│       ├── constants.ts       # Network and contract constants
│       ├── helpers.ts         # Helper functions
│       └── logger.ts          # Logging utilities
├── dist/                       # Compiled JavaScript (after build)
├── package.json               # Dependencies and scripts
├── tsconfig.json              # TypeScript configuration
└── README.md                  # This file
```

## 🛡️ Security Notes

⚠️ **IMPORTANT SECURITY WARNINGS:**

1. **Never commit private keys**: The `pvkey.txt` file is in `.gitignore` for a reason. Never commit it to version control.

2. **Testnet only**: This bot is designed for Monad Testnet only. Do not use mainnet private keys.

3. **Use at your own risk**: While the code is open source, use it responsibly and understand what each script does before running it.

4. **Backup your keys**: Always keep backups of your private keys in a secure location.

## 🐛 Troubleshooting

### Common Issues

1. **"Cannot connect to RPC"**
   - Check your internet connection
   - Verify the RPC URL in `src/utils/constants.ts`
   - Try using a different RPC endpoint

2. **"No valid private keys found"**
   - Ensure `pvkey.txt` exists in the root directory
   - Check that private keys are formatted correctly (64 hex characters, optionally prefixed with `0x`)
   - Ensure there are no empty lines or invalid characters

3. **Transaction failures**
   - Verify you have sufficient MON balance for gas fees
   - Check that you have enough balance for the transaction amount
   - Ensure the contract addresses are correct for the testnet

4. **Module not found errors**
   - Run `npm install` to install dependencies
   - Run `npm run build` to compile TypeScript files
   - Ensure you're running from the project root directory

## 📝 Development

### Adding New Scripts

1. Create a new file in `src/scripts/` (e.g., `myscript.ts`)
2. Export a `run()` function:
   ```typescript
   export async function run(): Promise<void> {
     // Your script logic here
   }
   ```
3. Add the script to the menu in `src/main.ts`:
   ```typescript
   { name: "X. My Script", value: "myscript" }
   ```

### Building

```bash
npm run build
```

This compiles TypeScript files to JavaScript in the `dist/` directory.

### Development Mode

```bash
npm run dev
```

This runs the TypeScript files directly using `ts-node` without building.

## 📦 Dependencies

- **ethers**: Ethereum library for interacting with the blockchain
- **inquirer**: Interactive command-line prompts
- **chalk**: Terminal string styling
- **axios**: HTTP client for API requests
- **dotenv**: Environment variable management

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Original Python implementation by the community
- Monad Testnet for providing the test environment
- All DeFi protocols for their testnet deployments

## 📞 Support

For issues, questions, or contributions, please open an issue on the GitHub repository.

---

**Disclaimer**: This bot is for educational and testing purposes only. Use at your own risk. Always verify transactions and contract interactions before executing them.
