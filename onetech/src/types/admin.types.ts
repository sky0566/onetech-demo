/**
 * [INPUT]:  Admin data from Prisma queries
 * [OUTPUT]: Typed admin response shapes
 * [POS]:    Type definitions — shared between services and API routes
 */

export interface AdminInfo {
  id: number;
  account: string;
  realName: string;
  phone: string | null;
  avatarUrl: string | null;
  status: boolean;
  lastIp: string | null;
  lastLogin: Date | null;
  createdAt: Date;
  roles: { id: number; name: string }[];
}

export interface AdminLoginResponse {
  token: string;
  admin: AdminInfo;
  menus: MenuTreeNode[];
  permissions: string[];
}

export interface MenuTreeNode {
  id: number;
  parentId: number;
  name: string;
  icon: string | null;
  path: string | null;
  component: string | null;
  permission: string | null;
  menuType: number;
  sort: number;
  isShow: boolean;
  children: MenuTreeNode[];
}

export interface PaginationQuery {
  page: number;
  pageSize: number;
  keyword?: string;
  status?: boolean;
}
