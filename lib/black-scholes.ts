
/**
 * Cumulative Normal Distribution Function
 */
function cnd(x: number): number {
    const a1 = 0.31938153;
    const a2 = -0.356563782;
    const a3 = 1.781477937;
    const a4 = -1.821255978;
    const a5 = 1.330274429;
    const p = 0.2316419;
    const absX = Math.abs(x);
    const t = 1.0 / (1.0 + p * absX);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x / 2.0) / Math.sqrt(2 * Math.PI);
    return x < 0 ? 1.0 - y : y;
}

/**
 * Calculate Black-Scholes Delta for a Put Option
 * 
 * @param S Current stock price
 * @param K Strike price
 * @param T Time to expiration in years
 * @param r Risk-free interest rate (decimal, e.g., 0.05 for 5%)
 * @param sigma Volatility (decimal, e.g., 0.20 for 20%)
 * @returns Delta (negative value for Put)
 */
export function calculatePutDelta(S: number, K: number, T: number, r: number, sigma: number): number {
    if (T <= 0 || sigma <= 0) return 0;

    const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
    return cnd(d1) - 1.0;
}
