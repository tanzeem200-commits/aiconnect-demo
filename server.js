
import express from "express";
import cors from "cors";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const app = express();

app.use(cors());
app.use(express.json());

const books = [
  { id: 1, title: "The Pragmatic Programmer", author: "Andrew Hunt", price: 42 },
  { id: 2, title: "Clean Code", author: "Robert C. Martin", price: 38 },
  { id: 3, title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", price: 55 },
  { id: 4, title: "System Design Interview", author: "Alex Xu", price: 35 },
  { id: 5, title: "Atomic Habits", author: "James Clear", price: 28 }
];

function createMcpServer() {
  const server = new McpServer({
    name: "tanjim-ai-bookshop",
    version: "1.0.0"
  });

  server.registerTool(
    "list_books",
    {
      description: "List all available books in the bookshop.",
      inputSchema: {}
    },
    async () => ({
      content: [
        {
          type: "text",
          text: JSON.stringify(books, null, 2)
        }
      ]
    })
  );

  server.registerTool(
    "search_books",
    {
      description: "Search books by title or author.",
      inputSchema: {
        query: z.string().describe("Book title or author to search for")
      }
    },
    async ({ query }) => {
      const q = query.toLowerCase();

      const results = books.filter(
        book =>
          book.title.toLowerCase().includes(q) ||
          book.author.toLowerCase().includes(q)
      );

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(results, null, 2)
          }
        ]
      };
    }
  );

  server.registerTool(
    "get_book",
    {
      description: "Get book details using its ID.",
      inputSchema: {
        id: z.number().describe("The book ID")
      }
    },
    async ({ id }) => {
      const book = books.find(item => item.id === id);

      return {
        content: [
          {
            type: "text",
            text: book
              ? JSON.stringify(book, null, 2)
              : "Book not found"
          }
        ]
      };
    }
  );

  return server;
}

app.post("/mcp", async (req, res) => {
  const server = createMcpServer();

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  });

  res.on("close", () => {
    transport.close();
    server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        error: "MCP request failed"
      });
    }
  }
});

app.get("/mcp", (req, res) => {
  res.status(405).json({ error: "Method not allowed" });
});

app.delete("/mcp", (req, res) => {
  res.status(405).json({ error: "Method not allowed" });
});

app.use(express.static("."));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`AI Bookshop running at http://localhost:${PORT}`);
});
