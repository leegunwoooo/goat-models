import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";

const MODELS = [
  ["Tencent Hy4 Preview", "tencent/hy4-preview", "—", "—", "$0.834 / $2.501"],
  ["GLM-5.3 Flash", "z-ai/glm-5.3-flash", "57.5", "42", "$0.15 / $0.50"],
  ["Qwen 3.8 Flash", "Qwen/Qwen3.8-Flash", "—", "—", "$0.16 / $0.47"],
  ["DeepSeek V4 Flash Vision (exp)", "deepseek/deepseek-v4-flash-vision-exp", "—", "—", "$0.22 / $0.66"],
  ["GLM-5.3", "zai-org/GLM-5.3", "59.5", "81", "$1.40 / $4.40"],
  ["Qwen 3.8 27B", "Qwen/Qwen3.8-27B", "52.0", "51", "$0.40 / $3.00"],
  ["DeepSeek V4 Pro", "deepseek/deepseek-v4-pro", "53.2", "61", "$0.66 / $1.98"],
  ["Gemini 3.7 Flash", "google/gemini-3.7-flash", "56.0", "366", "$1.50 / $7.50"],
  ["Grok 4.6", "xai/grok-4.6", "60.9", "61", "$2.00 / $6.00"],
  ["Muse Spark 1.2", "meta/muse-spark-1.2", "56.8", "—", "$1.25 / $4.25"],
  ["Muse Spark 1.2 Contributor", "meta/muse-spark-1.2-contributor", "56.8", "—", "$0.10 / $0.20"],
  ["Qwen 3.8 Max", "Qwen/Qwen3.8-Max", "58.1", "24", "$2.00 / $6.00"],
  ["DeepSeek V4 Flash", "deepseek/deepseek-v4-flash", "52.0", "129", "$0.22 / $0.66"],
  ["Inkling Small", "thinkingmachines/inkling-small", "41.2", "116", "$0.50 / $1.20"],
  ["Qwen 3.7 Flash", "Qwen/Qwen3.7-Flash", "—", "—", "$0.03 / $0.13"],
  ["Laguna S 2.1 Free", "poolside/laguna-s-2.1-free", "—", "—", "FREE"],
  ["Inkling", "thinkingmachines/inkling", "42.3", "51", "$1.00 / $4.05"],
  ["Kimi K3", "moonshotai/Kimi-K3", "59.7", "38", "$3.00 / $15.00"],
  ["GPT-5.6 Luna", "gpt-5.6-luna", "52.3", "124", "$0.20 / $1.20"],
  ["GPT-5.6 Sol", "gpt-5.6-sol", "60.9", "70", "$5.00 / $30.00"],
  ["Grok 4.5", "xai/grok-4.5", "55.8", "49", "$2.00 / $6.00"],
  ["Tencent Hy3", "tencent/hy3-paid", "42.2", "69", "$0.14 / $0.58"],
  ["GLM-5.2 Fast", "zai-org/GLM-5.2-Fast", "—", "—", "$3.00 / $10.25"],
  ["GLM-5.2", "zai-org/GLM-5.2", "52.6", "69", "$1.40 / $4.40"],
  ["Kimi K2.7 Code HighSpeed", "moonshotai/Kimi-K2.7-Code-Highspeed", "—", "—", "$1.90 / $8.00"],
  ["Kimi K2.7 Code", "moonshotai/Kimi-K2.7-Code", "43.0", "40", "$0.95 / $4.00"],
  ["Nemotron 3 Ultra", "nvidia/nemotron-3-ultra-550b-a55b", "38.3", "174", "$0.60 / $2.40"],
  ["MiniMax M3 Free", "minimax/minimax-m3-free", "45.4", "—", "FREE"],
  ["MiniMax M3", "MiniMaxAI/MiniMax-M3", "45.4", "111", "$0.30 / $1.20"],
  ["Qwen 3.7 Plus", "Qwen/Qwen3.7-Plus", "39.4", "56", "$0.40 / $1.60"],
  ["Step 3.7 Flash", "stepfun/Step-3.7-Flash", "30.9", "94", "$0.20 / $1.15"],
  ["MiMo V2.5", "xiaomi/mimo-v2.5", "38.0", "64", "$0.14 / $0.28"],
  ["MiMo V2.5 Pro", "xiaomi/mimo-v2.5-pro", "42.9", "43", "$0.435 / $0.87"],
  ["Qwen 3.7 Max", "Qwen/Qwen3.7-Max", "46.7", "—", "$2.50 / $7.50"],
  ["Step 3.5 Flash", "stepfun/Step-3.5-Flash", "26.5", "—", "$0.10 / $0.30"],
  ["GLM-5.1", "zai-org/GLM-5.1", "41.0", "—", "$1.40 / $4.40"],
  ["MiniMax M2.7 Free", "minimax/minimax-m2.7-free", "38.9", "—", "FREE"],
  ["MiniMax M2.7", "MiniMaxAI/MiniMax-M2.7", "38.9", "—", "$0.30 / $1.20"],
  ["Qwen 3.6 Max Preview", "Qwen/Qwen3.6-Max-Preview", "41.1", "—", "$1.30 / $7.80"],
  ["Qwen 3.6 Plus", "Qwen/Qwen3.6-Plus", "40.5", "—", "$0.50 / $3.00"],
  ["Kimi K2.6", "moonshotai/Kimi-K2.6", "45.1", "—", "$0.95 / $4.00"],
  ["GLM-5", "zai-org/GLM-5", "40.6", "—", "$1.00 / $3.20"],
  ["Kimi K2.5", "moonshotai/Kimi-K2.5", "36.0", "—", "$0.60 / $3.00"],
  ["MiniMax M2.5", "MiniMaxAI/MiniMax-M2.5", "34.5", "—", "$0.60 / $3.00"],
] as const;

