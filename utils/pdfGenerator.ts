/**
 * PDF Generation Utilities
 *
 * Generates shareable PDFs for ID cards and order receipts using expo-print.
 *
 * Architecture:
 * 1. Convert bundled image assets to base64 data-URIs (required because
 *    expo-print's WebView can't access Expo's asset filesystem directly).
 * 2. Build an HTML string with embedded styles and base64 images.
 * 3. Render the HTML to a PDF via `Print.printToFileAsync()` (uses an
 *    offscreen WebView internally).
 * 4. Open the system share sheet via expo-sharing.
 *
 * Compatibility note (Android):
 * Android's Print WebView does NOT reliably render CSS `background-image`
 * with `background-size: cover`. The ID card generator works around this by
 * using an `<img>` tag with `object-fit: cover` instead, which is
 * universally supported.
 */

import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import { User, Order } from '../services/types';

/**
 * Convert a bundled image asset (via `require()`) to a base64 data-URI.
 *
 * This is necessary because expo-print's offscreen WebView cannot read
 * `file://` or `asset://` URIs. By embedding the image as a data-URI,
 * it renders reliably on both iOS and Android.
 *
 * Returns an empty string on failure so the caller can gracefully degrade.
 */
const getBase64FromAsset = async (assetRequire: any): Promise<string> => {
  try {
    const asset = Asset.fromModule(assetRequire);
    await asset.downloadAsync();

    if (!asset.localUri) {
      console.error('Asset failed to download or has no local URI');
      return '';
    }

    const base64 = await FileSystem.readAsStringAsync(asset.localUri, {
      encoding: 'base64',
    });

    return `data:image/png;base64,${base64}`;
  } catch (error) {
    console.error('Error loading asset:', error);
    return '';
  }
};

/**
 * Generate and share a PDF of the user's ID card (front + back).
 *
 * The card backgrounds are pre-designed PNGs (1000×600) with placeholder
 * regions. This function overlays the user's name, partner ID, avatar
 * initial, and contact details at pixel-precise positions that match
 * the IdentityCard.tsx in-app component.
 *
 * @param user    - The current user's profile
 * @param variant - 'distributor' or 'pharmacy' — selects the card design
 */
