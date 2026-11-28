// src/lib/browser/qrCode.ts
import type { QRCodeToDataURLOptions } from 'qrcode';

/**
 * A QR code as an image data URL. The encoder (about 9 KB gzipped) is fetched the first
 * time a code is asked for, so pages that offer a QR code do not ship it to every visitor.
 */
export async function qrCodeDataUrl(
	text: string,
	options: QRCodeToDataURLOptions = {}
): Promise<string> {
	const { default: QRCode } = await import('qrcode');
	return QRCode.toDataURL(text, options);
}
