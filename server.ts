import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Initial Data
let categories = ['Электрон бараа', 'Загвар', 'Тавилга'];

let settings = {
  bankName: 'Голомт банк',
  accountNumber: '1400 0000 0000',
  qpayImage: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=example_qpay'
};

let products = [
  {
    id: '1',
    name: 'Ухаалаг утас X',
    description: 'Хамгийн сүүлийн үеийн хүчирхэг камертай, дээд зэрэглэлийн ухаалаг утас.',
    price: 2500000,
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop',
    category: 'Электрон бараа'
  },
  {
    id: '2',
    name: 'Утасгүй чихэвч',
    description: 'Орчны дуу чимээ тусгаарлагчтай, батерейны хугацаа урт чихэвч.',
    price: 450000,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop',
    category: 'Электрон бараа'
  },
  {
    id: '3',
    name: 'Савхин цүнх',
    description: 'Өдөр тутмын хэрэглээнд тохиромжтой, чанартай ориг савхин цүнх.',
    price: 180000,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=800&auto=format&fit=crop',
    category: 'Загвар'
  },
  {
    id: '4',
    name: 'Ухаалаг цаг',
    description: 'Эрүүл мэндээ хянах, спортоор хичээллэхэд зориулагдсан орчин үеийн цаг.',
    price: 650000,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop',
    category: 'Электрон бараа'
  },
  {
    id: '5',
    name: 'Спорт пүүз',
    description: 'Гүйлт болон өдөр тутмын алхалтанд маш эвтэйхэн пүүз.',
    price: 220000,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop',
    category: 'Загвар'
  }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---

  // Get all products and categories
  app.get('/api/data', (req, res) => {
    res.json({ products, categories, settings });
  });

  // Settings
  app.post('/api/settings', (req, res) => {
    settings = { ...settings, ...req.body };
    res.json({ settings });
  });

  // Add category
  app.post('/api/categories', (req, res) => {
    const { name } = req.body;
    if (name && !categories.includes(name)) {
      categories.push(name);
    }
    res.json({ categories });
  });

  // Remove category
  app.delete('/api/categories/:name', (req, res) => {
    const { name } = req.params;
    categories = categories.filter(c => c !== name);
    // Optionally remove or update products with this category
    products = products.map(p => p.category === name ? { ...p, category: 'Бусад' } : p);
    if (!categories.includes('Бусад')) categories.push('Бусад');
    res.json({ categories, products });
  });

  // Add product
  app.post('/api/products', (req, res) => {
    const newProduct = {
      ...req.body,
      id: Date.now().toString(),
    };
    products.push(newProduct);
    res.json({ products });
  });

  // Remove product
  app.delete('/api/products/:id', (req, res) => {
    const { id } = req.params;
    products = products.filter(p => p.id !== id);
    res.json({ products });
  });

  // AI Chatbot
  app.post('/api/chat', async (req, res) => {
    try {
      const { message } = req.body;
      
      const systemInstruction = `Та бол "Цахим Дэлгүүр"-н туслах AI юм. 
Одоо манай дэлгүүрт байгаа бараанууд:
${JSON.stringify(products, null, 2)}
      
Хэрэглэгчдэд бараануудын мэдээлэл өгөх, туслах үүрэгтэй. Хариулт нь богино, ойлгомжтой, найрсаг байх ёстой.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          { role: 'user', parts: [{ text: message }] }
        ],
        config: {
          systemInstruction,
        }
      });
      
      res.json({ reply: response.text });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Алдаа гарлаа." });
    }
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
