import { parse, type Node } from "acorn";
import { ancestor } from "acorn-walk";
import MagicString from "magic-string";

export const LOOP_LIMIT_MESSAGE = "__QOLLAN_LOOP_LIMIT__";

const LOOPS = ["ForStatement", "ForInStatement", "ForOfStatement", "WhileStatement", "DoWhileStatement"];
const STATEMENT_LISTS = ["Program", "BlockStatement", "StaticBlock", "SwitchCase"];

type LoopNode = Node & { body: Node };

/**
 * Har bir sikl oldidan boshlanish vaqtini yozadi va tanasiga vaqt tekshiruvini qo'shadi:
 * sikl `limitMs` dan uzoq ishlasa `RangeError(LOOP_LIMIT_MESSAGE)` tashlanadi (spec 5.8).
 * Kod parse bo'lmasa — o'zgarishsiz qaytariladi (xatoni brauzer o'zi ko'rsatadi).
 */
export function protectLoops(code: string, limitMs = 3000): string {
  let ast: Node;
  try {
    ast = parse(code, { ecmaVersion: "latest", sourceType: "script", allowReturnOutsideFunction: true }) as Node;
  } catch {
    return code;
  }

  const out = new MagicString(code);
  let counter = 0;
  const visitor = (node: Node, _state: unknown, ancestors: Node[]) => {
    const loop = node as LoopNode;
    const name = `__qLoop${counter++}`;
    const guard = `if (Date.now() - ${name} > ${limitMs}) { throw new RangeError("${LOOP_LIMIT_MESSAGE}"); }`;

    // Tanaga tekshiruv.
    if (loop.body.type === "BlockStatement") {
      out.appendLeft(loop.body.start + 1, guard);
    } else {
      out.prependRight(loop.body.start, `{${guard}`);
      out.appendLeft(loop.body.end, "}");
    }

    // Sikl (yoki uning label'i) oldidan vaqtni yozish; ro'yxat ichida bo'lmasa — blokka o'raymiz.
    const parent = ancestors[ancestors.length - 2];
    const target = parent?.type === "LabeledStatement" ? parent : loop;
    const container = ancestors[ancestors.indexOf(target) - 1];
    if (container && STATEMENT_LISTS.includes(container.type)) {
      out.prependLeft(target.start, `var ${name} = Date.now();`);
    } else {
      out.prependLeft(target.start, `{var ${name} = Date.now();`);
      out.appendRight(target.end, "}");
    }
  };

  ancestor(ast, Object.fromEntries(LOOPS.map((type) => [type, visitor])));

  return out.toString();
}
