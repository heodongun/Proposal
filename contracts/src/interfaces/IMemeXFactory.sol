// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IMemeXFactory
 * @notice Interface for MemeX Factory contract
 * @dev Based on scriptoshi/memex-contracts architecture
 */
interface IMemeXFactory {
    /**
     * @notice Create a new token with bonding curve
     * @param name Token name
     * @param symbol Token symbol
     * @param uri Token URI/metadata
     * @return token Address of created token
     * @return bondingCurve Address of bonding curve
     */
    function createToken(
        string memory name,
        string memory symbol,
        string memory uri
    ) external returns (address token, address bondingCurve);

    /**
     * @notice Get bonding curve address for a token
     * @param token Token address
     * @return Bonding curve address
     */
    function getBondingCurve(address token) external view returns (address);

    /**
     * @notice Check if token was created by this factory
     * @param token Token address
     * @return True if created by factory
     */
    function isValidToken(address token) external view returns (bool);
}

/**
 * @title IBondingCurve
 * @notice Interface for MemeX Bonding Curve contract
 */
interface IBondingCurve {
    /**
     * @notice Buy tokens with ETH/M
     * @param minTokensOut Minimum tokens to receive
     * @return tokensOut Amount of tokens received
     */
    function buy(uint256 minTokensOut) external payable returns (uint256 tokensOut);

    /**
     * @notice Sell tokens for ETH/M
     * @param tokensIn Amount of tokens to sell
     * @param minEthOut Minimum ETH to receive
     * @return ethOut Amount of ETH received
     */
    function sell(uint256 tokensIn, uint256 minEthOut) external returns (uint256 ethOut);

    /**
     * @notice Get current price for buying tokens
     * @param tokensOut Amount of tokens to buy
     * @return ethCost Cost in ETH/M
     */
    function getBuyPrice(uint256 tokensOut) external view returns (uint256 ethCost);

    /**
     * @notice Get current price for selling tokens
     * @param tokensIn Amount of tokens to sell
     * @return ethOut ETH/M to receive
     */
    function getSellPrice(uint256 tokensIn) external view returns (uint256 ethOut);

    /**
     * @notice Check if bonding curve has migrated to Uniswap
     * @return True if migrated
     */
    function isMigrated() external view returns (bool);

    /**
     * @notice Get token address
     * @return Token address
     */
    function token() external view returns (address);
}
