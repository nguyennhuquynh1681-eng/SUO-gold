import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeString(val: unknown, maxLen = 1500): string {
  if (typeof val !== 'string') return '';
  return val.slice(0, maxLen).trim();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/ai/status', (_req, res) => {
    const client = getGeminiClient();
    res.json({
      geminiConfigured: client !== null,
      model: 'gemini-4-hydrogen',
    });
  });

  app.post('/api/ai/chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_KEY_MISSING',
        message: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Đang dùng chế độ Demo cục bộ.',
      });
      return;
    }

    try {
      const message = sanitizeString(req.body?.message, 1500);
      if (!message) {
        res.status(400).json({ error: 'INVALID_INPUT', message: 'Vui lòng nhập nội dung câu hỏi.' });
        return;
      }

      const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
      const userContext =
        req.body?.userContext && typeof req.body.userContext === 'object'
          ? JSON.stringify(req.body.userContext).slice(0, 5000)
          : '{}';

      const systemInstruction = `Bạn là "AI ADMISSION ADVISOR" trong UNI COUNSELING ROOM của nền tảng Smart UniChoice dành cho học sinh THPT Việt Nam.

NGUYÊN TẮC BẮT BUỘC:
1. Chỉ trả lời dựa trên dữ liệu hồ sơ học sinh, chiến lược đã lưu, danh sách nguyện vọng và quy định tuyển sinh hiện hành (Thông tư 95/2026/TT-BGDĐT & Thông tư 06/2026/TT-BGDĐT).
2. Nếu hồ sơ thiếu dữ liệu cần thiết (ví dụ thiếu GPA, điểm thi thử, IELTS, ĐGNL, ĐGTD hoặc chưa chọn ngành), phải NÓI RÕ dữ liệu nào đang thiếu và gợi ý học sinh cập nhật ở Hồ sơ cá nhân hoặc Chiến lược xét tuyển.
3. KHÔNG tự tạo điểm chuẩn giả, KHÔNG bịa công thức quy đổi khi trường chưa công bố, KHÔNG đưa ra xác suất trúng tuyển giả (như "tỷ lệ đậu 88%").
4. KHÔNG đóng giả chuyên gia con người hay cố vấn thật. Luôn minh bạch vai trò là trợ lý AI phân tích chiến lược tuyển sinh.
5. Không khuyến khích học sinh thi dàn trải hay chạy theo chứng chỉ mới nếu phương thức hiện tại đã đủ lợi thế. Tôn trọng thứ tự yêu thích của học sinh trong danh sách nguyện vọng.
6. Trả lời rõ ràng, ngắn gọn (150–220 từ), chia ý mạch lạc bằng tiếng Việt chuẩn mực.

DỮ LIỆU HỒ SƠ & CHIẾN LƯỢC CỦA HỌC SINH HIỆN TẠI:
${userContext}`;

      const formattedHistory = history
        .map((item: { role?: string; content?: string }) => {
          const roleLabel = item.role === 'user' ? 'Học sinh' : 'AI Admission Advisor';
          return `${roleLabel}: ${sanitizeString(item.content, 600)}`;
        })
        .join('\n');

      const prompt = formattedHistory
        ? `Lịch sử hội thoại gần đây:\n${formattedHistory}\n\nCâu hỏi mới của học sinh: ${message}`
        : `Câu hỏi của học sinh: ${message}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'EMPTY_RESPONSE', message: 'Không nhận được phản hồi từ mô hình AI.' });
        return;
      }

      res.json({ reply, mode: 'gemini' });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Lỗi kết nối Gemini API';
      console.error('AI Chat Error:', errMsg);
      res.status(500).json({
        error: 'GEMINI_UPSTREAM_ERROR',
        message: 'Không thể kết nối tới Gemini API lúc này. Đang dùng phản hồi nội bộ.',
      });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart UniChoice server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
