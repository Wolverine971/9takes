// src/lib/email/emailShell.ts
// The HTML wrapper every 9takes-code email is sent in. Pure (no env, no
// server imports) so admin pages can preview exactly what will be sent.
// generateEmailHtml in base-template.ts is the server entry point.

export type EmailShellOptions = {
	subject: string;
	/** Body HTML, already personalised. */
	content: string;
	preheader?: string;
	trackingPixelUrl?: string;
	unsubscribeUrl?: string;
	includeFooter?: boolean;
	footerAddress?: string;
	year?: number;
	/**
	 * `card` (default): the branded shell, a white card on grey with the 9takes header.
	 * `plain`: nothing but the words, for a note that should read as typed by a person.
	 * The unsubscribe line and mailing address stay, as one small line.
	 */
	layout?: EmailLayout;
};

export type EmailLayout = 'card' | 'plain';

const PLAIN_FONT =
	"-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

function renderPlainEmailShell(options: EmailShellOptions): string {
	const {
		subject,
		content,
		preheader = '',
		trackingPixelUrl,
		unsubscribeUrl,
		includeFooter = true,
		footerAddress
	} = options;
	const escapeHtml = escapeEmailHtml;
	const footerParts = [
		unsubscribeUrl
			? `You are receiving this because you signed up for 9takes. <a href="${escapeHtml(unsubscribeUrl)}" style="color: #8a8f98; text-decoration: underline;">Unsubscribe</a>.`
			: '',
		footerAddress ? escapeHtml(footerAddress) : ''
	].filter(Boolean);

	return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(subject)}</title>
  <style>
    .email-content p { margin: 0 0 16px; }
  </style>
</head>
<body style="margin: 0; padding: 0;">
  <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all; opacity: 0; color: transparent; font-size: 1px; line-height: 1px;">
    ${preheader ? escapeHtml(preheader) : ''}
    ${'&nbsp;'.repeat(100)}
  </div>
  <div class="email-content" style="max-width: 600px; padding: 16px; font-family: ${PLAIN_FONT}; font-size: 16px; line-height: 1.55;">
    ${content}
  </div>
  ${
		includeFooter && footerParts.length > 0
			? `<div style="max-width: 600px; padding: 24px 16px 16px; font-family: ${PLAIN_FONT}; font-size: 12px; line-height: 1.5; color: #8a8f98;">
    ${footerParts.join(' ')}
  </div>`
			: ''
	}
  ${trackingPixelUrl ? `<img src="${escapeHtml(trackingPixelUrl)}" width="1" height="1" style="display:block;width:1px;height:1px;border:0;" alt="">` : ''}
</body>
</html>`;
}

export function escapeEmailHtml(text: string): string {
	const htmlEntities: Record<string, string> = {
		'&': '&amp;',
		'<': '&lt;',
		'>': '&gt;',
		'"': '&quot;',
		"'": '&#39;'
	};
	return text.replace(/[&<>"']/g, (char) => htmlEntities[char]);
}

export function renderEmailShell(options: EmailShellOptions): string {
	if (options.layout === 'plain') return renderPlainEmailShell(options);

	const {
		subject,
		content: processedContent,
		preheader = '',
		trackingPixelUrl,
		unsubscribeUrl,
		includeFooter = true,
		footerAddress,
		year = new Date().getFullYear()
	} = options;
	const escapeHtml = escapeEmailHtml;

	return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>${escapeHtml(subject)}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    /* Reset */
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #f6f7f9; }

    /* Content */
    .email-body { background-color: #ffffff; }
    .email-content { color: #22252b; font-size: 16px; line-height: 1.62; }
    .email-content h1 { font-size: 24px; font-weight: 650; margin: 0 0 20px; color: #121417; }
    .email-content h2 { font-size: 20px; font-weight: 650; margin: 20px 0 15px; color: #121417; }
    .email-content p { margin: 0 0 16px; }
    .email-content a { color: #0f766e; text-decoration: underline; }
    .email-content ul, .email-content ol { margin: 0 0 16px; padding-left: 24px; }
    .email-content li { margin-bottom: 8px; }

    /* Button: Cold Light indigo. A near-black button vanished when Gmail/Outlook
       apps auto-darken the white card; a mid-tone fill stays visible in both modes. */
    .button { display: inline-block; padding: 12px 20px; background-color: #6331FB; color: #ffffff !important; text-decoration: none !important; border-radius: 6px; font-weight: 650; }

    /* Responsive */
    @media screen and (max-width: 600px) {
      .email-wrapper { padding: 16px !important; }
      .email-body-inner { padding: 24px !important; }
      .email-footer { padding: 20px 24px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f6f7f9;">
  <!-- Preheader -->
  <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all; opacity: 0; color: transparent; font-size: 1px; line-height: 1px;">
    ${preheader ? escapeHtml(preheader) : ''}
    ${'&nbsp;'.repeat(100)}
  </div>

  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f6f7f9;">
    <tr>
      <td class="email-wrapper" style="padding: 30px 20px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" align="center" style="width: 100%; max-width: 600px; margin: 0 auto;">

          <!-- Brand -->
          <tr>
            <td style="padding: 0 0 16px; text-align: left;">
              <a href="https://9takes.com" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #121417; font-size: 18px; font-weight: 700; letter-spacing: 0; text-decoration: none;">
                9takes
              </a>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td class="email-body" style="background-color: #ffffff; border-radius: 8px; border: 1px solid #e5e7eb;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr>
                  <td class="email-body-inner" style="padding: 40px;">
                    <div class="email-content" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.6; color: #333333;">
                      ${processedContent}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          ${
						includeFooter
							? `<!-- Footer -->
          <tr>
            <td class="email-footer" style="padding: 22px 4px 0; text-align: left;">
              <p style="margin: 0 0 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 12px; line-height: 1.5; color: #69707a;">
                9takes - See the emotions behind every take
              </p>
              ${
								unsubscribeUrl
									? `<p style="margin: 0 0 8px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 12px; line-height: 1.5; color: #69707a;">
                You are receiving this because you signed up for 9takes. <a href="${escapeHtml(unsubscribeUrl)}" style="color: #69707a; text-decoration: underline;">Unsubscribe</a>.
              </p>`
									: ''
							}
              <p style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 12px; line-height: 1.5; color: #69707a;">
                &copy; ${year} 9takes. All rights reserved.
              </p>
              ${
								footerAddress
									? `<p style="margin: 8px 0 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 12px; line-height: 1.5; color: #69707a;">
                ${escapeHtml(footerAddress)}
              </p>`
									: ''
							}
            </td>
          </tr>`
							: ''
					}

        </table>
      </td>
    </tr>
  </table>

  <!-- Tracking Pixel -->
  ${trackingPixelUrl ? `<img src="${escapeHtml(trackingPixelUrl)}" width="1" height="1" style="display:block;width:1px;height:1px;border:0;" alt="">` : ''}
</body>
</html>`;
}
