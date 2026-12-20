import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Các đuôi file tĩnh không bao giờ là bài viết/trang WordPress
const STATIC_FILE_EXT =
  /\.(ico|png|jpg|jpeg|gif|webp|avif|svg|css|js|map|woff|woff2|ttf|eot|otf|mp4|mp3|pdf|zip|xml|txt|json)$/i;

// Các đường dẫn rác / bot hay dò
const BLOCKED_PATHS = [
  '/favicon.ico',
  '/apple-touch-icon',
  '/wp-login.php',
  '/xmlrpc.php',
  '/wp-config',
  '/.env',
  '/.well-known',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Trả 204 ngay lập tức cho favicon (bao gồm cả favicon (1).ico bị encode)
  if (pathname.toLowerCase().includes('favicon')) {
    return new NextResponse(null, { status: 204 });
  }

  // 2. Chặn sớm các đường dẫn dò lỗi / bot phổ biến (trả 404, không tốn hàm SSR gọi VPS)
  const lowerPath = pathname.toLowerCase();
  if (BLOCKED_PATHS.some((p) => lowerPath.startsWith(p))) {
    return new NextResponse('Not Found', { status: 404 });
  }

  // 3. Nếu là file tĩnh nhưng không tồn tại trong /public -> trả 404 ngay tại Edge
  // Tránh bị route [slug] bắt rồi đem đi query WPGraphQL / REST API
  if (STATIC_FILE_EXT.test(pathname) && !pathname.startsWith('/_next/')) {
    return new NextResponse('Not Found', { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  // Bỏ qua các route nội bộ của Next.js và API
  matcher: [
    '/((?!_next/static|_next/image|api/).*)',
  ],
};
