
const escapeHtml = (value = '') =>
    String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);

const BRAND = {
    name: 'iTrendss',
    website: 'https://itrendss.com',
    support: 'support@itrendss.com',
    background: '#f4f2ed',
    dark: '#171717',
    gold: '#c6a66b'
};

const emailLayout = (content, preview = '') => `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${BRAND.name}</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.background};font-family:Arial,Helvetica,sans-serif;color:#222;">

    <div style="display:none;max-height:0;overflow:hidden;">
        ${escapeHtml(preview)}
    </div>

    <table width="100%" cellpadding="0" cellspacing="0" border="0"
        style="background:${BRAND.background};padding:30px 12px;">
        <tr>
            <td align="center">

                <table width="100%" cellpadding="0" cellspacing="0" border="0"
                    style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;">

                    <!-- Brand Header -->
                    <tr>
                        <td align="center"
                            style="background:${BRAND.dark};padding:30px 20px;">

                            <div style="font-size:30px;font-weight:800;letter-spacing:3px;color:#ffffff;">
                                iTREND<span style="color:${BRAND.gold};">SS</span>
                            </div>

                            <div style="font-size:10px;letter-spacing:4px;color:#d6d0c5;margin-top:8px;">
                                EYEWEAR • STYLE • CONFIDENCE
                            </div>
                        </td>
                    </tr>

                    <!-- Gold separator -->
                    <tr>
                        <td style="height:4px;background:${BRAND.gold};"></td>
                    </tr>

                    <!-- Email Content -->
                    <tr>
                        <td style="padding:35px 30px;">
                            ${content}
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td align="center"
                            style="background:#171717;padding:28px 20px;color:#ffffff;">

                            <div style="font-size:17px;font-weight:bold;letter-spacing:2px;">
                                SEE THE WORLD IN STYLE.
                            </div>

                            <p style="font-size:12px;color:#c8c8c8;margin:12px 0;">
                                Thank you for choosing iTrendss.
                            </p>

                            <a href="${BRAND.website}"
                                style="color:${BRAND.gold};font-size:13px;text-decoration:none;">
                                www.itrendss.com
                            </a>

                            <p style="font-size:11px;color:#999;margin:20px 0 0;">
                                Need help? Contact us at
                                <a href="mailto:${BRAND.support}"
                                    style="color:${BRAND.gold};text-decoration:none;">
                                    ${BRAND.support}
                                </a>
                            </p>

                            <p style="font-size:10px;color:#777;margin-top:18px;">
                                © ${new Date().getFullYear()} iTrendss. All rights reserved.
                            </p>

                        </td>
                    </tr>

                </table>

            </td>
        </tr>
    </table>
</body>
</html>
`;

// --------------------------------------
// OTP VERIFICATION EMAIL
// --------------------------------------

const otpEmailTemplate = (otp, name = 'there') => {
    const content = `
        <div style="text-align:center;">

            <div style="font-size:42px;margin-bottom:15px;">✦</div>

            <h1 style="font-size:26px;color:#171717;margin:0 0 12px;">
                Welcome to iTrendss!
            </h1>

            <p style="font-size:15px;color:#666;line-height:25px;">
                Hi ${escapeHtml(name)},<br>
                You're just one step away from discovering your style.
                Use the verification code below to verify your email address.
            </p>

            <div style="background:#f7f5f0;border:1px solid #e7dfd0;border-radius:10px;padding:25px 15px;margin:30px 0;">

                <p style="font-size:11px;letter-spacing:3px;color:#888;margin:0 0 15px;">
                    YOUR VERIFICATION CODE
                </p>

                <div style="font-size:36px;font-weight:bold;letter-spacing:10px;color:#171717;">
                    ${escapeHtml(otp)}
                </div>

                <p style="font-size:12px;color:#a18450;margin:15px 0 0;">
                    VALID FOR 5 MINUTES
                </p>
            </div>

            <p style="font-size:13px;color:#777;line-height:22px;">
                For your security, never share this code with anyone.
                Our team will never ask you for your OTP.
            </p>

            <p style="font-size:14px;color:#171717;font-weight:bold;margin-top:25px;">
                Your style journey starts here.
            </p>

        </div>
    `;

    return emailLayout(content, 'Your iTrendss verification code is ready.');
};


// --------------------------------------
// ORDER PLACED EMAIL
// --------------------------------------

