require("dotenv/config");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });

async function main() {
  const catNames = ["手机数码", "电脑办公", "家用电器", "服饰鞋包", "食品饮料", "美妆护肤"];
  const cats = [];
  for (let i = 0; i < catNames.length; i++) {
    const c = await prisma.productCategory.create({
      data: { name: catNames[i], sort: i + 1, isShow: true },
    });
    cats.push(c);
  }
  console.log("Created", cats.length, "categories");

  const items = [
    { name: "iPhone 16 Pro Max 256GB 沙漠钛金属", price: 999900, otPrice: 1099900, stock: 500, sales: 1280, ci: 0, isHot: true, isBest: true, isNew: true, unitName: "台" },
    { name: "MacBook Pro 14寸 M4 Pro 24GB+512GB", price: 1499900, otPrice: 1599900, stock: 200, sales: 856, ci: 1, isHot: true, isBest: true, unitName: "台" },
    { name: "AirPods Pro 3 主动降噪无线耳机", price: 189900, otPrice: 199900, stock: 1000, sales: 3560, ci: 0, isHot: true, isNew: true, unitName: "副" },
    { name: "iPad Air M3 11英寸 WiFi 256GB", price: 499900, otPrice: 549900, stock: 300, sales: 620, ci: 0, isBest: true, unitName: "台" },
    { name: "Sony WH-1000XM6 头戴式降噪耳机", price: 259900, otPrice: 299900, stock: 400, sales: 980, ci: 0, isHot: true, unitName: "副" },
    { name: "戴森 V15s 无线吸尘器 智能除螨", price: 459900, otPrice: 529900, stock: 150, sales: 420, ci: 2, isNew: true, unitName: "台" },
    { name: "Nike Air Max 270 男款气垫运动鞋", price: 79900, otPrice: 99900, stock: 800, sales: 2100, ci: 3, isHot: true, unitName: "双" },
    { name: "三星 Galaxy S25 Ultra 512GB 钛黑色", price: 1019900, otPrice: 1099900, stock: 250, sales: 760, ci: 0, isBest: true, unitName: "台" },
    { name: "LEGO 乐高 机械组保时捷 911 GT3 RS", price: 299900, otPrice: 349900, stock: 100, sales: 350, ci: 2, unitName: "盒" },
    { name: "雅诗兰黛小棕瓶精华液 100ml", price: 89900, otPrice: 109900, stock: 600, sales: 4200, ci: 5, isHot: true, isBest: true, unitName: "瓶" },
    { name: "ThinkPad X1 Carbon Gen12 i7/32GB/1TB", price: 1299900, otPrice: 1399900, stock: 120, sales: 380, ci: 1, unitName: "台" },
    { name: "农夫山泉矿泉水 550ml x 24瓶整箱", price: 2990, otPrice: 3990, stock: 5000, sales: 18600, ci: 4, isHot: true, unitName: "箱" },
  ];

  for (const item of items) {
    await prisma.product.create({
      data: {
        name: item.name,
        image: "",
        images: "[]",
        price: item.price,
        otPrice: item.otPrice,
        cost: Math.floor(item.price * 0.6),
        stock: item.stock,
        sales: item.sales,
        unitName: item.unitName,
        description: item.name + " 高品质正品保障",
        content: "<p>" + item.name + " 商品详情介绍</p>",
        categoryId: cats[item.ci].id,
        status: 1,
        isHot: item.isHot || false,
        isBest: item.isBest || false,
        isNew: item.isNew || false,
        sort: 0,
      },
    });
  }
  console.log("Created", items.length, "products");

  // Article categories
  const ac1 = await prisma.articleCategory.create({ data: { name: "商城公告", sort: 1, status: true } });
  const ac2 = await prisma.articleCategory.create({ data: { name: "使用教程", sort: 2, status: true } });

  await prisma.article.create({
    data: { title: "ONETECH 商城正式上线", synopsis: "欢迎来到 ONETECH 一站式电商购物平台", content: "<p>ONETECH 商城已正式上线，为您提供优质的购物体验。</p>", categoryId: ac1.id, status: true },
  });
  await prisma.article.create({
    data: { title: "618 年中大促即将开启", synopsis: "海量商品限时优惠，错过再等一年", content: "<p>618 年中大促将于 6 月 1 日正式开启！</p>", categoryId: ac1.id, status: true },
  });
  await prisma.article.create({
    data: { title: "如何使用优惠券", synopsis: "手把手教你领取和使用优惠券", content: "<p>进入个人中心 - 我的优惠券，即可查看和使用优惠券。</p>", categoryId: ac2.id, status: true },
  });
  console.log("Created 3 articles");

  await prisma.$disconnect();
  console.log("Done!");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
