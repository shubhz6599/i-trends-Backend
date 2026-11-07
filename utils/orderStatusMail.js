
const sendEmail = require('./sendEmail');

const {
    orderStatusTemplate
} = require('./emailTemplates');

const statusSubjects = {
    processing: 'Your iTrendss Order Is Being Processed',
    confirmed: 'Your iTrendss Order Is Confirmed',
    shipped: 'Your iTrendss Order Has Shipped',
    deliveryday: 'Your iTrendss Order Is Out for Delivery',
    complete: 'Your iTrendss Order Has Been Delivered'
};

const sendOrderStatusMail = async (order, status) => {

    if (!order?.userId?.email) {
        console.log('Order email skipped: user email missing');
        return;
    }

    if (!statusSubjects[status]) {
        console.log('Invalid order status:', status);
        return;
    }

    const html = orderStatusTemplate(order, status);

    return sendEmail(
        order.userId.email,
        statusSubjects[status],
        html
    );
};

module.exports = sendOrderStatusMail;
