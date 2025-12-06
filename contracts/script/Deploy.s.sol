// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/PoDScore.sol";

/**
 * @title Deploy Script for PoDScore Contract
 * @notice Deploys PoDScore to MemeCore Insectarium Testnet
 *
 * Usage:
 *   forge script script/Deploy.s.sol:DeployPoDScore \
 *     --rpc-url https://rpc.insectarium.memecore.net \
 *     --private-key $PRIVATE_KEY \
 *     --broadcast
 */
contract DeployPoDScore is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");

        vm.startBroadcast(deployerPrivateKey);

        // Deploy PoDScore contract
        PoDScore podScore = new PoDScore();

        console.log("PoDScore deployed to:", address(podScore));
        console.log("Deployer address:", vm.addr(deployerPrivateKey));

        vm.stopBroadcast();
    }
}
