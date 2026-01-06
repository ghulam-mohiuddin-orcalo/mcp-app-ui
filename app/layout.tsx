import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/hooks/useAuth';
import { McpClientProvider } from '@/app/components/mcp/McpClientProvider';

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
                  // Force dark mode only
                  const root = document.documentElement;
                  root.classList.add('dark');
                  root.setAttribute('data-theme', 'dark');
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="antialiased dark">
        <AuthProvider>
          <McpClientProvider>{children}</McpClientProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
