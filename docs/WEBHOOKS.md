# Webhook Setup Guide

This guide covers setting up webhooks for payment processors and other third-party integrations.

## Stripe Webhooks

### Development Setup

1. **Install Stripe CLI**

```bash
# macOS
brew install stripe/stripe-cli/stripe

# Linux
wget https://github.com/stripe/stripe-cli/releases/download/vX.X.X/stripe_X.X.X_linux_x86_64.tar.gz
tar -xvf stripe_X.X.X_linux_x86_64.tar.gz
```

2. **Login to Stripe CLI**

```bash
stripe login
```

3. **Forward events to local backend**

```bash
stripe listen --forward-to http://localhost:4000/api/webhooks/stripe
```

This will output a webhook signing secret (whsec_...). Add it to your `.env`:

```env
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

### Production Setup

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/webhooks)
2. Click "Add endpoint"
3. Enter endpoint URL: `https://your-api.com/api/webhooks/stripe`
4. Select events to listen to:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copy the signing secret and add to production environment variables

### Backend Implementation

```typescript
// src/webhooks/stripe.controller.ts
import { Controller, Post, Req, Headers, BadRequestException } from '@nestjs/common';
import { Request } from 'express';
import Stripe from 'stripe';

@Controller('webhooks')
export class StripeWebhookController {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }

  @Post('stripe')
  async handleStripeWebhook(
    @Req() request: Request,
    @Headers('stripe-signature') signature: string,
  ) {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    
    let event: Stripe.Event;
    
    try {
      event = this.stripe.webhooks.constructEvent(
        request.body,
        signature,
        webhookSecret,
      );
    } catch (err) {
      throw new BadRequestException(`Webhook Error: ${err.message}`);
    }

    switch (event.type) {
      case 'payment_intent.succeeded':
        await this.handlePaymentSucceeded(event.data.object);
        break;
      case 'payment_intent.payment_failed':
        await this.handlePaymentFailed(event.data.object);
        break;
      // Handle other events
    }

    return { received: true };
  }

  private async handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent) {
    // Update order status, send confirmation email, etc.
  }

  private async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
    // Handle failed payment
  }
}
```

### Testing Webhooks

```bash
# Send a test event
stripe trigger payment_intent.succeeded
```

## PayPal Webhooks

### Development Setup

PayPal doesn't support localhost webhooks directly. Use a tunneling service like ngrok:

```bash
# Install ngrok
brew install ngrok

# Start ngrok tunnel
ngrok http 4000

# Copy the HTTPS URL (e.g., https://abc123.ngrok.io)
```

### Production Setup