/*
 * 한 화면에 보여줄 모델 수
 */
const PAGE_SIZE = 12;

const THINKING_LEVELS = [
  "off",
  "minimal",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
] as const;

export default function (pi: ExtensionAPI) {
  pi.registerCommand("goat-models", {
    description: "Select Command Code GOAT model",

    handler: async (_args, ctx) => {
      /*
       * Command Code의 모델은 전부 provider = commandcode
       * modelId만 --list-models의 model 컬럼을 사용한다.
       */
      const available = MODELS
        .map(
          (
            [name, modelId, intelligence, speed, price],
            index,
          ) => {
            const model = ctx.modelRegistry.find(
              "commandcode",
              modelId,
            );

            if (!model) {
              return null;
            }

            return {
              index,
              name,
              modelId,
              intelligence,
              speed,
              price,
              model,
            };
          },
        )
        .filter(
          (
            model,
          ): model is NonNullable<typeof model> =>
            model !== null,
        );

      if (available.length === 0) {
        ctx.ui.notify(
          "No GOAT models available.",
          "error",
        );
        return;
      }

      /*
       * select()에는 문자열 배열만 전달한다.
       * 객체를 value로 넣으면 [object Object]가 출력될 수 있다.
       *
       * 페이지네이션:
       * 한 화면에 PAGE_SIZE개만 보여주고
       * 이전/다음 페이지로 이동하며 선택한다.
       */
      let page = 0;

      const pages: (typeof available)[][] = [];

      for (
        let i = 0;
        i < available.length;
        i += PAGE_SIZE
      ) {
        pages.push(
          available.slice(i, i + PAGE_SIZE),
        );
      }

      let selected:
        | (typeof available)[number]
        | undefined;

      while (!selected) {
        const offset = page * PAGE_SIZE;

        const options = available
          .slice(offset, offset + PAGE_SIZE)
          .map(
            (m, i) =>
              `${String(offset + i + 1).padStart(2)}  ` +
              `${m.name.padEnd(35)} ` +
              `${m.intelligence.padStart(5)}  ` +
              `${m.speed.padStart(5)}  ` +
              `${m.price}`,
          );

        const PREV = "◀ 이전 페이지";
        const NEXT = "다음 페이지 ▶";

        const selectOptions: string[] = [];

        if (page > 0) {
          selectOptions.push(PREV);
        }

        selectOptions.push(...options);

        if (page < pages.length - 1) {
          selectOptions.push(NEXT);
        }

        const label = await ctx.ui.select(
          `🐐 COMMAND CODE GOAT MODELS (${page + 1}/${pages.length})`,
          selectOptions,
        );

        if (!label) {
          return;
        }

        if (label === PREV) {
          page -= 1;
          continue;
        }

        if (label === NEXT) {
          page += 1;
          continue;
        }

        const selectedIndex =
          options.indexOf(label);

        if (selectedIndex === -1) {
          continue;
        }

        selected =
          available[offset + selectedIndex];
      }

      /*
       * 모델 변경
       */
      const success = await pi.setModel(
        selected.model,
      );

      if (!success) {
        ctx.ui.notify(
          `Failed to select ${selected.name}`,
          "error",
        );
        return;
      }

      /*
       * reasoning을 지원하지 않는 모델
       */
      if (!selected.model.reasoning) {
        pi.setThinkingLevel("off");

        ctx.ui.notify(
          `🐐 ${selected.name} / off`,
          "info",
        );

        return;
      }

      /*
       * 모델별 지원 thinking level 확인
       */
      const map = selected.model.thinkingLevelMap;

      const availableLevels =
        THINKING_LEVELS.filter((level) => {
          if (!map) {
            /*
             * thinkingLevelMap이 없는 모델은
             * max를 제외한 일반 레벨만 제공
             */
            return level !== "max";
          }

          return map[level] !== null;
        });

      if (availableLevels.length === 0) {
        pi.setThinkingLevel("off");

        ctx.ui.notify(
          `🐐 ${selected.name} / off`,
          "info",
        );

        return;
      }

      /*
       * 현재 thinking level이 해당 모델에서도
       * 지원되면 그대로 사용한다.
       */
      const currentLevel =
        pi.getThinkingLevel();

      /*
       * 기본값 우선순위
       *
       * 1. 현재 level
       * 2. medium
       * 3. 지원되는 가장 높은 level
       */
      const defaultLevel =
        availableLevels.includes(currentLevel)
          ? currentLevel
          : availableLevels.includes("medium")
            ? "medium"
            : availableLevels[
                availableLevels.length - 1
              ];

      /*
       * Thinking Level 선택
       */
      const thinking =
        await ctx.ui.select(
          `${selected.name} — Thinking Level`,
          availableLevels.map(
            (level) =>
              level === defaultLevel
                ? `${level} · default`
                : level,
          ),
        );

      /*
       * "medium · default" 같은 표시 문자열에서
       * 실제 level만 추출한다.
       */
      const finalThinking =
        thinking
          ? thinking.split(" ")[0]
          : defaultLevel;

      pi.setThinkingLevel(
        finalThinking,
      );

      ctx.ui.notify(
        `🐐 ${selected.name} / ${finalThinking}`,
        "info",
      );
    },
  });
}