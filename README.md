# MCP GenAI Frontend

A Next.js frontend application for the MCP GenAI backend, providing a modern UI for interacting with multiple AI agents (ChatGPT, Claude, DeepSeek) using the Model Context Protocol (MCP).

## Features

- **User Authentication**: Login and registration with JWT tokens
- **Multi-Agent Support**: Switch between ChatGPT, Claude, and DeepSeek
- **MCP Protocol Integration**: Uses MCP for AI chat interactions
- **Conversation History**: View and manage past conversations
- **Modern UI**: Built with Next.js 14, Tailwind CSS, and MCP-UI components

## Technology Stack

- **Framework**: Next.js 14+ (App Router)
- **MCP-UI Client**: `@mcp-ui/client` (React components)
- **MCP Client**: `@modelcontextprotocol/sdk` (for MCP protocol communication)
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **HTTP Client**: Axios for REST API calls
- **TypeScript**: Full TypeScript support

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend server running at `http://localhost:3000`

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` file (if not already created):
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_MCP_SERVER_URL=http://localhost:3000
NEXT_PUBLIC_MCP_MODE=http
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3001](http://localhost:3001) in your browser.

## Project Structure

```
mcp-genai-ui/
├── app/
│   ├── components/
│   │   ├── auth/          # Authentication components
│   │   ├── mcp/           # MCP-related components
│   │   └── ui/            # UI components
│   ├── dashboard/         # Dashboard pages
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home/login page
├── lib/
│   ├── api/               # REST API client
│   ├── hooks/             # React hooks
│   └── mcp/               # MCP client
├── types/                 # TypeScript types
└── public/                # Static assets
```

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Select Agent**: Choose your preferred AI agent (ChatGPT, Claude, or DeepSeek)
3. **Start Chatting**: Send messages and receive AI responses
4. **View History**: Access past conversations from the sidebar

## API Integration

The frontend uses a hybrid approach:
- **REST API**: For authentication, agent management, and conversation history
- **MCP Protocol**: For AI chat interactions via the `/mcp/tools/call` endpoint

## Environment Variables

- `NEXT_PUBLIC_API_URL`: Backend API URL (default: `http://localhost:3000`)
- `NEXT_PUBLIC_MCP_SERVER_URL`: MCP server URL (default: `http://localhost:3000`)
- `NEXT_PUBLIC_MCP_MODE`: MCP mode (`http` or `stdio`)

## Building for Production

```bash
npm run build
npm start
```

## Development

The frontend communicates with the backend through:
- REST endpoints for authentication and management
- MCP tool calls for AI interactions

Make sure the backend is running and accessible at the configured API URL.
