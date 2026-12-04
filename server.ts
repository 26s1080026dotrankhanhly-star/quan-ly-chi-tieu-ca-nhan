import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '5mb' }));

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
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

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/ai/analyze', async (req, res) => {
  try {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập khóa API trong mục Settings > Secrets.',
      });
      return;
    }

    const { question, history = [], financialContext } = req.body ?? {};
    if (!question || typeof question !== 'string') {
      res.status(400).json({ error: 'Vui lòng nhập câu hỏi phân tích tài chính.' });
      return;
    }

    const systemInstruction = `Bạn là Trợ lý AI Tài chính Cá nhân chuyên nghiệp, trả lời hoàn toàn bằng tiếng Việt chuẩn mực, súc tích, rõ ràng và mang tính thực tiễn cao.

NGUYÊN TẮC BẮT BUỘC:
1. CHỈ sử dụng các số liệu thực tế được cung cấp trong DỮ LIỆU TÀI CHÍNH THỰC TẾ CỦA NGƯỜI DÙNG dưới đây. Tuyệt đối KHÔNG tự bịa đặt, phỏng đoán hay thêm bất kỳ con số giao dịch nào không có trong dữ liệu.
2. Nếu dữ liệu trống hoặc chưa có giao dịch ở một hạng mục/tháng nào đó, hãy nói rõ là "Chưa có dữ liệu ghi nhận" thay vì suy diễn.
3. Định dạng tiền tệ theo chuẩn Việt Nam: ví dụ 15.000.000 ₫.
4. Khi phân tích, hãy:
   - Nêu rõ số liệu cụ thể (tổng thu, tổng chi, số dư, tỷ lệ tiết kiệm, danh mục chi lớn nhất, mức độ sử dụng ngân sách).
   - Chỉ ra các danh mục có nguy cơ vượt ngân sách hoặc chi tiêu bất thường.
   - Đưa ra khuyến nghị cụ thể, khả thi để tối ưu chi tiêu và đạt mục tiêu tiết kiệm đúng thời hạn.
5. Trình bày gọn gàng bằng các đoạn ngắn hoặc gạch đầu dòng dễ đọc (không lạm dụng ký tự kỹ thuật thừa).

DỮ LIỆU TÀI CHÍNH THỰC TẾ CỦA NGƯỜI DÙNG (JSON):
${JSON.stringify(financialContext ?? {}, null, 2)}`;

    const conversationHistory = Array.isArray(history)
      ? history
          .slice(-8)
          .map((m: { role?: string; content?: string }) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: String(m.content || '') }],
          }))
      : [];

    const contents = [
      ...conversationHistory,
      { role: 'user', parts: [{ text: question }] },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const answer = response.text?.trim();
    if (!answer) {
      res.status(502).json({ error: 'Không nhận được phản hồi hợp lệ từ mô hình AI.' });
      return;
    }

    res.json({ answer });
  } catch (err: unknown) {
    console.error('Gemini API error:', err);
    const message = err instanceof Error ? err.message : 'Lỗi kết nối dịch vụ AI';
    if (message.includes('API_KEY_INVALID') || message.includes('400')) {
      res.status(400).json({ error: 'Khóa GEMINI_API_KEY không hợp lệ. Vui lòng kiểm tra trong Settings > Secrets.' });
      return;
    }
    if (message.includes('PERMISSION_DENIED') || message.includes('403')) {
      res.status(403).json({ error: 'Không có quyền truy cập Gemini API. Vui lòng kiểm tra khóa trong Settings > Secrets.' });
      return;
    }
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      res.status(429).json({ error: 'Đã vượt giới hạn lượt gọi AI tạm thời. Vui lòng thử lại sau ít phút.' });
      return;
    }
    res.status(500).json({ error: `Không thể phân tích lúc này: ${message}` });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
