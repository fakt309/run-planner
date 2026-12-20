import type { Metadata } from "next";
import { Ubuntu, Ubuntu_Mono, Geist } from "next/font/google";
import "@/app/globals.css";
import { cn } from "@/lib/utils";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Toaster } from "@/components/ui/toast";
import { QueryProvider } from '@/components/query-provider';

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const ubuntu = Ubuntu({
  weight: ["300", "400", "500", "700"],
  variable: "--font-ubuntu",
  subsets: ["latin", "cyrillic"],
});

const ubuntuMono = Ubuntu_Mono({
  weight: ["400", "700"],
  variable: "--font-ubuntu-mono",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "Планировщик пробежек",
  description: "Планировщик пробежек",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={cn("h-full", "antialiased", ubuntu.variable, ubuntuMono.variable, "font-sans", geist.variable)}
    >
      <body className="min-h-full flex flex-col">
        <QueryProvider>
          <SidebarProvider>
            <AppSidebar />
            <Toaster />
            <main className="flex flex-col w-full">
              <SidebarTrigger size="icon-lg" className="sticky top-3 left-3 ml-3 z-10 self-start" />
              {children}
            </main>
          </SidebarProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
