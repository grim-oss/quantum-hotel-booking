// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;
pragma experimental ABIEncoderV2;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

// CONNECTS TO: AIThread, UserProfiles, QuantumCore
contract AIExperienceNFT is ERC721, ERC721URIStorage, ERC721Enumerable, Ownable {
    using Counters for Counters.Counter;
    using Strings for uint256;
    
    // ========== STRUCTS ==========
    struct AIExperience {
        string prompt;
        string aiResponse;
        string description;
        bytes32 emotionalFingerprint;
        bytes32 quantumHash;
        uint256 emotionScore;
        uint256 wisdomQuotient;
        uint256 timestamp;
        address aiModel;
        bytes32[] entanglementHashes;
    }
    
    struct EmotionalFingerprint {
        uint256 joy;
        uint256 sadness;
        uint256 excitement;
        uint256 calmness;
        uint256 curiosity;
        bytes32 quantumEmotionHash;
    }
    
    struct QuantumMetadata {
        bytes32 latticeProof;
        bytes32 entanglementRoot;
        uint256 quantumTimestamp;
        address quantumVerifier;
    }
    
    struct AIBlockchainFusion {
        uint256 tokenId;
        address user;
        bytes32 aiStateHash;
        bytes32 blockchainStateHash;
        bytes32 fusedQuantumHash;
        uint256 fusionTimestamp;
    }
    
    // ========== STATE VARIABLES ==========
    Counters.Counter private _tokenIdCounter;
    
    mapping(uint256 => AIExperience) public experiences;
    mapping(uint256 => QuantumMetadata) public quantumMetadata;
    mapping(uint256 => EmotionalFingerprint) public emotionalFingerprints;
    mapping(address => uint256[]) public userExperiences;
    mapping(bytes32 => AIBlockchainFusion) public fusionStates;
    
    // AI Thread integration
    address public aiThreadAddress;
    
    // Quantum Core integration
    address public quantumCoreAddress;
    
    // Base URI for metadata
    string private _baseTokenURI;
    
    // ========== EVENTS ==========
    event ExperienceMinted(
        uint256 indexed tokenId,
        address indexed owner,
        string prompt,
        bytes32 quantumHash,
        uint256 emotionScore
    );
    
    event QuantumProofAdded(
        uint256 indexed tokenId,
        bytes32 latticeProof,
        bytes32 entanglementRoot
    );
    
    event EmotionalFingerprintUpdated(
        uint256 indexed tokenId,
        bytes32 emotionalFingerprint,
        uint256 emotionScore
    );
    
    event AIBlockchainFusionCreated(
        uint256 indexed tokenId,
        bytes32 aiStateHash,
        bytes32 blockchainStateHash,
        bytes32 fusedQuantumHash
    );
    
    event ExperienceShared(
        uint256 indexed tokenId,
        address from,
        address to,
        bytes32 shareHash
    );
    
    event QuantumEntanglementCreated(
        uint256 indexed tokenId,
        bytes32 entanglementHash,
        address entangledWith
    );
    
    // ========== MODIFIERS ==========
    modifier onlyAIThread() {
        require(msg.sender == aiThreadAddress, "Not AI Thread");
        _;
    }
    
    modifier onlyQuantumCore() {
        require(msg.sender == quantumCoreAddress, "Not Quantum Core");
        _;
    }
    
    modifier onlyTokenOwner(uint256 tokenId) {
        require(ownerOf(tokenId) == msg.sender, "Not token owner");
        _;
    }
    
    // ========== CONSTRUCTOR ==========
    constructor(
        string memory name,
        string memory symbol,
        address _aiThreadAddress,
        address _quantumCoreAddress
    ) ERC721(name, symbol) {
        aiThreadAddress = _aiThreadAddress;
        quantumCoreAddress = _quantumCoreAddress;
        _baseTokenURI = "https://quantum-experience.com/api/token/";
    }
    
    // ========== MINTING FUNCTION ==========
    function mintAIExperience(
        address owner,
        string memory prompt,
        string memory aiResponse,
        string memory description,
        bytes32 emotionalFingerprint,
        bytes32 quantumHash,
        uint256 emotionScore,
        uint256 wisdomQuotient
    ) external onlyAIThread returns (uint256) {
        _tokenIdCounter.increment();
        uint256 tokenId = _tokenIdCounter.current();
        
        // Mint NFT
        _safeMint(owner, tokenId);
        
        // Create AI Experience
        AIExperience memory experience = AIExperience({
            prompt: prompt,
            aiResponse: aiResponse,
            description: description,
            emotionalFingerprint: emotionalFingerprint,
            quantumHash: quantumHash,
            emotionScore: emotionScore,
            wisdomQuotient: wisdomQuotient,
            timestamp: block.timestamp,
            aiModel: msg.sender,
            entanglementHashes: new bytes32[](0)
        });
        
        experiences[tokenId] = experience;
        
        // Add to user's experiences
        userExperiences[owner].push(tokenId);
        
        // Set token URI
        string memory tokenURI = string(abi.encodePacked(
            _baseTokenURI,
            tokenId.toString(),
            "?quantum=",
            _bytes32ToString(quantumHash)
        ));
        _setTokenURI(tokenId, tokenURI);
        
        emit ExperienceMinted(
            tokenId,
            owner,
            prompt,
            quantumHash,
            emotionScore
        );
        
        return tokenId;
    }
    
    // ========== QUANTUM PROOF MANAGEMENT ==========
    function addQuantumProof(
        uint256 tokenId,
        bytes32 latticeProof,
        bytes32 entanglementRoot
    ) external onlyQuantumCore {
        require(_exists(tokenId), "Token does not exist");
        
        QuantumMetadata storage metadata = quantumMetadata[tokenId];
        metadata.latticeProof = latticeProof;
        metadata.entanglementRoot = entanglementRoot;
        metadata.quantumTimestamp = block.timestamp;
        metadata.quantumVerifier = msg.sender;
        
        // Add entanglement hash to experience
        experiences[tokenId].entanglementHashes.push(entanglementRoot);
        
        emit QuantumProofAdded(tokenId, latticeProof, entanglementRoot);
    }
    
    // ========== EMOTIONAL FINGERPRINT ==========
    function updateEmotionalFingerprint(
        uint256 tokenId,
        uint256 joy,
        uint256 sadness,
        uint256 excitement,
        uint256 calmness,
        uint256 curiosity,
        bytes32 quantumEmotionHash
    ) external onlyAIThread {
        require(_exists(tokenId), "Token does not exist");
        
        EmotionalFingerprint memory fingerprint = EmotionalFingerprint({
            joy: joy,
            sadness: sadness,
            excitement: excitement,
            calmness: calmness,
            curiosity: curiosity,
            quantumEmotionHash: quantumEmotionHash
        });
        
        emotionalFingerprints[tokenId] = fingerprint;
        
        // Update emotional fingerprint in experience
        experiences[tokenId].emotionalFingerprint = quantumEmotionHash;
        
        // Recalculate emotion score
        uint256 newEmotionScore = _calculateEmotionScore(fingerprint);
        experiences[tokenId].emotionScore = newEmotionScore;
        
        emit EmotionalFingerprintUpdated(
            tokenId,
            quantumEmotionHash,
            newEmotionScore
        );
    }
    
    // ========== AI-BLOCKCHAIN FUSION ==========
    function createAIBlockchainFusion(
        uint256 tokenId,
        bytes32 aiStateHash,
        bytes32 blockchainStateHash
    ) external onlyAIThread returns (bytes32) {
        require(_exists(tokenId), "Token does not exist");
        
        // Create fused quantum hash
        bytes32 fusedQuantumHash = keccak256(abi.encodePacked(
            aiStateHash,
            blockchainStateHash,
            experiences[tokenId].quantumHash,
            block.timestamp
        ));
        
        AIBlockchainFusion memory fusion = AIBlockchainFusion({
            tokenId: tokenId,
            user: ownerOf(tokenId),
            aiStateHash: aiStateHash,
            blockchainStateHash: blockchainStateHash,
            fusedQuantumHash: fusedQuantumHash,
            fusionTimestamp: block.timestamp
        });
        
        fusionStates[fusedQuantumHash] = fusion;
        
        // Add fusion hash to entanglement hashes
        experiences[tokenId].entanglementHashes.push(fusedQuantumHash);
        
        emit AIBlockchainFusionCreated(
            tokenId,
            aiStateHash,
            blockchainStateHash,
            fusedQuantumHash
        );
        
        return fusedQuantumHash;
    }
    
    // ========== EXPERIENCE SHARING ==========
    function shareExperience(
        uint256 tokenId,
        address to,
        bytes32 shareHash
    ) external onlyTokenOwner(tokenId) {
        require(_exists(tokenId), "Token does not exist");
        
        // Create shared experience (doesn't transfer NFT, just creates a reference)
        bytes32 sharedExperienceHash = keccak256(abi.encodePacked(
            tokenId,
            msg.sender,
            to,
            shareHash,
            block.timestamp
        ));
        
        // Add to receiver's experiences (as shared)
        userExperiences[to].push(tokenId);
        
        emit ExperienceShared(tokenId, msg.sender, to, sharedExperienceHash);
    }
    
    // ========== QUANTUM ENTANGLEMENT ==========
    function createQuantumEntanglement(
        uint256 tokenId,
        address entangledContract,
        bytes32 partnerHash
    ) external onlyQuantumCore returns (bytes32) {
        require(_exists(tokenId), "Token does not exist");
        
        // Create entanglement hash
        bytes32 entanglementHash = keccak256(abi.encodePacked(
            experiences[tokenId].quantumHash,
            partnerHash,
            entangledContract,
            block.timestamp
        ));
        
        // Add to experience's entanglement hashes
        experiences[tokenId].entanglementHashes.push(entanglementHash);
        
        emit QuantumEntanglementCreated(
            tokenId,
            entanglementHash,
            entangledContract
        );
        
        return entanglementHash;
    }
    
    // ========== QUERY FUNCTIONS ==========
    function getUserExperiences(address user) external view returns (uint256[] memory) {
        return userExperiences[user];
    }
    
    function getExperienceDetails(uint256 tokenId) external view returns (
        AIExperience memory,
        QuantumMetadata memory,
        EmotionalFingerprint memory
    ) {
        require(_exists(tokenId), "Token does not exist");
        
        return (
            experiences[tokenId],
            quantumMetadata[tokenId],
            emotionalFingerprints[tokenId]
        );
    }
    
    function getEntanglementHashes(uint256 tokenId) external view returns (bytes32[] memory) {
        require(_exists(tokenId), "Token does not exist");
        return experiences[tokenId].entanglementHashes;
    }
    
    function verifyQuantumProof(uint256 tokenId, bytes32 proof) external view returns (bool) {
        require(_exists(tokenId), "Token does not exist");
        return quantumMetadata[tokenId].latticeProof == proof;
    }
    
    function calculateWisdomQuotient(uint256 tokenId) external view returns (uint256) {
        require(_exists(tokenId), "Token does not exist");
        
        AIExperience storage experience = experiences[tokenId];
        uint256 wisdom = experience.wisdomQuotient;
        
        // Add bonus for quantum proof
        if (quantumMetadata[tokenId].latticeProof != bytes32(0)) {
            wisdom += 25;
        }
        
        // Add bonus for multiple entanglements
        wisdom += experience.entanglementHashes.length * 5;
        
        // Add time-based wisdom (older experiences gain wisdom)
        uint256 age = block.timestamp - experience.timestamp;
        wisdom += age / 1 days; // 1 wisdom per day
        
        return wisdom;
    }
    
    // ========== INTERNAL FUNCTIONS ==========
    function _calculateEmotionScore(EmotionalFingerprint memory fingerprint) internal pure returns (uint256) {
        // Calculate emotion score based on fingerprint
        uint256 positive = fingerprint.joy + fingerprint.excitement + fingerprint.curiosity;
        uint256 total = positive + fingerprint.sadness + fingerprint.calmness;
        
        if (total == 0) return 50; // Neutral default
        
        return (positive * 100) / total;
    }
    
    function _bytes32ToString(bytes32 _bytes32) internal pure returns (string memory) {
        uint8 i = 0;
        while(i < 32 && _bytes32[i] != 0) {
            i++;
        }
        bytes memory bytesArray = new bytes(i);
        for (i = 0; i < 32 && _bytes32[i] != 0; i++) {
            bytesArray[i] = _bytes32[i];
        }
        return string(bytesArray);
    }
    
    // ========== OVERRIDES ==========
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId,
        uint256 batchSize
    ) internal override(ERC721, ERC721Enumerable) {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }
    
    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
    }
    
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage, ERC721Enumerable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
    
    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }
    
    function setBaseURI(string memory baseURI) external onlyOwner {
        _baseTokenURI = baseURI;
    }
}

