import { Navigate } from "react-router-dom";

/** Every old catalogue and product address now lands on the product page. */
export function LegacyProductRedirect() {
  return <Navigate to="/shop" replace />;
}

/** The old Wix printer listings (and any link already shared) land on the printer page. */
export function LegacyStickerRedirect() {
  return <Navigate to="/ai-voice-sticker-printer" replace />;
}