export const generateIdCardPdf = async (user: User, variant: 'distributor' | 'pharmacy') => {
  try {
    // Load the correct card design based on user role
    const frontImageRequire = variant === 'distributor'
      ? require('../assets/card_designs/distributor_front.png')
      : require('../assets/card_designs/pharmacy_front.png');

    const backImageRequire = variant === 'distributor'
      ? require('../assets/card_designs/distributor_back.png')
      : require('../assets/card_designs/pharmacy_back.png');

    const frontBase64 = await getBase64FromAsset(frontImageRequire);
    const backBase64 = await getBase64FromAsset(backImageRequire);

    // Prepare display values with safe fallbacks
    const partnerId = user.partnerId || 'N/A';
    const backTextColor = variant === 'distributor' ? '#F053B6' : '#7d009d';
    const avatarInitial = user.name.charAt(0).toUpperCase();
    const cityText = user.city || 'Not Set';

    // The source images are 1000×600 (ratio ~1.667:1). The in-app component
    // renders at a 1.7 aspect ratio with resizeMode="cover", which slightly
    // crops the image. We match that crop here using <img> + object-fit:cover
    // inside a container with the same 1.7 ratio (most compatible on Android).
    const CARD_W = 540;
    const CARD_H = Math.round(CARD_W / 1.7); // ≈318px

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=600" />
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: Helvetica, Arial, sans-serif;
              padding: 20px;
              background-color: #f5f5f5;
              text-align: center;
            }

            /* Card container with fixed dimensions matching app's aspect ratio */
            .card {
              width: ${CARD_W}px;
              height: ${CARD_H}px;
              margin: 10px auto 20px auto;
              position: relative;
              border-radius: 16px;
              overflow: hidden;
              box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }

            /* Image fills the card like resizeMode="cover" */
            .card img {
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              min-width: 100%;
              min-height: 100%;
              width: 100%;
              height: auto;
              object-fit: cover;
            }

            /* ===== FRONT overlay — matches IdentityCard.tsx ===== */
            .f-avatar {
              position: absolute;
              top: 22%;
              left: 5%;
              width: 26%;
              height: 0;
              padding-bottom: 26%;
              display: table;
              z-index: 2;
            }
            .f-avatar span {
              display: table-cell;
              vertical-align: middle;
              text-align: center;
              font-weight: 700;
              font-size: 36px;
              color: #D64BA0;
            }
            .f-name {
              position: absolute;
              top: 22%;
              left: 34.8%;
              width: 40%;
              font-size: 12px;
              font-weight: 700;
              color: #FFFFFF;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              z-index: 2;
            }
            .f-id {
              position: absolute;
              top: 38%;
              left: 48%;
              width: 22%;
              font-size: 9px;
              font-weight: 600;
              color: #ffffff;
              z-index: 2;
            }
            .f-region {
              position: absolute;
              top: 50%;
              left: 44%;
              width: 30%;
              font-size: 9px;
              font-weight: 600;
              color: #ffffff;
              z-index: 2;
            }

            /* ===== BACK overlay — matches IdentityCard.tsx ===== */
            .b-val {
              position: absolute;
              font-size: 9px;
              font-weight: 600;
              color: ${backTextColor};
              z-index: 2;
            }
            .b-phone {
              top: 33.3%;
              left: 32%;
              width: 70%;
            }
            .b-email {
              top: 43%;
              left: 28%;
              width: 72%;
              font-weight: 500;
            }
            .b-addr {
              top: 52%;
              left: 28%;
              width: 72%;
              font-weight: 400;
              line-height: 1.4;
            }
          </style>
        </head>
        <body>
          <!-- Front Side -->
          <div class="card">
            <img src="${frontBase64}" alt="front" />
            <div class="f-avatar"><span>${avatarInitial}</span></div>
            <div class="f-name">${user.name}</div>
            <div class="f-id">${partnerId}</div>
            <div class="f-region">${cityText}</div>
          </div>

          <!-- Back Side -->
          <div class="card">
            <img src="${backBase64}" alt="back" />
            <div class="b-val b-phone">${user.phone || 'Not Set'}</div>
            <div class="b-val b-email">${user.email || 'Not Set'}</div>
            <div class="b-val b-addr">${user.address || user.city || 'Address not set'}</div>
          </div>
        </body>
      </html>
    `;

    // Generate PDF
    const { uri } = await Print.printToFileAsync({
      html,
      base64: false,
      width: 595,   // A4 width in points
      height: 842,  // A4 height in points
    });

    // Share PDF
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        UTI: '.pdf',
        mimeType: 'application/pdf',
        dialogTitle: 'Download Identity Card',
      });
    } else {
      console.log('Sharing is not available on this platform');
    }
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};

/**
 * Generate and share an order receipt PDF.
 *
 * Produces a professional A4-format receipt with:
 * - CareSakhi logo header
 * - Billing/order metadata
 * - Itemized table with quantities and prices
 * - Subtotal, savings (if any), and total amount
 * - Footer with supplier name and timestamp
 *
 * @param order - The order to generate a receipt for (includes items array)
 * @param user  - The billing user's profile (name, phone, address)
 */
export const generateOrderReceiptPdf = async (order: Order, user: User) => {
  try {
    const logoRequire = require('../assets/images/logo-full.png');
    const logoBase64 = await getBase64FromAsset(logoRequire);

    // Format order timestamp for Indian locale display
    const orderDate = new Date(order.created_at).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const orderTime = new Date(order.created_at).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    // Subtotal = sum of (price × qty); savings = difference from total (discount)
    const subtotal = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const savings = subtotal - order.total_amount;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: Helvetica, Arial, sans-serif;
              color: #1F2937;
              line-height: 1.5;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
            }

            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 40px;
              padding-bottom: 20px;
              border-bottom: 2px solid #F3F4F6;
            }

            .logo {
              height: 50px;
              object-fit: contain;
            }

            .invoice-title {
              font-size: 24px;
              font-weight: 700;
              color: #9333EA;
              text-align: right;
            }

            .meta-grid {
              display: flex;
              justify-content: space-between;
              margin-bottom: 40px;
            }

            .section-title {
              font-size: 14px;
              font-weight: 600;
              color: #6B7280;
              text-transform: uppercase;
              margin-bottom: 8px;
            }

            .info-text {
              font-size: 16px;
              font-weight: 500;
              color: #111827;
              margin-bottom: 4px;
            }
            
            .info-subtext {
              font-size: 14px;
              color: #4B5563;
            }

            .table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 40px;
            }

            .table th {
              text-align: left;
              padding: 12px;
              background-color: #F9FAFB;
              font-size: 14px;
              font-weight: 600;
              color: #4B5563;
              border-bottom: 1px solid #E5E7EB;
            }

            .table td {
              padding: 16px 12px;
              border-bottom: 1px solid #E5E7EB;
              font-size: 15px;
            }

            .text-right { text-align: right; }
            .font-mono { font-family: monospace; }
            .font-bold { font-weight: 600; }

            .totals {
              margin-left: auto;
              width: 300px;
            }

            .total-row {
              display: flex;
              justify-content: space-between;
              padding: 8px 0;
              font-size: 15px;
            }

            .total-row.final {
              border-top: 2px solid #E5E7EB;
              margin-top: 8px;
              padding-top: 16px;
              font-weight: 700;
              font-size: 18px;
              color: #9333EA;
            }

            .savings {
              color: #059669;
              font-weight: 600;
            }

            .footer {
              margin-top: 60px;
              text-align: center;
              font-size: 13px;
              color: #9CA3AF;
              border-top: 1px solid #E5E7EB;
              padding-top: 20px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            ${logoBase64 ? `<img src="${logoBase64}" class="logo" />` : '<div style="font-size:24px;font-weight:700;color:#9333EA;">CareSakhi</div>'}
            <div class="invoice-title">
              ORDER RECEIPT
              <div style="font-size: 14px; font-weight: 500; color: #6B7280; margin-top: 4px;">
                #${order.order_number}
              </div>
            </div>
          </div>

          <div class="meta-grid">
            <div>
              <div class="section-title">Billed To</div>
              <div class="info-text">${user.name}</div>
              <div class="info-subtext">${user.phone}</div>
              <div class="info-subtext">${user.address || user.city || ''}</div>
            </div>
            <div style="text-align: right;">
              <div class="section-title">Order Details</div>
              <div class="info-text">Date: ${orderDate}</div>
              <div class="info-text">Time: ${orderTime}</div>
              <div class="info-subtext">Status: ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</div>
            </div>
          </div>

          <table class="table">
            <thead>
              <tr>
                <th style="width: 50%">Item</th>
                <th class="text-right">Qty</th>
                <th class="text-right">Price</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>
                    <div class="font-bold">${item.product_name}</div>
                  </td>
                  <td class="text-right">${item.quantity}</td>
                  <td class="text-right">₹${item.price}</td>
                  <td class="text-right font-bold">₹${item.total}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="totals">
            <div class="total-row">
              <span>Subtotal</span>
              <span>₹${subtotal.toLocaleString()}</span>
            </div>
            ${savings > 0 ? `
              <div class="total-row savings">
                <span>Savings</span>
                <span>-₹${savings.toLocaleString()}</span>
              </div>
            ` : ''}
            <div class="total-row final">
              <span>Total Amount</span>
              <span>₹${order.total_amount.toLocaleString()}</span>
            </div>
          </div>

          <div class="footer">
            <p>Thank you for ordering with CareSakhi!</p>
            <p>Supplier: ${order.distributor_name || 'CareSakhi Direct (Admin)'}</p>
            <p>Generated on ${new Date().toLocaleString('en-IN')}</p>
          </div>
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({
      html,
      base64: false,
    });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        UTI: '.pdf',
        mimeType: 'application/pdf',
        dialogTitle: `Receipt_${order.order_number}`,
      });
    }
  } catch (error) {
    console.error('Error generating receipt PDF:', error);
    throw error;
  }
};
