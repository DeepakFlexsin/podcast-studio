/**
 * Canvas-drawn textures for the code scenes: editor windows with real,
 * syntax-coloured snippets, glowing code glyphs and the "Launched" screen.
 * Every texture has a dark (night editor) and light (day editor) theme.
 */
import * as THREE from "three";

export const SNIPPETS: { file: string; code: string }[] = [
  { file: "app/page.tsx", code: `export default async function Home() {\n  const products = await db.product.findMany();\n  return <Store items={products} />;\n}` },
  { file: "api/checkout.ts", code: `export async function POST(req: Request) {\n  const cart = await req.json();\n  const order = await createOrder(cart);\n  return Response.json({ id: order.id });\n}` },
  { file: "schema.prisma", code: `model Order {\n  id     String @id @default(cuid())\n  total  Int\n  status String @default("paid")\n}` },
  { file: "useCart.ts", code: `const [items, setItems] = useState([]);\nconst total = items.reduce(\n  (sum, i) => sum + i.price * i.qty, 0\n);` },
  { file: "deploy.yml", code: `jobs:\n  ship:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm run build && npm run deploy` },
  { file: "App.tsx", code: `<Stack.Navigator>\n  <Stack.Screen name="Home" />\n  <Stack.Screen name="Profile" />\n</Stack.Navigator>` },
  { file: "ai.ts", code: `const reply = await llm.chat({\n  messages: history,\n  tools: [searchOrders],\n});\nreturn reply.text;` },
  { file: "styles.css", code: `.hero {\n  display: grid;\n  place-items: center;\n  animation: rise 0.8s ease-out;\n}` },
  { file: "auth.ts", code: `const session = await getSession();\nif (!session) redirect("/login");\nreturn session.user;` },
  { file: "query.sql", code: `SELECT vendor, SUM(total) AS revenue\nFROM orders\nWHERE created_at > NOW() - '30 days'\nGROUP BY vendor;` },
  { file: "token.sol", code: `contract Token is ERC20 {\n  constructor() ERC20("Launch", "LCH") {\n    _mint(msg.sender, 1e24);\n  }\n}` },
  { file: "search.ts", code: `const results = await index.search(q, {\n  limit: 20,\n  filters: { inStock: true },\n});` },
];

const KEYWORDS = /^(export|default|async|await|function|const|return|if|import|from|new|model|contract|is|constructor|SELECT|FROM|WHERE|GROUP|BY|AS|SUM|NOW|jobs|steps|run|runs-on)$/;

type Palette = {
  bg: string; bar: string; tab: string; border: string; lineNo: string; status: string; fileName: string;
  kw: string; str: string; num: string; fn: string; tag: string; punct: string; text: string;
};

const NIGHT: Palette = {
  bg: "#11121a", bar: "#171824", tab: "#0d0e15", border: "rgba(255,255,255,0.10)", lineNo: "#4a4d66", status: "rgba(255,255,255,0.35)", fileName: "#c8c8d8",
  kw: "#c792ea", str: "#c3e88d", num: "#f78c6c", fn: "#82aaff", tag: "#ff5370", punct: "#89ddff", text: "#e4e4ef",
};
const DAY: Palette = {
  bg: "#ffffff", bar: "#f3f2f7", tab: "#ffffff", border: "rgba(20,20,40,0.12)", lineNo: "#b4b6c4", status: "rgba(20,20,40,0.45)", fileName: "#4a4b5c",
  kw: "#a626a4", str: "#3f8f3a", num: "#b76b01", fn: "#2f6fe4", tag: "#d6402f", punct: "#0b84b5", text: "#2c2e3a",
};

