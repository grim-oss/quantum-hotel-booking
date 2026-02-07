// APPS-THREAD/customer-web/src/hooks/useBlockchain.ts
import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  BlockchainConnection, 
  NFTMetadata, 
  SmartContract, 
  Transaction, 
  WalletState,
  QuantumProof 
} from '../../../SHARED/types';
import { blockchainClient, BlockchainConnection as BCClient } from '../lib/blockchain/wallet';
import { quantumCrypto } from '../lib/quantum/quantum-crypto';
import { useWebSocket } from './useWebSocket';
import { useEventEmitter } from './useEventEmitter';
import { useLocalStorage } from './useLocalStorage';

export const useBlockchain = () => {
  const [walletState, setWalletState] = useState<WalletState>({
    address: null,
    chainId: null,
    isConnected: false,
    balance: '0',
    network: 'mainnet'
  });
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [nfts, setNFTs] = useState<NFTMetadata[]>([]);
  const [contracts, setContracts] = useState<SmartContract[]>([]);
  const [blockchainError, setBlockchainError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [gasPrice, setGasPrice] = useState<string>('0');
  const [blockNumber, setBlockNumber] = useState<number>(0);
  
  const blockchainRef = useRef<BCClient | null>(null);
  const transactionQueue = useRef<Transaction[]>([]);
  const nftCache = useRef<Map<string, NFTMetadata>>(new Map());
  
  // Blockchain WebSocket Connection
  const { connect: connectWS, send: sendWS, status: wsStatus } = useWebSocket({
    url: process.env.REACT_APP_BLOCKCHAIN_WS_URL || 'wss://blockchain-thread.eviabook.com/ws',
    protocols: ['blockchain-protocol-v2']
  });
  
  // Blockchain Event Emitter
  const { emit, on, off } = useEventEmitter();
  
  // Local storage for wallet persistence
  const [storedWallet, setStoredWallet, removeStoredWallet] = useLocalStorage('quantum_wallet', null);
  
  // Initialize Blockchain Thread
  useEffect(() => {
    const initializeBlockchain = async () => {
      if (isInitializing) return;
      
      setIsInitializing(true);
      try {
        console.log('⛓️ Initializing Blockchain Thread...');
        
        // Connect to Blockchain WebSocket
        await connectWS();
        
        // Initialize blockchain client
        blockchainRef.current = await blockchainClient.initialize({
          network: process.env.REACT_APP_BLOCKCHAIN_NETWORK || 'polygon',
          quantumSecurity: true,
          autoConnect: false
        });
        
        // Initialize quantum cryptography
        await quantumCrypto.initialize();
        
        // Register event handlers
        on('blockchain:connected', handleWalletConnected);
        on('blockchain:disconnected', handleWalletDisconnected);
        on('blockchain:transaction', handleTransaction);
        on('blockchain:nft', handleNFTUpdate);
        on('blockchain:contract', handleContractUpdate);
        on('blockchain:error', handleBlockchainError);
        on('blockchain:gasUpdate', handleGasUpdate);
        on('blockchain:block', handleNewBlock);
        
        // Load stored wallet if exists
        if (storedWallet) {
          await connectWallet(storedWallet);
        }
        
        // Start blockchain monitoring
        startBlockchainMonitoring();
        
        console.log('✅ Blockchain Thread Initialized');
      } catch (error) {
        console.error('❌ Blockchain initialization failed:', error);
        setBlockchainError('Failed to initialize blockchain');
      } finally {
        setIsInitializing(false);
      }
    };
    
    initializeBlockchain();
    
    // Cleanup
    return () => {
      if (blockchainRef.current) {
        blockchainRef.current.disconnect();
      }
      quantumCrypto.cleanup();
      off('blockchain:connected', handleWalletConnected);
      off('blockchain:disconnected', handleWalletDisconnected);
      off('blockchain:transaction', handleTransaction);
      off('blockchain:nft', handleNFTUpdate);
      off('blockchain:contract', handleContractUpdate);
      off('blockchain:error', handleBlockchainError);
      off('blockchain:gasUpdate', handleGasUpdate);
      off('blockchain:block', handleNewBlock);
    };
  }, []);
  
  // Blockchain Monitoring
  const startBlockchainMonitoring = useCallback(() => {
    const monitor = setInterval(async () => {
      if (!blockchainRef.current || !walletState.isConnected) return;
      
      try {
        // Update wallet balance
        const balance = await blockchainRef.current.getBalance(walletState.address!);
        setWalletState(prev => ({ ...prev, balance }));
        
        // Update gas price
        const gas = await blockchainRef.current.getGasPrice();
        setGasPrice(gas);
        
        // Process transaction queue
        processTransactionQueue();
        
        // Sync NFTs
        await syncNFTs();
        
        // Check pending transactions
        await checkPendingTransactions();
        
      } catch (error) {
        console.error('Blockchain monitoring error:', error);
      }
    }, 3000); // Update every 3 seconds
    
    return () => clearInterval(monitor);
  }, [walletState.isConnected, walletState.address]);
  
  // Handle Wallet Connected
  const handleWalletConnected = useCallback((wallet: WalletState) => {
    console.log('🔗 Wallet connected:', wallet.address);
    
    setWalletState(wallet);
    setStoredWallet(wallet);
    
    // Emit connected event
    emit('wallet:connected', wallet);
  }, []);
  
  // Handle Wallet Disconnected
  const handleWalletDisconnected = useCallback(() => {
    console.log('🔒 Wallet disconnected');
    
    setWalletState({
      address: null,
      chainId: null,
      isConnected: false,
      balance: '0',
      network: 'mainnet'
    });
    
    removeStoredWallet();
    
    // Emit disconnected event
    emit('wallet:disconnected');
  }, []);
  
  // Handle Transaction
  const handleTransaction = useCallback((transaction: Transaction) => {
    console.log('💸 Transaction:', transaction.hash);
    
    // Add to queue for processing
    transactionQueue.current.push(transaction);
    
    // Update state
    setTransactions(prev => [transaction, ...prev].slice(-50)); // Keep last 50
    
    // Emit transaction event
    emit('transaction:processed', transaction);
  }, []);
  
  // Handle NFT Update
  const handleNFTUpdate = useCallback((nft: NFTMetadata) => {
    console.log('🖼️ NFT update:', nft.id);
    
    // Update cache
    nftCache.current.set(nft.id, nft);
    
    // Update state
    setNFTs(prev => {
      const index = prev.findIndex(n => n.id === nft.id);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = nft;
        return updated;
      } else {
        return [nft, ...prev];
      }
    });
  }, []);
  
  // Handle Contract Update
  const handleContractUpdate = useCallback((contract: SmartContract) => {
    console.log('📄 Contract update:', contract.address);
    
    // Update state
    setContracts(prev => {
      const index = prev.findIndex(c => c.address === contract.address);
      if (index >= 0) {
        const updated = [...prev];
        updated[index] = contract;
        return updated;
      } else {
        return [...prev, contract];
      }
    });
  }, []);
  
  // Handle Blockchain Error
  const handleBlockchainError = useCallback((error: any) => {
    console.error('💥 Blockchain error:', error);
    setBlockchainError(error.message || 'Blockchain operation failed');
    
    // Attempt recovery
    setTimeout(() => {
      attemptBlockchainRecovery();
    }, 5000);
  }, []);
  
  // Handle Gas Update
  const handleGasUpdate = useCallback((gas: string) => {
    setGasPrice(gas);
  }, []);
  
  // Handle New Block
  const handleNewBlock = useCallback((block: any) => {
    console.log('📦 New block:', block.number);
    setBlockNumber(block.number);
    
    // Emit block event
    emit('block:new', block);
  }, []);
  
  // Process Transaction Queue
  const processTransactionQueue = useCallback(async () => {
    if (transactionQueue.current.length === 0) return;
    
    const batch = [...transactionQueue.current];
    transactionQueue.current = [];
    
    try {
      // Verify transactions with quantum proof
      if (blockchainRef.current) {
        const verified = await blockchainRef.current.verifyTransactions(batch);
        
        // Update transactions with verification status
        setTransactions(prev => 
          prev.map(tx => {
            const verifiedTx = verified.find(v => v.hash === tx.hash);
            return verifiedTx ? { ...tx, ...verifiedTx } : tx;
          })
        );
      }
      
      console.log(`📦 Processed ${batch.length} transactions`);
    } catch (error) {
      console.error('Failed to process transaction batch:', error);
      // Requeue failed batch
      transactionQueue.current = [...batch, ...transactionQueue.current];
    }
  }, []);
  
  // Sync NFTs
  const syncNFTs = useCallback(async () => {
    if (!blockchainRef.current || !walletState.address) return;
    
    try {
      const walletNFTs = await blockchainRef.current.getNFTs(walletState.address);
      
      // Update cache
      walletNFTs.forEach(nft => {
        nftCache.current.set(nft.id, nft);
      });
      
      // Update state
      setNFTs(walletNFTs);
    } catch (error) {
      console.error('Failed to sync NFTs:', error);
    }
  }, [walletState.address]);
  
  // Check Pending Transactions
  const checkPendingTransactions = useCallback(async () => {
    if (!blockchainRef.current || !walletState.address) return;
    
    try {
      const pending = await blockchainRef.current.getPendingTransactions(walletState.address);
      
      // Update transaction statuses
      setTransactions(prev => 
        prev.map(tx => {
          const pendingTx = pending.find(p => p.hash === tx.hash);
          if (pendingTx && tx.status !== pendingTx.status) {
            return { ...tx, status: pendingTx.status };
          }
          return tx;
        })
      );
    } catch (error) {
      console.error('Failed to check pending transactions:', error);
    }
  }, [walletState.address]);
  
  // Attempt Blockchain Recovery
  const attemptBlockchainRecovery = useCallback(async () => {
    console.log('🔄 Attempting blockchain recovery...');
    
    try {
      if (blockchainRef.current) {
        await blockchainRef.current.reconnect();
        
        // Reconnect wallet if previously connected
        if (storedWallet) {
          await connectWallet(storedWallet);
        }
        
        setBlockchainError(null);
        console.log('✅ Blockchain recovery successful');
      }
    } catch (error) {
      console.error('❌ Blockchain recovery failed:', error);
      setBlockchainError('Blockchain recovery failed');
    }
  }, [storedWallet]);
  
  // Public API
  const connectWallet = useCallback(async (walletData?: any): Promise<WalletState> => {
    if (!blockchainRef.current) throw new Error('Blockchain not initialized');
    
    try {
      const wallet = await blockchainRef.current.connectWallet(walletData);
      
      // Store wallet
      setStoredWallet(wallet);
      
      console.log(`🔗 Connected wallet: ${wallet.address}`);
      return wallet;
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      throw error;
    }
  }, []);
  
  const disconnectWallet = useCallback(async (): Promise<void> => {
    if (!blockchainRef.current) return;
    
    try {
      await blockchainRef.current.disconnectWallet();
      removeStoredWallet();
      
      console.log('🔒 Wallet disconnected');
    } catch (error) {
      console.error('Failed to disconnect wallet:', error);
      throw error;
    }
  }, []);
  
  const viewNFT = useCallback(async (nftId: string): Promise<void> => {
    if (!blockchainRef.current) throw new Error('Blockchain not connected');
    
    try {
      await blockchainRef.current.viewNFT(nftId);
    } catch (error) {
      console.error('Failed to view NFT:', error);
      throw error;
    }
  }, []);
  
  const mintBookingNFT = useCallback(async (bookingData: any): Promise<NFTMetadata> => {
    if (!blockchainRef.current) throw new Error('Blockchain not connected');
    
    try {
      // Generate quantum proof for booking
      const quantumProof = await quantumCrypto.createProof(bookingData);
      
      // Mint NFT with quantum proof
      const nft = await blockchainRef.current.mintNFT({
        type: 'BOOKING',
        metadata: bookingData,
        quantumProof,
        royaltyPercentage: 5 // 5% royalty on resale
      });
      
      // Update state
      setNFTs(prev => [nft, ...prev]);
      nftCache.current.set(nft.id, nft);
      
      console.log(`🎨 Minted booking NFT: ${nft.id}`);
      return nft;
    } catch (error) {
      console.error('Failed to mint booking NFT:', error);
      throw error;
    }
  }, []);
  
  const mintARSessionNFT = useCallback(async (sessionData: any): Promise<NFTMetadata> => {
    if (!blockchainRef.current) throw new Error('Blockchain not connected');
    
    try {
      // Generate quantum proof for AR session
      const quantumProof = await quantumCrypto.createProof(sessionData);
      
      // Mint NFT with quantum proof
      const nft = await blockchainRef.current.mintNFT({
        type: 'AR_SESSION',
        metadata: sessionData,
        quantumProof,
        royaltyPercentage: 2 // 2% royalty
      });
      
      // Update state
      setNFTs(prev => [nft, ...prev]);
      nftCache.current.set(nft.id, nft);
      
      console.log(`🎨 Minted AR session NFT: ${nft.id}`);
      return nft;
    } catch (error) {
      console.error('Failed to mint AR session NFT:', error);
      throw error;
    }
  }, []);
  
  const mintExperienceNFT = useCallback(async (experienceData: any): Promise<NFTMetadata> => {
    if (!blockchainRef.current) throw new Error('Blockchain not connected');
    
    try {
      // Generate quantum proof for experience
      const quantumProof = await quantumCrypto.createProof(experienceData);
      
      // Mint NFT with quantum proof
      const nft = await blockchainRef.current.mintNFT({
        type: 'EXPERIENCE',
        metadata: experienceData,
        quantumProof,
        royaltyPercentage: 3 // 3% royalty
      });
      
      // Update state
      setNFTs(prev => [nft, ...prev]);
      nftCache.current.set(nft.id, nft);
      
      console.log(`🎨 Minted experience NFT: ${nft.id}`);
      return nft;
    } catch (error) {
      console.error('Failed to mint experience NFT:', error);
      throw error;
    }
  }, []);
  
  const createSmartContract = useCallback(async (contractData: any): Promise<SmartContract> => {
    if (!blockchainRef.current) throw new Error('Blockchain not connected');
    
    try {
      // Generate quantum-secured contract
      const contract = await blockchainRef.current.createContract({
        ...contractData,
        quantumSecured: true
      });
      
      // Update state
      setContracts(prev => [...prev, contract]);
      
      console.log(`📄 Created smart contract: ${contract.address}`);
      return contract;
    } catch (error) {
      console.error('Failed to create smart contract:', error);
      throw error;
    }
  }, []);
  
  const executeQuantumTransaction = useCallback(async (txData: any): Promise<Transaction> => {
    if (!blockchainRef.current) throw new Error('Blockchain not connected');
    
    try {
      // Generate quantum signature
      const quantumSignature = await quantumCrypto.signTransaction(txData);
      
      // Execute transaction with quantum signature
      const transaction = await blockchainRef.current.executeTransaction({
        ...txData,
        quantumSignature
      });
      
      // Add to queue
      transactionQueue.current.push(transaction);
      
      console.log(`💸 Executed quantum transaction: ${transaction.hash}`);
      return transaction;
    } catch (error) {
      console.error('Failed to execute quantum transaction:', error);
      throw error;
    }
  }, []);
  
  const verifyQuantumProof = useCallback(async (proof: QuantumProof): Promise<boolean> => {
    if (!blockchainRef.current) throw new Error('Blockchain not connected');
    
    try {
      return await blockchainRef.current.verifyQuantumProof(proof);
    } catch (error) {
      console.error('Failed to verify quantum proof:', error);
      throw error;
    }
  }, []);
  
  const getNFTs = useCallback(async (address?: string): Promise<NFTMetadata[]> => {
    if (!blockchainRef.current) throw new Error('Blockchain not connected');
    
    try {
      const targetAddress = address || walletState.address;
      if (!targetAddress) throw new Error('No address provided');
      
      return await blockchainRef.current.getNFTs(targetAddress);
    } catch (error) {
      console.error('Failed to get NFTs:', error);
      throw error;
    }
  }, [walletState.address]);
  
  const getQuantumProofs = useCallback(async (): Promise<QuantumProof[]> => {
    if (!blockchainRef.current) throw new Error('Blockchain not connected');
    
    try {
      return await blockchainRef.current.getQuantumProofs(walletState.address!);
    } catch (error) {
      console.error('Failed to get quantum proofs:', error);
      throw error;
    }
  }, [walletState.address]);
  
  const getSmartContracts = useCallback(async (): Promise<SmartContract[]> => {
    if (!blockchainRef.current) throw new Error('Blockchain not connected');
    
    try {
      return await blockchainRef.current.getContracts(walletState.address!);
    } catch (error) {
      console.error('Failed to get smart contracts:', error);
      throw error;
    }
  }, [walletState.address]);
  
  // Hook state and methods
  const blockchain = useMemo(() => ({
    // State
    wallet: walletState,
    transactions,
    nfts,
    contracts,
    error: blockchainError,
    isInitializing,
    gasPrice,
    blockNumber,
    
    // Connection methods
    isConnected: () => walletState.isConnected,
    connect: connectWallet,
    disconnect: disconnectWallet,
    
    // NFT operations
    viewNFT,
    mintBookingNFT,
    mintARSessionNFT,
    mintExperienceNFT,
    getNFTs,
    
    // Contract operations
    createSmartContract,
    getSmartContracts,
    
    // Transaction operations
    executeQuantumTransaction,
    
    // Quantum operations
    verifyQuantumProof,
    getQuantumProofs,
    
    // Event management
    on,
    off,
    emit,
    
    // Cache management
    clearCache: () => {
      nftCache.current.clear();
      transactionQueue.current = [];
      setNFTs([]);
      setTransactions([]);
    },
    
    // Recovery
    attemptRecovery: attemptBlockchainRecovery,
    
    // Utility methods
    getExplorerUrl: (type: 'tx' | 'address' | 'nft' | 'contract', hash: string) => {
      const base = process.env.REACT_APP_BLOCKCHAIN_EXPLORER || 'https://polygonscan.com';
      return `${base}/${type}/${hash}`;
    }
  }), [
    walletState,
    transactions,
    nfts,
    contracts,
    blockchainError,
    isInitializing,
    gasPrice,
    blockNumber,
    connectWallet,
    disconnectWallet,
    viewNFT,
    mintBookingNFT,
    mintARSessionNFT,
    mintExperienceNFT,
    getNFTs,
    createSmartContract,
    getSmartContracts,
    executeQuantumTransaction,
    verifyQuantumProof,
    getQuantumProofs,
    on,
    off,
    emit,
    attemptBlockchainRecovery
  ]);
  
  return blockchain;
};