import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from './order.entity';
import { OrderItem } from './order-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { CartService } from '../cart/cart.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemsRepository: Repository<OrderItem>,
    private cartService: CartService,
  ) {}

  private generateOrderNumber(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `GG-${timestamp}-${random}`;
  }

  async createFromCart(userId: string, dto: CreateOrderDto): Promise<Order> {
    const cart = await this.cartService.getCart(userId);
    if (cart.items.length === 0) throw new BadRequestException('Cart is empty');

    const subtotal = cart.subtotal;
    const deliveryCharge = subtotal >= 500 ? 0 : 40;
    const total = subtotal + deliveryCharge;

    const order = this.ordersRepository.create({
      orderNumber: this.generateOrderNumber(),
      userId,
      subtotal,
      deliveryCharge,
      discount: 0,
      total,
      ...dto,
    });

    const savedOrder = await this.ordersRepository.save(order);

    const orderItems = cart.items.map((cartItem) =>
      this.orderItemsRepository.create({
        orderId: savedOrder.id,
        productId: cartItem.productId,
        productName: cartItem.product.name,
        price: cartItem.product.price,
        quantity: cartItem.quantity,
        total: Number(cartItem.product.price) * cartItem.quantity,
      }),
    );

    await this.orderItemsRepository.save(orderItems);
    await this.cartService.clearCart(userId);

    return this.findById(savedOrder.id);
  }

  async findByUser(userId: string): Promise<Order[]> {
    return this.ordersRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: ['items', 'items.product'],
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async updateRazorpayDetails(orderId: string, razorpayOrderId: string): Promise<Order> {
    await this.ordersRepository.update(orderId, { razorpayOrderId });
    return this.findById(orderId);
  }

  async updateStatus(orderId: string, status: OrderStatus): Promise<Order> {
    await this.ordersRepository.update(orderId, { status });
    return this.findById(orderId);
  }

  async findAll(): Promise<Order[]> {
    return this.ordersRepository.find({ order: { createdAt: 'DESC' } });
  }
}
