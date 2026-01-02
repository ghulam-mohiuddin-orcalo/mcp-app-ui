import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/hooks/useAuth';
import { McpClientProvider } from '@/app/components/mcp/McpClientProvider';
import { ThemeProvider } from '@/lib/hooks/useTheme';

export const metadata: Metadata = {
  title: 'MCP GenAI - AI Chat Application',
  description: 'Chat with multiple AI agents using MCP protocol',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const theme = localStorage.getItem('theme');
                  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  const shouldBeDark = theme === 'dark' || (!theme && prefersDark);
                  const root = document.documentElement;
                  if (shouldBeDark) {
                    root.classList.add('dark');
                    root.setAttribute('data-theme', 'dark');
                  } else {
                    root.classList.remove('dark');
                    root.setAttribute('data-theme', 'light');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="antialiased">
        <ThemeProvider>
          <AuthProvider>
            <McpClientProvider>{children}</McpClientProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
