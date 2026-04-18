import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SubscriptionPlan } from './subscription-plan.entity';
import { UserSubscription, SubscriptionStatus } from './user-subscription.entity';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(SubscriptionPlan)
    private plansRepository: Repository<SubscriptionPlan>,
    @InjectRepository(UserSubscription)
    private userSubsRepository: Repository<UserSubscription>,
  ) {}

  async getPlans(): Promise<SubscriptionPlan[]> {
    return this.plansRepository.find({ where: { isActive: true } });
  }

  async getPlanById(id: string): Promise<SubscriptionPlan> {
    const plan = await this.plansRepository.findOne({ where: { id } });
    if (!plan) throw new NotFoundException('Plan not found');
    return plan;
  }

  async subscribe(userId: string, planId: string): Promise<UserSubscription> {
    const plan = await this.getPlanById(planId);
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + plan.durationDays);

    const subscription = this.userSubsRepository.create({
      userId,
      planId,
      startDate,
      endDate,
      status: SubscriptionStatus.PENDING,
    });
    return this.userSubsRepository.save(subscription);
  }

  async getUserSubscriptions(userId: string): Promise<UserSubscription[]> {
    return this.userSubsRepository.find({
      where: { userId },
      relations: ['plan'],
      order: { createdAt: 'DESC' },
    });
  }

  async activateSubscription(subId: string, razorpayPaymentId: string): Promise<UserSubscription> {
    await this.userSubsRepository.update(subId, {
      status: SubscriptionStatus.ACTIVE,
      razorpayPaymentId,
    });
    return this.userSubsRepository.findOne({ where: { id: subId }, relations: ['plan'] });
  }

  async createPlan(data: Partial<SubscriptionPlan>): Promise<SubscriptionPlan> {
    const plan = this.plansRepository.create(data);
    return this.plansRepository.save(plan);
  }
}
