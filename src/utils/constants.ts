export const RPC_URL = "https://testnet-rpc.monad.xyz/";
export const EXPLORER_URL = "https://testnet.monadexplorer.com/tx/";
export const CHAIN_ID = 10143;
export const BORDER_WIDTH = 80;

// Contract addresses
export const WMON_CONTRACT = "0x760AfE86e5de5fa0Ee542fc7B7B713e1c5425701";
export const ROUTER_ADDRESS = "0xF6FFe4f3FdC8BBb7F70FFD48e61f17D1e343dDfD";
export const POOL_ADDRESS = "0x8552706D9A27013f20eA0f9DF8e20B61E283d2D3";
export const USDT_ADDRESS = "0x6a7436775c0d0B70cfF4c5365404ec37c9d9aF4b";
export const POOL_FEE = 2000; // 0.2% fee

// Apriori contract
export const APRIORI_CONTRACT = "0xb2f82D0f38dc453D596Ad40A37799446Cc89274A";
export const APRIORI_API_URL = "https://liquid-staking-backend-prod-b332fbe9ccfe.herokuapp.com/withdrawal_requests";

// Bean Swap
export const BEAN_ROUTER_ADDRESS = "0xCa810D095e90Daae6e867c19DF6D9A8C56db2c89";
export const BEAN_WMON_ADDRESS = "0x760AfE86e5de5fa0Ee542fc7B7B713e1c5425701";

export const BEAN_TOKENS = {
  USDC: {
    address: "0x62534E4bBD6D9ebAC0ac99aeaa0aa48E56372df0",
    symbol: "USDC",
    name: "USD Coin",
    minAmount: 0.01,
    maxAmount: 1,
    decimals: 6,
  },
  USDT: {
    address: "0x88b8e2161dedc77ef4ab7585569d2415a1c1055d",
    symbol: "USDT",
    name: "Tether USD",
    minAmount: 0.01,
    maxAmount: 1,
    decimals: 6,
  },
  BEAN: {
    address: "0x268E4E24E0051EC27b3D27A95977E71cE6875a05",
    symbol: "BEAN",
    name: "Bean Token",
    minAmount: 0.01,
    maxAmount: 1,
    decimals: 6,
  },
  JAI: {
    address: "0x70F893f65E3C1d7f82aad72f71615eb220b74D10",
    symbol: "JAI",
    name: "Jai Token",
    minAmount: 0.01,
    maxAmount: 1,
    decimals: 6,
  },
};

// RPC URLs for fallback
export const RPC_URLS = [
  "https://testnet-rpc.monorail.xyz",
  "https://testnet-rpc.monad.xyz",
  "https://monad-testnet.drpc.org"
];

