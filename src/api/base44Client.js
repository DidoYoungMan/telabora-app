// Base44 SDK shim — re-exports our local Base44-compatible client.
// Allows ported .jsx files to keep their original `@/api/base44Client` import.
export { base44 } from './base44/client';