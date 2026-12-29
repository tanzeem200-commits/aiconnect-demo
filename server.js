import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// Simple book data
const books = [
  { id: 1, title: "The Pragmatic Programmer", author: "Andrew Hunt", price: 42 },
  { id: 2, title: "Clean Code", author: "Robert C. Martin", price: 38 },
  { id: 3, title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", price: 55 },
  { id: 4, title: "System Design Interview", author: "Alex Xu", price: 35 },
  { id: 5, title: "Atomic Habits", author: "James Clear", price: 28 }
];

// MCP endpoint
app.post("/mcp", (req, res) => {
  const { method, params } = req.body || {};

  if (method === "tools/list") {
    return res.json({
      tools: [
        {
          name: "search_books",
          description: "Search books by title or author",
          inputSchema: {
            type: "object",
            properties: {
              query: { type: "string", description: "Search term" }
            },
            required: ["query"]
          }
        },
        {
          name: "get_book",
          description: "Get details of a book by ID",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "number", description: "Book ID" }
            },
            required: ["id"]
          }
        },
        {
          name: "list_books",
          description: "List all available books",
          inputSchema: {
            type: "object",
            properties: {}
          }
        }
      ]
    });
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};

    if (name === "search_books") {
      const q = (args.query || "").toLowerCase();
      const results = books.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q)
      );
      return res.json({
        content: [{ type: "text", text: JSON.stringify(results, null, 2) }]
      });
    }

    if (name === "get_book") {
      const book = books.find((b) => b.id === Number(args.id));
      return res.json({
        content: [
          {
            type: "text",
            text: book ? JSON.stringify(book, null, 2) : "Book not found"
          }
        ]
      });
    }

    if (name === "list_books") {
      return res.json({
        content: [{ type: "text", text: JSON.stringify(books, null, 2) }]
      });
    }
  }

  res.status(400).json({ error: "Unknown method" });
});

// Serve frontend
app.use(express.static("."));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Demo running at http://localhost:${PORT}`);
});
