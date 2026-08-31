import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";

/*
 * Model list is loaded from models.json.
 * To update the list, edit models.json only — no need to touch this file.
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
 * Models shown per screen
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
       * All Command Code models use provider = commandcode.
       * modelId comes from the model column of --list-models.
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
       * select() takes only an array of strings.
       * Passing objects as values can render [object Object].
       *
       * Pagination:
       * Shows PAGE_SIZE models per screen and
       * moves with Previous/Next page options.
       *
       * Search:
       * Choosing "🔍 Search models" on the first screen
       * filters by partial match on name/modelId.
       */
      const SEARCH = "🔍 Search models";
      const RESET = "✖ Clear search";
      const PREV = "◀ Previous page";
      const NEXT = "Next page ▶";
      const HEADER =
        "INT (pts) · SPD (tok/s) · $ = Input / Output (per 1M)";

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
         * Pagination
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
              `${m.name.padEnd(30)} ` +
              `${(m.intelligence === "—"
                ? "—"
                : m.intelligence + " pts").padStart(8)}  ` +
              `${(m.speed === "—"
                ? "—"
                : m.speed + " tok/s").padStart(11)}  ` +
              `${m.price}`,
          );

        const selectOptions: string[] = [];

        /*
         * Column legend, shown on the first screen only
         */
        if (page === 0) {
          selectOptions.push(HEADER);
        }

        /*
         * Search option: shown on the first screen only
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

        if (label === HEADER) {
          continue;
        }

        if (label === SEARCH) {
          const query = await ctx.ui.input(
            "Search model name/ID",
            "e.g. GPT, deepseek, qwen",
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
       * Apply model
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
       * Models without reasoning support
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
       * Supported thinking levels for this model
       */
      const map = selected.model.thinkingLevelMap;

      const availableLevels =
        THINKING_LEVELS.filter((level) => {
          if (!map) {
            /*
             * Models without thinkingLevelMap
             * only offer standard levels except max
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
       * Keep current thinking level if the model supports it
       */
      const currentLevel =
        pi.getThinkingLevel();

      /*
       * Default level priority
       *
       * 1. current level
       * 2. medium
       * 3. highest supported level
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
       * Choose thinking level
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
       * Extract the actual level from a label
       * like "medium · default"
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
