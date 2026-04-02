import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword, signAdminToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const action = body._action;

  // Register
  if (action === "register") {
    const { nickname, phone, password } = body;
    if (!nickname || !phone || !password) {
      return NextResponse.json({ code: 400, message: "请填写完整信息" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { phone } });
    if (existing) {
      return NextResponse.json({ code: 400, message: "手机号已注册" }, { status: 400 });
    }

    const user = await prisma.user.create({
      data: { nickname, phone, password: hashPassword(password) },
    });

    return NextResponse.json({
      code: 200,
      message: "注册成功",
      data: { id: user.id, nickname: user.nickname, phone: user.phone },
    });
  }

  // Login
  const { phone, password } = body;
  if (!phone || !password) {
    return NextResponse.json({ code: 400, message: "请输入手机号和密码" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user || !user.password || !user.status) {
    return NextResponse.json({ code: 400, message: "账号或密码错误" }, { status: 400 });
  }

  if (!user.password || !verifyPassword(password, user.password)) {
    return NextResponse.json({ code: 400, message: "账号或密码错误" }, { status: 400 });
  }

  // Reuse admin token infrastructure with different issuer context
  // In production, you'd want a separate shop token signer
  const token = await signAdminToken(user.id, user.phone || "");

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLogin: new Date() },
  });

  return NextResponse.json({
    code: 200,
    message: "登录成功",
    data: {
      token,
      user: {
        id: user.id,
        nickname: user.nickname,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        balance: user.balance,
        integral: user.integral,
      },
    },
  });
}
