/**
 * Database seed script — creates initial admin, role, and menu data.
 * Run: npx prisma db seed
 */
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashSync } from "bcryptjs";

const adapter = new PrismaPg(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // 1. Create default menus
  const menuData = [
    { id: 1, parentId: 0, name: "控制台", icon: "LayoutDashboard", path: "/admin", menuType: 1, sort: 0 },
    { id: 2, parentId: 0, name: "用户管理", icon: "Users", path: "/admin/users", menuType: 1, sort: 1 },
    { id: 3, parentId: 0, name: "商品管理", icon: "Package", path: "/admin/products", menuType: 1, sort: 2 },
    { id: 4, parentId: 3, name: "商品列表", path: "/admin/products", menuType: 2, sort: 0 },
    { id: 5, parentId: 3, name: "商品分类", path: "/admin/products/category", menuType: 2, sort: 1 },
    { id: 6, parentId: 3, name: "商品评论", path: "/admin/products/comments", menuType: 2, sort: 2 },
    { id: 7, parentId: 3, name: "运费模板", path: "/admin/products/shipping", menuType: 2, sort: 3 },
    { id: 8, parentId: 0, name: "订单管理", icon: "ShoppingCart", path: "/admin/orders", menuType: 1, sort: 3 },
    { id: 9, parentId: 0, name: "营销管理", icon: "Megaphone", path: "/admin/marketing", menuType: 1, sort: 4 },
    { id: 10, parentId: 9, name: "优惠券", path: "/admin/marketing/coupons", menuType: 2, sort: 0 },
    { id: 11, parentId: 9, name: "积分管理", path: "/admin/marketing/points", menuType: 2, sort: 1 },
    { id: 12, parentId: 9, name: "砍价活动", path: "/admin/marketing/bargain", menuType: 2, sort: 2 },
    { id: 13, parentId: 9, name: "拼团活动", path: "/admin/marketing/group-buy", menuType: 2, sort: 3 },
    { id: 14, parentId: 9, name: "秒杀活动", path: "/admin/marketing/flash-sale", menuType: 2, sort: 4 },
    { id: 15, parentId: 9, name: "充值方案", path: "/admin/marketing/recharge", menuType: 2, sort: 5 },
    { id: 16, parentId: 9, name: "签到配置", path: "/admin/marketing/sign-in", menuType: 2, sort: 6 },
    { id: 17, parentId: 0, name: "分销管理", icon: "Share2", path: "/admin/distribution", menuType: 1, sort: 5 },
    { id: 18, parentId: 0, name: "财务管理", icon: "Wallet", path: "/admin/finance", menuType: 1, sort: 6 },
    { id: 19, parentId: 0, name: "内容管理", icon: "FileText", path: "/admin/content", menuType: 1, sort: 7 },
    { id: 20, parentId: 0, name: "客服管理", icon: "Headphones", path: "/admin/service", menuType: 1, sort: 8 },
    { id: 21, parentId: 0, name: "装修管理", icon: "Paintbrush", path: "/admin/decoration", menuType: 1, sort: 9 },
    { id: 22, parentId: 0, name: "系统设置", icon: "Settings", path: "/admin/settings", menuType: 1, sort: 10 },
    { id: 23, parentId: 22, name: "系统配置", path: "/admin/settings/config", menuType: 2, sort: 0 },
    { id: 24, parentId: 22, name: "管理员", path: "/admin/settings/admins", menuType: 2, sort: 1 },
    { id: 25, parentId: 22, name: "角色管理", path: "/admin/settings/roles", menuType: 2, sort: 2 },
    { id: 26, parentId: 22, name: "菜单管理", path: "/admin/settings/menus", menuType: 2, sort: 3 },
    { id: 27, parentId: 0, name: "系统维护", icon: "Wrench", path: "/admin/maintenance", menuType: 1, sort: 11 },
    { id: 28, parentId: 27, name: "操作日志", path: "/admin/maintenance/logs", menuType: 2, sort: 0 },
    { id: 29, parentId: 27, name: "文件管理", path: "/admin/maintenance/files", menuType: 2, sort: 1 },
  ];

  for (const menu of menuData) {
    await prisma.systemMenu.upsert({
      where: { id: menu.id },
      update: menu,
      create: menu,
    });
  }
  console.log(`  Created ${menuData.length} menus`);

  // 2. Create super admin role with all menus
  const superRole = await prisma.systemRole.upsert({
    where: { name: "超级管理员" },
    update: {},
    create: {
      name: "超级管理员",
      remark: "拥有所有权限",
      status: true,
    },
  });

  // Assign all menus to super role
  await prisma.systemRoleMenu.deleteMany({
    where: { roleId: superRole.id },
  });
  await prisma.systemRoleMenu.createMany({
    data: menuData.map((m) => ({
      roleId: superRole.id,
      menuId: m.id,
    })),
  });
  console.log(`  Created role: ${superRole.name}`);

  // 3. Create default admin account
  const adminAccount = "admin";
  const adminPassword = hashSync("onetech123", 10);

  const admin = await prisma.systemAdmin.upsert({
    where: { account: adminAccount },
    update: {},
    create: {
      account: adminAccount,
      password: adminPassword,
      realName: "超级管理员",
      status: true,
    },
  });

  // Assign super role to admin
  await prisma.systemAdminRole.deleteMany({
    where: { adminId: admin.id },
  });
  await prisma.systemAdminRole.create({
    data: { adminId: admin.id, roleId: superRole.id },
  });
  console.log(`  Created admin: ${adminAccount} / onetech123`);

  // 4. Create basic system configs
  const configs = [
    { key: "site_name", value: "ONETECH", type: "text", groupName: "basic", label: "站点名称", sort: 0 },
    { key: "site_logo", value: "", type: "image", groupName: "basic", label: "站点Logo", sort: 1 },
    { key: "site_url", value: "http://localhost:3000", type: "text", groupName: "basic", label: "站点地址", sort: 2 },
    { key: "site_icp", value: "", type: "text", groupName: "basic", label: "ICP备案号", sort: 3 },
  ];

  for (const config of configs) {
    await prisma.systemConfig.upsert({
      where: { key: config.key },
      update: config,
      create: config,
    });
  }
  console.log(`  Created ${configs.length} configs`);

  console.log("Seed completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
