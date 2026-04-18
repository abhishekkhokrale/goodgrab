import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from './cart-item.entity';
import { AddToCartDto, UpdateCartDto } from './dto/cart.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private cartRepository: Repository<CartItem>,
  ) {}

  async getCart(userId: string) {
    const items = await this.cartRepository.find({
      where: { userId },
      relations: ['product', 'product.category'],
      order: { createdAt: 'DESC' },
    });

    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.product.price) * item.quantity,
      0,
    );

    return { items, subtotal, itemCount: items.length };
  }

  async addToCart(userId: string, dto: AddToCartDto): Promise<CartItem> {
    let item = await this.cartRepository.findOne({
      where: { userId, productId: dto.productId },
    });

    if (item) {
      item.quantity += dto.quantity;
      return this.cartRepository.save(item);
    }

    item = this.cartRepository.create({ userId, ...dto });
    return this.cartRepository.save(item);
  }

  async updateItem(userId: string, itemId: string, dto: UpdateCartDto): Promise<CartItem | null> {
    const item = await this.cartRepository.findOne({ where: { id: itemId, userId } });
    if (!item) throw new NotFoundException('Cart item not found');

    if (dto.quantity === 0) {
      await this.cartRepository.remove(item);
      return null;
    }

    item.quantity = dto.quantity;
    return this.cartRepository.save(item);
  }

  async removeItem(userId: string, itemId: string): Promise<void> {
    const item = await this.cartRepository.findOne({ where: { id: itemId, userId } });
    if (!item) throw new NotFoundException('Cart item not found');
    await this.cartRepository.remove(item);
  }

  async clearCart(userId: string): Promise<void> {
    await this.cartRepository.delete({ userId });
  }
}
