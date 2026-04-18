import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const Razorpay = require('razorpay');
import { OrdersService } from '../orders/orders.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { PaymentStatus } from '../orders/order.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../orders/order.entity';

@Injectable()
export class PaymentsService {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private razorpay: any;

  constructor(
    private configService: ConfigService,
    private ordersService: OrdersService,
    private subscriptionsService: SubscriptionsService,
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
  ) {
    this.razorpay = new Razorpay({
      key_id: this.configService.get('RAZORPAY_KEY_ID'),
      key_secret: this.configService.get('RAZORPAY_KEY_SECRET'),
    });
  }

  async createOrderPayment(orderId: string) {
    const order = await this.ordersService.findById(orderId);
    const amountInPaise = Math.round(Number(order.total) * 100);

    try {
      const razorpayOrder = await this.razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: order.orderNumber,
        notes: { orderId: order.id },
      });

      await this.ordersService.updateRazorpayDetails(orderId, razorpayOrder.id);

      return {
        razorpayOrderId: razorpayOrder.id,
        amount: amountInPaise,
        currency: 'INR',
        keyId: this.configService.get('RAZORPAY_KEY_ID'),
        orderNumber: order.orderNumber,
      };
    } catch (err) {
      throw new InternalServerErrorException('Failed to create Razorpay order');
    }
  }

  async verifyOrderPayment(
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string,
    orderId: string,
  ) {
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', this.configService.get('RAZORPAY_KEY_SECRET'))
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      throw new BadRequestException('Invalid payment signature');
    }

    await this.ordersRepository.update(orderId, {
      paymentStatus: PaymentStatus.PAID,
      razorpayPaymentId,
    });

    return { success: true, message: 'Payment verified successfully' };
  }

  async createSubscriptionPayment(subscriptionId: string) {
    const subs = await this.subscriptionsService.getUserSubscriptions(subscriptionId);
    // For subscription payment, create a one-time Razorpay order
    const subscription = subs[0];
    const amountInPaise = Math.round(Number(subscription.plan.price) * 100);

    const razorpayOrder = await this.razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `sub_${subscriptionId}`,
    });

    return {
      razorpayOrderId: razorpayOrder.id,
      amount: amountInPaise,
      currency: 'INR',
      keyId: this.configService.get('RAZORPAY_KEY_ID'),
    };
  }

  async verifySubscriptionPayment(
    razorpayOrderId: string,
    razorpayPaymentId: string,
    razorpaySignature: string,
    subscriptionId: string,
  ) {
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', this.configService.get('RAZORPAY_KEY_SECRET'))
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      throw new BadRequestException('Invalid payment signature');
    }

    await this.subscriptionsService.activateSubscription(subscriptionId, razorpayPaymentId);
    return { success: true, message: 'Subscription activated' };
  }

  async handleWebhook(body: any, signature: string) {
    const secret = this.configService.get('RAZORPAY_WEBHOOK_SECRET');
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(body))
      .digest('hex');

    if (expectedSignature !== signature) {
      throw new BadRequestException('Invalid webhook signature');
    }

    const { event, payload } = body;
    if (event === 'payment.captured') {
      const paymentId = payload.payment.entity.id;
      const notes = payload.payment.entity.notes;
      if (notes?.orderId) {
        await this.ordersRepository.update(notes.orderId, {
          paymentStatus: PaymentStatus.PAID,
          razorpayPaymentId: paymentId,
        });
      }
    }

    return { received: true };
  }
}