const orderPlacedTemplate = (order) => {

    const items = (order.items || []).map(item => `
        <tr>
            <td style="padding:14px 8px;border-bottom:1px solid #eee;">
                <div style="font-size:14px;font-weight:bold;color:#222;">
                    ${escapeHtml(item.name)}
                </div>
                <div style="font-size:12px;color:#888;margin-top:5px;">
                    Quantity: ${escapeHtml(item.quantity)}
                </div>
            </td>

            <td align="right" style="padding:14px 8px;border-bottom:1px solid #eee;font-size:14px;font-weight:bold;">
                ₹${escapeHtml(item.price)}
            </td>
        </tr>
    `).join('');

    const content = `
        <div style="text-align:center;">

            <div style="font-size:45px;margin-bottom:10px;">✦</div>

            <h1 style="font-size:27px;margin:0;color:#171717;">
                You're looking good already!
            </h1>

            <p style="font-size:15px;color:#777;line-height:24px;">
                Hi ${escapeHtml(order.userId.name || 'there')},<br>
                Your order has been successfully placed.
                We're getting everything ready for you!
            </p>

            <div style="background:#171717;border-radius:10px;padding:22px;margin:25px 0;color:#fff;">

                <p style="font-size:11px;color:#c6a66b;letter-spacing:2px;margin:0 0 10px;">
                    ORDER CONFIRMED
                </p>

                <p style="font-size:13px;color:#ddd;margin:0;">
                    ORDER ID
                </p>

                <p style="font-size:16px;font-weight:bold;margin:8px 0 0;word-break:break-all;">
                    ${escapeHtml(order._id)}
                </p>

            </div>

            <h3 style="text-align:left;font-size:17px;color:#171717;">
                Your order summary
            </h3>

            <table width="100%" cellpadding="0" cellspacing="0" border="0"
                style="border-collapse:collapse;margin-bottom:20px;">

                ${items}

            </table>

            <table width="100%" cellpadding="0" cellspacing="0" border="0"
                style="background:#f7f5f0;border-radius:8px;padding:15px;">

                <tr>
                    <td style="font-size:14px;color:#666;">
                        Total amount
                    </td>

                    <td align="right" style="font-size:21px;font-weight:bold;color:#171717;">
                        ₹${escapeHtml(order.totalAmount)}
                    </td>
                </tr>

            </table>

            <p style="font-size:13px;color:#777;margin-top:18px;">
                Payment ID: ${escapeHtml(order.paymentId || 'N/A')}
            </p>

            <a href="${BRAND.website}"
                style="display:inline-block;background:#171717;color:#fff;text-decoration:none;padding:15px 30px;border-radius:5px;font-size:13px;font-weight:bold;letter-spacing:1px;margin-top:20px;">
                CONTINUE SHOPPING
            </a>

            <p style="font-size:13px;color:#777;line-height:23px;margin-top:28px;">
                Thank you for shopping with iTrendss.<br>
                We can't wait for you to enjoy your new look!
            </p>

        </div>
    `;

    return emailLayout(content, 'Your iTrendss order has been placed successfully.');
};


// --------------------------------------
// ORDER STATUS EMAIL
// --------------------------------------

const statusDetails = {
    processing: {
        title: 'Your order is getting ready!',
        message: 'We have received your order and our team is now processing it.',
        icon: '🛒',
        label: 'ORDER PROCESSING'
    },

    confirmed: {
        title: 'Your order is confirmed!',
        message: 'Great news! Your order is confirmed and will be packed soon.',
        icon: '✓',
        label: 'ORDER CONFIRMED'
    },

    shipped: {
        title: 'Your style is on its way!',
        message: 'Your order has been shipped. Get ready to receive your new favourite look!',
        icon: '🚚',
        label: 'ORDER SHIPPED'
    },

    deliveryday: {
        title: 'Your order is almost there!',
        message: 'Your package is out for delivery today. Keep your phone nearby!',
        icon: '📦',
        label: 'OUT FOR DELIVERY'
    },

    complete: {
        title: 'Looking good! Enjoy your order.',
        message: 'Your order has been delivered successfully. We hope you love your new eyewear!',
        icon: '✦',
        label: 'ORDER DELIVERED'
    }
};

const orderStatusTemplate = (order, status) => {

    const details = statusDetails[status];

    const items = (order.items || []).map(item => `
        <tr>
            <td style="padding:12px 8px;border-bottom:1px solid #eee;">
                <strong>${escapeHtml(item.name)}</strong>
                <div style="font-size:12px;color:#888;margin-top:5px;">
                    Qty: ${escapeHtml(item.quantity)}
                </div>
            </td>
            <td align="right" style="padding:12px 8px;border-bottom:1px solid #eee;">
                ₹${escapeHtml(item.price)}
            </td>
        </tr>
    `).join('');

    const content = `
        <div style="text-align:center;">

            <div style="font-size:45px;margin-bottom:12px;">
                ${details.icon}
            </div>

            <div style="display:inline-block;background:#f7f5f0;color:#a18450;padding:9px 18px;border-radius:30px;font-size:11px;font-weight:bold;letter-spacing:2px;">
                ${details.label}
            </div>

            <h1 style="font-size:26px;color:#171717;margin:22px 0 12px;">
                ${details.title}
            </h1>

            <p style="font-size:15px;color:#777;line-height:25px;">
                Hi ${escapeHtml(order.userId.name || 'there')},<br>
                ${details.message}
            </p>

            <div style="background:#171717;color:white;padding:22px;border-radius:9px;margin:25px 0;">

                <p style="font-size:11px;letter-spacing:2px;color:#c6a66b;margin:0 0 10px;">
                    YOUR ORDER ID
                </p>

                <p style="font-size:15px;font-weight:bold;margin:0;word-break:break-all;">
                    ${escapeHtml(order._id)}
                </p>

            </div>

            <h3 style="text-align:left;color:#171717;font-size:17px;">
                Order details
            </h3>

            <table width="100%" cellpadding="0" cellspacing="0" border="0"
                style="border-collapse:collapse;text-align:left;">

                ${items}

            </table>

            <div style="background:#f7f5f0;padding:15px;margin-top:15px;border-radius:8px;text-align:left;">
                <span style="font-size:13px;color:#777;">Order total</span>
                <strong style="float:right;font-size:18px;color:#171717;">
                    ₹${escapeHtml(order.totalAmount)}
                </strong>
            </div>

            <a href="${BRAND.website}"
                style="display:inline-block;background:#171717;color:#fff;text-decoration:none;padding:15px 30px;border-radius:5px;font-size:13px;font-weight:bold;letter-spacing:1px;margin-top:25px;">
                VISIT iTRENDSS
            </a>

        </div>
    `;

    return emailLayout(content, details.message);
};


