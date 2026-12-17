/*
=========================================================
BACKFILL MISSING DELIVERY (COMPLETION) CODES
=========================================================

Paid orders whose delivery code was never created can't
be marked delivered: logistics gets "This order does not
have a completion code." It happened to every order paid
while ORDER_CODE_ENCRYPTION_KEY wasn't set on the server.

This creates the missing codes with the same function the
payment callback uses, so each code is the order's payment
reference (e.g. 88477/12/26) — the number the buyer already
has in their M-PESA message. Nothing else on the order
changes.

Run it where ORDER_CODE_ENCRYPTION_KEY and the Firebase
settings are set (Render shell, or locally with the same
.env as the server). It shows what it would do first:

    node scripts/backfillCompletionCodes.js           # dry run
    node scripts/backfillCompletionCodes.js --apply   # write

Only touches orders that are paid, have funds held, and
have no code (NOT_GENERATED). Safe to run more than once.
=========================================================
*/

require("dotenv").config();

const { db } = require("../config/firebase");
const { COLLECTIONS } = require("../config/collections");
const { generateOrderCompletionCode } = require("../service/orderCompletionService");

const APPLY = process.argv.includes("--apply");

async function main() {
  if (!process.env.ORDER_CODE_ENCRYPTION_KEY) {
    console.error("ORDER_CODE_ENCRYPTION_KEY is not set here. Set it first; codes can't be created without it.");
    process.exitCode = 1;
    return;
  }

  const snapshot = await db
    .collection(COLLECTIONS.ORDERS)
    .where("paymentStatus", "==", "COMPLETED")
    .get();

  const missing = snapshot.docs.filter((doc) => {
    const order = doc.data();
    return order.fundsHeld === true && !order.orderCompletionCodeHash && order.orderCompletionCodeStatus !== "USED";
  });

  console.log(`${missing.length} paid order(s) without a delivery code.${APPLY ? "" : " (dry run — add --apply to fix)"}`);

  let fixed = 0;

  for (const doc of missing) {
    const order = doc.data();
    const label = `${doc.id} [${order.status}]`;

    if (!APPLY) {
      console.log(`  would create code for ${label}`);
      continue;
    }

    try {
      await generateOrderCompletionCode(doc.id);
      fixed += 1;
      console.log(`  ✅ ${label}`);
    } catch (error) {
      console.error(`  ❌ ${label}: ${error.message}`);
    }
  }

  if (APPLY) console.log(`Done: ${fixed} of ${missing.length} fixed.`);
}

main()
  .catch((error) => {
    console.error("Backfill failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => setTimeout(() => process.exit(), 500));
