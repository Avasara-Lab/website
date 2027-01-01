/** Public GA4 measurement ID. Safe to ship in the browser bundle. */
export const defaultGaMeasurementId = "G-49W2DXTPV6";

export function gaMeasurementId(envValue = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) {
  const override = envValue?.trim();
  return override || defaultGaMeasurementId;
}
