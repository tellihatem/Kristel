import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/session';
import prisma from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const user = await getServerSession();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { symbol, type, amount, price } = await req.json();

    if (!symbol || !type || !amount || !price) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const totalCost = Number(amount) * Number(price);

    // Start a transaction
    const result = await prisma.$transaction(async (tx: any) => {
      // Refresh user data from DB within transaction
      const currentUser = await tx.user.findUnique({
        where: { id: user.id },
      });

      if (!currentUser) throw new Error('User not found');

      // XP per trade comes from the admin settings (SystemConfig), default 10.
      const config = await tx.systemConfig.findUnique({ where: { id: 'config' } });
      const xpGain = config?.xpPerTrade ?? 10;

      if (type === 'BUY') {
        if (Number(currentUser.virtualBalance) < totalCost) {
          throw new Error('Insufficient balance');
        }

        // Deduct balance and create trade
        await tx.user.update({
          where: { id: user.id },
          data: {
            virtualBalance: { decrement: totalCost },
            xp: { increment: xpGain },
          },
        });
      } else if (type === 'SELL') {
        // In a real app, we'd check if they have the asset to sell
        // For this virtual trade bot, we'll just allow selling and adding to balance
        await tx.user.update({
          where: { id: user.id },
          data: {
            virtualBalance: { increment: totalCost },
            xp: { increment: xpGain },
          },
        });
      } else {
        throw new Error('Invalid trade type');
      }

      // One level per 1,000 XP (what the navbar and profile progress bars show).
      // Levels never go down when XP is spent in the XP exchange.
      const newXp = currentUser.xp + xpGain;
      const earnedLevel = Math.floor(newXp / 1000) + 1;
      if (earnedLevel > currentUser.level) {
        await tx.user.update({ where: { id: user.id }, data: { level: earnedLevel } });
      }

      const trade = await tx.trade.create({
        data: {
          userId: user.id,
          symbol,
          type,
          amount,
          price,
        },
      });

      return trade;
    });

    return NextResponse.json({ success: true, trade: result });
  } catch (error: any) {
    console.error('Trade execution error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