1. Go to [PayPal Developer Dashboard](https://developer.paypal.com/dashboard)
2. Navigate to Apps & Credentials
3. Select your app
4. Click "Add Webhook"
5. Enter webhook URL: `https://your-api.com/api/webhooks/paypal`
6. Select event types:
   - `PAYMENT.CAPTURE.COMPLETED`
   - `PAYMENT.CAPTURE.DENIED`
   - `PAYMENT.CAPTURE.REFUNDED`
   - `CHECKOUT.ORDER.APPROVED`
   - `CHECKOUT.ORDER.COMPLETED`
7. Save and copy the Webhook ID

### Backend Implementation

```typescript
// src/webhooks/paypal.controller.ts
import { Controller, Post, Body, Headers } from '@nestjs/common';
import * as crypto from 'crypto';

@Controller('webhooks')
export class PayPalWebhookController {
  @Post('paypal')
  async handlePayPalWebhook(
    @Body() body: any,
    @Headers() headers: any,
  ) {
    // Verify webhook signature
    const verified = await this.verifyWebhook(body, headers);
    if (!verified) {
      throw new BadRequestException('Invalid webhook signature');
    }

    const eventType = body.event_type;

    switch (eventType) {
      case 'PAYMENT.CAPTURE.COMPLETED':
        await this.handlePaymentCompleted(body);
        break;
      case 'PAYMENT.CAPTURE.DENIED':
        await this.handlePaymentDenied(body);
        break;
      // Handle other events
    }

    return { received: true };
  }

  private async verifyWebhook(body: any, headers: any): Promise<boolean> {
    // Implement PayPal webhook verification
    // See: https://developer.paypal.com/api/rest/webhooks/
    return true;
  }
}
```

## Webhook Security Best Practices

### 1. Verify Signatures

Always verify webhook signatures to ensure requests are from the legitimate source:

```typescript
// Stripe
const event = stripe.webhooks.constructEvent(body, signature, secret);

// PayPal
const verified = await paypal.webhooks.verify(headers, body, webhookId);
```

### 2. Use HTTPS

Never use HTTP for webhook endpoints in production. Always use HTTPS.

### 3. Implement Idempotency

Handle duplicate webhook events gracefully:

```typescript
async handleWebhook(event: any) {
  const exists = await this.db.webhookEvents.findOne({
    where: { externalId: event.id }
  });
  
  if (exists) {
    return { received: true, duplicate: true };
  }
  
  // Process event
  await this.db.webhookEvents.create({
    externalId: event.id,
    type: event.type,
    processed: true
  });
}
```

### 4. Handle Retries

Payment processors will retry failed webhooks. Implement proper error handling:

```typescript
@Post('webhook')
async handleWebhook(@Body() body: any) {
  try {
    await this.processWebhook(body);
    return { received: true };
  } catch (error) {
    // Log error but return 200 to prevent retries for non-transient errors
    if (error instanceof ValidationError) {
      return { received: true, error: 'Invalid data' };
    }
    // Throw error for transient issues to trigger retry
    throw error;
  }
}
```

### 5. Use Background Jobs

Process webhooks asynchronously:

```typescript
@Post('webhook')
async handleWebhook(@Body() body: any) {
  // Add to queue for processing
  await this.queueService.addWebhookJob(body);
  
  // Return immediately
  return { received: true };
}
```

## Monitoring Webhooks

### Log All Webhooks

```typescript
@Post('webhook')
async handleWebhook(@Body() body: any) {
  await this.logger.log({
    type: 'webhook_received',
    provider: 'stripe',
    eventType: body.type,
    eventId: body.id,
    timestamp: new Date(),
  });
  
  // Process webhook
}
```

### Set Up Alerts

Configure alerts for:
- Failed webhook processing
- Missing webhook signatures
- Unexpected event types
- High retry rates

### Dashboard Monitoring

Create a webhook monitoring dashboard showing:
- Total webhooks received
- Success/failure rates
- Processing times
- Event type distribution

## Troubleshooting

### Webhooks Not Arriving

1. Check webhook URL is publicly accessible
2. Verify URL in provider dashboard
3. Check firewall/security group rules
4. Review provider webhook logs

### Signature Verification Failing

1. Ensure webhook secret is correct
2. Check you're using raw request body
3. Verify timestamp hasn't expired
4. Check for proxy/middleware modifying request

### Duplicate Events

1. Implement idempotency keys
2. Store processed event IDs
3. Handle retries gracefully

## Testing

### Unit Tests

```typescript
describe('StripeWebhookController', () => {
  it('should process payment_intent.succeeded', async () => {
    const event = {
      type: 'payment_intent.succeeded',
      data: { object: { id: 'pi_123' } }
    };
    
    await controller.handleWebhook(event, 'valid_signature');
    
    expect(paymentService.markAsPaid).toHaveBeenCalledWith('pi_123');
  });
});
```

### Integration Tests

```bash
# Use Stripe CLI to send test events
stripe trigger payment_intent.succeeded

# Check logs
docker compose logs backend | grep webhook
```

## Additional Resources

- [Stripe Webhooks Documentation](https://stripe.com/docs/webhooks)
- [PayPal Webhooks Documentation](https://developer.paypal.com/api/rest/webhooks/)
- [Webhook Security Best Practices](https://webhooks.fyi/)