// Add these functions to utils/emailTemplates.js

// --------------------------------------
// EMAIL VERIFIED TEMPLATE
// --------------------------------------

const emailVerifiedTemplate = (name = 'there') => {
    const content = `
        <div style="text-align:center;">
            <div style="font-size:48px;color:#c6a66b;">✓</div>

            <h1 style="font-size:27px;color:#171717;">
                You're all set!
            </h1>

            <p style="font-size:15px;color:#666;line-height:26px;">
                Hi ${escapeHtml(name)},<br>
                Your email address has been successfully verified.
                Welcome to the iTrendss family!
            </p>

            <div style="background:#f7f5f0;padding:22px;border-radius:10px;margin:25px 0;">
                <h2 style="font-size:19px;color:#171717;margin:0 0 10px;">
                    Your style journey begins now.
                </h2>
                <p style="font-size:13px;color:#777;margin:0;">
                    Explore eyewear that matches your personality.
                </p>
            </div>

            <a href="${BRAND.website}"
                style="display:inline-block;background:#171717;color:#fff;text-decoration:none;padding:15px 30px;border-radius:5px;font-size:13px;font-weight:bold;">
                EXPLORE iTRENDSS
            </a>
        </div>
    `;

    return emailLayout(content, 'Your iTrendss email is verified. Welcome!');
};


// --------------------------------------
// RESEND OTP TEMPLATE
// --------------------------------------

const resendOtpEmailTemplate = (otp, name = 'there') => {
    const content = `
        <div style="text-align:center;">
            <div style="font-size:42px;color:#c6a66b;">✦</div>

            <h1 style="font-size:26px;color:#171717;">
                Your new verification code
            </h1>

            <p style="font-size:15px;color:#666;line-height:25px;">
                Hi ${escapeHtml(name)},<br>
                Here is your new iTrendss verification code.
            </p>

            <div style="background:#f7f5f0;border:1px solid #e7dfd0;border-radius:10px;padding:25px;margin:25px 0;">
                <p style="font-size:11px;letter-spacing:3px;color:#888;">
                    YOUR NEW OTP
                </p>

                <div style="font-size:36px;font-weight:bold;letter-spacing:10px;color:#171717;">
                    ${escapeHtml(otp)}
                </div>

                <p style="font-size:12px;color:#a18450;margin-bottom:0;">
                    VALID FOR 5 MINUTES
                </p>
            </div>

            <p style="font-size:13px;color:#777;line-height:22px;">
                If you did not request this code, you can safely ignore this email.
                Never share your OTP with anyone.
            </p>
        </div>
    `;

    return emailLayout(content, 'Your new iTrendss OTP is ready.');
};


// --------------------------------------
// FORGOT PASSWORD TEMPLATE
// --------------------------------------

const forgotPasswordTemplate = (name, resetLink) => {
    const content = `
        <div style="text-align:center;">
            <div style="font-size:42px;color:#c6a66b;">✦</div>

            <h1 style="font-size:26px;color:#171717;">
                Forgot your password?
            </h1>

            <p style="font-size:15px;color:#666;line-height:25px;">
                Hi ${escapeHtml(name || 'there')},<br>
                We received a request to reset your iTrendss account password.
            </p>

            <div style="background:#f7f5f0;padding:22px;border-radius:10px;margin:25px 0;">
                <p style="font-size:14px;color:#555;line-height:23px;">
                    Click below to create a new password.
                    This reset link is valid for 1 hour.
                </p>

                <a href="${escapeHtml(resetLink)}"
                    style="display:inline-block;background:#171717;color:#fff;text-decoration:none;padding:15px 30px;border-radius:5px;font-size:13px;font-weight:bold;margin-top:12px;">
                    RESET MY PASSWORD
                </a>
            </div>

            <p style="font-size:12px;color:#888;line-height:21px;">
                If you did not request a password reset, please ignore this email.
                Your current password will remain unchanged.
            </p>
        </div>
    `;

    return emailLayout(content, 'Reset your iTrendss account password.');
};



module.exports = {
    otpEmailTemplate,
    orderPlacedTemplate,
    orderStatusTemplate,
    emailVerifiedTemplate,
    resendOtpEmailTemplate,
    forgotPasswordTemplate
};
