import {
  Controller, Post, Body, Param, UseGuards,
  Headers, RawBodyRequest, Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class VerifyPaymentDto {
  @ApiProperty()
  @IsString()
  razorpayOrderId: string;

  @ApiProperty()
  @IsString()
  razorpayPaymentId: string;

  @ApiProperty()
  @IsString()
  razorpaySignature: string;
}

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post('order/:orderId/create')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create Razorpay order for checkout' })
  createOrderPayment(@Param('orderId') orderId: string) {
    return this.paymentsService.createOrderPayment(orderId);
  }

  @Post('order/:orderId/verify')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Verify order payment signature' })
  verifyOrderPayment(
    @Param('orderId') orderId: string,
    @Body() dto: VerifyPaymentDto,
  ) {
    return this.paymentsService.verifyOrderPayment(
      dto.razorpayOrderId,
      dto.razorpayPaymentId,
      dto.razorpaySignature,
      orderId,
    );
  }

  @Post('subscription/:subId/create')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create Razorpay payment for subscription' })
  createSubscriptionPayment(@Param('subId') subId: string) {
    return this.paymentsService.createSubscriptionPayment(subId);
  }

  @Post('subscription/:subId/verify')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Verify subscription payment signature' })
  verifySubscriptionPayment(
    @Param('subId') subId: string,
    @Body() dto: VerifyPaymentDto,
  ) {
    return this.paymentsService.verifySubscriptionPayment(
      dto.razorpayOrderId,
      dto.razorpayPaymentId,
      dto.razorpaySignature,
      subId,
    );
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Razorpay webhook handler' })
  handleWebhook(
    @Body() body: any,
    @Headers('x-razorpay-signature') signature: string,
  ) {
    return this.paymentsService.handleWebhook(body, signature);
  }
}
