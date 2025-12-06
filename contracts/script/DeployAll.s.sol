// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/PoDScore.sol";
import "../src/PoDRewards.sol";
import "../src/PoDMemeXIntegration.sol";

/**
 * @title DeployAll Script
 * @notice Deploys all Proof-of-덕후 contracts in correct order
 *
 * Usage:
 *   forge script script/DeployAll.s.sol:DeployAll \
 *     --rpc-url https://rpc.insectarium.memecore.net \
 *     --private-key $PRIVATE_KEY \
 *     --broadcast
 *
 * After deployment, copy the addresses to your .env files!
 */
contract DeployAll is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");

        // Optional: Get MemeX Factory address from env
        // If not set, will deploy with zero address (update later)
        address memeXFactory = vm.envOr(
            "MEMEX_FACTORY_ADDRESS",
            address(0)
        );

        console.log("=".charAt(0));
        console.log("Deploying Proof-of-덕후 Contracts");
        console.log("Deployer:", vm.addr(deployerPrivateKey));
        console.log("MemeX Factory:", memeXFactory);
        console.log("=".charAt(0));

        vm.startBroadcast(deployerPrivateKey);

        // 1. Deploy PoDScore
        console.log("\n1. Deploying PoDScore...");
        PoDScore podScore = new PoDScore();
        console.log("PoDScore deployed to:", address(podScore));

        // 2. Deploy PoDRewards
        console.log("\n2. Deploying PoDRewards...");
        PoDRewards podRewards = new PoDRewards(address(podScore));
        console.log("PoDRewards deployed to:", address(podRewards));

        // 3. Deploy PoDMemeXIntegration
        console.log("\n3. Deploying PoDMemeXIntegration...");

        // If MemeX Factory not provided, use placeholder
        if (memeXFactory == address(0)) {
            console.log("WARNING: MemeX Factory address not provided!");
            console.log("Using placeholder address. Update later with:");
            console.log("  integration.updateMemeXFactory(REAL_ADDRESS)");
            memeXFactory = address(0x1111111111111111111111111111111111111111);
        }

        PoDMemeXIntegration integration = new PoDMemeXIntegration(
            address(podScore),
            memeXFactory
        );
        console.log("PoDMemeXIntegration deployed to:", address(integration));

        vm.stopBroadcast();

        // Print summary
        console.log("\n=".charAt(0));
        console.log("DEPLOYMENT COMPLETE!");
        console.log("=".charAt(0));
        console.log("\nContract Addresses:");
        console.log("-------------------");
        console.log("PoDScore:             ", address(podScore));
        console.log("PoDRewards:           ", address(podRewards));
        console.log("PoDMemeXIntegration:  ", address(integration));

        console.log("\n=".charAt(0));
        console.log("NEXT STEPS:");
        console.log("=".charAt(0));
        console.log("1. Copy these addresses to:");
        console.log("   - contracts/.env");
        console.log("   - app/.env.local");
        console.log("\n2. Update app/.env.local:");
        console.log("   NEXT_PUBLIC_PODSCORE_CONTRACT_ADDRESS=", address(podScore));
        console.log("   NEXT_PUBLIC_POD_REWARDS_ADDRESS=", address(podRewards));
        console.log("   NEXT_PUBLIC_POD_INTEGRATION_ADDRESS=", address(integration));

        if (memeXFactory == address(0x1111111111111111111111111111111111111111)) {
            console.log("\n3. Update MemeX Factory address:");
            console.log("   cast send", address(integration));
            console.log("   'updateMemeXFactory(address)' REAL_FACTORY_ADDRESS");
            console.log("   --rpc-url https://rpc.insectarium.memecore.net");
            console.log("   --private-key $PRIVATE_KEY");
        }

        console.log("\n4. Verify contracts (if block explorer available)");
        console.log("\n5. Test with frontend: npm run dev");
    }
}
