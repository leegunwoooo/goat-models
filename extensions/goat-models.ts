import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";

/*
 * 모델 목록은 models.json에서 로드한다.
 * 목록 수정 시 이 파일 대신 models.json만 바꾸면 된다.
 */
import models from "./models.json";

interface GoatModel {
  name: string;
  modelId: string;
  intelligence: string;
  speed: string;
  price: string;
}

const MODELS: readonly GoatModel[] = models;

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
          (entry, index) => {
            const model = ctx.modelRegistry.find(
              "commandcode",
              entry.modelId,
            );

            if (!model) {
              return null;
            }

            return {
              index,
              ...entry,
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
       *
       * 검색:
       * 목록 첫 화면에서 "🔍 모델 검색"을 선택하면
       * 이름/모델ID 기준 부분일치로 필터링한다.
       */
      const SEARCH = "🔍 모델 검색";
      const RESET = "✖ 검색 초기화";
      const PREV = "◀ 이전 페이지";
      const NEXT = "다음 페이지 ▶";

      let searchQuery = "";
      let pageState = 0;
      let selected:
        | (typeof available)[number]
        | undefined;

      const filtered = (): (typeof available)[] => {
        if (!searchQuery) {
          return available;
        }

        const q = searchQuery
          .toLowerCase()
          .trim();

        return available.filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.modelId.toLowerCase().includes(q),
        );
      };

      while (!selected) {
        const list = filtered();

        if (list.length === 0) {
          ctx.ui.notify(
            `No models match "${searchQuery}".`,
            "error",
          );
          searchQuery = "";
          continue;
        }

        /*
         * 페이지네이션
         */
        const pages: (typeof available)[][] = [];

        for (
          let i = 0;
          i < list.length;
          i += PAGE_SIZE
        ) {
          pages.push(list.slice(i, i + PAGE_SIZE));
        }

        const page = Math.min(
          Math.max(pageState, 0),
          pages.length - 1,
        );

        const offset = page * PAGE_SIZE;

        const options = list
          .slice(offset, offset + PAGE_SIZE)
          .map(
            (m, i) =>
              `${String(offset + i + 1).padStart(2)}  ` +
              `${m.name.padEnd(35)} ` +
              `${m.intelligence.padStart(5)}  ` +
              `${m.speed.padStart(5)}  ` +
              `${m.price}`,
          );

        const selectOptions: string[] = [];

        /*
         * 검색 옵션: 목록 첫 화면에만 표시
         */
        if (!searchQuery) {
          selectOptions.push(SEARCH);
        } else {
          selectOptions.push(RESET);
        }

        if (page > 0) {
          selectOptions.push(PREV);
        }

        selectOptions.push(...options);

        if (page < pages.length - 1) {
          selectOptions.push(NEXT);
        }

        const label = await ctx.ui.select(
          `🐐 COMMAND CODE GOAT MODELS (${page + 1}/${pages.length})` +
            (searchQuery
              ? ` · "${searchQuery}"`
              : ""),
          selectOptions,
        );

        if (!label) {
          return;
        }

        if (label === SEARCH) {
          const query = await ctx.ui.input(
            "모델 이름/ID 검색",
            "예: GPT, deepseek, qwen",
          );

          if (!query) {
            continue;
          }

          searchQuery = query;
          pageState = 0;
          continue;
        }

        if (label === RESET) {
          searchQuery = "";
          pageState = 0;
          continue;
        }

        if (label === PREV) {
          pageState = page - 1;
          continue;
        }

        if (label === NEXT) {
          pageState = page + 1;
          continue;
        }

        const selectedIndex = options.indexOf(label);

        if (selectedIndex === -1) {
          continue;
        }

        selected = list[offset + selectedIndex];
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