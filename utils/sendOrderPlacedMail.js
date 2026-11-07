
const sendEmail = require('../utils/sendEmail');
const { orderPlacedTemplate } = require('../utils/emailTemplates');

const sendOrderPlacedMail = async (order) => {

    if (!order?.userId?.email) {
        console.log('Order email skipped: user email missing');
        return;
    }

    const html = orderPlacedTemplate(order);

    return sendEmail(
        order.userId.email,
        'Your iTrendss Order Is Confirmed!',
        html
    );
};

module.exports = sendOrderPlacedMail;