// ========== QUANTUM TOKEN CONTRACT ==========
contract QuantumToken is ERC20 {
    using QuantumProofLib for bytes32;
    
    // Quantum proof for each transaction
    struct QuantumTransaction {
        bytes32 quantumProof;
        bytes32 entanglementHash;
        uint256 timestamp;
        address verifiedBy;
    }
    
    mapping(bytes32 => QuantumTransaction) public quantumTransactions;
    mapping(address => bytes32[]) public userQuantumProofs;
    
    address public quantumVerifier;
    
    event QuantumTransfer(
        address indexed from,
        address indexed to,
        uint256 amount,
        bytes32 quantumProof,
        bytes32 entanglementHash
    );
    
    constructor(
        string memory name,
        string memory symbol,
        address _quantumVerifier
    ) ERC20(name, symbol) {
        quantumVerifier = _quantumVerifier;
        _mint(msg.sender, 1000000 * 10**decimals());
    }
    
    function transferWithQuantumProof(
        address to,
        uint256 amount,
        bytes32 quantumProof
    ) external returns (bool) {
        require(balanceOf(msg.sender) >= amount, "Insufficient balance");
        
        // Verify quantum proof
        require(
            _verifyQuantumProof(quantumProof, msg.sender, to, amount),
            "Invalid quantum proof"
        );
        
        // Create entanglement hash
        bytes32 entanglementHash = keccak256(abi.encodePacked(
            quantumProof,
            msg.sender,
            to,
            amount,
            block.timestamp
        ));
        
        // Store quantum transaction
        quantumTransactions[entanglementHash] = QuantumTransaction({
            quantumProof: quantumProof,
            entanglementHash: entanglementHash,
            timestamp: block.timestamp,
            verifiedBy: msg.sender
        });
        
        // Add to user's proofs
        userQuantumProofs[msg.sender].push(entanglementHash);
        userQuantumProofs[to].push(entanglementHash);
        
        // Execute transfer
        _transfer(msg.sender, to, amount);
        
        emit QuantumTransfer(msg.sender, to, amount, quantumProof, entanglementHash);
        
        return true;
    }
    
    function _verifyQuantumProof(
        bytes32 quantumProof,
        address from,
        address to,
        uint256 amount
    ) internal view returns (bool) {
        // Verify quantum proof (simplified)
        return quantumProof.length == 32 && from != address(0) && to != address(0) && amount > 0;
    }
}