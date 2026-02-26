import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Провери да ли постоји session cookie
  const sessionCookie = request.cookies.get("session")

  // Ако корисник покушава да приступи заштићеним рутама без сесије
  if (!sessionCookie && pathname !== "/login" && pathname !== "/") {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  // Ако корисник има сесију и покушава да приступи login страници
  if (sessionCookie && pathname === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  // Ако корисник приступа root рути, преусмери на dashboard ако има сесију, иначе на login
  if (pathname === "/") {
    if (sessionCookie) {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    } else {
      return NextResponse.redirect(new URL("/login", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images (public images)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|images).*)",
  ],
}
