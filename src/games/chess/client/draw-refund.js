import { sameWallet } from "../../../domain/payments/index.js";

// The UI must follow the escrow's confirmed status, not just the local clock.
export function drawRefundState(result, phase, payment, now) {
  if (!payment || phase !== "finished" || !result || result.winner !== null) return null;
  const funded=payment.funded?.some(w=>sameWallet(w,payment.wallet))||false;
  const claimed=!!payment.refundClaimed;
  const remaining=Math.max(0,Math.ceil(((payment.refundAvailableAt||0)*1000-now)/1000));
  const canClaim=funded&&!claimed&&payment.status==="refundable";
  const currency=payment.mode==="testnet"?"test USDC":"USDC";
  const amount=payment.entry+" "+currency;
  const duration=remaining>=3600?Math.floor(remaining/3600)+"h "+Math.floor(remaining%3600/60)+"m":remaining>=60?Math.floor(remaining/60)+"m "+remaining%60+"s":remaining+"s";
  const label=claimed?"Refund confirmed":canClaim?"Refund "+amount:remaining>0?"Refund opens in "+duration:funded?"Checking refund eligibility…":"Refund unavailable";
  return { canClaim, claimed, funded, remaining, label, amount };
}