function tokenize(line: string, P: Palette) {
  const out: { t: string; c: string }[] = [];
  const re = /("[^"]*"|'[^']*'|`[^`]*`|\b\d[\d.e]*\b|<\/?[A-Za-z.]+|[A-Za-z_][\w-]*|[{}()[\];,.=<>/:+*&|!?-]+|\s+)/g;
  let m: RegExpExecArray | null;
  let last = 0;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push({ t: line.slice(last, m.index), c: P.text });
    const t = m[0];
    let c = P.text;
    if (/^["'`]/.test(t)) c = P.str;
    else if (/^\d/.test(t)) c = P.num;
    else if (/^<\/?[A-Za-z]/.test(t)) c = P.tag;
    else if (KEYWORDS.test(t)) c = P.kw;
    else if (/^[A-Za-z_]/.test(t) && line[m.index + t.length] === "(") c = P.fn;
    else if (/^[{}()[\];,.=<>/:+*&|!?-]+$/.test(t)) c = P.punct;
    out.push({ t, c });
    last = m.index + t.length;
  }
  if (last < line.length) out.push({ t: line.slice(last), c: P.text });
  return out;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function toTexture(c: HTMLCanvasElement) {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** An editor window: title bar, file tab, line numbers, coloured code. */
export function panelTexture(file: string, code: string, accent: string, lite: boolean, dark: boolean) {
  const P = dark ? NIGHT : DAY;
  const W = lite ? 512 : 768;
  const H = Math.round(W * 0.62);
  const s = W / 768;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.scale(s, s);
  const w = 768, h = H / s;

  roundRect(ctx, 0, 0, w, h, 28);
  ctx.fillStyle = P.bg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = P.border;
  ctx.stroke();

  ctx.save();
  roundRect(ctx, 0, 0, w, 56, 28);
  ctx.clip();
  ctx.fillStyle = P.bar;
  ctx.fillRect(0, 0, w, 56);
  ctx.restore();
  ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(32 + i * 26, 28, 8, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  });
  ctx.fillStyle = P.tab;
  roundRect(ctx, 120, 12, 200, 44, 10);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.fillRect(120, 52, 200, 4);
  ctx.font = "500 20px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillStyle = P.fileName;
  ctx.fillText(file, 136, 41);

  ctx.font = "500 25px ui-monospace, SFMono-Regular, Menlo, monospace";
  code.split("\n").forEach((line, i) => {
    const y = 108 + i * 40;
    ctx.fillStyle = P.lineNo;
    ctx.fillText(String(i + 1).padStart(2, " "), 28, y);
    let x = 80;
    for (const tok of tokenize(line, P)) {
      ctx.fillStyle = tok.c;
      ctx.fillText(tok.t, x, y);
      x += ctx.measureText(tok.t).width;
    }
  });

  ctx.fillStyle = accent;
  ctx.fillRect(80, h - 58, 12, 26);
  ctx.fillStyle = P.status;
  ctx.font = "500 18px ui-monospace, monospace";
  ctx.fillText("✓ tests passing   ● TypeScript   UTF-8", 110, h - 38);

  return { tex: toTexture(c), aspect: w / h };
}

/** A code symbol like "</>" — glowing on dark, crisp on light. */
export function glyphTexture(text: string, color: string, dark: boolean) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.font = "700 84px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (dark) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 24;
  }
  ctx.fillStyle = color;
  ctx.fillText(text, 128, 66);
  return toTexture(c);
}

/** The finish line: a "Launched" product screen. */
export function launchTexture(accent: string, dark: boolean) {
  const W = 1024, H = 640;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  roundRect(ctx, 0, 0, W, H, 36);
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, dark ? "#1a1022" : "#ffffff");
  g.addColorStop(1, dark ? "#0d0f1a" : "#fff4ef");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = accent;
  ctx.stroke();
  ctx.fillStyle = dark ? "rgba(255,255,255,0.06)" : "rgba(20,20,40,0.05)";
  roundRect(ctx, 24, 22, W - 48, 50, 14);
  ctx.fill();
  ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(56 + i * 28, 47, 9, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  });
  ctx.fillStyle = dark ? "rgba(255,255,255,0.55)" : "rgba(20,20,40,0.5)";
  ctx.font = "500 22px ui-monospace, monospace";
  ctx.fillText("https://your-product.com", 160, 55);
  const rg = ctx.createRadialGradient(W / 2, H / 2 + 20, 10, W / 2, H / 2 + 20, 380);
  rg.addColorStop(0, accent + (dark ? "66" : "2e"));
  rg.addColorStop(1, "transparent");
  ctx.fillStyle = rg;
  ctx.fillRect(0, 80, W, H - 80);
  ctx.textAlign = "center";
  ctx.fillStyle = dark ? "#28c840" : "#1f9d3a";
  ctx.font = "700 30px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText("● LIVE IN PRODUCTION", W / 2, 230);
  ctx.fillStyle = dark ? "#ffffff" : "#16161d";
  ctx.font = "800 108px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText("Launched 🚀", W / 2, 360);
  ctx.fillStyle = dark ? "rgba(255,255,255,0.6)" : "rgba(20,20,40,0.6)";
  ctx.font = "500 30px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText("Fast · Secure · Ready to scale", W / 2, 430);
  ctx.fillStyle = accent;
  ctx.font = "600 26px ui-monospace, monospace";
  ctx.fillText("$ npm run deploy  ✓ done", W / 2, 520);
  return toTexture(c);
}
