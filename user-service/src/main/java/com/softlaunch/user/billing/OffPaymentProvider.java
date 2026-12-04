package com.softlaunch.user.billing;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/** softlaunch.billing.provider=off: a live server whose Razorpay keys aren't set yet. Nothing can be bought or confirmed. */
@Component
@ConditionalOnProperty(name = "softlaunch.billing.provider", havingValue = "off")
class OffPaymentProvider implements PaymentProvider {

    @Override
    public String name() {
        return "off";
    }

    @Override
    public ProviderOrder createOrder(Purchase purchase) {
        throw new IllegalStateException("payments are off");   // BillingService answers "Payments are unavailable right now"
    }

    @Override
    public boolean verifyPayment(String orderId, String paymentId, String signature) {
        return false;
    }

    @Override
    public boolean verifyWebhook(String rawBody, String signature) {
        return false;
    }
}
